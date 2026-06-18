import { cleanName, deviceTypeFromRequest, json, now, readJson } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  const body = await readJson(request);
  const username = cleanName(body.username);
  const deviceId = String(body.deviceId || "");
  const gameKey = String(body.gameKey || "");
  const gameName = String(body.gameName || gameKey);
  const seconds = Math.max(0, Number(body.playSeconds) || 0);
  const score = body.score === null || body.score === undefined ? null : Number(body.score) || 0;
  const result = String(body.result || "完成");
  const deviceType = deviceTypeFromRequest(request, body.deviceType);
  const deviceName = String(body.deviceName || `${deviceType}-${deviceId.slice(-6)}`);

  if (!username || !deviceId || !gameKey) return json({ ok: false, error: "缺少记录信息。" }, 400);

  const timestamp = now();
  await env.DB.prepare(`
    INSERT INTO devices (id, username, name, type, first_seen, last_seen, games, total_seconds, last_game, last_result)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      username = excluded.username,
      name = excluded.name,
      type = excluded.type,
      last_seen = excluded.last_seen,
      games = games + 1,
      total_seconds = total_seconds + excluded.total_seconds,
      last_game = excluded.last_game,
      last_result = excluded.last_result
  `).bind(deviceId, username, deviceName, deviceType, timestamp, timestamp, seconds, gameName, result).run();

  await env.DB.prepare(`
    INSERT INTO game_logs (username, device_id, device_name, device_type, game_key, game_name, play_seconds, score, result, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(username, deviceId, deviceName, deviceType, gameKey, gameName, seconds, score, result, timestamp).run();

  return json({ ok: true });
}
