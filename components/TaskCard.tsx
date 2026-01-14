import * as Haptics from "expo-haptics";
import { StyleSheet, Text, useColorScheme, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
	interpolate,
	interpolateColor,
	runOnJS,
	useAnimatedStyle,
	useSharedValue,
	withSpring,
} from "react-native-reanimated";
import Colors from "@/constants/Colors";
import {
	BorderRadius,
	DarkShadows,
	Gestures,
	Shadows,
	Spacing,
	SpringConfig,
	Typography,
} from "@/constants/Design";

interface TaskCardProps {
	text: string;
	onSwipeLeft: () => void;
	onSwipeRight: () => void;
}

export function TaskCard({ text, onSwipeLeft, onSwipeRight }: TaskCardProps) {
	const colorScheme = useColorScheme();
	const { width: screenWidth } = useWindowDimensions();
	const colors = Colors[colorScheme ?? "light"];
	const shadows = colorScheme === "dark" ? DarkShadows : Shadows;

	const translateX = useSharedValue(0);
	const translateY = useSharedValue(0);
	const rotate = useSharedValue(0);
	const scale = useSharedValue(1);

	const threshold = screenWidth * Gestures.swipeThreshold;

	const panGesture = Gesture.Pan()
		.onStart(() => {
			scale.value = withSpring(1.02, SpringConfig.snappy);
		})
		.onUpdate((event) => {
			translateX.value = event.translationX;
			translateY.value = event.translationY * 0.2; // Subtle vertical movement
			rotate.value = (event.translationX / screenWidth) * Gestures.swipeRotation;
		})
		.onEnd((event) => {
			const pastThreshold = Math.abs(event.translationX) > threshold;

			if (pastThreshold) {
				// Swipe completed
				const direction = event.translationX > 0 ? 1 : -1;
				const offScreen = screenWidth * 1.5 * direction;

				translateX.value = withSpring(offScreen, SpringConfig.default, () => {
					if (direction > 0) {
						runOnJS(onSwipeRight)();
					} else {
						runOnJS(onSwipeLeft)();
					}
				});

				// Trigger haptic on successful swipe
				if (direction > 0) {
					runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
				}
			} else {
				// Snap back to center
				translateX.value = withSpring(0, SpringConfig.bouncy);
				translateY.value = withSpring(0, SpringConfig.bouncy);
				rotate.value = withSpring(0, SpringConfig.bouncy);
				scale.value = withSpring(1, SpringConfig.default);
			}
		})
		.onFinalize(() => {
			scale.value = withSpring(1, SpringConfig.default);
		});

	// Main card animation
	const animatedStyle = useAnimatedStyle(() => {
		return {
			transform: [
				{ translateX: translateX.value },
				{ translateY: translateY.value },
				{ rotate: `${rotate.value}deg` },
				{ scale: scale.value },
			],
		};
	});

	// Dynamic shadow based on movement
	const animatedShadowStyle = useAnimatedStyle(() => {
		const progress = Math.min(Math.abs(translateX.value) / 50, 1);
		return {
			shadowOpacity: interpolate(
				progress,
				[0, 1],
				[shadows.cardMedium.shadowOpacity, shadows.cardRaised.shadowOpacity]
			),
			shadowRadius: interpolate(
				progress,
				[0, 1],
				[shadows.cardMedium.shadowRadius, shadows.cardRaised.shadowRadius]
			),
			shadowOffset: {
				width: 0,
				height: interpolate(
					progress,
					[0, 1],
					[shadows.cardMedium.shadowOffset.height, shadows.cardRaised.shadowOffset.height]
				),
			},
		};
	});

	// Left indicator (skip) - shows when swiping left
	const leftIndicatorStyle = useAnimatedStyle(() => {
		const progress = interpolate(translateX.value, [-threshold, 0], [1, 0], "clamp");
		return {
			opacity: progress,
			transform: [{ scale: interpolate(progress, [0, 1], [0.8, 1]) }],
		};
	});

	// Right indicator (accept) - shows when swiping right
	const rightIndicatorStyle = useAnimatedStyle(() => {
		const progress = interpolate(translateX.value, [0, threshold], [0, 1], "clamp");
		return {
			opacity: progress,
			transform: [{ scale: interpolate(progress, [0, 1], [0.8, 1]) }],
		};
	});

	// Card border color based on swipe direction
	const cardBorderStyle = useAnimatedStyle(() => {
		const borderColor = interpolateColor(
			translateX.value,
			[-threshold, 0, threshold],
			[colors.skip, colors.border, colors.success]
		);
		return {
			borderColor,
			borderWidth: interpolate(
				Math.abs(translateX.value),
				[0, threshold * 0.5],
				[1, 2],
				"clamp"
			),
		};
	});

	return (
		<GestureDetector gesture={panGesture}>
			<Animated.View style={[styles.container, animatedStyle, animatedShadowStyle]}>
				{/* Swipe direction indicators */}
				<View style={styles.indicatorContainer}>
					<Animated.View style={[styles.indicator, styles.indicatorLeft, { backgroundColor: colors.skipSubtle }, leftIndicatorStyle]}>
						<Text style={[styles.indicatorText, { color: colors.skip }]}>Skip</Text>
					</Animated.View>
					<Animated.View style={[styles.indicator, styles.indicatorRight, { backgroundColor: colors.successSubtle }, rightIndicatorStyle]}>
						<Text style={[styles.indicatorText, { color: colors.success }]}>Ready</Text>
					</Animated.View>
				</View>

				{/* Main card */}
				<Animated.View
					style={[
						styles.card,
						{ backgroundColor: colors.cardSurface },
						cardBorderStyle,
					]}
				>
					<Text style={[styles.text, { color: colors.text }]}>{text}</Text>
				</Animated.View>
			</Animated.View>
		</GestureDetector>
	);
}

const styles = StyleSheet.create({
	container: {
		width: "100%",
		shadowColor: "#000",
	},
	indicatorContainer: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingHorizontal: Spacing.md,
		zIndex: -1,
	},
	indicator: {
		paddingHorizontal: Spacing.md,
		paddingVertical: Spacing.sm,
		borderRadius: BorderRadius.full,
	},
	indicatorLeft: {},
	indicatorRight: {},
	indicatorText: {
		...Typography.buttonLabelSmall,
	},
	card: {
		borderRadius: BorderRadius.card,
		paddingVertical: Spacing.xl,
		paddingHorizontal: Spacing.lg,
		minHeight: 120,
		justifyContent: "center",
	},
	text: {
		...Typography.taskText,
		textAlign: "center",
	},
});
