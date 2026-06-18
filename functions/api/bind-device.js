import { cleanName, deviceTypeFromRequest, json, now, readJson, requireUser, validPassword } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  const body = await readJson(request);
  const username = cleanName(body.username);
  const password = String(body.password || "");
  const deviceId = String(body.deviceId || "");
  const deviceType = deviceTypeFromRequest(request, body.deviceType);
  const deviceName = String(body.deviceName || `${deviceType}-${deviceId.slice(-6)}`);

  if (!username || !deviceId) return json({ ok: false, error: "缺少用户或设备信息。" }, 400);
  if (!validPassword(password)) return json({ ok: false, error: "必须输入6位数" }, 400);
  const user = await requireUser(env, username, password);
  if (!user) return json({ ok: false, error: "用户名或密码错误。" }, 401);

  const timestamp = now();
  await env.DB.prepare(`
    INSERT INTO devices (id, username, name, type, first_seen, last_seen)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      username = excluded.username,
      name = excluded.name,
      type = excluded.type,
      last_seen = excluded.last_seen
  `).bind(deviceId, username, deviceName, deviceType, timestamp, timestamp).run();

  return json({ ok: true, device: { id: deviceId, name: deviceName, type: deviceType } });
}
