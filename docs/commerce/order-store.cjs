/* Adaptateur SQLite local, Node 22.13+ avec node:sqlite. Aucune route publique.
   Une transaction synchrone ne doit jamais couvrir une requête réseau. */
'use strict';
const {randomUUID}=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const {isProduct}=require('./authorization.cjs');
const {processEvent}=require('./payment-contract.cjs');
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const ref=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=200;
function openStore({path=':memory:',verifyAndRead,clock=Date.now}={}){
 const db=new DatabaseSync(path);
 db.exec(`
 PRAGMA foreign_keys=ON;
 PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS orders(
  id TEXT PRIMARY KEY,customerId TEXT NOT NULL,paymentRef TEXT NOT NULL UNIQUE,
  totalMinor INTEGER NOT NULL CHECK(totalMinor>0),currency TEXT NOT NULL CHECK(currency='EUR'),
  status TEXT NOT NULL CHECK(status IN ('pending','paid','cancelled','refunded','disputed')),
  evidence TEXT CHECK(evidence IS NULL OR json_valid(evidence))
 ) STRICT;
 CREATE INDEX IF NOT EXISTS customer_orders ON orders(customerId,status);
 CREATE TABLE IF NOT EXISTS items(
  orderId TEXT REFERENCES orders(id),productId TEXT,amountMinor INTEGER NOT NULL CHECK(amountMinor>0),
  PRIMARY KEY(orderId,productId)
 ) STRICT;
 CREATE TABLE IF NOT EXISTS events(
  eventId TEXT PRIMARY KEY,orderId TEXT NOT NULL REFERENCES orders(id),decision TEXT NOT NULL
 ) STRICT;
 CREATE TABLE IF NOT EXISTS grants(
  orderId TEXT,productId TEXT,status TEXT NOT NULL CHECK(status IN ('active','revoked')),
  expiresAt INTEGER CHECK(expiresAt IS NULL OR expiresAt>0),
  PRIMARY KEY(orderId,productId),FOREIGN KEY(orderId,productId) REFERENCES items(orderId,productId)
 ) STRICT;
 CREATE TABLE IF NOT EXISTS tickets(
  ticket TEXT PRIMARY KEY,subject TEXT NOT NULL,product TEXT NOT NULL,
  orderId TEXT NOT NULL REFERENCES orders(id),resourceId TEXT NOT NULL,
  version TEXT NOT NULL,objectKey TEXT NOT NULL,deadline INTEGER NOT NULL
 ) STRICT;
 CREATE INDEX IF NOT EXISTS ticket_deadlines ON tickets(deadline);
 CREATE TABLE IF NOT EXISTS resources(
  productId TEXT,id TEXT,title TEXT NOT NULL,version TEXT NOT NULL,objectKey TEXT NOT NULL UNIQUE,
  active INTEGER NOT NULL CHECK(active IN (0,1)),expiresAt INTEGER CHECK(expiresAt IS NULL OR expiresAt>0),
  PRIMARY KEY(productId,id)
 ) STRICT;`);
 const run=(sql,...args)=>db.prepare(sql).run(...args);
 const one=(sql,...args)=>db.prepare(sql).get(...args);
 const all=(sql,...args)=>db.prepare(sql).all(...args);
 function atomic(write,fn){
  db.exec(write?'BEGIN IMMEDIATE':'BEGIN');
  try{const value=fn();db.exec('COMMIT');return value;}
  catch(e){db.exec('ROLLBACK');throw e;}
 }
 function createOrder({id:key,customerId,paymentRef,currency,items}){
  if(!id(key)||!id(customerId)||!ref(paymentRef)||currency!=='EUR'||!Array.isArray(items)||
    !items.length||items.length>11||!items.every(x=>isProduct(x?.productId)&&positive(x.amountMinor))||
    new Set(items.map(x=>x.productId)).size!==items.length)throw Error('invalid_order');
  const total=items.reduce((sum,x)=>sum+x.amountMinor,0);
  if(!positive(total))throw Error('invalid_total');
  return atomic(true,()=>{
   run("INSERT INTO orders VALUES(?,?,?,?,?,'pending',NULL)",key,customerId,paymentRef,total,currency);
   for(const item of items)run('INSERT INTO items VALUES(?,?,?)',key,item.productId,item.amountMinor);
   return {id:key,totalMinor:total,status:'pending'};
  });
 }
 function getOrder(key){
  const row=one('SELECT id,customerId,paymentRef,totalMinor,currency,status FROM orders WHERE id=?',key);
  if(row)row.items=all('SELECT productId,amountMinor FROM items WHERE orderId=? ORDER BY productId',key);
  return row;
 }
 function transaction(eventId,key,decide,evidence){
  return atomic(true,()=>{
   const prior=one('SELECT orderId FROM events WHERE eventId=?',eventId);
   if(prior)return {code:prior.orderId===key?'duplicate':'mismatch'};
   const order=getOrder(key);
   if(!order)return {code:'retry_required'};
   let result=decide(order);
   // Une preuve canonique peut encore porter le statut paid après un
   // remboursement partiel. Bloquer la commande entière faute de ventilation.
   if(result.code==='mismatch'&&evidence.verified===true&&evidence.status==='paid'&&
      evidence.orderId===order.id&&evidence.paymentRef===order.paymentRef&&
      evidence.currency===order.currency&&evidence.expectedMinor===order.totalMinor&&
      (positive(evidence.refundedMinor)||evidence.disputed===true)){
    result={code:'revoke',status:evidence.disputed===true?'disputed':'refunded',orderId:key};
   }
   if(!['grant','revoke','terminal','no_change'].includes(result.code))return result;
   run('INSERT INTO events VALUES(?,?,?)',eventId,key,result.code);
   if(result.code==='grant'||result.code==='revoke'){
    const {verified,paymentRef,orderId,status,currency,expectedMinor,receivedMinor,refundedMinor,disputed}=evidence;
    const record=JSON.stringify({verified,eventId,paymentRef,orderId,status,currency,expectedMinor,receivedMinor,refundedMinor,disputed});
    run('UPDATE orders SET status=?,evidence=? WHERE id=?',result.status,record,key);
    if(result.code==='grant'){
     for(const g of result.grants)run("INSERT INTO grants VALUES(?,?,'active',NULL)",key,g.productId);
    }else run("UPDATE grants SET status='revoked' WHERE orderId=?",key);
   }
   return result;
  });
 }
 function putResource({productId,id:key,title,version,objectKey,active,expiresAt=null}){
  if(!isProduct(productId)||!id(key)||!ref(title)||title.length>180||!id(version)||
   typeof objectKey!=='string'||objectKey.length>1024||!/^private\/[A-Za-z0-9_.\/-]+$/.test(objectKey)||
   objectKey.split('/').some(v=>!v||v==='.'||v==='..')||typeof active!=='boolean'||
   (expiresAt!==null&&!positive(expiresAt)))throw Error('invalid_resource');
  run(`INSERT INTO resources VALUES(?,?,?,?,?,?,?) ON CONFLICT(productId,id) DO UPDATE SET
   title=excluded.title,version=excluded.version,objectKey=excluded.objectKey,
   active=excluded.active,expiresAt=excluded.expiresAt`,productId,key,title,version,objectKey,+active,expiresAt);
 }
 function readPurchase(subject,product){
  if(!id(subject)||!isProduct(product))return null;
  return atomic(false,()=>{
   const now=clock();if(!positive(now))throw Error('invalid_clock');
   const row=one(`SELECT o.id,o.evidence,g.expiresAt FROM orders o JOIN grants g ON o.id=g.orderId
    WHERE o.customerId=? AND g.productId=? AND o.status='paid' AND g.status='active'
    AND (g.expiresAt IS NULL OR g.expiresAt>?) ORDER BY g.expiresAt IS NULL DESC,g.expiresAt DESC,o.id LIMIT 1`,subject,product,now);
   if(!row)return null;
   const resources=all('SELECT * FROM resources WHERE productId=? AND active=1 ORDER BY id LIMIT 101',product)
    .map(r=>({...r,active:r.active===1}));
   return {order:getOrder(row.id),evidence:JSON.parse(row.evidence),resources,
    grant:{orderId:row.id,userId:subject,productId:product,status:'active',expiresAt:row.expiresAt}};
  });
 }
 // Hors production. Seule la bibliothèque serveur émet ces références.
 const tickets={
  issue({subject,product,orderId,resourceId,version,objectKey,deadline}){
   const ticket=randomUUID();
   return atomic(true,()=>{
    const now=clock();
    if(!positive(now)||!positive(deadline)||deadline<=now||deadline-now>60000)throw Error('invalid_deadline');
    run('DELETE FROM tickets WHERE deadline<=?',now);
    run('INSERT INTO tickets VALUES(?,?,?,?,?,?,?,?)',ticket,subject,product,orderId,resourceId,version,objectKey,deadline);
    return ticket;
   });
  },
  take(ticket,subject){
   const now=clock();if(!positive(now))throw Error('invalid_clock');
   return one('DELETE FROM tickets WHERE ticket=? AND subject=? AND deadline>? RETURNING *',ticket,subject,now);
  }
 };
 return {tickets,createOrder,putResource,readPurchase,close:()=>db.close(),
  receive:(rawBody,signature)=>processEvent({rawBody,signature,verifyAndRead,transaction})};
}
module.exports={openStore};
