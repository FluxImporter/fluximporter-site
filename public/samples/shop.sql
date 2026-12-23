-- Sample data for the Flux Importer guides "Import a MySQL or MariaDB database into EmDash" and
-- "Import a MySQL or MariaDB database into WordPress": https://www.fluximporter.com/guides/
--
-- A made-up homeware shop's product catalogue: 12 products in a shop.products table, one of them
-- discontinued (active = 0), and a login, flux_reader, that can only read that table.
-- Runs on MySQL 8.0 or later and MariaDB 10.5 or later, as a user that can create databases and users:
--
--   mysql -u root -p < shop.sql
--
-- Choose your own password for flux_reader first (the last lines).

CREATE DATABASE IF NOT EXISTS shop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE shop;

CREATE TABLE products (
  sku         VARCHAR(20)   NOT NULL PRIMARY KEY,
  name        VARCHAR(120)  NOT NULL,
  description TEXT          NOT NULL,
  category    VARCHAR(40)   NOT NULL,
  price       DECIMAL(10,2) NOT NULL,
  stock       INT           NOT NULL DEFAULT 0,
  active      TINYINT(1)    NOT NULL DEFAULT 1,
  -- Set by the database on every insert and update, to the microsecond: a safe watermark column.
  updated_at  DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)
);

INSERT INTO products (sku, name, description, category, price, stock, active) VALUES
  ('KIT-1001', 'Enamel milk pan', 'A 14 cm enamel pan with a pouring lip, for milk, sauces and porridge.', 'Kitchen', 24.00, 38, 1),
  ('KIT-1002', 'Beech chopping board', 'A thick end-grain board in oiled beech, 40 by 28 cm.', 'Kitchen', 45.00, 16, 1),
  ('KIT-1003', 'Stoneware mixing bowl', 'A 3 litre bowl, glazed inside and left rough outside for grip.', 'Kitchen', 32.50, 22, 1),
  ('LGT-2001', 'Brass desk lamp', 'An adjustable lamp in brushed brass with a fabric cable. Takes an E14 bulb.', 'Lighting', 89.00, 9, 1),
  ('LGT-2002', 'Paper pendant shade', 'A 45 cm round paper shade on a bamboo frame.', 'Lighting', 28.00, 41, 1),
  ('LGT-2003', 'Rechargeable table light', 'A cordless light with three brightness levels and a 12 hour battery.', 'Lighting', 64.00, 0, 1),
  ('TEX-3001', 'Linen tea towels, set of 2', 'Stonewashed linen towels in natural and charcoal stripes.', 'Textiles', 18.00, 75, 1),
  ('TEX-3002', 'Wool throw', 'A 130 by 180 cm throw in undyed lambswool, with tasselled ends.', 'Textiles', 95.00, 12, 1),
  ('TEX-3003', 'Cotton cushion cover', 'A 50 cm square cover in washed cotton, with a hidden zip.', 'Textiles', 22.00, 54, 1),
  ('STO-4001', 'Seagrass basket', 'A lidded basket woven from seagrass, 35 cm across.', 'Storage', 38.00, 19, 1),
  ('STO-4002', 'Oak wall shelf', 'A 60 cm solid oak shelf with hidden fixings.', 'Storage', 72.00, 7, 1),
  ('STO-4003', 'Wire storage crate', 'A stackable crate in powder-coated steel wire.', 'Storage', 26.00, 0, 0);

-- A login that can only read the products table. Replace the password, and '%' with the address
-- your site (or Flux Relay) connects from, if you can.
CREATE USER 'flux_reader'@'%' IDENTIFIED BY 'choose-a-password';
GRANT SELECT ON shop.products TO 'flux_reader'@'%';
