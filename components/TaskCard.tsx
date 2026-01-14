import * as Haptics from "expo-haptics";
import { StyleSheet, Text, useColorScheme, useWindowDimensions } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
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

	const threshold = screenWidth * Gestures.swipeThreshold;

	const panGesture = Gesture.Pan()
		.onUpdate((event) => {
			translateX.value = event.translationX;
			translateY.value = event.translationY * 0.3; // Slight vertical movement
			rotate.value = (event.translationX / screenWidth) * Gestures.swipeRotation;
		})
		.onEnd((event) => {
			const pastThreshold = Math.abs(event.translationX) > threshold;

			if (pastThreshold) {
				// Swipe completed
				const direction = event.translationX > 0 ? 1 : -1;
				const offScreen = screenWidth * 1.5 * direction;

				translateX.value = withSpring(offScreen, SpringConfig, () => {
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
				translateX.value = withSpring(0, SpringConfig);
				translateY.value = withSpring(0, SpringConfig);
				rotate.value = withSpring(0, SpringConfig);
			}
		});

	const animatedStyle = useAnimatedStyle(() => {
		return {
			transform: [
				{ translateX: translateX.value },
				{ translateY: translateY.value },
				{ rotate: `${rotate.value}deg` },
			],
		};
	});

	const animatedShadowStyle = useAnimatedStyle(() => {
		const isMoving = Math.abs(translateX.value) > 10;
		return {
			...shadows[isMoving ? "cardRaised" : "card"],
		};
	});

	return (
		<GestureDetector gesture={panGesture}>
			<Animated.View style={[styles.container, animatedStyle, animatedShadowStyle]}>
				<Animated.View style={[styles.card, { backgroundColor: colors.cardSurface }]}>
					<Text style={[styles.text, { color: colors.text }]}>{text}</Text>
				</Animated.View>
			</Animated.View>
		</GestureDetector>
	);
}

const styles = StyleSheet.create({
	container: {
		width: "100%",
	},
	card: {
		borderRadius: BorderRadius.card,
		paddingVertical: Spacing.lg,
		paddingHorizontal: Spacing.lg,
	},
	text: {
		...Typography.taskText,
		textAlign: "center",
	},
});
