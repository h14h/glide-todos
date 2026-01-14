import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useColorScheme, View } from "react-native";
import Animated, {
	FadeIn,
	FadeInDown,
	FadeOut,
	useAnimatedStyle,
	useSharedValue,
	withSpring,
} from "react-native-reanimated";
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
	SpringConfig,
	Typography,
} from "@/constants/Design";
import { useDottedTasks, useTasks, useUndottedTasks } from "@/hooks/useTasks";

type WorkflowState = "idle" | "scanning" | "actioning";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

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

	const fabScale = useSharedValue(1);

	useEffect(() => {
		if (workflowState === "scanning") {
			if (currentTaskIndex >= undottedTasks.length) {
				refreshDotted();
				if (dottedTasks.length > 0) {
					setWorkflowState("actioning");
					setCurrentTaskIndex(0);
				} else {
					setWorkflowState("idle");
				}
			}
		} else if (workflowState === "actioning") {
			if (currentTaskIndex >= dottedTasks.length) {
				setWorkflowState("idle");
				refreshUndotted();
			}
		} else {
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
		setCurrentTaskIndex((prev) => prev + 1);
	};

	const handleSwipeRight = async () => {
		const task = undottedTasks[currentTaskIndex];
		if (task) {
			await dotTask(task.id);
			await refreshUndotted();
			await refreshDotted();
		}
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

	const animatedFabStyle = useAnimatedStyle(() => ({
		transform: [{ scale: fabScale.value }],
	}));

	const currentTask =
		workflowState === "scanning"
			? undottedTasks[currentTaskIndex]
			: workflowState === "actioning"
			? dottedTasks[currentTaskIndex]
			: null;

	// Get workflow status info
	const getStatusInfo = () => {
		if (workflowState === "scanning") {
			const remaining = undottedTasks.length - currentTaskIndex;
			return {
				label: "Scanning",
				detail: `${remaining} ${remaining === 1 ? "task" : "tasks"} remaining`,
			};
		}
		if (workflowState === "actioning") {
			const remaining = dottedTasks.length - currentTaskIndex;
			return {
				label: "Actioning",
				detail: `${remaining} ${remaining === 1 ? "task" : "tasks"} to go`,
			};
		}
		return null;
	};

	const statusInfo = getStatusInfo();

	return (
		<View style={[styles.container, { backgroundColor: colors.background }]}>
			{/* Status indicator for active workflow */}
			{statusInfo && (
				<Animated.View
					entering={FadeIn.duration(200)}
					exiting={FadeOut.duration(150)}
					style={[styles.statusBar, { backgroundColor: colors.accentSubtle }]}
				>
					<View style={[styles.statusDot, { backgroundColor: colors.accent }]} />
					<Text style={[styles.statusLabel, { color: colors.accent }]}>
						{statusInfo.label}
					</Text>
					<Text style={[styles.statusDetail, { color: colors.textSecondary }]}>
						{statusInfo.detail}
					</Text>
				</Animated.View>
			)}

			<View style={styles.content}>
				{workflowState === "idle" && (
					<Animated.View entering={FadeIn} exiting={FadeOut} style={styles.centered}>
						{undottedTasks.length === 0 ? (
							// Empty state - no tasks
							<View style={styles.emptyState}>
								<Animated.View
									entering={FadeInDown.duration(400).delay(100)}
									style={[styles.emptyIconContainer, { backgroundColor: colors.backgroundSubtle }]}
								>
									<FontAwesome
										name="inbox"
										size={Dimensions.emptyStateIconSize}
										color={colors.border}
									/>
								</Animated.View>
								<Animated.Text
									entering={FadeInDown.duration(400).delay(200)}
									style={[styles.emptyTitle, { color: colors.text }]}
								>
									Ready to get things done?
								</Animated.Text>
								<Animated.Text
									entering={FadeInDown.duration(400).delay(300)}
									style={[styles.emptySubtext, { color: colors.textSecondary }]}
								>
									Add your first task to start your{"\n"}Zero Resistance workflow
								</Animated.Text>
								<Animated.View
									entering={FadeInDown.duration(400).delay(400)}
								>
									<AnimatedPressable
										onPress={() => setModalVisible(true)}
										onPressIn={() => {
											fabScale.value = withSpring(0.96, SpringConfig.snappy);
										}}
										onPressOut={() => {
											fabScale.value = withSpring(1, SpringConfig.default);
										}}
										style={[
											styles.addFirstTaskButton,
											{ backgroundColor: colors.accent },
											shadows.button,
											animatedFabStyle,
										]}
									>
										<FontAwesome name="plus" size={16} color="#FFFFFF" />
										<Text style={styles.addFirstTaskText}>Add Your First Task</Text>
									</AnimatedPressable>
								</Animated.View>
							</View>
						) : (
							// Has tasks - show scan button
							<StartScanButton
								onPress={handleStartScan}
								taskCount={undottedTasks.length}
							/>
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
							Swipe right if ready • Swipe left to skip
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

			{/* Floating Action Button - only show when not in empty state */}
			{(undottedTasks.length > 0 || workflowState !== "idle") && (
				<AnimatedPressable
					entering={FadeIn.duration(200)}
					style={[
						styles.fab,
						{ backgroundColor: colors.accent },
						shadows.fab,
						animatedFabStyle,
					]}
					onPress={() => setModalVisible(true)}
					onPressIn={() => {
						fabScale.value = withSpring(0.92, SpringConfig.snappy);
					}}
					onPressOut={() => {
						fabScale.value = withSpring(1, SpringConfig.bouncy);
					}}
				>
					<FontAwesome
						name="plus"
						size={Dimensions.fabIconSize}
						color="#FFFFFF"
					/>
				</AnimatedPressable>
			)}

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
	statusBar: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: SafeArea.horizontalPadding,
		paddingVertical: Spacing.sm,
		gap: Spacing.sm,
	},
	statusDot: {
		width: 8,
		height: 8,
		borderRadius: BorderRadius.full,
	},
	statusLabel: {
		...Typography.buttonLabelSmall,
	},
	statusDetail: {
		...Typography.caption,
	},
	content: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: SafeArea.horizontalPadding,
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
		...Typography.caption,
		marginTop: Spacing.lg,
		textAlign: "center",
	},
	emptyState: {
		alignItems: "center",
		paddingHorizontal: Spacing.lg,
	},
	emptyIconContainer: {
		width: 120,
		height: 120,
		borderRadius: BorderRadius.full,
		justifyContent: "center",
		alignItems: "center",
		marginBottom: Spacing.lg,
	},
	emptyTitle: {
		...Typography.hero,
		textAlign: "center",
		marginBottom: Spacing.sm,
	},
	emptySubtext: {
		...Typography.body,
		textAlign: "center",
		marginBottom: Spacing.xl,
	},
	addFirstTaskButton: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		paddingVertical: Spacing.md,
		paddingHorizontal: Spacing.lg,
		borderRadius: BorderRadius.button,
		gap: Spacing.sm,
	},
	addFirstTaskText: {
		...Typography.buttonLabel,
		color: "#FFFFFF",
	},
	fab: {
		position: "absolute",
		bottom: SafeArea.bottomFab,
		right: SafeArea.horizontalPadding,
		width: Dimensions.fab,
		height: Dimensions.fab,
		borderRadius: BorderRadius.fab,
		justifyContent: "center",
		alignItems: "center",
	},
});
