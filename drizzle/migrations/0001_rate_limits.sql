CREATE TABLE public.rate_limits (
  bucket       text        NOT NULL,
  window_start timestamptz NOT NULL,
  hits         integer     NOT NULL DEFAULT 0,
  PRIMARY KEY (bucket, window_start)
);
CREATE INDEX rate_limits_window_idx ON public.rate_limits (window_start);
REVOKE ALL ON public.rate_limits FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.rate_limits TO service_role;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.hit_rate_limit(_bucket text, _window_seconds int)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _start timestamptz;
  _hits int;
BEGIN
  IF _window_seconds IS NULL OR _window_seconds <= 0 THEN
    RAISE EXCEPTION 'invalid window';
  END IF;
  IF _bucket IS NULL OR length(_bucket) = 0 OR length(_bucket) > 80 THEN
    RAISE EXCEPTION 'invalid bucket';
  END IF;
  _start := to_timestamp(floor(extract(epoch FROM now()) / _window_seconds) * _window_seconds);
  INSERT INTO public.rate_limits AS r (bucket, window_start, hits)
  VALUES (_bucket, _start, 1)
  ON CONFLICT (bucket, window_start) DO UPDATE SET hits = r.hits + 1
  RETURNING hits INTO _hits;
  IF random() < 0.02 THEN
    DELETE FROM public.rate_limits
    WHERE ctid IN (SELECT ctid FROM public.rate_limits
                   WHERE window_start < now() - interval '2 days' LIMIT 500);
  END IF;
  RETURN _hits;
END $$;
REVOKE ALL ON FUNCTION public.hit_rate_limit(text, int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hit_rate_limit(text, int) TO service_role;