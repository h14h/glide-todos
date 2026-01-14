import * as SQLite from "expo-sqlite";
import { DB_NAME, SCHEMA } from "./schema";

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
	if (dbInstance) {
		return dbInstance;
	}

	const db = await SQLite.openDatabaseAsync(DB_NAME);

	// Run schema creation
	await db.execAsync(SCHEMA);

	dbInstance = db;
	return db;
}

export function getDatabase(): SQLite.SQLiteDatabase {
	if (!dbInstance) {
		throw new Error(
			"Database not initialized. Call initializeDatabase() first.",
		);
	}
	return dbInstance;
}

export async function closeDatabase(): Promise<void> {
	if (dbInstance) {
		await dbInstance.closeAsync();
		dbInstance = null;
	}
}
