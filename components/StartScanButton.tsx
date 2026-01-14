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

	const handlePressIn = () => {
		scale.value = withSpring(0.98, SpringConfig);
	};

	const handlePressOut = () => {
		scale.value = withSpring(1, SpringConfig);
	};

	const animatedButtonStyle = useAnimatedStyle(() => {
		return {
			transform: [{ scale: scale.value }],
		};
	});

	return (
		<View style={styles.container}>
			<AnimatedPressable
				onPress={onPress}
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
					Start Zero Resistance Scan
				</Text>
				{taskCount > 0 && (
					<Text style={[styles.countText, { color: colors.textSecondary }]}>
						{taskCount} {taskCount === 1 ? "task" : "tasks"} ready
					</Text>
				)}
			</AnimatedPressable>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		width: "100%",
		alignItems: "center",
		justifyContent: "center",
	},
	button: {
		borderRadius: BorderRadius.button,
		paddingVertical: Spacing.lg,
		paddingHorizontal: Spacing.xl,
		borderWidth: 1,
		alignItems: "center",
		minWidth: "80%",
	},
	buttonText: {
		...Typography.buttonLabel,
		marginBottom: Spacing.xs,
	},
	countText: {
		...Typography.body,
	},
});
