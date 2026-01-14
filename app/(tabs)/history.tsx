import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import { StyleSheet, useColorScheme, View } from "react-native";
import { TaskList } from "@/components/TaskList";
import Colors from "@/constants/Colors";
import { useActionedTasks } from "@/hooks/useTasks";

export default function HistoryScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { tasks, isLoading, refreshTasks } = useActionedTasks();

  useFocusEffect(
    useCallback(() => {
      refreshTasks();
    }, [refreshTasks])
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {!isLoading && <TaskList tasks={tasks} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
