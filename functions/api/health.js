import { json } from "./_utils.js";

export async function onRequestGet({ env }) {
  try {
    const users = await env.DB.prepare("SELECT COUNT(*) AS total FROM users").first();
    const devices = await env.DB.prepare("SELECT COUNT(*) AS total FROM devices").first();
    const logs = await env.DB.prepare("SELECT COUNT(*) AS total FROM game_logs").first();

    return json({
      ok: true,
      database: "connected",
      users: users?.total ?? 0,
      devices: devices?.total ?? 0,
      gameLogs: logs?.total ?? 0
    });
  } catch (error) {
    return json({
      ok: false,
      database: "error",
      error: error?.message || "D1 check failed."
    }, 500);
  }
}
