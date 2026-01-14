import * as SQLite from "expo-sqlite";
import * as queries from "@/db/queries";
import { SCHEMA } from "@/db/schema";

describe("Zero Resistance Scan workflow", () => {
	let db: SQLite.SQLiteDatabase;

	beforeEach(async () => {
		db = await SQLite.openDatabaseAsync(":memory:");
		await db.execAsync(SCHEMA);
	});

	afterEach(async () => {
		await db.closeAsync();
	});

	it("should complete full scan and actioning cycle", async () => {
		// Create multiple tasks
		const task1 = await queries.createTask(db, { text: "Task 1" });
		await new Promise((resolve) => setTimeout(resolve, 10));
		const task2 = await queries.createTask(db, { text: "Task 2" });
		await new Promise((resolve) => setTimeout(resolve, 10));
		const task3 = await queries.createTask(db, { text: "Task 3" });

		// Get undotted tasks (should be all 3, oldest first)
		const undotted = await queries.getUndottedTasks(db);
		expect(undotted).toHaveLength(3);
		expect(undotted[0].id).toBe(task1);
		expect(undotted[1].id).toBe(task2);
		expect(undotted[2].id).toBe(task3);

		// Dot some tasks (simulate right swipe)
		await queries.dotTask(db, task1);
		await new Promise((resolve) => setTimeout(resolve, 10));
		await queries.dotTask(db, task3);
		// task2 is skipped (left swipe)

		// Get dotted tasks for actioning (newest dotted first)
		const dotted = await queries.getDottedTasks(db);
		expect(dotted).toHaveLength(2);
		expect(dotted[0].id).toBe(task3); // Most recently dotted
		expect(dotted[1].id).toBe(task1);

		// Action the dotted tasks
		await queries.actionTask(db, task3);
		await queries.actionTask(db, task1);

		// Verify no more dotted tasks
		const dottedAfter = await queries.getDottedTasks(db);
		expect(dottedAfter).toHaveLength(0);

		// Verify tasks appear in history
		const actioned = await queries.getActionedTasksByDate(db);
		expect(actioned.length).toBeGreaterThan(0);
		expect(actioned).toHaveLength(2);

		// Verify task2 is still undotted
		const undottedAfter = await queries.getUndottedTasks(db);
		expect(undottedAfter).toHaveLength(1);
		expect(undottedAfter[0].id).toBe(task2);
	});

	it("should handle scanning with all tasks having zero resistance", async () => {
		// Create tasks
		const task1 = await queries.createTask(db, { text: "Task 1" });
		const task2 = await queries.createTask(db, { text: "Task 2" });

		// Dot all tasks
		await queries.dotTask(db, task1);
		await new Promise((resolve) => setTimeout(resolve, 10));
		await queries.dotTask(db, task2);

		// Should have no undotted tasks
		const undotted = await queries.getUndottedTasks(db);
		expect(undotted).toHaveLength(0);

		// Should have all dotted tasks
		const dotted = await queries.getDottedTasks(db);
		expect(dotted).toHaveLength(2);
	});

	it("should handle scanning with all tasks having resistance", async () => {
		// Create tasks
		await queries.createTask(db, { text: "Task 1" });
		await queries.createTask(db, { text: "Task 2" });

		// Don't dot any tasks (all have resistance)

		// Should have all undotted tasks
		const undotted = await queries.getUndottedTasks(db);
		expect(undotted).toHaveLength(2);

		// Should have no dotted tasks
		const dotted = await queries.getDottedTasks(db);
		expect(dotted).toHaveLength(0);
	});

	it("should support rescanning after partial actioning", async () => {
		// Create and dot tasks
		const task1 = await queries.createTask(db, { text: "Task 1" });
		const task2 = await queries.createTask(db, { text: "Task 2" });
		const task3 = await queries.createTask(db, { text: "Task 3" });

		await queries.dotTask(db, task1);
		await queries.dotTask(db, task2);
		// task3 not dotted

		// Action only task1
		await queries.actionTask(db, task1);

		// task2 should still be dotted
		const dotted = await queries.getDottedTasks(db);
		expect(dotted).toHaveLength(1);
		expect(dotted[0].id).toBe(task2);

		// task3 should still be undotted
		const undotted = await queries.getUndottedTasks(db);
		expect(undotted).toHaveLength(1);
		expect(undotted[0].id).toBe(task3);

		// Can scan again with task3
		await queries.dotTask(db, task3);

		const dottedAfter = await queries.getDottedTasks(db);
		expect(dottedAfter).toHaveLength(2);
	});
});
