import FontAwesome from "@expo/vector-icons/FontAwesome";
import { SectionList, StyleSheet, Text, useColorScheme, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import Colors from "@/constants/Colors";
import {
	BorderRadius,
	DarkShadows,
	Dimensions,
	Shadows,
	Spacing,
	Typography,
} from "@/constants/Design";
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

	const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
	const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
	const yesterdayOnly = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());

	if (dateOnly.getTime() === todayOnly.getTime()) {
		return "Today";
	}
	if (dateOnly.getTime() === yesterdayOnly.getTime()) {
		return "Yesterday";
	}

	const options: Intl.DateTimeFormatOptions = {
		month: "short",
		day: "numeric",
	};

	if (date.getFullYear() !== today.getFullYear()) {
		options.year = "numeric";
	}

	return date.toLocaleDateString(undefined, options);
}

function formatTime(timestamp: number): string {
	const date = new Date(timestamp);
	return date.toLocaleTimeString(undefined, {
		hour: "numeric",
		minute: "2-digit",
	});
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
				<Animated.View
					entering={FadeInDown.duration(400).delay(100)}
					style={[styles.emptyIconContainer, { backgroundColor: colors.backgroundSubtle }]}
				>
					<FontAwesome
						name="check-circle"
						size={Dimensions.emptyStateIconSize}
						color={colors.border}
					/>
				</Animated.View>
				<Animated.Text
					entering={FadeInDown.duration(400).delay(200)}
					style={[styles.emptyText, { color: colors.text }]}
				>
					No completed tasks yet
				</Animated.Text>
				<Animated.Text
					entering={FadeInDown.duration(400).delay(300)}
					style={[styles.emptySubtext, { color: colors.textSecondary }]}
				>
					Tasks you action will appear here,{"\n"}organized by date
				</Animated.Text>
			</View>
		);
	}

	return (
		<SectionList
			sections={sections}
			keyExtractor={(item) => item.id.toString()}
			renderSectionHeader={({ section: { title } }) => (
				<View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
					<View style={[styles.sectionTitleContainer, { borderBottomColor: colors.border }]}>
						<Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
						<View style={[styles.sectionLine, { backgroundColor: colors.border }]} />
					</View>
				</View>
			)}
			renderItem={({ item, index }) => (
				<Animated.View
					entering={FadeInDown.duration(300).delay(index * 50)}
					style={[
						styles.taskItem,
						{ backgroundColor: colors.cardSurface, borderColor: colors.border },
						shadows.card,
					]}
				>
					{/* Completed indicator */}
					<View style={[styles.completedIndicator, { backgroundColor: colors.successSubtle }]}>
						<FontAwesome name="check" size={12} color={colors.success} />
					</View>

					{/* Task content */}
					<View style={styles.taskContent}>
						<Text style={[styles.taskText, { color: colors.text }]}>{item.text}</Text>
						{item.actioned_at && (
							<Text style={[styles.taskTime, { color: colors.textTertiary }]}>
								{formatTime(item.actioned_at)}
							</Text>
						)}
					</View>
				</Animated.View>
			)}
			contentContainerStyle={styles.listContent}
			stickySectionHeadersEnabled={false}
			showsVerticalScrollIndicator={false}
		/>
	);
}

const styles = StyleSheet.create({
	listContent: {
		padding: Spacing.md,
		paddingBottom: Spacing.xxxl,
	},
	sectionHeader: {
		paddingTop: Spacing.lg,
		paddingBottom: Spacing.sm,
	},
	sectionTitleContainer: {
		flexDirection: "row",
		alignItems: "center",
		gap: Spacing.md,
	},
	sectionTitle: {
		...Typography.subheading,
	},
	sectionLine: {
		flex: 1,
		height: 1,
	},
	taskItem: {
		flexDirection: "row",
		alignItems: "flex-start",
		borderRadius: BorderRadius.card,
		padding: Spacing.md,
		marginBottom: Spacing.sm,
		borderWidth: 1,
		gap: Spacing.md,
	},
	completedIndicator: {
		width: 28,
		height: 28,
		borderRadius: BorderRadius.full,
		justifyContent: "center",
		alignItems: "center",
		marginTop: 2,
	},
	taskContent: {
		flex: 1,
		gap: Spacing.xs,
	},
	taskText: {
		...Typography.body,
	},
	taskTime: {
		...Typography.caption,
	},
	emptyContainer: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: Spacing.xl,
	},
	emptyIconContainer: {
		width: 120,
		height: 120,
		borderRadius: BorderRadius.full,
		justifyContent: "center",
		alignItems: "center",
		marginBottom: Spacing.lg,
	},
	emptyText: {
		...Typography.heading,
		marginBottom: Spacing.sm,
		textAlign: "center",
	},
	emptySubtext: {
		...Typography.body,
		textAlign: "center",
	},
});
