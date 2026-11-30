import sqlite3
from pathlib import Path

schema = Path(__file__).resolve().parents[1] / 'docs/commerce/reference-schema.sql'
db = sqlite3.connect(':memory:')
db.execute('PRAGMA foreign_keys=ON')
db.executescript(schema.read_text(encoding='utf-8'))
db.executescript("""
INSERT INTO commerce_customers VALUES ('A','subject-A','active'),('B','subject-B','active');
INSERT INTO commerce_products VALUES ('redaction','ready'),('web','ready');
INSERT INTO commerce_orders VALUES ('O','A','payment-fixture','paid','EUR',1000);
INSERT INTO commerce_order_items VALUES ('O','redaction',1000);
INSERT INTO commerce_grants VALUES ('G','A','redaction','O','active',NULL);
INSERT INTO commerce_resources VALUES ('R','redaction','1','fake/redaction/v1','ready'),('W','web','1','fake/web/v1','ready');
""")
checks = 0

def check(actual, expected):
    global checks
    assert actual == expected, (actual, expected)
    checks += 1

def rejected(sql):
    global checks
    try:
        db.execute(sql)
    except sqlite3.IntegrityError:
        checks += 1
    else:
        raise AssertionError(sql)

def access(subject='subject-A', resource='R', now=1000):
    return bool(db.execute('SELECT resource_id FROM commerce_access_candidates WHERE identity_subject=? AND resource_id=? AND (expires_at_ms IS NULL OR expires_at_ms>?)', (subject, resource, now)).fetchone())

check(access(), True)
check(access('subject-B'), False)
check(access(resource='W'), False)
for table, condition, blocked, restored in [
    ('commerce_customers', "id='A'", 'disabled', 'active'),
    ('commerce_orders', "id='O'", 'pending', 'paid'),
    ('commerce_orders', "id='O'", 'cancelled', 'paid'),
    ('commerce_orders', "id='O'", 'refunded', 'paid'),
    ('commerce_orders', "id='O'", 'disputed', 'paid'),
    ('commerce_grants', "id='G'", 'revoked', 'active'),
    ('commerce_products', "id='redaction'", 'withdrawn', 'ready'),
    ('commerce_resources', "id='R'", 'draft', 'ready'),
]:
    db.execute(f'UPDATE {table} SET status=? WHERE {condition}', (blocked,))
    check(access(), False)
    db.execute(f'UPDATE {table} SET status=? WHERE {condition}', (restored,))
    check(access(), True)
db.execute("UPDATE commerce_grants SET expires_at_ms=1000 WHERE id='G'")
check(access(), False)
check(access(now=999), True)
db.execute("UPDATE commerce_grants SET expires_at_ms=NULL WHERE id='G'")
db.execute("UPDATE commerce_orders SET total_minor=999 WHERE id='O'")
check(access(), False)
db.execute("UPDATE commerce_orders SET total_minor=1000 WHERE id='O'")
check(access(), True)
for sql in [
    "INSERT INTO commerce_grants VALUES ('G2','B','redaction','O','active',NULL)",
    "INSERT INTO commerce_grants VALUES ('G2','A','web','O','active',NULL)",
    "INSERT INTO commerce_grants VALUES ('G2','A','redaction','O','active',NULL)",
    "INSERT INTO commerce_orders VALUES ('O2','A',NULL,'paid','EUR',1000)",
    "INSERT INTO commerce_orders VALUES ('O2','A',' ','paid','EUR',1000)",
    "INSERT INTO commerce_orders VALUES ('O2','A','payment-fixture','paid','EUR',1000)",
    "INSERT INTO commerce_orders VALUES ('O2','A','x','paid','EUR',-1)",
    "INSERT INTO commerce_products VALUES ('fake','ready')",
    "INSERT INTO commerce_resources VALUES ('R2','web','1','fake/redaction/v1','ready')",
]:
    rejected(sql)
print(f'OK — {checks} relational checks (SQLite, reference model only).')
