import type { SQLiteDatabase } from "expo-sqlite";
import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import { initializeDatabase } from "@/db/database";

interface DatabaseContextType {
	db: SQLiteDatabase | null;
	isLoading: boolean;
	error: Error | null;
}

const DatabaseContext = createContext<DatabaseContextType>({
	db: null,
	isLoading: true,
	error: null,
});

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
	const [db, setDb] = useState<SQLiteDatabase | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<Error | null>(null);

	useEffect(() => {
		async function init() {
			try {
				const database = await initializeDatabase();
				setDb(database);
			} catch (err) {
				setError(err instanceof Error ? err : new Error("Database init failed"));
			} finally {
				setIsLoading(false);
			}
		}

		init();
	}, []);

	return (
		<DatabaseContext.Provider value={{ db, isLoading, error }}>
			{children}
		</DatabaseContext.Provider>
	);
}

export function useDatabase(): DatabaseContextType {
	const context = useContext(DatabaseContext);
	if (context === undefined) {
		throw new Error("useDatabase must be used within a DatabaseProvider");
	}
	return context;
}
