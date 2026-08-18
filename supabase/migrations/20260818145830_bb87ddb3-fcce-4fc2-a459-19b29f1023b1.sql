CREATE TABLE public.beta_testers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code text NOT NULL UNIQUE,
  label text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.beta_testers TO service_role;
ALTER TABLE public.beta_testers ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.beta_settings (
  id boolean NOT NULL PRIMARY KEY DEFAULT true,
  enabled boolean NOT NULL DEFAULT true,
  CONSTRAINT beta_settings_singleton CHECK (id)
);
GRANT ALL ON public.beta_settings TO service_role;
ALTER TABLE public.beta_settings ENABLE ROW LEVEL SECURITY;
INSERT INTO public.beta_settings (id, enabled) VALUES (true, true);