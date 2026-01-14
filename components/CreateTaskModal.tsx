import FontAwesome from "@expo/vector-icons/FontAwesome";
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
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Colors from "@/constants/Colors";
import {
  BorderRadius,
  DarkShadows,
  Dimensions,
  Shadows,
  Spacing,
  SpringConfig,
  Typography,
} from "@/constants/Design";

interface CreateTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (text: string) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function CreateTaskModal({
  visible,
  onClose,
  onSubmit,
}: CreateTaskModalProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const shadows = colorScheme === "dark" ? DarkShadows : Shadows;
  const [text, setText] = useState("");
  const inputRef = useRef<TextInput>(null);

  const submitScale = useSharedValue(1);
  const cancelScale = useSharedValue(1);

  useEffect(() => {
    if (visible) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    } else {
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

  const animatedSubmitStyle = useAnimatedStyle(() => ({
    transform: [{ scale: submitScale.value }],
  }));

  const animatedCancelStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cancelScale.value }],
  }));

  const canSubmit = text.trim().length > 0;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        {/* Backdrop with fade animation */}
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(150)}
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: colors.backdrop },
          ]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardAvoid}
        >
          <Animated.View
            entering={SlideInDown.duration(200)}
            exiting={SlideOutDown.duration(200)}
            style={[
              styles.modal,
              { backgroundColor: colors.cardSurface },
              shadows.modal,
            ]}
          >
            {/* Header */}
            <View style={styles.header}>
              <View
                style={[
                  styles.headerIcon,
                  { backgroundColor: colors.accentSubtle },
                ]}
              >
                <FontAwesome name="pencil" size={16} color={colors.accent} />
              </View>
              <Text style={[styles.title, { color: colors.text }]}>
                New Task
              </Text>
            </View>

            {/* Input field */}
            <View
              style={[
                styles.inputContainer,
                { backgroundColor: colors.backgroundSubtle },
              ]}
            >
              <TextInput
                ref={inputRef}
                style={[styles.input, { color: colors.text }]}
                value={text}
                onChangeText={setText}
                placeholder="What do you need to do?"
                placeholderTextColor={colors.textTertiary}
                onSubmitEditing={handleSubmit}
                returnKeyType="done"
                blurOnSubmit
                multiline
                maxLength={500}
              />
            </View>

            {/* Character count hint */}
            {text.length > 400 && (
              <Text style={[styles.charCount, { color: colors.textTertiary }]}>
                {text.length}/500
              </Text>
            )}

            {/* Buttons */}
            <View style={styles.buttons}>
              <AnimatedPressable
                style={[
                  styles.button,
                  styles.cancelButton,
                  { borderColor: colors.border },
                  animatedCancelStyle,
                ]}
                onPress={onClose}
                onPressIn={() => {
                  cancelScale.value = withSpring(0.97, SpringConfig.snappy);
                }}
                onPressOut={() => {
                  cancelScale.value = withSpring(1, SpringConfig.default);
                }}
              >
                <Text
                  style={[
                    styles.cancelButtonText,
                    { color: colors.textSecondary },
                  ]}
                >
                  Cancel
                </Text>
              </AnimatedPressable>

              <AnimatedPressable
                style={[
                  styles.button,
                  styles.submitButton,
                  {
                    backgroundColor: canSubmit
                      ? colors.accent
                      : colors.backgroundSubtle,
                  },
                  canSubmit && shadows.button,
                  animatedSubmitStyle,
                ]}
                onPress={handleSubmit}
                onPressIn={() => {
                  if (canSubmit) {
                    submitScale.value = withSpring(0.97, SpringConfig.snappy);
                  }
                }}
                onPressOut={() => {
                  submitScale.value = withSpring(1, SpringConfig.default);
                }}
                disabled={!canSubmit}
              >
                <FontAwesome
                  name="plus"
                  size={14}
                  color={canSubmit ? "#FFFFFF" : colors.textTertiary}
                  style={styles.submitIcon}
                />
                <Text
                  style={[
                    styles.submitButtonText,
                    { color: canSubmit ? "#FFFFFF" : colors.textTertiary },
                  ]}
                >
                  Add Task
                </Text>
              </AnimatedPressable>
            </View>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  keyboardAvoid: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  modal: {
    width: "100%",
    maxWidth: 480,
    borderRadius: BorderRadius.modal,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    ...Typography.heading,
  },
  inputContainer: {
    borderRadius: BorderRadius.button,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 80,
  },
  input: {
    ...Typography.taskText,
    paddingVertical: Spacing.sm,
    minHeight: 60,
  },
  charCount: {
    ...Typography.caption,
    textAlign: "right",
    marginTop: -Spacing.sm,
  },
  buttons: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  button: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: BorderRadius.button,
    height: Dimensions.buttonHeightSmall,
  },
  cancelButton: {
    borderWidth: 1,
  },
  cancelButtonText: {
    ...Typography.buttonLabelSmall,
  },
  submitButton: {},
  submitIcon: {
    marginRight: Spacing.xs,
  },
  submitButtonText: {
    ...Typography.buttonLabelSmall,
  },
});
