import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, Text, useColorScheme, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import Colors from "@/constants/Colors";
import {
	BorderRadius,
	DarkShadows,
	Shadows,
	Spacing,
	SpringConfig,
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

	const scale = useSharedValue(1);

	const handlePressIn = () => {
		scale.value = withSpring(0.98, SpringConfig);
	};

	const handlePressOut = () => {
		scale.value = withSpring(1, SpringConfig);
	};

	const handlePress = () => {
		Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
		onAction();
	};

	const animatedButtonStyle = useAnimatedStyle(() => {
		return {
			transform: [{ scale: scale.value }],
		};
	});

	return (
		<View style={styles.container}>
			<View style={[styles.card, { backgroundColor: colors.cardSurface }, shadows.card]}>
				<Text style={[styles.text, { color: colors.text }]}>{text}</Text>
			</View>

			<AnimatedPressable
				onPress={handlePress}
				onPressIn={handlePressIn}
				onPressOut={handlePressOut}
				style={[
					styles.button,
					{ backgroundColor: colors.cardSurface, borderColor: colors.border },
					shadows.card,
					animatedButtonStyle,
				]}
			>
				<Text style={[styles.buttonText, { color: colors.text }]}>
					Mark as Actioned
				</Text>
			</AnimatedPressable>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		width: "100%",
		gap: Spacing.xl,
	},
	card: {
		borderRadius: BorderRadius.card,
		paddingVertical: Spacing.xl,
		paddingHorizontal: Spacing.lg,
	},
	text: {
		...Typography.taskText,
		textAlign: "center",
	},
	button: {
		borderRadius: BorderRadius.button,
		paddingVertical: Spacing.md,
		paddingHorizontal: Spacing.lg,
		borderWidth: 1,
		alignItems: "center",
	},
	buttonText: {
		...Typography.buttonLabel,
	},
});
