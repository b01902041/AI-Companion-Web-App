import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
const db = new PGlite();
const alice = "11111111-1111-4111-8111-111111111111";
const bob = "22222222-2222-4222-8222-222222222222";
let buddy, message;
const asUser = async (id) => {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
  await db.exec("set role authenticated");
};
before(async () => {
  await db.exec(`create role anon; create role authenticated;
 create schema auth; create schema storage;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text);
 alter table storage.objects enable row level security;
 create function storage.foldername(text) returns text[] language sql immutable as $$select string_to_array($1,'/')$$;
 grant usage on schema public,auth,storage to anon,authenticated;
 grant select,insert,delete on storage.objects to authenticated;`);
  const migrations = new URL("../../supabase/migrations/", import.meta.url);
  for (const file of (await readdir(migrations))
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    await db.exec(await readFile(new URL(file, migrations), "utf8"));
  }
  await db.query("insert into auth.users values ($1),($2)", [alice, bob]);
  await asUser(alice);
  buddy = (
    await db.query(
      "insert into companion_buddies(name,personality,photo_path,state) values ($1,$2,$3,$4) returning id",
      [
        "Bear",
        "Gentle",
        `${alice}/bear.png`,
        { friendshipXP: 98, friendshipLevel: 1 },
      ],
    )
  ).rows[0].id;
  message = (
    await db.query(
      "insert into companion_messages(buddy_id,role,content) values ($1,'user','Hello') returning id",
      [buddy],
    )
  ).rows[0].id;
});
after(async () => db.close());
test("other accounts cannot read, modify, attach messages, or use another account’s photo folder", async () => {
  await asUser(bob);
  assert.equal(
    (await db.query("select * from companion_buddies")).rows.length,
    0,
  );
  assert.equal(
    (await db.query("select * from companion_messages")).rows.length,
    0,
  );
  assert.equal(
    (await db.query("update companion_buddies set name='Stolen' returning id"))
      .rows.length,
    0,
  );
  await assert.rejects(
    db.query(
      "insert into companion_messages(buddy_id,role,content) values($1,'user','Intrusion')",
      [buddy],
    ),
  );
  await assert.rejects(
    db.query("select complete_companion_reply($1,'Forged reply')", [message]),
  );
  await assert.rejects(
    db.query(
      "insert into storage.objects(bucket_id,name) values('companion-photos',$1)",
      [`${alice}/stolen.png`],
    ),
  );
  await db.query(
    "insert into storage.objects(bucket_id,name) values('companion-photos',$1)",
    [`${bob}/mine.png`],
  );
  await asUser(alice);
  assert.equal(
    (await db.query("select * from storage.objects")).rows.length,
    0,
  );
  await db.query(
    "insert into storage.objects(bucket_id,name) values('companion-photos',$1)",
    [`${alice}/mine.png`],
  );
  assert.equal(
    (await db.query("select * from storage.objects")).rows.length,
    1,
  );
});
test("reply, progress and retry are transactional and idempotent", async () => {
  await asUser(alice);
  await db.query("select complete_companion_reply($1,'Hello back')", [message]);
  await db.query("select complete_companion_reply($1,'A duplicate')", [
    message,
  ]);
  const rows = (
    await db.query("select * from companion_messages where role='assistant'")
  ).rows;
  assert.equal(rows.length, 1);
  assert.equal(rows[0].content, "Hello back");
  const state = (
    await db.query("select state from companion_buddies where id=$1", [buddy])
  ).rows[0].state;
  assert.equal(state.friendshipXP, 2);
  assert.equal(state.friendshipLevel, 2);
});
test("explicit memories survive a new session, are isolated, and can be deleted", async () => {
  await asUser(alice);
  const id = (
    await db.query(
      "insert into companion_memories(buddy_id,content) values($1,'My exam is on Monday') returning id",
      [buddy],
    )
  ).rows[0].id;
  await asUser(bob);
  assert.equal(
    (await db.query("select * from companion_memories")).rows.length,
    0,
  );
  await asUser(alice);
  assert.equal(
    (await db.query("select content from companion_memories")).rows[0].content,
    "My exam is on Monday",
  );
  await db.query("delete from companion_memories where id=$1", [id]);
  assert.equal(
    (await db.query("select * from companion_memories")).rows.length,
    0,
  );
});
test("memory limit is enforced by the database", async () => {
  await asUser(alice);
  for (let i = 0; i < 50; i++)
    await db.query(
      "insert into companion_memories(buddy_id,content) values($1,$2)",
      [buddy, `Memory ${i}`],
    );
  await assert.rejects(
    db.query(
      "insert into companion_memories(buddy_id,content) values($1,'One too many')",
      [buddy],
    ),
  );
});
test("chat quota cannot be bypassed by changing buddies or writing its ledger", async () => {
  await asUser(alice);
  for (let i = 0; i < 5; i++)
    assert.equal(
      (await db.query("select reserve_companion_chat() as allowed")).rows[0]
        .allowed,
      true,
    );
  assert.equal(
    (await db.query("select reserve_companion_chat() as allowed")).rows[0]
      .allowed,
    false,
  );
  await assert.rejects(db.query("delete from companion_chat_usage"));
  await asUser(bob);
  assert.equal(
    (await db.query("select reserve_companion_chat() as allowed")).rows[0]
      .allowed,
    true,
  );
  await db.exec("reset role");
  await db.query(
    "update companion_chat_usage set created_at=now()-interval '2 minutes' where user_id=$1",
    [alice],
  );
  await asUser(alice);
  for (let batch = 0; batch < 15; batch++) {
    for (let i = 0; i < 5; i++)
      assert.equal(
        (await db.query("select reserve_companion_chat() as allowed")).rows[0]
          .allowed,
        true,
      );
    await db.exec("reset role");
    await db.query(
      "update companion_chat_usage set created_at=now()-interval '2 minutes' where user_id=$1",
      [alice],
    );
    await asUser(alice);
  }
  assert.equal(
    (await db.query("select reserve_companion_chat() as allowed")).rows[0]
      .allowed,
    false,
  );
});
test("anonymous sessions cannot read data or reserve paid chat calls", async () => {
  await db.exec("reset role; set role anon");
  await assert.rejects(db.query("select reserve_companion_chat()"));
  // Supabase may grant SELECT to anon by default, but RLS still returns no rows.
  await db.exec(
    "reset role; grant select on companion_buddies to anon; set role anon",
  );
  assert.equal(
    (await db.query("select * from companion_buddies")).rows.length,
    0,
  );
});
test("image jobs are isolated, deduplicated and limited across all buddies", async () => {
  await asUser(bob);
  const job = "33333333-3333-4333-8333-333333333333";
  assert.equal((await db.query("select claim_character_art($1,$2) as status", [buddy, job])).rows[0].status, "missing");
  await asUser(alice);
  assert.equal((await db.query("select claim_character_art($1,$2) as status", [buddy, job])).rows[0].status, "claimed");
  assert.equal((await db.query("select claim_character_art($1,$2) as status", [buddy, job])).rows[0].status, "busy");
  for (let i = 0; i < 2; i++) {
    await db.query("update companion_buddies set art_status='failed' where id=$1", [buddy]);
    assert.equal((await db.query("select claim_character_art($1,$2) as status", [buddy, job])).rows[0].status, "claimed");
  }
  await db.query("update companion_buddies set art_status='failed' where id=$1", [buddy]);
  assert.equal((await db.query("select claim_character_art($1,$2) as status", [buddy, job])).rows[0].status, "limit");
  await assert.rejects(db.query("delete from companion_private.image_usage"));
  await assert.rejects(db.query("update companion_buddies set art_path=$1 where id=$2", [`${bob}/stolen.png`, buddy]));
  await db.query("update companion_buddies set art_path=$1,art_status='ready' where id=$2", [`${alice}/generated.png`, buddy]);
  assert.equal((await db.query("select claim_character_art($1,$2) as status", [buddy, job])).rows[0].status, "ready");
  await db.exec("reset role; set role anon");
  await assert.rejects(db.query("select claim_character_art($1,$2)", [buddy, job]));
});
