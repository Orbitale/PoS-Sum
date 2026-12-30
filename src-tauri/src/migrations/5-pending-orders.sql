-- An order is either 'completed' (a sale, paid at checkout) or 'pending' (an order being taken on the
-- sales screen, kept between pages and until checkout). Pending orders have no payment method yet.
-- SQLite can't change a column or a CHECK constraint in place, so the table is rebuilt.
CREATE TABLE orders_new (
    id               TEXT PRIMARY KEY NOT NULL,
    created_at       TEXT NOT NULL,
    total            INTEGER NOT NULL,
    payment_method   TEXT CHECK (payment_method IN ('cash', 'card', 'check')),
    weight           REAL,
    customer_details TEXT NOT NULL DEFAULT '',
    vat_total        INTEGER NOT NULL DEFAULT 0,
    status           TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed')),
    CHECK (status = 'pending' OR payment_method IS NOT NULL)
);

INSERT INTO orders_new (id, created_at, total, payment_method, weight, customer_details, vat_total)
SELECT id, created_at, total, payment_method, weight, customer_details, vat_total FROM orders;

DROP TABLE orders;
ALTER TABLE orders_new RENAME TO orders;

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);

-- What the sales screen needs to rebuild the lines of a pending order: its custom products are not in
-- the catalog, and open prices must stay editable.
ALTER TABLE order_items ADD COLUMN category_id TEXT NOT NULL DEFAULT '';
ALTER TABLE order_items ADD COLUMN fixed_price INTEGER NOT NULL DEFAULT 1;
