export const INVITE_CODE = "lzm-max";

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

export function cleanName(name) {
  return String(name || "").trim().replace(/\s+/g, " ").slice(0, 20);
}

export function validPassword(password) {
  return /^\d{6}$/.test(String(password || ""));
}

export function now() {
  return new Date().toISOString();
}

export function deviceTypeFromRequest(request, providedType = "") {
  if (providedType === "移动端" || providedType === "电脑端") return providedType;
  const ua = request.headers.get("user-agent") || "";
  return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ? "移动端" : "电脑端";
}

export async function requireUser(env, username, password) {
  const user = await env.DB.prepare("SELECT username, password FROM users WHERE username = ?")
    .bind(username)
    .first();
  if (!user || user.password !== password) return null;
  return user;
}
