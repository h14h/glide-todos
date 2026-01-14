import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useColorScheme, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { ActionCard } from "@/components/ActionCard";
import { CreateTaskModal } from "@/components/CreateTaskModal";
import { StartScanButton } from "@/components/StartScanButton";
import { TaskCard } from "@/components/TaskCard";
import Colors from "@/constants/Colors";
import {
	BorderRadius,
	DarkShadows,
	Dimensions,
	SafeArea,
	Shadows,
	Spacing,
	Typography,
} from "@/constants/Design";
import { useDottedTasks, useTasks, useUndottedTasks } from "@/hooks/useTasks";

type WorkflowState = "idle" | "scanning" | "actioning";

export default function HomeScreen() {
	const colorScheme = useColorScheme();
	const colors = Colors[colorScheme ?? "light"];
	const shadows = colorScheme === "dark" ? DarkShadows : Shadows;

	const { createTask, dotTask, actionTask } = useTasks();
	const { tasks: undottedTasks, refreshTasks: refreshUndotted } = useUndottedTasks();
	const { tasks: dottedTasks, refreshTasks: refreshDotted } = useDottedTasks();

	const [workflowState, setWorkflowState] = useState<WorkflowState>("idle");
	const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
	const [modalVisible, setModalVisible] = useState(false);

	// Determine workflow state based on data
	useEffect(() => {
		if (workflowState === "scanning") {
			// Stay in scanning mode until scan is complete
			if (currentTaskIndex >= undottedTasks.length) {
				// Scan complete, transition to actioning if there are dotted tasks
				refreshDotted();
				if (dottedTasks.length > 0) {
					setWorkflowState("actioning");
					setCurrentTaskIndex(0);
				} else {
					setWorkflowState("idle");
				}
			}
		} else if (workflowState === "actioning") {
			// Stay in actioning mode until all dotted tasks are actioned
			if (currentTaskIndex >= dottedTasks.length) {
				setWorkflowState("idle");
				refreshUndotted();
			}
		} else {
			// IDLE state
			if (dottedTasks.length > 0) {
				setWorkflowState("actioning");
				setCurrentTaskIndex(0);
			}
		}
	}, [workflowState, currentTaskIndex, undottedTasks.length, dottedTasks.length, refreshDotted, refreshUndotted]);

	const handleStartScan = () => {
		setCurrentTaskIndex(0);
		setWorkflowState("scanning");
	};

	const handleSwipeLeft = () => {
		// Task has resistance, skip it
		setCurrentTaskIndex((prev) => prev + 1);
	};

	const handleSwipeRight = async () => {
		// Task has zero resistance, dot it
		const task = undottedTasks[currentTaskIndex];
		if (task) {
			await dotTask(task.id);
			await refreshUndotted();
			await refreshDotted();
		}
		// Don't increment index - the array has shrunk and the next task is now at the current index
	};

	const handleAction = async () => {
		const task = dottedTasks[currentTaskIndex];
		if (task) {
			await actionTask(task.id);
			await refreshDotted();
		}
		setCurrentTaskIndex((prev) => prev + 1);
	};

	const handleCreateTask = async (text: string) => {
		await createTask({ text });
		await refreshUndotted();
	};

	const currentTask =
		workflowState === "scanning"
			? undottedTasks[currentTaskIndex]
			: workflowState === "actioning"
			? dottedTasks[currentTaskIndex]
			: null;

	return (
		<View style={[styles.container, { backgroundColor: colors.background }]}>
			<View style={styles.content}>
				{workflowState === "idle" && (
					<Animated.View entering={FadeIn} exiting={FadeOut} style={styles.centered}>
						<StartScanButton
							onPress={handleStartScan}
							taskCount={undottedTasks.length}
						/>
						{undottedTasks.length === 0 && (
							<View style={styles.emptyState}>
								<Text style={[styles.emptyText, { color: colors.textSecondary }]}>
									No tasks yet
								</Text>
								<Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
									Tap the + button to add your first task
								</Text>
							</View>
						)}
					</Animated.View>
				)}

				{workflowState === "scanning" && currentTask && (
					<Animated.View
						key={currentTask.id}
						entering={FadeIn}
						exiting={FadeOut}
						style={styles.cardContainer}
					>
						<TaskCard
							text={currentTask.text}
							onSwipeLeft={handleSwipeLeft}
							onSwipeRight={handleSwipeRight}
						/>
						<Text style={[styles.helpText, { color: colors.textSecondary }]}>
							Swipe right for zero resistance • Swipe left to skip
						</Text>
					</Animated.View>
				)}

				{workflowState === "actioning" && currentTask && (
					<Animated.View
						key={currentTask.id}
						entering={FadeIn}
						exiting={FadeOut}
						style={styles.cardContainer}
					>
						<ActionCard text={currentTask.text} onAction={handleAction} />
					</Animated.View>
				)}
			</View>

			{/* Floating Action Button */}
			<Pressable
				style={[
					styles.fab,
					{ backgroundColor: colors.text },
					shadows.fab,
				]}
				onPress={() => setModalVisible(true)}
			>
				<FontAwesome
					name="plus"
					size={Dimensions.fabIconSize}
					color={colors.cardSurface}
				/>
			</Pressable>

			<CreateTaskModal
				visible={modalVisible}
				onClose={() => setModalVisible(false)}
				onSubmit={handleCreateTask}
			/>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	content: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: Spacing.lg,
	},
	centered: {
		width: "100%",
		alignItems: "center",
		justifyContent: "center",
	},
	cardContainer: {
		width: "100%",
		alignItems: "center",
	},
	helpText: {
		...Typography.body,
		marginTop: Spacing.lg,
		textAlign: "center",
	},
	emptyState: {
		marginTop: Spacing.xxl,
		alignItems: "center",
	},
	emptyText: {
		...Typography.heading,
		marginBottom: Spacing.sm,
	},
	emptySubtext: {
		...Typography.body,
		textAlign: "center",
	},
	fab: {
		position: "absolute",
		bottom: SafeArea.bottomFab,
		right: SafeArea.bottomFab,
		width: Dimensions.fab,
		height: Dimensions.fab,
		borderRadius: BorderRadius.fab,
		justifyContent: "center",
		alignItems: "center",
	},
});
