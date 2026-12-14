-- POLITIQUES COMPLÈTES DU SITE ESKATONFEST (réservations sans compte).
-- Ordre : migration_stock_trigger.sql, newsletter.sql, puis ce fichier entier.
-- Remplace TOUTES les anciennes politiques des 14 tables listées ci-dessous.
-- Conserve les données, les autres tables, les rôles serveur et les schémas auth/storage.
-- Ne crée aucun accès client direct aux coordonnées, commandes, paiements ou billets.
BEGIN;

DO $$
DECLARE
  table_name text;
  existing_policy record;
  column_list text;
  identity_column record;
  sequence_name text;
  public_tables constant text[] := ARRAY[
    'festival', 'day', 'stage', 'artist', 'performance', 'ticket_offer', 'ticket_offer_day'
  ];
  private_tables constant text[] := ARRAY[
    'app_user', 'customer_order', 'order_item', 'payment', 'ticket',
    'reservation_request', 'newsletter_subscriber'
  ];
BEGIN
  -- Vérifier tous les prérequis avant de changer les permissions.
  FOREACH table_name IN ARRAY public_tables || private_tables LOOP
    IF to_regclass(format('public.%I', table_name)) IS NULL THEN
      RAISE EXCEPTION 'Table public.% absente : appliquer migration_stock_trigger.sql et newsletter.sql avant rls.sql.', table_name;
    END IF;
  END LOOP;
  IF to_regprocedure('public.reserve_festival_tickets(uuid,bigint,text,text,text,jsonb)') IS NULL
    OR to_regprocedure('public.subscribe_newsletter(text,boolean)') IS NULL
    OR to_regprocedure('public.decrement_offer_stock()') IS NULL
  THEN RAISE EXCEPTION 'Fonctions absentes : appliquer migration_stock_trigger.sql et newsletter.sql avant rls.sql.'; END IF;

  FOREACH table_name IN ARRAY public_tables || private_tables LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);

    -- Les politiques permissives se cumulent avec OR : retirer les anciennes
    -- est nécessaire pour que la nouvelle configuration fasse autorité.
    FOR existing_policy IN
      SELECT policyname FROM pg_policies
      WHERE schemaname = 'public' AND tablename = table_name
    LOOP
      EXECUTE format('DROP POLICY %I ON public.%I', existing_policy.policyname, table_name);
    END LOOP;

    EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE public.%I FROM PUBLIC, anon, authenticated', table_name);

    -- Les anciens droits accordés à des colonnes survivent à un REVOKE de table.
    SELECT string_agg(quote_ident(attname), ', ' ORDER BY attnum) INTO column_list
      FROM pg_attribute
      WHERE attrelid = to_regclass(format('public.%I', table_name))
        AND attnum > 0 AND NOT attisdropped;
    EXECUTE format(
      'REVOKE SELECT (%1$s), INSERT (%1$s), UPDATE (%1$s), REFERENCES (%1$s) ON TABLE public.%2$I FROM PUBLIC, anon, authenticated',
      column_list, table_name
    );

    -- Les IDs sont générés par les fonctions serveur, jamais par le navigateur.
    FOR identity_column IN
      SELECT attname FROM pg_attribute
      WHERE attrelid = to_regclass(format('public.%I', table_name))
        AND attnum > 0 AND NOT attisdropped
    LOOP
      sequence_name := pg_get_serial_sequence(format('public.%I', table_name), identity_column.attname);
      IF sequence_name IS NOT NULL THEN
        EXECUTE format('REVOKE ALL PRIVILEGES ON SEQUENCE %s FROM PUBLIC, anon, authenticated', sequence_name);
      END IF;
    END LOOP;

    IF table_name = ANY(public_tables) THEN
      EXECUTE format('GRANT SELECT ON TABLE public.%I TO anon, authenticated', table_name);
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR SELECT TO anon, authenticated USING (true)',
        table_name || '_public_read', table_name
      );
    END IF;
    -- Tables privées : aucune politique client, aucun droit direct.
    -- SECURITY DEFINER permet aux seules fonctions autorisées d'y écrire.
  END LOOP;
END;
$$;

GRANT USAGE ON SCHEMA public TO anon, authenticated;

REVOKE ALL ON FUNCTION public.reserve_festival_tickets(uuid, bigint, text, text, text, jsonb)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_festival_tickets(uuid, bigint, text, text, text, jsonb)
  TO anon, authenticated;
REVOKE ALL ON FUNCTION public.subscribe_newsletter(text, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.subscribe_newsletter(text, boolean) TO anon, authenticated;
REVOKE ALL ON FUNCTION public.decrement_offer_stock() FROM PUBLIC, anon, authenticated;
COMMIT;

-- Résultat attendu : 7 politiques SELECT sur les tables publiques ;
-- aucune politique sur les 7 tables privées (c'est volontaire).
SELECT tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('festival','day','stage','artist','performance','ticket_offer',
    'ticket_offer_day','app_user','customer_order','order_item','payment','ticket',
    'reservation_request','newsletter_subscriber')
ORDER BY tablename, policyname;
