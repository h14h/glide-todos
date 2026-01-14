import type { SQLiteDatabase } from "expo-sqlite";
import type { Task, TaskCreate } from "./schema";

// Get all active (non-deleted) tasks
export async function getAllActiveTasks(db: SQLiteDatabase): Promise<Task[]> {
	const result = await db.getAllAsync<Task>(
		"SELECT * FROM tasks WHERE deleted_at IS NULL ORDER BY created_at ASC",
	);
	return result;
}

// Get undotted tasks for scanning phase (oldest first)
export async function getUndottedTasks(db: SQLiteDatabase): Promise<Task[]> {
	const result = await db.getAllAsync<Task>(
		"SELECT * FROM tasks WHERE deleted_at IS NULL AND dotted_at IS NULL AND actioned_at IS NULL ORDER BY created_at ASC",
	);
	return result;
}

// Get dotted tasks for actioning phase (newest dotted first)
export async function getDottedTasks(db: SQLiteDatabase): Promise<Task[]> {
	const result = await db.getAllAsync<Task>(
		"SELECT * FROM tasks WHERE deleted_at IS NULL AND dotted_at IS NOT NULL AND actioned_at IS NULL ORDER BY dotted_at DESC",
	);
	return result;
}

// Get actioned tasks grouped by date
export async function getActionedTasksByDate(
	db: SQLiteDatabase,
): Promise<Task[]> {
	const result = await db.getAllAsync<Task>(
		"SELECT * FROM tasks WHERE deleted_at IS NULL AND actioned_at IS NOT NULL ORDER BY actioned_at DESC",
	);
	return result;
}

// Create a new task
export async function createTask(
	db: SQLiteDatabase,
	taskData: TaskCreate,
): Promise<number> {
	const now = Date.now();
	const result = await db.runAsync(
		"INSERT INTO tasks (text, created_at) VALUES (?, ?)",
		taskData.text,
		now,
	);
	return result.lastInsertRowId;
}

// Dot a task (mark as zero resistance)
export async function dotTask(
	db: SQLiteDatabase,
	taskId: number,
): Promise<void> {
	const now = Date.now();
	await db.runAsync(
		"UPDATE tasks SET dotted_at = ? WHERE id = ?",
		now,
		taskId,
	);
}

// Action a task (mark as completed)
export async function actionTask(
	db: SQLiteDatabase,
	taskId: number,
): Promise<void> {
	const now = Date.now();
	await db.runAsync(
		"UPDATE tasks SET actioned_at = ? WHERE id = ?",
		now,
		taskId,
	);
}

// Soft delete a task
export async function deleteTask(
	db: SQLiteDatabase,
	taskId: number,
): Promise<void> {
	const now = Date.now();
	await db.runAsync(
		"UPDATE tasks SET deleted_at = ? WHERE id = ?",
		now,
		taskId,
	);
}

// Get a single task by ID
export async function getTaskById(
	db: SQLiteDatabase,
	taskId: number,
): Promise<Task | null> {
	const result = await db.getFirstAsync<Task>(
		"SELECT * FROM tasks WHERE id = ? AND deleted_at IS NULL",
		taskId,
	);
	return result || null;
}
