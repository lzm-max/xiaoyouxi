import { cleanName, json, now, readJson, requireUser, validPassword } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  const body = await readJson(request);
  const username = cleanName(body.username);
  const password = String(body.password || "");

  if (!username) return json({ ok: false, error: "请输入用户名。" }, 400);
  if (!validPassword(password)) return json({ ok: false, error: "必须输入6位数" }, 400);

  const user = await requireUser(env, username, password);
  if (!user) return json({ ok: false, error: "用户名或密码错误。" }, 401);

  await env.DB.prepare("UPDATE users SET last_seen = ? WHERE username = ?").bind(now(), username).run();
  return json({ ok: true, username });
}
