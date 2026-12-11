// CI-only regression: migrate an already populated schema without losing
// notifications or weakening the notification allowlist.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import pg from "pg";

const url = new URL(process.env.DATABASE_URL || "invalid:");
if (process.env.CI !== "true" ||
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    !["127.0.0.1", "localhost"].includes(url.hostname) ||
    url.pathname !== "/tokea_ci") {
  throw Error("Migration replay regression requires the isolated CI database.");
}
const db = new pg.Client({ connectionString: url.toString() });
const userId = randomUUID(), noticeId = randomUUID();
await db.connect();
try {
  await db.query("INSERT INTO users(id, display_name) VALUES ($1, 'Synthetic migration fixture')", [userId]);
  await db.query(
    "INSERT INTO notifications(id, recipient_user_id, kind, title, body, app_route) VALUES ($1, $2, 'age_verification_required', 'Synthetic reminder', 'Synthetic fixture', '/profile')",
    [noticeId, userId],
  );
  const run = spawnSync(process.execPath, [fileURLToPath(new URL("./migrate.mjs", import.meta.url))], {
    env: process.env, stdio: "inherit", timeout: 60_000,
  });
  if (run.error) throw run.error;
  assert.equal(run.status, 0, "Migrations must replay successfully on a populated schema");
  const notice = await db.query("SELECT kind, title, body, recipient_user_id FROM notifications WHERE id=$1", [noticeId]);
  assert.deepEqual(notice.rows, [{kind:"age_verification_required",title:"Synthetic reminder",body:"Synthetic fixture",recipient_user_id:userId}]);
  const audit = await db.query("SELECT to_regclass('public.review_audit_events') AS table_name");
  assert.equal(audit.rows[0].table_name, "review_audit_events");
  await assert.rejects(db.query(
    "INSERT INTO notifications(recipient_user_id, kind, title, body, app_route) VALUES ($1, 'invalid_migration_test_kind', 'Synthetic', 'Synthetic', '/profile')",
    [userId],
  ), {code:"23514", constraint:"notifications_kind_check"});
  console.log("PASS: migration replay preserves existing age reminder, audit schema and notification constraint.");
} finally {
  try { await db.query("DELETE FROM users WHERE id=$1", [userId]); }
  finally { await db.end(); }
}
