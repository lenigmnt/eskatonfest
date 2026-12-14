-- Jeu complet FICTIF pour un nouveau Supabase, après schema + migrations + RLS.
-- Rejouable : une édition portant ce nom ne sera ni dupliquée ni réinitialisée.
-- Les images sont servies par public/images du projet Vue, sans bucket Storage.
DO $$
DECLARE
  v_name text := 'Eskatonfest — démonstration pédagogique';
  v_festival bigint;
  v_days bigint[] := '{}';
  v_stages bigint[] := '{}';
  v_id bigint;
  v_artist bigint;
  v_offer bigint;
  v_user bigint;
  v_order bigint;
  v_day integer;
  v_stage integer;
  v_capacity integer;
  v_price numeric;
  v_index integer := 0;
  v_item record;
BEGIN
  -- Évite de créer deux éditions lors de deux exécutions simultanées du seed.
  PERFORM pg_advisory_xact_lock(27120914);
  IF EXISTS (SELECT 1 FROM public.festival WHERE name = v_name) THEN
    RAISE NOTICE 'Démo déjà installée : aucun stock ni aucune commande modifiés.';
    RETURN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.order_item'::regclass
    AND tgname = 'order_item_decrement_stock' AND tgenabled = 'O') THEN
    RAISE EXCEPTION 'Installer migration_stock_trigger.sql avant ce seed.';
  END IF;
  INSERT INTO public.festival(name, location, start_date, end_date, description)
    VALUES (v_name, 'Bretagne · France', '2027-09-12', '2027-09-14',
      'Édition fictive pour le projet étudiant : trois jours de musiques gothiques, sombres et symphoniques. Les réservations servent uniquement à démontrer le fonctionnement du site.')
    RETURNING festival_id INTO v_festival;
  FOR v_day IN 1..3 LOOP
    INSERT INTO public.day(date, label, festival_id)
      VALUES (date '2027-09-12' + v_day - 1, 'Jour ' || v_day, v_festival) RETURNING day_id INTO v_id;
    v_days := array_append(v_days, v_id);
  END LOOP;
  FOREACH v_name IN ARRAY ARRAY['La Cathédrale', 'Le Sanctuaire', 'Le Crépuscule'] LOOP
    INSERT INTO public.stage(name, festival_id) VALUES (v_name, v_festival) RETURNING stage_id INTO v_id;
    v_stages := array_append(v_stages, v_id);
  END LOOP;
  FOR v_item IN SELECT * FROM (VALUES
    ('Ashen Veil', 'ashenveil-band.webp', 'Symphonic Dark Metal', 'Mélodies obscures et arrangements symphoniques.'),
    ('Cathedra Noir', 'cathedranoir-band.webp', 'Gothic Metal', 'Une esthétique gothique à l’ambiance théâtrale.'),
    ('Lunara', 'lunara-band.webp', 'Atmospheric Metal', 'Metal atmosphérique et voix féminines.'),
    ('Mourning Starling', 'mourningstartling.webp', 'Dark Metal', 'Des guitares profondes et des voix habitées.'),
    ('Nocthaven', 'nocthaven-band.webp', 'Gothic Metal', 'Une immersion dans un univers nocturne et mélodique.'),
    ('Obsidian Hymns', 'obsidianhymns-band.webp', 'Symphonic Metal', 'Des hymnes sombres aux orchestrations majestueuses.'),
    ('Thornrequiem', 'thornrequiem-band.webp', 'Dark Metal', 'Dark metal intense aux influences gothiques.'),
    ('Veloria', 'veloria-band.webp', 'Symphonic Metal', 'Metal symphonique porté par une voix féminine.'),
    ('Vesper Throne', 'vesperthrone.webp', 'Cinematic Dark Metal', 'Dark metal monumental et cinématographique.')
  ) AS artists(name, image, genre, description) LOOP
    v_day := v_index / 3 + 1;
    v_stage := v_index % 3 + 1;
    INSERT INTO public.artist(name, image, genre, description)
      VALUES (v_item.name, '/images/' || v_item.image, v_item.genre, v_item.description)
      RETURNING artist_id INTO v_artist;
    INSERT INTO public.performance(start_time, end_time, artist_id, day_id, stage_id)
      VALUES (time '18:00' + (v_stage - 1) * interval '90 minutes',
        time '19:00' + (v_stage - 1) * interval '90 minutes', v_artist, v_days[v_day], v_stages[v_stage]);
    v_index := v_index + 1;
  END LOOP;
  INSERT INTO public.app_user(first_name, last_name, email)
    VALUES ('DEMO', 'Réservations fictives', 'demo-reservations@eskatonfest.example.invalid')
    ON CONFLICT (email) DO NOTHING;
  SELECT user_id INTO v_user FROM public.app_user WHERE email = 'demo-reservations@eskatonfest.example.invalid';
  FOR v_day IN 1..4 LOOP
    v_capacity := CASE WHEN v_day = 4 THEN 200 ELSE 500 END;
    v_price := CASE WHEN v_day = 4 THEN 129.90 ELSE 49.90 END;
    INSERT INTO public.ticket_offer(name, price, stock, total_capacity, sales_start, sales_end, festival_id)
      VALUES (CASE WHEN v_day = 4 THEN 'Pass 3 jours' ELSE 'Pass Jour ' || v_day END,
        v_price, v_capacity, v_capacity, now() - interval '1 day', NULL, v_festival)
      RETURNING ticket_offer_id INTO v_offer;
    INSERT INTO public.ticket_offer_day(ticket_offer_id, day_id)
      SELECT v_offer, d FROM unnest(v_days) AS d WHERE v_day = 4 OR d = v_days[v_day];
    INSERT INTO public.customer_order(order_date, status, total_amount, user_id)
      VALUES (now(), 'reserved', (v_capacity / 4) * v_price, v_user) RETURNING order_id INTO v_order;
    -- Le vrai trigger retire les 25 % réservés. Aucun paiement n’est créé.
    INSERT INTO public.order_item(quantity, unit_price, order_id, ticket_offer_id)
      VALUES (v_capacity / 4, v_price, v_order, v_offer);
  END LOOP;
END;
$$;

-- Reporter cet identifiant dans VITE_FESTIVAL_ID.
SELECT festival_id, name FROM public.festival
WHERE name = 'Eskatonfest — démonstration pédagogique';
SELECT o.name, o.total_capacity, o.total_capacity - o.stock AS places_reservees, o.stock
FROM public.ticket_offer o JOIN public.festival f USING (festival_id)
WHERE f.name = 'Eskatonfest — démonstration pédagogique' ORDER BY o.ticket_offer_id;
