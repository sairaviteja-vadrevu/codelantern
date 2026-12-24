-- Some products have a size, others have a voltage. One jsonb column holds both.
CREATE TABLE products (
  id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name     text NOT NULL,     -- every product has these two,
  price    int  NOT NULL,     -- so they are normal columns
  details  jsonb NOT NULL DEFAULT '{}'
);
CREATE INDEX ON products USING gin (details);

INSERT INTO products (name, price, details) VALUES
  ('Cloak',   40, '{"size": "M", "colours": ["blue", "red"]}'),
  ('Lantern', 25, '{"volts": 12}'),
  ('Scarf',   10, '{"size": "M"}');

-- Everything in size M. The index helps here.
SELECT name FROM products WHERE details @> '{"size": "M"}';

-- Read one value out of the document
SELECT name, details->>'volts' AS volts FROM products WHERE details ? 'volts';
