import { cleanName, json, now, readJson } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  const body = await readJson(request);
  const username = cleanName(body.username);
  const deviceId = String(body.deviceId || "");

  if (!username || !deviceId) {
    return json({ ok: false, error: "Missing user or device." }, 400);
  }

  const session = await env.DB.prepare(`
    SELECT users.username
    FROM users
    INNER JOIN devices ON devices.username = users.username
    WHERE users.username = ? AND devices.id = ?
  `).bind(username, deviceId).first();

  if (!session) {
    return json({ ok: false, error: "Session expired." }, 401);
  }

  const timestamp = now();
  await env.DB.prepare("UPDATE users SET last_seen = ? WHERE username = ?")
    .bind(timestamp, username)
    .run();
  await env.DB.prepare("UPDATE devices SET last_seen = ? WHERE id = ? AND username = ?")
    .bind(timestamp, deviceId, username)
    .run();

  return json({ ok: true, username });
}
