import { SectionList, StyleSheet, Text, useColorScheme, View } from "react-native";
import Colors from "@/constants/Colors";
import { BorderRadius, DarkShadows, Shadows, Spacing, Typography } from "@/constants/Design";
import type { Task } from "@/db/schema";

interface TaskListProps {
	tasks: Task[];
}

interface SectionData {
	title: string;
	data: Task[];
}

function formatDate(timestamp: number): string {
	const date = new Date(timestamp);
	const today = new Date();
	const yesterday = new Date(today);
	yesterday.setDate(yesterday.getDate() - 1);

	// Reset time parts for comparison
	const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
	const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
	const yesterdayOnly = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());

	if (dateOnly.getTime() === todayOnly.getTime()) {
		return "Today";
	}
	if (dateOnly.getTime() === yesterdayOnly.getTime()) {
		return "Yesterday";
	}

	// Format as "Jan 10" or "Jan 10, 2024" if not current year
	const options: Intl.DateTimeFormatOptions = {
		month: "short",
		day: "numeric",
	};

	if (date.getFullYear() !== today.getFullYear()) {
		options.year = "numeric";
	}

	return date.toLocaleDateString(undefined, options);
}

function groupTasksByDate(tasks: Task[]): SectionData[] {
	const groups = new Map<string, Task[]>();

	for (const task of tasks) {
		if (!task.actioned_at) continue;

		const date = new Date(task.actioned_at);
		const dateKey = new Date(
			date.getFullYear(),
			date.getMonth(),
			date.getDate(),
		).getTime();

		const dateStr = formatDate(dateKey);

		if (!groups.has(dateStr)) {
			groups.set(dateStr, []);
		}
		groups.get(dateStr)?.push(task);
	}

	// Convert to array and sort by most recent first
	const sections: SectionData[] = [];
	const sortedKeys = Array.from(groups.keys());

	for (const key of sortedKeys) {
		const tasksForDate = groups.get(key) || [];
		sections.push({
			title: key,
			data: tasksForDate,
		});
	}

	return sections;
}

export function TaskList({ tasks }: TaskListProps) {
	const colorScheme = useColorScheme();
	const colors = Colors[colorScheme ?? "light"];
	const shadows = colorScheme === "dark" ? DarkShadows : Shadows;

	const sections = groupTasksByDate(tasks);

	if (tasks.length === 0) {
		return (
			<View style={styles.emptyContainer}>
				<Text style={[styles.emptyText, { color: colors.textSecondary }]}>
					No completed tasks yet
				</Text>
				<Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
					Tasks you action will appear here
				</Text>
			</View>
		);
	}

	return (
		<SectionList
			sections={sections}
			keyExtractor={(item) => item.id.toString()}
			renderSectionHeader={({ section: { title } }) => (
				<View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
					<Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
				</View>
			)}
			renderItem={({ item }) => (
				<View
					style={[
						styles.taskItem,
						{ backgroundColor: colors.cardSurface },
						shadows.card,
					]}
				>
					<Text style={[styles.taskText, { color: colors.text }]}>{item.text}</Text>
				</View>
			)}
			contentContainerStyle={styles.listContent}
			stickySectionHeadersEnabled={false}
		/>
	);
}

const styles = StyleSheet.create({
	listContent: {
		padding: Spacing.md,
		paddingBottom: Spacing.xxl,
	},
	sectionHeader: {
		paddingVertical: Spacing.md,
		paddingHorizontal: Spacing.xs,
		marginTop: Spacing.md,
	},
	sectionTitle: {
		...Typography.heading,
		fontSize: 20,
	},
	taskItem: {
		borderRadius: BorderRadius.card,
		paddingVertical: Spacing.md,
		paddingHorizontal: Spacing.lg,
		marginBottom: Spacing.md,
	},
	taskText: {
		...Typography.taskText,
	},
	emptyContainer: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: Spacing.xl,
	},
	emptyText: {
		...Typography.heading,
		marginBottom: Spacing.sm,
	},
	emptySubtext: {
		...Typography.body,
	},
});
