import { cleanName, json, readJson } from "./_utils.js";

const ADMIN_PASSWORD = "20170426lzm";

export async function onRequestPost({ request, env }) {
  const body = await readJson(request);
  const username = cleanName(body.username);
  const adminPassword = String(body.adminPassword || "");

  if (adminPassword !== ADMIN_PASSWORD) {
    return json({ ok: false, error: "管理员密码错误。" }, 403);
  }

  if (!username) {
    return json({ ok: false, error: "缺少用户名。" }, 400);
  }

  await env.DB.prepare("DELETE FROM game_logs WHERE username = ?").bind(username).run();
  await env.DB.prepare("DELETE FROM devices WHERE username = ?").bind(username).run();
  await env.DB.prepare("DELETE FROM users WHERE username = ?").bind(username).run();

  return json({ ok: true });
}
