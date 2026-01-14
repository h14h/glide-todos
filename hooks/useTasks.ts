import { useCallback, useEffect, useState } from "react";
import * as queries from "@/db/queries";
import type { Task, TaskCreate } from "@/db/schema";
import { useDatabase } from "./useDatabase";

export function useTasks() {
	const { db, isLoading: dbLoading } = useDatabase();
	const [tasks, setTasks] = useState<Task[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	const refreshTasks = useCallback(async () => {
		if (!db) return;
		try {
			const allTasks = await queries.getAllActiveTasks(db);
			setTasks(allTasks);
		} catch (error) {
			console.error("Error fetching tasks:", error);
		} finally {
			setIsLoading(false);
		}
	}, [db]);

	useEffect(() => {
		refreshTasks();
	}, [refreshTasks]);

	const createTask = useCallback(
		async (taskData: TaskCreate) => {
			if (!db) return;
			const id = await queries.createTask(db, taskData);
			await refreshTasks();
			return id;
		},
		[db, refreshTasks],
	);

	const dotTask = useCallback(
		async (taskId: number) => {
			if (!db) return;
			await queries.dotTask(db, taskId);
			await refreshTasks();
		},
		[db, refreshTasks],
	);

	const actionTask = useCallback(
		async (taskId: number) => {
			if (!db) return;
			await queries.actionTask(db, taskId);
			await refreshTasks();
		},
		[db, refreshTasks],
	);

	const deleteTask = useCallback(
		async (taskId: number) => {
			if (!db) return;
			await queries.deleteTask(db, taskId);
			await refreshTasks();
		},
		[db, refreshTasks],
	);

	return {
		tasks,
		isLoading: dbLoading || isLoading,
		createTask,
		dotTask,
		actionTask,
		deleteTask,
		refreshTasks,
	};
}

export function useUndottedTasks() {
	const { db, isLoading: dbLoading } = useDatabase();
	const [tasks, setTasks] = useState<Task[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	const refreshTasks = useCallback(async () => {
		if (!db) return;
		try {
			const undottedTasks = await queries.getUndottedTasks(db);
			setTasks(undottedTasks);
		} catch (error) {
			console.error("Error fetching undotted tasks:", error);
		} finally {
			setIsLoading(false);
		}
	}, [db]);

	useEffect(() => {
		refreshTasks();
	}, [refreshTasks]);

	return {
		tasks,
		isLoading: dbLoading || isLoading,
		refreshTasks,
	};
}

export function useDottedTasks() {
	const { db, isLoading: dbLoading } = useDatabase();
	const [tasks, setTasks] = useState<Task[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	const refreshTasks = useCallback(async () => {
		if (!db) return;
		try {
			const dottedTasks = await queries.getDottedTasks(db);
			setTasks(dottedTasks);
		} catch (error) {
			console.error("Error fetching dotted tasks:", error);
		} finally {
			setIsLoading(false);
		}
	}, [db]);

	useEffect(() => {
		refreshTasks();
	}, [refreshTasks]);

	return {
		tasks,
		isLoading: dbLoading || isLoading,
		refreshTasks,
	};
}

export function useActionedTasks() {
	const { db, isLoading: dbLoading } = useDatabase();
	const [tasks, setTasks] = useState<Task[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	const refreshTasks = useCallback(async () => {
		if (!db) return;
		try {
			const actionedTasks = await queries.getActionedTasksByDate(db);
			setTasks(actionedTasks);
		} catch (error) {
			console.error("Error fetching actioned tasks:", error);
		} finally {
			setIsLoading(false);
		}
	}, [db]);

	useEffect(() => {
		refreshTasks();
	}, [refreshTasks]);

	return {
		tasks,
		isLoading: dbLoading || isLoading,
		refreshTasks,
	};
}
