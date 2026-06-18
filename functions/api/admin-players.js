import { json } from "./_utils.js";

export async function onRequestGet({ env }) {
  const users = await env.DB.prepare(`
    SELECT username, created_at, last_seen
    FROM users
    ORDER BY last_seen DESC
  `).all();

  const devices = await env.DB.prepare(`
    SELECT username, id, name, type, first_seen, last_seen, games, total_seconds, last_game, last_result
    FROM devices
    ORDER BY last_seen DESC
  `).all();

  const logs = await env.DB.prepare(`
    SELECT username, game_name, SUM(play_seconds) AS total_seconds, COUNT(*) AS games, MAX(score) AS best_score
    FROM game_logs
    GROUP BY username, game_name
  `).all();

  return json({
    ok: true,
    users: users.results || [],
    devices: devices.results || [],
    gameSummary: logs.results || []
  });
}
