-- Additive identity-bound RPCs for the shared WEB LAB Auth realm.
-- Keep legacy endpoints and all existing rows/migrations unchanged.
BEGIN;
CREATE FUNCTION public.web_lab_study_pull(p_user_id text) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
  IF study_private.initialize_identity() IS DISTINCT FROM p_user_id OR p_user_id IS NULL THEN RAISE EXCEPTION 'AUTH_REQUIRED' USING ERRCODE='28000'; END IF;
  RETURN study_private.study_pull();
END $$;
CREATE FUNCTION public.web_lab_study_sync(p_user_id text,p_request jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
  IF study_private.initialize_identity() IS DISTINCT FROM p_user_id OR p_user_id IS NULL THEN RAISE EXCEPTION 'AUTH_REQUIRED' USING ERRCODE='28000'; END IF;
  RETURN study_private.study_sync(p_request);
END $$;
CREATE FUNCTION public.web_lab_study_exam(p_user_id text,p_request jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
  IF study_private.initialize_identity() IS DISTINCT FROM p_user_id OR p_user_id IS NULL THEN RAISE EXCEPTION 'AUTH_REQUIRED' USING ERRCODE='28000'; END IF;
  RETURN study_private.study_exam(p_request);
END $$;
CREATE FUNCTION public.web_lab_study_reset(p_user_id text,p_request jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
  IF study_private.initialize_identity() IS DISTINCT FROM p_user_id OR p_user_id IS NULL THEN RAISE EXCEPTION 'AUTH_REQUIRED' USING ERRCODE='28000'; END IF;
  RETURN study_private.study_reset(p_request);
END $$;
REVOKE ALL ON FUNCTION public.web_lab_study_pull(text),public.web_lab_study_sync(text,jsonb),public.web_lab_study_exam(text,jsonb),public.web_lab_study_reset(text,jsonb) FROM PUBLIC,anonymous;
GRANT EXECUTE ON FUNCTION public.web_lab_study_pull(text),public.web_lab_study_sync(text,jsonb),public.web_lab_study_exam(text,jsonb),public.web_lab_study_reset(text,jsonb) TO authenticated;
COMMIT;
