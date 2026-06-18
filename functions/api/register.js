import { INVITE_CODE, cleanName, deviceTypeFromRequest, json, now, readJson, validPassword } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  const body = await readJson(request);
  const username = cleanName(body.username);
  const password = String(body.password || "");
  const invite = String(body.invite || "");
  const deviceId = String(body.deviceId || "");
  const deviceType = deviceTypeFromRequest(request, body.deviceType);
  const deviceName = String(body.deviceName || `${deviceType}-${deviceId.slice(-6)}`);

  if (!username) return json({ ok: false, error: "请输入用户名。" }, 400);
  if (!validPassword(password)) return json({ ok: false, error: "必须输入6位数" }, 400);
  if (!invite) return json({ ok: false, error: "请输入邀请码。" }, 400);
  if (invite !== INVITE_CODE) return json({ ok: false, error: "邀请码不正确。" }, 403);

  const existing = await env.DB.prepare("SELECT username FROM users WHERE username = ?").bind(username).first();
  if (existing) return json({ ok: false, error: "换一个用户名试试吧" }, 409);

  const timestamp = now();
  await env.DB.prepare("INSERT INTO users (username, password, created_at, last_seen) VALUES (?, ?, ?, ?)")
    .bind(username, password, timestamp, timestamp)
    .run();

  if (deviceId) {
    await env.DB.prepare(`
      INSERT INTO devices (id, username, name, type, first_seen, last_seen)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        username = excluded.username,
        name = excluded.name,
        type = excluded.type,
        last_seen = excluded.last_seen
    `).bind(deviceId, username, deviceName, deviceType, timestamp, timestamp).run();
  }

  return json({ ok: true, username, deviceBound: Boolean(deviceId) });
}
