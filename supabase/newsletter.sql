-- Extension du schéma existant : aucune table newsletter n'était fournie.
-- Enregistre les inscriptions ; l'envoi des campagnes reste à connecter à un prestataire.
BEGIN;
CREATE TABLE IF NOT EXISTS public.newsletter_subscriber (
  email text PRIMARY KEY,
  consent_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT newsletter_email_normalized CHECK (email = lower(btrim(email)))
);
ALTER TABLE public.newsletter_subscriber ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.newsletter_subscriber FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.subscribe_newsletter(p_email text, p_consent boolean)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_email text := lower(btrim(p_email));
BEGIN
  IF p_consent IS DISTINCT FROM true THEN RAISE EXCEPTION 'CONSENT_REQUIRED'; END IF;
  IF coalesce(length(v_email), 0) NOT BETWEEN 3 AND 254
    OR v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  THEN RAISE EXCEPTION 'INVALID_EMAIL'; END IF;
  INSERT INTO public.newsletter_subscriber(email) VALUES (v_email)
    ON CONFLICT (email) DO NOTHING;
  -- Même réponse si déjà inscrit, sans exposer la liste des abonnés.
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.subscribe_newsletter(text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.subscribe_newsletter(text, boolean) TO anon, authenticated;
COMMIT;
