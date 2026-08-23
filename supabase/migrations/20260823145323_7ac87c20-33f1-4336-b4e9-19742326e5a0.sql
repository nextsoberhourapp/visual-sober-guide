CREATE TABLE public.message_events (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id uuid NOT NULL UNIQUE,
  message text NOT NULL,
  activity text,
  minutes integer,
  shown_at timestamptz NOT NULL DEFAULT now(),
  completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  next_action text
);

GRANT ALL ON public.message_events TO service_role;

ALTER TABLE public.message_events ENABLE ROW LEVEL SECURITY;

CREATE INDEX message_events_shown_at_idx ON public.message_events (shown_at DESC);