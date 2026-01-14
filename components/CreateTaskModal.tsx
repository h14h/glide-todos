import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import {
	KeyboardAvoidingView,
	Modal,
	Platform,
	Pressable,
	StyleSheet,
	Text,
	TextInput,
	useColorScheme,
	View,
} from "react-native";
import Colors from "@/constants/Colors";
import { BorderRadius, Spacing, Typography } from "@/constants/Design";

interface CreateTaskModalProps {
	visible: boolean;
	onClose: () => void;
	onSubmit: (text: string) => void;
}

export function CreateTaskModal({ visible, onClose, onSubmit }: CreateTaskModalProps) {
	const colorScheme = useColorScheme();
	const colors = Colors[colorScheme ?? "light"];
	const [text, setText] = useState("");
	const inputRef = useRef<TextInput>(null);

	useEffect(() => {
		if (visible) {
			// Focus input when modal opens
			setTimeout(() => {
				inputRef.current?.focus();
			}, 100);
		} else {
			// Clear text when modal closes
			setText("");
		}
	}, [visible]);

	const handleSubmit = () => {
		if (text.trim()) {
			Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
			onSubmit(text.trim());
			setText("");
			onClose();
		}
	};

	return (
		<Modal
			visible={visible}
			transparent
			animationType="fade"
			onRequestClose={onClose}
		>
			<Pressable style={styles.backdrop} onPress={onClose}>
				<KeyboardAvoidingView
					behavior={Platform.OS === "ios" ? "padding" : "height"}
					style={styles.keyboardAvoid}
				>
					<Pressable onPress={(e) => e.stopPropagation()}>
						<View
							style={[
								styles.modal,
								{ backgroundColor: colors.cardSurface },
							]}
						>
							<Text style={[styles.title, { color: colors.text }]}>
								New Task
							</Text>

							<TextInput
								ref={inputRef}
								style={[
									styles.input,
									{
										color: colors.text,
										borderBottomColor: colors.border,
									},
								]}
								value={text}
								onChangeText={setText}
								placeholder="What do you need to do?"
								placeholderTextColor={colors.textSecondary}
								onSubmitEditing={handleSubmit}
								returnKeyType="done"
								blurOnSubmit
								multiline
							/>

							<View style={styles.buttons}>
								<Pressable
									style={[
										styles.button,
										styles.cancelButton,
										{ borderColor: colors.border },
									]}
									onPress={onClose}
								>
									<Text style={[styles.buttonText, { color: colors.textSecondary }]}>
										Cancel
									</Text>
								</Pressable>

								<Pressable
									style={[
										styles.button,
										styles.submitButton,
										{ backgroundColor: colors.text },
									]}
									onPress={handleSubmit}
									disabled={!text.trim()}
								>
									<Text
										style={[
											styles.buttonText,
											{ color: colors.cardSurface },
										]}
									>
										Add Task
									</Text>
								</Pressable>
							</View>
						</View>
					</Pressable>
				</KeyboardAvoidingView>
			</Pressable>
		</Modal>
	);
}

const styles = StyleSheet.create({
	backdrop: {
		flex: 1,
		backgroundColor: "rgba(0, 0, 0, 0.5)",
		justifyContent: "center",
		alignItems: "center",
	},
	keyboardAvoid: {
		width: "100%",
		alignItems: "center",
	},
	modal: {
		width: "85%",
		borderRadius: BorderRadius.modal,
		padding: Spacing.lg,
		gap: Spacing.lg,
	},
	title: {
		...Typography.heading,
	},
	input: {
		...Typography.taskText,
		borderBottomWidth: 1,
		paddingVertical: Spacing.md,
		minHeight: 60,
	},
	buttons: {
		flexDirection: "row",
		gap: Spacing.md,
		marginTop: Spacing.sm,
	},
	button: {
		flex: 1,
		borderRadius: BorderRadius.button,
		paddingVertical: Spacing.md,
		alignItems: "center",
		justifyContent: "center",
	},
	cancelButton: {
		borderWidth: 1,
	},
	submitButton: {
		// backgroundColor set dynamically
	},
	buttonText: {
		...Typography.buttonLabel,
	},
});
