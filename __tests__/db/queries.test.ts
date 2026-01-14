import * as SQLite from "expo-sqlite";
import * as queries from "@/db/queries";
import { SCHEMA } from "@/db/schema";

describe("Database queries", () => {
	let db: SQLite.SQLiteDatabase;

	beforeEach(async () => {
		// Create in-memory database for each test
		db = await SQLite.openDatabaseAsync(":memory:");
		await db.execAsync(SCHEMA);
	});

	afterEach(async () => {
		await db.closeAsync();
	});

	describe("createTask", () => {
		it("should create a new task", async () => {
			const taskId = await queries.createTask(db, { text: "Buy groceries" });

			expect(taskId).toBeDefined();
			expect(typeof taskId).toBe("number");

			const task = await queries.getTaskById(db, taskId);
			expect(task).toBeDefined();
			expect(task?.text).toBe("Buy groceries");
			expect(task?.created_at).toBeDefined();
			expect(task?.dotted_at).toBeNull();
			expect(task?.actioned_at).toBeNull();
		});
	});

	describe("dotTask", () => {
		it("should dot a task and include it in dotted tasks list", async () => {
			// Create a task
			const taskId = await queries.createTask(db, { text: "Buy groceries" });

			// Verify it's not in dotted tasks
			const dottedBefore = await queries.getDottedTasks(db);
			expect(dottedBefore).toHaveLength(0);

			// Dot the task
			await queries.dotTask(db, taskId);

			// Verify it appears in dotted tasks
			const dottedAfter = await queries.getDottedTasks(db);
			expect(dottedAfter).toHaveLength(1);
			expect(dottedAfter[0].id).toBe(taskId);
			expect(dottedAfter[0].dotted_at).toBeTruthy();

			// Verify it's not in undotted tasks anymore
			const undotted = await queries.getUndottedTasks(db);
			expect(undotted).toHaveLength(0);
		});
	});

	describe("actionTask", () => {
		it("should action a task and include it in actioned tasks list", async () => {
			// Create and dot a task
			const taskId = await queries.createTask(db, { text: "Buy groceries" });
			await queries.dotTask(db, taskId);

			// Verify it's in dotted tasks
			const dottedBefore = await queries.getDottedTasks(db);
			expect(dottedBefore).toHaveLength(1);

			// Action the task
			await queries.actionTask(db, taskId);

			// Verify it's not in dotted tasks anymore
			const dottedAfter = await queries.getDottedTasks(db);
			expect(dottedAfter).toHaveLength(0);

			// Verify it appears in actioned tasks
			const actioned = await queries.getActionedTasksByDate(db);
			expect(actioned).toHaveLength(1);
			expect(actioned[0].id).toBe(taskId);
			expect(actioned[0].actioned_at).toBeTruthy();
		});
	});

	describe("getUndottedTasks", () => {
		it("should return tasks in order of creation (oldest first)", async () => {
			const task1 = await queries.createTask(db, { text: "Task 1" });
			await new Promise((resolve) => setTimeout(resolve, 10));
			const task2 = await queries.createTask(db, { text: "Task 2" });
			await new Promise((resolve) => setTimeout(resolve, 10));
			const task3 = await queries.createTask(db, { text: "Task 3" });

			const undotted = await queries.getUndottedTasks(db);

			expect(undotted).toHaveLength(3);
			expect(undotted[0].id).toBe(task1);
			expect(undotted[1].id).toBe(task2);
			expect(undotted[2].id).toBe(task3);
		});
	});

	describe("getDottedTasks", () => {
		it("should return dotted tasks in reverse order (newest dotted first)", async () => {
			const task1 = await queries.createTask(db, { text: "Task 1" });
			const task2 = await queries.createTask(db, { text: "Task 2" });
			const task3 = await queries.createTask(db, { text: "Task 3" });

			// Dot tasks in order
			await queries.dotTask(db, task1);
			await new Promise((resolve) => setTimeout(resolve, 10));
			await queries.dotTask(db, task2);
			await new Promise((resolve) => setTimeout(resolve, 10));
			await queries.dotTask(db, task3);

			const dotted = await queries.getDottedTasks(db);

			expect(dotted).toHaveLength(3);
			// Most recently dotted should be first
			expect(dotted[0].id).toBe(task3);
			expect(dotted[1].id).toBe(task2);
			expect(dotted[2].id).toBe(task1);
		});
	});

	describe("deleteTask", () => {
		it("should soft delete a task", async () => {
			const taskId = await queries.createTask(db, { text: "Buy groceries" });

			// Verify task exists
			const activeBefore = await queries.getAllActiveTasks(db);
			expect(activeBefore).toHaveLength(1);

			// Delete the task
			await queries.deleteTask(db, taskId);

			// Verify task is no longer in active tasks
			const activeAfter = await queries.getAllActiveTasks(db);
			expect(activeAfter).toHaveLength(0);

			// Verify task still exists in database with deleted_at set
			const task = await db.getFirstAsync<{
				id: number;
				deleted_at: number | null;
			}>("SELECT id, deleted_at FROM tasks WHERE id = ?", taskId);

			expect(task).toBeDefined();
			expect(task?.deleted_at).toBeTruthy();
		});
	});
});
