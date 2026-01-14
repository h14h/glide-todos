import FontAwesome from "@expo/vector-icons/FontAwesome";
import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, Text, useColorScheme, View } from "react-native";
import Animated, {
	useAnimatedStyle,
	useSharedValue,
	withSequence,
	withSpring,
	withTiming,
} from "react-native-reanimated";
import Colors from "@/constants/Colors";
import {
	BorderRadius,
	DarkShadows,
	Dimensions,
	Shadows,
	Spacing,
	SpringConfig,
	Timing,
	Typography,
} from "@/constants/Design";

interface ActionCardProps {
	text: string;
	onAction: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function ActionCard({ text, onAction }: ActionCardProps) {
	const colorScheme = useColorScheme();
	const colors = Colors[colorScheme ?? "light"];
	const shadows = colorScheme === "dark" ? DarkShadows : Shadows;

	const buttonScale = useSharedValue(1);
	const cardScale = useSharedValue(1);

	const handlePressIn = () => {
		buttonScale.value = withSpring(0.96, SpringConfig.snappy);
	};

	const handlePressOut = () => {
		buttonScale.value = withSpring(1, SpringConfig.default);
	};

	const handlePress = () => {
		Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
		// Celebrate the action with a subtle pulse on the card
		cardScale.value = withSequence(
			withTiming(0.98, { duration: Timing.fast }),
			withSpring(1, SpringConfig.bouncy)
		);
		onAction();
	};

	const animatedButtonStyle = useAnimatedStyle(() => {
		return {
			transform: [{ scale: buttonScale.value }],
		};
	});

	const animatedCardStyle = useAnimatedStyle(() => {
		return {
			transform: [{ scale: cardScale.value }],
		};
	});

	return (
		<View style={styles.container}>
			{/* Task card with elevated styling */}
			<Animated.View
				style={[
					styles.card,
					{ backgroundColor: colors.cardSurface, borderColor: colors.border },
					shadows.cardMedium,
					animatedCardStyle,
				]}
			>
				{/* Decorative accent bar */}
				<View style={[styles.accentBar, { backgroundColor: colors.accent }]} />

				<View style={styles.cardContent}>
					<Text style={[styles.cardLabel, { color: colors.textSecondary }]}>
						Ready to action
					</Text>
					<Text style={[styles.text, { color: colors.text }]}>{text}</Text>
				</View>
			</Animated.View>

			{/* Primary action button */}
			<AnimatedPressable
				onPress={handlePress}
				onPressIn={handlePressIn}
				onPressOut={handlePressOut}
				style={[
					styles.button,
					{ backgroundColor: colors.accent },
					shadows.button,
					animatedButtonStyle,
				]}
			>
				<FontAwesome
					name="check"
					size={20}
					color="#FFFFFF"
					style={styles.buttonIcon}
				/>
				<Text style={styles.buttonText}>Mark as Actioned</Text>
			</AnimatedPressable>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		width: "100%",
		gap: Spacing.lg,
	},
	card: {
		borderRadius: BorderRadius.card,
		overflow: "hidden",
		borderWidth: 1,
	},
	accentBar: {
		height: 4,
		width: "100%",
	},
	cardContent: {
		paddingTop: Spacing.lg,
		paddingBottom: Spacing.xl,
		paddingHorizontal: Spacing.lg,
	},
	cardLabel: {
		...Typography.caption,
		textTransform: "uppercase",
		letterSpacing: 1,
		marginBottom: Spacing.sm,
	},
	text: {
		...Typography.taskTextLarge,
		textAlign: "center",
	},
	button: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		borderRadius: BorderRadius.button,
		height: Dimensions.buttonHeight,
		gap: Spacing.sm,
	},
	buttonIcon: {
		marginRight: Spacing.xs,
	},
	buttonText: {
		...Typography.buttonLabel,
		color: "#FFFFFF",
	},
});
