-- DONNÉES FICTIVES POUR LE PROJET ÉTUDIANT, à exécuter dans SQL Editor.
-- Prérequis : migration_stock_trigger.sql puis rls.sql déjà exécutés.
-- Ouvre les ventes pendant 30 jours et réserve 25 % de chaque capacité.
-- Ne change pas les RLS. Ne pas utiliser pour une vraie billetterie.
-- Une nouvelle exécution ne recrée pas les réservations de démonstration.
DO $$
DECLARE
  -- Si plusieurs festivals existent, remplacer NULL par l'identifiant voulu.
  v_festival_id bigint := NULL;
  v_rate numeric := 0.25;
  v_offer record;
  v_capacity integer;
  v_quantity integer;
  v_user_id bigint;
  v_order_id bigint;
BEGIN
  IF v_festival_id IS NULL THEN
    IF (SELECT count(*) FROM public.festival) <> 1 THEN
      RAISE EXCEPTION 'Renseigner v_festival_id : la base ne contient pas exactement un festival.';
    END IF;
    SELECT festival_id INTO v_festival_id FROM public.festival;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.ticket_offer WHERE festival_id = v_festival_id) THEN
    RAISE EXCEPTION 'Aucune offre pour ce festival.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.order_item'::regclass
    AND tgname = 'order_item_decrement_stock' AND tgenabled = 'O') THEN
    RAISE EXCEPTION 'Exécuter migration_stock_trigger.sql avant ce script.';
  END IF;

  INSERT INTO public.app_user(first_name, last_name, email)
    VALUES ('DEMO', 'Réservations fictives', 'demo-reservations@eskatonfest.example.invalid')
    ON CONFLICT (email) DO NOTHING;
  SELECT user_id INTO v_user_id FROM public.app_user
    WHERE email = 'demo-reservations@eskatonfest.example.invalid';

  FOR v_offer IN SELECT * FROM public.ticket_offer
    WHERE festival_id = v_festival_id ORDER BY ticket_offer_id FOR UPDATE
  LOOP
    -- Avec un historique existant, on ne devine pas la capacité initiale.
    IF v_offer.total_capacity IS NULL AND EXISTS (
      SELECT 1 FROM public.order_item WHERE ticket_offer_id = v_offer.ticket_offer_id
    ) THEN
      RAISE EXCEPTION 'Renseigner total_capacity pour l’offre % : des réservations existent déjà.', v_offer.ticket_offer_id;
    END IF;
    v_capacity := coalesce(v_offer.total_capacity, v_offer.stock);
    UPDATE public.ticket_offer SET total_capacity = v_capacity,
      sales_start = now() - interval '1 day', sales_end = now() + interval '30 days'
      WHERE ticket_offer_id = v_offer.ticket_offer_id;

    IF EXISTS (SELECT 1 FROM public.order_item i
      JOIN public.customer_order o ON o.order_id = i.order_id
      WHERE i.ticket_offer_id = v_offer.ticket_offer_id AND o.user_id = v_user_id
    ) THEN CONTINUE; END IF;
    -- Compléter jusqu’à 25 % réservés, sans écraser les ventes existantes.
    v_quantity := greatest(0, least(v_offer.stock - 1,
      floor(v_capacity * v_rate)::integer - (v_capacity - v_offer.stock)));
    IF v_quantity = 0 THEN CONTINUE; END IF;
    INSERT INTO public.customer_order(order_date, status, total_amount, user_id)
      VALUES (now(), 'reserved', v_quantity * v_offer.price, v_user_id)
      RETURNING order_id INTO v_order_id;
    INSERT INTO public.order_item(quantity, unit_price, order_id, ticket_offer_id)
      VALUES (v_quantity, v_offer.price, v_order_id, v_offer.ticket_offer_id);
    -- Le trigger décrémente le stock : ne pas le décrémenter une deuxième fois.
  END LOOP;
END;
$$;

SELECT ticket_offer_id, name, total_capacity,
  total_capacity - stock AS places_reservees, stock AS places_disponibles,
  sales_start, sales_end
FROM public.ticket_offer ORDER BY ticket_offer_id;
