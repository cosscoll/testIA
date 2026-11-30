-- Reference relational model, NOT a production migration.
-- IDs are opaque strings supplied by a trusted server. Amounts are minor units.
CREATE TABLE commerce_customers (
  id TEXT PRIMARY KEY NOT NULL,
  identity_subject TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('active','disabled'))
);
CREATE TABLE commerce_products (
  id TEXT PRIMARY KEY NOT NULL CHECK (id IN ('conciergerie','redaction','visuels','web','video','automatisation','analyse','formation-3d','formation-agents','formation-auto','formation-quotidien')),
  status TEXT NOT NULL CHECK (status IN ('draft','ready','withdrawn'))
);
CREATE TABLE commerce_orders (
  id TEXT PRIMARY KEY NOT NULL,
  customer_id TEXT NOT NULL REFERENCES commerce_customers(id),
  provider_reference TEXT UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('pending','paid','cancelled','refunded','disputed')),
  currency TEXT NOT NULL CHECK (currency = 'EUR'),
  total_minor INTEGER NOT NULL CHECK (total_minor > 0),
  CHECK (status NOT IN ('paid','refunded','disputed') OR (provider_reference IS NOT NULL AND length(trim(provider_reference)) > 0)),
  UNIQUE (id,customer_id)
);
CREATE TABLE commerce_order_items (
  order_id TEXT NOT NULL REFERENCES commerce_orders(id),
  product_id TEXT NOT NULL REFERENCES commerce_products(id),
  amount_minor INTEGER NOT NULL CHECK (amount_minor > 0),
  PRIMARY KEY (order_id,product_id)
);
CREATE TABLE commerce_grants (
  id TEXT PRIMARY KEY NOT NULL,
  customer_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  order_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active','revoked')),
  expires_at_ms BIGINT CHECK (expires_at_ms IS NULL OR expires_at_ms > 0),
  FOREIGN KEY (order_id,customer_id) REFERENCES commerce_orders(id,customer_id),
  FOREIGN KEY (order_id,product_id) REFERENCES commerce_order_items(order_id,product_id),
  UNIQUE (order_id,product_id)
);
CREATE TABLE commerce_resources (
  id TEXT PRIMARY KEY NOT NULL,
  product_id TEXT NOT NULL REFERENCES commerce_products(id),
  version TEXT NOT NULL,
  object_key TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('draft','ready','withdrawn')),
  UNIQUE (product_id,version,id)
);
-- Record only reconciled events in the same transaction as order/grant changes.
-- The eventual provider adapter must bind each event to the configured account and mode.
CREATE TABLE commerce_payment_events (
  event_id TEXT PRIMARY KEY NOT NULL CHECK (length(trim(event_id)) > 0),
  order_id TEXT NOT NULL REFERENCES commerce_orders(id),
  outcome TEXT NOT NULL CHECK (outcome IN ('grant','revoke','no_change','terminal')),
  processed_at_ms BIGINT NOT NULL CHECK (processed_at_ms > 0)
);
CREATE INDEX commerce_grants_customer_product ON commerce_grants(customer_id,product_id);
-- Server-only read; bind identity_subject, resource id, and trusted clock.
-- No public access or signed URL issuance is implemented by this model.
CREATE VIEW commerce_access_candidates AS
SELECT c.identity_subject, g.customer_id, g.product_id, g.expires_at_ms,
       r.id AS resource_id, r.object_key
FROM commerce_grants g
JOIN commerce_customers c ON c.id = g.customer_id
JOIN commerce_orders o ON o.id = g.order_id AND o.customer_id = g.customer_id
JOIN commerce_products p ON p.id = g.product_id
JOIN commerce_resources r ON r.product_id = g.product_id
WHERE c.status = 'active' AND g.status = 'active' AND o.status = 'paid'
  AND p.status = 'ready' AND r.status = 'ready'
  AND o.total_minor = (SELECT SUM(i.amount_minor) FROM commerce_order_items i WHERE i.order_id = o.id);

-- Internal audit, append-only privileges to be enforced on the actual database.
CREATE TABLE commerce_admin_audit (
  request_id TEXT PRIMARY KEY NOT NULL,
  actor_subject TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('withdraw_product','revoke_grant','disable_customer')),
  target_id TEXT NOT NULL,
  expected_version INTEGER NOT NULL CHECK (expected_version >= 0),
  reason TEXT NOT NULL CHECK (length(trim(reason)) BETWEEN 10 AND 500),
  previous_status TEXT NOT NULL,
  next_status TEXT NOT NULL,
  created_at_ms BIGINT NOT NULL CHECK (created_at_ms > 0)
);
