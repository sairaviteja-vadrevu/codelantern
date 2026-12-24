CREATE TABLE jobs (
  id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kind     text  NOT NULL,
  data     jsonb NOT NULL,
  tries    int   NOT NULL DEFAULT 0,
  run_at   timestamptz NOT NULL DEFAULT now(),
  done_at  timestamptz,
  error    text
);
CREATE INDEX ON jobs (run_at) WHERE done_at IS NULL;
