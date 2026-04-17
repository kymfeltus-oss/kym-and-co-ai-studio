-- Phase 0 — Draft schema (PostgreSQL / Supabase)
-- Kym & Co. AI Film Studio
-- Enforces immutability of model_seed and voice_id after insert.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.ai_actors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  tier text NOT NULL CHECK (tier IN ('stock', 'signature', 'hero')),
  model_seed integer NOT NULL CHECK (model_seed > 0),
  voice_id text NOT NULL CHECK (char_length(trim(voice_id)) > 0),
  manager_handle text NOT NULL DEFAULT 'Kym The CEO' CHECK (manager_handle = 'Kym The CEO'),
  professional_bio text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS ai_actors_model_seed_key ON public.ai_actors (model_seed);
CREATE UNIQUE INDEX IF NOT EXISTS ai_actors_voice_id_key ON public.ai_actors (voice_id);

CREATE OR REPLACE FUNCTION public.protect_ai_actor_continuity()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.model_seed IS DISTINCT FROM OLD.model_seed THEN
      RAISE EXCEPTION 'model_seed is immutable';
    END IF;
    IF NEW.voice_id IS DISTINCT FROM OLD.voice_id THEN
      RAISE EXCEPTION 'voice_id is immutable';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_ai_actors_continuity ON public.ai_actors;
CREATE TRIGGER trg_ai_actors_continuity
  BEFORE UPDATE ON public.ai_actors
  FOR EACH ROW
  EXECUTE PROCEDURE public.protect_ai_actor_continuity();

CREATE TABLE IF NOT EXISTS public.productions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  aspect_ratio text NOT NULL CHECK (aspect_ratio IN ('9:16', '16:9', '1:1')),
  kind text NOT NULL CHECK (kind IN ('short_vertical', 'widescreen_film', 'square_ad')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.scene_configs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  production_id uuid NOT NULL REFERENCES public.productions (id) ON DELETE CASCADE,
  ai_actor_id uuid NOT NULL REFERENCES public.ai_actors (id) ON DELETE RESTRICT,
  dialogue text NOT NULL DEFAULT '',
  emotion text NOT NULL DEFAULT '',
  camera_angle text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS scene_configs_production_id_idx ON public.scene_configs (production_id);

CREATE TABLE IF NOT EXISTS public.script_segments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  production_id uuid NOT NULL REFERENCES public.productions (id) ON DELETE CASCADE,
  order_index integer NOT NULL,
  body text NOT NULL,
  target_duration_sec integer CHECK (target_duration_sec IS NULL OR target_duration_sec >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (production_id, order_index)
);

CREATE TABLE IF NOT EXISTS public.rental_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ai_actor_id uuid NOT NULL REFERENCES public.ai_actors (id) ON DELETE RESTRICT,
  base_amount_cents bigint NOT NULL CHECK (base_amount_cents >= 0),
  currency text NOT NULL DEFAULT 'USD' CHECK (currency = 'USD'),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- RLS and Supabase Auth policies: add in a later phase.
