import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, useColorScheme, View } from "react-native";
import Animated, {
	useAnimatedStyle,
	useSharedValue,
	withRepeat,
	withSequence,
	withSpring,
	withTiming,
} from "react-native-reanimated";
import Colors from "@/constants/Colors";
import {
	BorderRadius,
	DarkShadows,
	Shadows,
	Spacing,
	SpringConfig,
	Typography,
} from "@/constants/Design";

interface StartScanButtonProps {
	onPress: () => void;
	taskCount: number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function StartScanButton({ onPress, taskCount }: StartScanButtonProps) {
	const colorScheme = useColorScheme();
	const colors = Colors[colorScheme ?? "light"];
	const shadows = colorScheme === "dark" ? DarkShadows : Shadows;

	const scale = useSharedValue(1);
	const pulseScale = useSharedValue(1);

	// Subtle breathing animation when there are tasks
	useEffect(() => {
		if (taskCount > 0) {
			pulseScale.value = withRepeat(
				withSequence(
					withTiming(1.02, { duration: 1500 }),
					withTiming(1, { duration: 1500 })
				),
				-1,
				true
			);
		} else {
			pulseScale.value = 1;
		}
	}, [taskCount, pulseScale]);

	const handlePressIn = () => {
		scale.value = withSpring(0.97, SpringConfig.snappy);
	};

	const handlePressOut = () => {
		scale.value = withSpring(1, SpringConfig.default);
	};

	const animatedButtonStyle = useAnimatedStyle(() => {
		return {
			transform: [
				{ scale: scale.value * pulseScale.value },
			],
		};
	});

	const hasNoTasks = taskCount === 0;

	return (
		<View style={styles.container}>
			<AnimatedPressable
				onPress={onPress}
				onPressIn={handlePressIn}
				onPressOut={handlePressOut}
				disabled={hasNoTasks}
				style={[
					styles.button,
					hasNoTasks
						? { backgroundColor: colors.backgroundSubtle, borderColor: colors.border }
						: { backgroundColor: colors.accent },
					hasNoTasks ? shadows.card : shadows.button,
					animatedButtonStyle,
				]}
			>
				{/* Icon container */}
				<View
					style={[
						styles.iconContainer,
						{ backgroundColor: hasNoTasks ? colors.border : "rgba(255,255,255,0.2)" },
					]}
				>
					<FontAwesome
						name="bolt"
						size={20}
						color={hasNoTasks ? colors.textSecondary : "#FFFFFF"}
					/>
				</View>

				{/* Text content */}
				<View style={styles.textContainer}>
					<Text
						style={[
							styles.buttonText,
							{ color: hasNoTasks ? colors.textSecondary : "#FFFFFF" },
						]}
					>
						{hasNoTasks ? "No Tasks to Scan" : "Start Zero Resistance Scan"}
					</Text>
					{taskCount > 0 && (
						<Text style={styles.countText}>
							{taskCount} {taskCount === 1 ? "task" : "tasks"} ready
						</Text>
					)}
				</View>

				{/* Arrow indicator when active */}
				{!hasNoTasks && (
					<FontAwesome
						name="chevron-right"
						size={14}
						color="rgba(255,255,255,0.7)"
						style={styles.arrow}
					/>
				)}
			</AnimatedPressable>

			{/* Helper text */}
			{!hasNoTasks && (
				<Text style={[styles.helpText, { color: colors.textTertiary }]}>
					Scan through your tasks to find ones ready to action
				</Text>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		width: "100%",
		alignItems: "center",
	},
	button: {
		flexDirection: "row",
		alignItems: "center",
		borderRadius: BorderRadius.card,
		paddingVertical: Spacing.lg,
		paddingHorizontal: Spacing.lg,
		width: "100%",
		borderWidth: 1,
		borderColor: "transparent",
	},
	iconContainer: {
		width: 44,
		height: 44,
		borderRadius: BorderRadius.button,
		justifyContent: "center",
		alignItems: "center",
		marginRight: Spacing.md,
	},
	textContainer: {
		flex: 1,
	},
	buttonText: {
		...Typography.buttonLabel,
	},
	countText: {
		...Typography.caption,
		color: "rgba(255,255,255,0.8)",
		marginTop: Spacing.xs,
	},
	arrow: {
		marginLeft: Spacing.sm,
	},
	helpText: {
		...Typography.caption,
		marginTop: Spacing.md,
		textAlign: "center",
	},
});
