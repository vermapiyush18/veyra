-- Public read helpers. These functions are SECURITY DEFINER so that visitors can
-- read only the deliberately exposed, non-sensitive configuration values and
-- consume a rate-limit reservation without gaining SELECT access to admin tables.
--
-- NON-TRANSACTIONAL FAILURE RECOVERY:
-- This migration is not wrapped in BEGIN/COMMIT. On failure, inspect
-- `supabase migration list --remote`, restore the pre-migration dumps, and repair
-- migration versions only after the database is known-good.

CREATE OR REPLACE FUNCTION public.get_public_site_settings()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (
      SELECT jsonb_build_object(
        'id', s.id,
        'studio_name', s.studio_name,
        'tagline', s.tagline,
        'description', s.description,
        'email', s.email,
        'whatsapp_number', s.whatsapp_number,
        'phone', s.phone,
        'address', s.address,
        'social_linkedin', s.social_linkedin,
        'social_instagram', s.social_instagram,
        'social_github', s.social_github,
        'social_x', s.social_x,
        'logo_path', s.logo_path,
        'announcement_text', s.announcement_text,
        'announcement_enabled', s.announcement_enabled,
        'footer_text', s.footer_text,
        'seo_title', s.seo_title,
        'seo_description', s.seo_description,
        'og_image_path', s.og_image_path,
        'insights_enabled', s.insights_enabled,
        'testimonials_enabled', s.testimonials_enabled,
        'theme_accent', s.theme_accent
      )
      FROM site_settings s WHERE s.id = 1
    ),
    '{}'::jsonb
  );
$$;

REVOKE ALL ON FUNCTION public.get_public_site_settings() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_site_settings() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.reserve_rate_limit(
  p_key text,
  p_window_seconds integer DEFAULT 3600,
  p_max_events integer DEFAULT 3
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
  v_window timestamptz;
BEGIN
  IF p_key IS NULL OR length(p_key) > 200 THEN
    RETURN false;
  END IF;

  v_window := now() - make_interval(secs => least(greatest(p_window_seconds, 1), 86400));

  DELETE FROM rate_limit_events WHERE created_at < v_window - interval '1 hour';

  INSERT INTO rate_limit_events (rule_key) VALUES (p_key);

  SELECT count(*) INTO v_count
  FROM rate_limit_events
  WHERE rule_key = p_key AND created_at >= v_window;

  RETURN v_count <= least(greatest(p_max_events, 1), 20);
END;
$$;

REVOKE ALL ON FUNCTION public.reserve_rate_limit(text, integer, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reserve_rate_limit(text, integer, integer) TO anon, authenticated;

-- Returns true when an apparently identical inquiry was submitted recently.
CREATE OR REPLACE FUNCTION public.is_duplicate_inquiry(p_email text, p_description text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM inquiries
    WHERE email = p_email
      AND project_description = p_description
      AND created_at >= now() - interval '10 minutes'
  );
$$;

REVOKE ALL ON FUNCTION public.is_duplicate_inquiry(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_duplicate_inquiry(text, text) TO anon, authenticated;
