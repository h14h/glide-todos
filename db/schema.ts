export const DB_NAME = "resistance_zero.db";
export const DB_VERSION = 1;

export const SCHEMA = `
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  dotted_at INTEGER,
  actioned_at INTEGER,
  deleted_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at);
CREATE INDEX IF NOT EXISTS idx_tasks_dotted_at ON tasks(dotted_at);
CREATE INDEX IF NOT EXISTS idx_tasks_actioned_at ON tasks(actioned_at);
`;

export interface Task {
	id: number;
	text: string;
	created_at: number;
	dotted_at: number | null;
	actioned_at: number | null;
	deleted_at: number | null;
}

export interface TaskCreate {
	text: string;
}
