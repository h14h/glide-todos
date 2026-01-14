// Mock implementation of expo-sqlite for testing
import BetterSqlite3 from "better-sqlite3";

class MockSQLiteDatabase {
	private db: BetterSqlite3.Database | null = null;

	constructor(db: BetterSqlite3.Database) {
		this.db = db;
	}

	async execAsync(source: string): Promise<void> {
		if (!this.db) throw new Error("Database not initialized");
		this.db.exec(source);
	}

	async runAsync(
		source: string,
		...params: any[]
	): Promise<{ lastInsertRowId: number; changes: number }> {
		if (!this.db) throw new Error("Database not initialized");
		const info = this.db.prepare(source).run(...params);
		return {
			lastInsertRowId: Number(info.lastInsertRowid),
			changes: info.changes,
		};
	}

	async getFirstAsync<T>(source: string, ...params: any[]): Promise<T | null> {
		if (!this.db) throw new Error("Database not initialized");
		const result = this.db.prepare(source).get(...params);
		return (result as T) || null;
	}

	async getAllAsync<T>(source: string, ...params: any[]): Promise<T[]> {
		if (!this.db) throw new Error("Database not initialized");
		const results = this.db.prepare(source).all(...params);
		return results as T[];
	}

	async closeAsync(): Promise<void> {
		if (this.db) {
			this.db.close();
			this.db = null;
		}
	}
}

export async function openDatabaseAsync(
	databaseName: string,
): Promise<MockSQLiteDatabase> {
	// Use in-memory database for tests (":memory:")
	const db = new BetterSqlite3(":memory:");
	return new MockSQLiteDatabase(db);
}

export type SQLiteDatabase = MockSQLiteDatabase;
