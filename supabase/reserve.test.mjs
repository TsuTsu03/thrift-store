import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { beforeEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

const schema = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
let db, jacket, jeans;

const reserve = (ids, name = "Ana") =>
  db.query("select reserve_items($1::uuid[], $2, '@ana', 'instagram', 'gcash', 'ship') as id", [ids, name]);
const statusOf = async (id) => (await db.query("select status from products where id = $1", [id])).rows[0].status;
const count = async (table) => (await db.query(`select count(*)::int as n from ${table}`)).rows[0].n;
/** Runs as an anonymous shopper, the way the website connects. */
const asShopper = async (work) => {
  await db.exec("set role anon");
  try { return await work(); } finally { await db.exec("reset role"); }
};

beforeEach(async () => {
  db = new PGlite();
  // The parts of a Supabase project the schema expects.
  await db.exec(`
    create role anon; create role authenticated;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean);
    create table storage.objects (bucket_id text);
  `);
  await db.exec(schema);
  await db.exec("grant usage on schema public to anon; grant select, insert, update on all tables in schema public to anon;");
  const { rows } = await db.query(
    "insert into products (slug, title, price) values ('jacket', 'Denim Jacket', 900), ('jeans', 'Straight Jeans', 650) returning id",
  );
  [jacket, jeans] = rows.map((row) => row.id);
});

test("20 buyers ask for the same jacket and one gets it", async () => {
  const results = await asShopper(() => Promise.allSettled(Array.from({ length: 20 }, (_, i) => reserve([jacket], `Buyer ${i}`))));
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  for (const lost of results.filter((r) => r.status === "rejected")) assert.match(lost.reason.message, /Already reserved: Denim Jacket/);
  assert.equal(await count("orders"), 1);
  assert.equal(await statusOf(jacket), "reserved");
});

test("a bag with one taken piece changes nothing", async () => {
  await asShopper(() => reserve([jacket]));
  await assert.rejects(asShopper(() => reserve([jeans, jacket])), /Already reserved: Denim Jacket/);
  assert.equal(await statusOf(jeans), "available");
  assert.equal(await count("orders"), 1);
});

test("the price comes from the shop, and a repeated id counts once", async () => {
  await asShopper(() => reserve([jacket, jeans, jacket]));
  assert.equal(Number((await db.query("select subtotal from orders")).rows[0].subtotal), 1550);
  assert.equal(await count("order_items"), 2);
});

test("a shopper cannot write an order directly or read other orders", async () => {
  await assert.rejects(asShopper(() => db.query("insert into orders (buyer_name, buyer_contact, subtotal) values ('x', 'y', 1)")), /row-level security/);
  await asShopper(() => reserve([jacket]));
  assert.equal((await asShopper(() => db.query("select * from orders"))).rows.length, 0);
});

test("empty bags, missing details and unknown items are refused", async () => {
  await assert.rejects(reserve([]), /bag is empty/);
  await assert.rejects(reserve([jacket], "  "), /name and contact/);
  await assert.rejects(reserve(["00000000-0000-0000-0000-000000000000"]), /no longer listed/);
});

test("the schema can be run again on a live project", async () => {
  await db.exec(schema);
});
