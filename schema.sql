CREATE TABLE IF NOT EXISTS users (
  username TEXT PRIMARY KEY,
  password TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_seen TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS devices (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  first_seen TEXT NOT NULL,
  last_seen TEXT NOT NULL,
  games INTEGER NOT NULL DEFAULT 0,
  total_seconds INTEGER NOT NULL DEFAULT 0,
  last_game TEXT NOT NULL DEFAULT '未开始',
  last_result TEXT NOT NULL DEFAULT '未开始'
);

CREATE TABLE IF NOT EXISTS game_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  device_id TEXT NOT NULL,
  device_name TEXT NOT NULL,
  device_type TEXT NOT NULL,
  game_key TEXT NOT NULL,
  game_name TEXT NOT NULL,
  play_seconds INTEGER NOT NULL DEFAULT 0,
  score INTEGER,
  result TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_game_logs_username ON game_logs(username);
CREATE INDEX IF NOT EXISTS idx_game_logs_game_key ON game_logs(game_key);
CREATE INDEX IF NOT EXISTS idx_devices_username ON devices(username);
