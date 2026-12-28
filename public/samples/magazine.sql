-- Sample data for the Flux Importer guides "Import a PostgreSQL database into EmDash" and
-- "Import a PostgreSQL database into WordPress": https://www.fluximporter.com/guides/
--
-- A made-up gardening magazine's back catalogue: 12 articles in a magazine database, one of them
-- archived, and a role, flux_reader, that can only read the articles table.
-- Runs on PostgreSQL 13 or later, with psql as a superuser:
--
--   psql -U postgres -f magazine.sql
--
-- Choose your own password for flux_reader first (near the end).

CREATE DATABASE magazine;
\connect magazine

CREATE TABLE articles (
  id           integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug         text        NOT NULL UNIQUE,
  title        text        NOT NULL,
  standfirst   text        NOT NULL,
  body         text        NOT NULL,
  section      text        NOT NULL,
  status       text        NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  published_at timestamptz NOT NULL,
  updated_at   timestamptz NOT NULL DEFAULT clock_timestamp()
);

-- Every update sets updated_at from the database's clock: a safe watermark column.
CREATE FUNCTION touch_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := clock_timestamp();
  RETURN NEW;
END;
$$;

CREATE TRIGGER articles_touch BEFORE UPDATE ON articles
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();

INSERT INTO articles (slug, title, standfirst, body, section, status, published_at) VALUES
  ('sowing-broad-beans-in-autumn', 'Sowing broad beans in autumn', 'An early crop for the price of a packet of seed and a little patience.',
   '<p>Broad beans sown in October or November make sturdy plants that crop weeks before a spring sowing.</p><h2>When to sow</h2><p>Sow when the soil is still warm, 5 cm deep and 20 cm apart, in a double row.</p>',
   'Vegetables', 'published', '2026-10-04 07:30:00+00'),
  ('a-no-dig-bed-in-a-weekend', 'A no-dig bed in a weekend', 'Cardboard, compost and two days are all it takes to start a new bed.',
   '<p>No-dig beds skip the digging: the soil life does the work instead.</p><h2>What you need</h2><p>Plain brown cardboard, 10 to 15 cm of compost, and a spot that gets at least six hours of sun.</p>',
   'Vegetables', 'published', '2026-09-20 08:00:00+00'),
  ('winter-salad-leaves', 'Winter salad leaves under cover', 'Mizuna, land cress and winter purslane keep cropping through the cold months.',
   '<p>A cold frame or an unheated greenhouse is enough for salad all winter.</p><p>Pick the outer leaves and the plants keep growing.</p>',
   'Vegetables', 'published', '2026-11-08 09:15:00+00'),
  ('tulips-in-pots', 'Tulips in pots, layer by layer', 'Plant bulbs in layers for six weeks of flowers from one container.',
   '<p>A deep pot holds three layers of bulbs: tulips at the bottom, then narcissi, then crocuses on top.</p><h2>Planting depth</h2><p>Set the tulips 20 cm deep, in November, when the weather has turned cold.</p>',
   'Flowers', 'published', '2026-10-18 07:45:00+00'),
  ('dahlias-after-the-first-frost', 'Dahlias after the first frost', 'Lift and store the tubers, or leave them in the ground under a thick mulch.',
   '<p>Once frost blackens the leaves, cut the stems back to 10 cm.</p><p>In a mild, well-drained garden the tubers can stay put under a deep mulch of compost.</p>',
   'Flowers', 'published', '2026-11-01 08:30:00+00'),
  ('sweet-peas-from-seed', 'Sweet peas from seed', 'An autumn sowing gives stronger plants and earlier, longer stems.',
   '<p>Sow two seeds to a deep pot or root trainer and keep them in a cold frame over winter.</p><p>Pinch out the tips when the plants have three pairs of leaves.</p>',
   'Flowers', 'published', '2026-09-27 07:00:00+00'),
  ('a-pond-for-wildlife', 'A small pond for wildlife', 'Even a washing-up bowl of water brings frogs, newts and dragonflies.',
   '<p>Sink a container to its rim, add a sloping side of stones, and fill it with rainwater.</p><h2>Planting</h2><p>Add one oxygenating plant and one marginal, and let the wildlife find it.</p>',
   'Wildlife', 'published', '2026-08-30 09:00:00+00'),
  ('leave-the-seed-heads', 'Leave the seed heads standing', 'Why a tidy autumn border is a hungry one for birds.',
   '<p>Teasels, sunflowers and grasses feed finches through the winter and shelter insects in their hollow stems.</p><p>Cut them back in early spring instead.</p>',
   'Wildlife', 'published', '2026-10-25 08:10:00+00'),
  ('building-a-hedgehog-house', 'Building a hedgehog house', 'A simple box of untreated wood, placed in a quiet corner.',
   '<p>A box about 40 cm square, with a 13 cm entrance and a short tunnel, keeps out cats and foxes.</p><p>Line it with dry leaves and leave it alone.</p>',
   'Wildlife', 'published', '2026-11-15 07:20:00+00'),
  ('caring-for-secateurs', 'Caring for your secateurs', 'Ten minutes of cleaning and sharpening keeps cuts clean and plants healthy.',
   '<p>Wipe off sap with a little oil, sharpen the cutting blade on a fine stone, and oil the spring.</p>',
   'Tools', 'published', '2026-09-13 08:40:00+00'),
  ('choosing-a-hand-trowel', 'Choosing a hand trowel', 'Stainless steel or carbon steel, and why the handle matters most.',
   '<p>A trowel is used thousands of times a season, so pick one that fits your hand.</p><p>A narrow blade suits planting bulbs; a wide one suits moving compost.</p>',
   'Tools', 'published', '2026-10-11 07:50:00+00'),
  ('the-best-wheelbarrows-of-2019', 'The best wheelbarrows of 2019', 'Our test of eight wheelbarrows, from builders'' barrows to garden carts.',
   '<p>We loaded each one with 80 kg of wet compost and pushed it round the allotment.</p>',
   'Tools', 'archived', '2019-05-02 08:00:00+00');

-- A role that can only read the articles table. Replace the password.
CREATE ROLE flux_reader LOGIN PASSWORD 'choose-a-password';
GRANT CONNECT ON DATABASE magazine TO flux_reader;
GRANT USAGE ON SCHEMA public TO flux_reader;
GRANT SELECT ON articles TO flux_reader;
