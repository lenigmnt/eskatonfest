-- MIGRATION CIBLÉE À EXÉCUTER EN ENTIER dans Supabase SQL Editor.
-- Ne supprime aucune réservation et ne change aucune politique RLS existante.
-- Crée/remplace uniquement la capacité, notre trigger, notre RPC et sa table
-- technique d'idempotence. La RPC est autorisée pour anon et authenticated,
-- comme l'exige le parcours de réservation sans compte du site.
-- Prérequis : schéma fourni, PK auto-générées, email unique et statut reserved.
-- Si une instruction échoue, toute la transaction est annulée.
BEGIN;

-- Ne pas installer un deuxième mécanisme de stock à côté d'un trigger inconnu.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid = 'public.order_item'::regclass
      AND NOT tgisinternal
      AND tgname <> 'order_item_decrement_stock'
  ) THEN
    RAISE EXCEPTION 'Un autre trigger existe sur order_item. Faire vérifier son rôle avant cette migration.';
  END IF;
END;
$$;

CREATE TABLE IF NOT EXISTS public.reservation_request (
  request_id uuid PRIMARY KEY,
  response jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.reservation_request ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.reservation_request FROM anon, authenticated;

-- Capacité réelle de chaque offre. Les offres existantes restent à renseigner :
-- on ne déduit pas une capacité historique du seul stock restant.
ALTER TABLE public.ticket_offer ADD COLUMN IF NOT EXISTS total_capacity integer;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.ticket_offer'::regclass AND conname = 'ticket_offer_capacity_check') THEN
    ALTER TABLE public.ticket_offer ADD CONSTRAINT ticket_offer_capacity_check
      CHECK (stock >= 0 AND (total_capacity IS NULL OR (total_capacity >= 0 AND stock <= total_capacity)));
  END IF;
END;
$$;

-- Seul ce trigger retire des places. Même un INSERT depuis le SQL Editor
-- passe par cette règle, dans la transaction qui crée la ligne de commande.
CREATE OR REPLACE FUNCTION public.decrement_offer_stock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.quantity IS NULL OR NEW.quantity <= 0 THEN
    RAISE EXCEPTION 'INVALID_ITEMS';
  END IF;
  -- UPDATE atomique : les écritures concurrentes ne peuvent rendre le stock négatif.
  UPDATE public.ticket_offer
    SET stock = stock - NEW.quantity
    WHERE ticket_offer_id = NEW.ticket_offer_id AND stock >= NEW.quantity;
  IF NOT FOUND THEN RAISE EXCEPTION 'OFFER_UNAVAILABLE'; END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.decrement_offer_stock() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS order_item_decrement_stock ON public.order_item;
CREATE TRIGGER order_item_decrement_stock
AFTER INSERT ON public.order_item
FOR EACH ROW EXECUTE FUNCTION public.decrement_offer_stock();

CREATE OR REPLACE FUNCTION public.reserve_festival_tickets(
  p_request_id uuid,
  p_festival_id bigint,
  p_first_name text,
  p_last_name text,
  p_email text,
  p_items jsonb
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_response jsonb;
  v_user_id bigint;
  v_order_id bigint;
  v_offer record;
  v_quantity integer;
  v_total numeric := 0;
  v_count integer;
  v_locked_count integer := 0;
  v_email text := lower(btrim(p_email));
BEGIN
  IF p_request_id IS NULL OR p_festival_id IS NULL
    OR coalesce(length(btrim(p_first_name)), 0) NOT BETWEEN 1 AND 100
    OR coalesce(length(btrim(p_last_name)), 0) NOT BETWEEN 1 AND 100
    OR coalesce(length(v_email), 0) NOT BETWEEN 3 AND 254
    OR v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  THEN RAISE EXCEPTION 'INVALID_CONTACT'; END IF;
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' THEN
    RAISE EXCEPTION 'INVALID_ITEMS';
  END IF;
  IF jsonb_array_length(p_items) NOT BETWEEN 1 AND 10 THEN
    RAISE EXCEPTION 'INVALID_ITEMS';
  END IF;
  -- Valider avant tout cast : identifiants et quantités entiers, sans doublons.
  IF EXISTS (
    SELECT 1 FROM jsonb_array_elements(p_items) AS item
    WHERE jsonb_typeof(item) <> 'object'
      OR coalesce(item->>'ticket_offer_id', '') !~ '^[1-9][0-9]{0,17}$'
      OR coalesce(item->>'quantity', '') !~ '^([1-9]|10)$'
  ) THEN RAISE EXCEPTION 'INVALID_ITEMS'; END IF;
  SELECT count(DISTINCT item->>'ticket_offer_id'), sum((item->>'quantity')::integer)
    INTO v_count, v_quantity FROM jsonb_array_elements(p_items) AS item;
  IF v_count <> jsonb_array_length(p_items) OR v_quantity > 10 THEN
    RAISE EXCEPTION 'INVALID_ITEMS';
  END IF;

  -- Une nouvelle tentative réseau avec le même UUID renvoie la même commande.
  INSERT INTO public.reservation_request(request_id) VALUES (p_request_id)
    ON CONFLICT (request_id) DO NOTHING;
  SELECT response INTO v_response FROM public.reservation_request
    WHERE request_id = p_request_id FOR UPDATE;
  IF v_response IS NOT NULL THEN RETURN v_response; END IF;

  -- Verrouillage dans un ordre stable : pas de survente entre deux visiteurs.
  FOR v_offer IN
    SELECT offer.* FROM public.ticket_offer AS offer
    WHERE offer.ticket_offer_id IN (
      SELECT (item->>'ticket_offer_id')::bigint FROM jsonb_array_elements(p_items) AS item
    ) ORDER BY offer.ticket_offer_id FOR UPDATE
  LOOP
    v_locked_count := v_locked_count + 1;
    SELECT (item->>'quantity')::integer INTO v_quantity
      FROM jsonb_array_elements(p_items) AS item
      WHERE (item->>'ticket_offer_id')::bigint = v_offer.ticket_offer_id;
    IF v_offer.festival_id <> p_festival_id
      OR v_offer.stock < v_quantity OR v_offer.price < 0
      OR (v_offer.sales_start IS NOT NULL AND v_offer.sales_start > now())
      OR (v_offer.sales_end IS NOT NULL AND v_offer.sales_end <= now())
    THEN RAISE EXCEPTION 'OFFER_UNAVAILABLE'; END IF;
    v_total := v_total + v_offer.price * v_quantity;
  END LOOP;
  IF v_locked_count <> v_count THEN RAISE EXCEPTION 'OFFER_UNAVAILABLE'; END IF;

  -- email est unique dans le schéma fourni. Ne pas modifier un profil existant.
  INSERT INTO public.app_user(first_name, last_name, email)
    VALUES (btrim(p_first_name), btrim(p_last_name), v_email)
    ON CONFLICT (email) DO NOTHING RETURNING user_id INTO v_user_id;
  IF v_user_id IS NULL THEN
    SELECT user_id INTO v_user_id FROM public.app_user WHERE email = v_email;
  END IF;
  INSERT INTO public.customer_order(order_date, status, total_amount, user_id)
    VALUES (now(), 'reserved', v_total, v_user_id) RETURNING order_id INTO v_order_id;

  FOR v_offer IN
    SELECT offer.* FROM public.ticket_offer AS offer
    WHERE offer.ticket_offer_id IN (
      SELECT (item->>'ticket_offer_id')::bigint FROM jsonb_array_elements(p_items) AS item
    ) ORDER BY offer.ticket_offer_id
  LOOP
    SELECT (item->>'quantity')::integer INTO v_quantity
      FROM jsonb_array_elements(p_items) AS item
      WHERE (item->>'ticket_offer_id')::bigint = v_offer.ticket_offer_id;
    INSERT INTO public.order_item(quantity, unit_price, order_id, ticket_offer_id)
      VALUES (v_quantity, v_offer.price, v_order_id, v_offer.ticket_offer_id);
    -- Le trigger order_item_decrement_stock décrémente le stock ici.
  END LOOP;
  v_response := jsonb_build_object('order_id', v_order_id, 'total_amount', v_total);
  UPDATE public.reservation_request SET response = v_response WHERE request_id = p_request_id;
  RETURN v_response;
END;
$$;
REVOKE ALL ON FUNCTION public.reserve_festival_tickets(uuid, bigint, text, text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reserve_festival_tickets(uuid, bigint, text, text, text, jsonb) TO anon, authenticated;
COMMIT;

-- Vérifications en lecture seule : le trigger doit apparaître une seule fois.
SELECT tgname AS trigger_name, pg_get_triggerdef(oid) AS definition
FROM pg_trigger
WHERE tgrelid = 'public.order_item'::regclass AND NOT tgisinternal;

SELECT ticket_offer_id, name, stock, total_capacity
FROM public.ticket_offer
ORDER BY ticket_offer_id;
