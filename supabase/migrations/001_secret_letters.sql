-- Optional Supabase schema & strict 14-day Row Level Security setup
-- Use this migration if hosting the 14-day secret letter system on Supabase instead of the built-in Node/SQLite server.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.secret_letters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  body TEXT NOT NULL CHECK (char_length(trim(body)) BETWEEN 1 AND 8000),
  wax_seal TEXT NOT NULL DEFAULT 'crimson-rose',
  sender_mood TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  unlock_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '14 days'),
  opened_at TIMESTAMPTZ
);

-- Server-side trigger ensures client CANNOT supply or backdate created_at or unlock_at
CREATE OR REPLACE FUNCTION public.enforce_14_day_letter_lock()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  NEW.created_at := now();
  NEW.unlock_at := NEW.created_at + interval '14 days';
  NEW.opened_at := NULL;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_14_day_letter_lock ON public.secret_letters;
CREATE TRIGGER trg_enforce_14_day_letter_lock
  BEFORE INSERT ON public.secret_letters
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_14_day_letter_lock();

-- Store designated recipient user UUID(s) in private config table
CREATE TABLE IF NOT EXISTS public.garden_recipients (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.secret_letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.garden_recipients ENABLE ROW LEVEL SECURITY;

-- Anyone visiting the garden (anon or authenticated) can insert a new sealed letter,
-- and the BEFORE INSERT trigger locks unlock_at = now() + 14 days.
DROP POLICY IF EXISTS "Viktorie can drop a sealed letter" ON public.secret_letters;
CREATE POLICY "Viktorie can drop a sealed letter"
  ON public.secret_letters
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- CRITICAL SECURITY POLICY:
-- Even an authenticated recipient can ONLY select rows directly once now() >= unlock_at.
-- Before unlock_at, locked metadata must come only through the safe RPC `list_recipient_letter_summaries()` below,
-- so `body` is NEVER exposed by Postgres or PostgREST prior to the 14-day unlock timestamp.
DROP POLICY IF EXISTS "Recipient reads only unlocked letters" ON public.secret_letters;
CREATE POLICY "Recipient reads only unlocked letters"
  ON public.secret_letters
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.garden_recipients gr WHERE gr.user_id = auth.uid())
    AND now() >= unlock_at
  );

-- Safe metadata-only summary RPC for the recipient countdown view
CREATE OR REPLACE FUNCTION public.list_recipient_letter_summaries()
RETURNS TABLE (
  id UUID,
  wax_seal TEXT,
  status TEXT,
  created_at TIMESTAMPTZ,
  unlock_at TIMESTAMPTZ,
  server_now TIMESTAMPTZ,
  remaining_ms BIGINT,
  opened_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now TIMESTAMPTZ := now();
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.garden_recipients gr WHERE gr.user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  RETURN QUERY
  SELECT
    sl.id,
    sl.wax_seal,
    CASE WHEN v_now >= sl.unlock_at THEN 'unlocked' ELSE 'locked' END AS status,
    sl.created_at,
    sl.unlock_at,
    v_now AS server_now,
    GREATEST(0, FLOOR(EXTRACT(EPOCH FROM (sl.unlock_at - v_now)) * 1000))::BIGINT AS remaining_ms,
    sl.opened_at
  FROM public.secret_letters sl
  ORDER BY sl.created_at DESC;
END;
$$;
