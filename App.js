
import "./global.css";

import {
    View,
    Text,
    TextInput,
    Pressable,
    FlatList,
    KeyboardAvoidingView,
    Keyboard,
    Platform,
    useColorScheme,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useState, useEffect } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

const THEME_STORAGE_KEY = "theme";

export default function App() {
    const systemColorScheme = useColorScheme();
    const [task, setTask] = useState("");
    const [tasks, setTasks] = useState([]);
    const [editingTask, setEditingTask] = useState(null);
    const [isTasksLoaded, setIsTasksLoaded] = useState(false);
    const [loadError, setLoadError] = useState(false);
    const [theme, setTheme] = useState(null);

    const isDark = (theme ?? systemColorScheme) === "dark";
    const isInputEmpty = !task.trim();
    const btnName = editingTask !== null ? "احفظ التعديل" : "أضف المهمة";

    // تحميل المهام والثيم المحفوظ من الجهاز
    useEffect(() => {
        const loadData = async () => {
            try {
                const [savedTasks, savedTheme] = await Promise.all([
                    AsyncStorage.getItem("tasks"),
                    AsyncStorage.getItem(THEME_STORAGE_KEY),
                ]);

                if (savedTheme === "light" || savedTheme === "dark") {
                    setTheme(savedTheme);
                }

                if (savedTasks !== null) {
                    const parsedTasks = JSON.parse(savedTasks);

                    if (Array.isArray(parsedTasks)) {
                        setTasks(parsedTasks);
                    } else {
                        setLoadError(true);
                    }
                }
            } catch (error) {
                console.log("Error loading tasks:", error);
                setLoadError(true);
            } finally {
                setIsTasksLoaded(true);
            }
        };

        loadData();
    }, []);

    // حفظ المهام على الجهاز
    useEffect(() => {
        if (!isTasksLoaded || loadError) return;

        const saveTasks = async () => {
            try {
                await AsyncStorage.setItem(
                    "tasks",
                    JSON.stringify(tasks)
                );
            } catch (error) {
                console.log("Error saving tasks:", error);
            }
        };

        saveTasks();
    }, [tasks, isTasksLoaded, loadError]);

    // تبديل الوضع الليلي والنهاري وحفظ الاختيار
    const handleToggleTheme = async () => {
        const nextTheme = isDark ? "light" : "dark";
        setTheme(nextTheme);

        try {
            await AsyncStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        } catch (error) {
            console.log("Error saving theme:", error);
        }
    };

    // إضافة مهمة أو حفظ التعديل
    const handlePress = () => {
        Keyboard.dismiss();

        const trimmedTask = task.trim();
        if (!trimmedTask) return;

        if (editingTask !== null) {
            setTasks((prevTasks) =>
                prevTasks.map((item) =>
                    item.id === editingTask
                        ? { ...item, title: trimmedTask }
                        : item
                )
            );

            setEditingTask(null);
        } else {
            const newTask = {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                title: trimmedTask,
                completed: false,
            };

            setTasks((prevTasks) => [...prevTasks, newTask]);
        }

        setTask("");
    };

    // تغيير حالة المهمة
    const handleToggleTask = (id) => {
        setTasks((prevTasks) =>
            prevTasks.map((item) =>
                item.id === id
                    ? { ...item, completed: !item.completed }
                    : item
            )
        );
    };

    // حذف مهمة
    const handleDeleteTask = (id) => {
        setTasks((prevTasks) =>
            prevTasks.filter((item) => item.id !== id)
        );

        if (editingTask === id) {
            setEditingTask(null);
            setTask("");
        }
    };

    // اختيار مهمة للتعديل
    const handleEditTask = (id) => {
        const selectedTask = tasks.find((item) => item.id === id);

        if (!selectedTask) return;

        setTask(selectedTask.title);
        setEditingTask(selectedTask.id);
    };

    return (
        <SafeAreaProvider>
            <SafeAreaView
                style={{
                    flex: 1,
                    backgroundColor: isDark ? "#111827" : "#e5e7eb",
                }}
            >
                <StatusBar style={isDark ? "light" : "dark"} />
                <KeyboardAvoidingView
                    className={`flex-1 px-4 pt-4 ${
                        isDark ? "bg-gray-900" : "bg-gray-200"
                    }`}
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                >
                    <View className="flex-1 justify-center">
                        <View className="w-[90%] self-center flex-row items-center justify-between mb-3">
                            <Text
                                className={`text-2xl font-bold ${
                                    isDark ? "text-white" : "text-black"
                                }`}
                            >
                                أضف مهامك !
                            </Text>

                            <Pressable
                                onPress={handleToggleTheme}
                                accessibilityLabel={
                                    isDark
                                        ? "التبديل إلى الوضع النهاري"
                                        : "التبديل إلى الوضع الليلي"
                                }
                                className={`flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border ${
                                    isDark
                                        ? "bg-gray-800 border-gray-600"
                                        : "bg-white border-gray-300"
                                }`}
                            >
                                <Text className="text-base">
                                    {isDark ? "☀️" : "🌙"}
                                </Text>
                                <Text
                                    className={`text-sm font-semibold ${
                                        isDark
                                            ? "text-gray-100"
                                            : "text-gray-800"
                                    }`}
                                >
                                    {isDark ? "نهاري" : "ليلي"}
                                </Text>
                            </Pressable>
                        </View>

                        <TextInput
                            value={task}
                            onChangeText={setTask}
                            placeholder="اكتب المهمة هنا"
                            placeholderTextColor={
                                isDark ? "#9ca3af" : "#6b7280"
                            }
                            onSubmitEditing={handlePress}
                            returnKeyType="done"
                            className={`border rounded-xl px-4 py-3 w-[90%] self-center ${
                                isDark
                                    ? "bg-gray-800 border-gray-600 text-white"
                                    : "bg-white border-gray-400 text-black"
                            }`}
                        />

                        <Pressable
                            onPress={handlePress}
                            disabled={isInputEmpty}
                            className={`mt-3 px-[30px] py-[10px] rounded-full self-center justify-center items-center ${
                                isInputEmpty
                                    ? isDark
                                        ? "bg-[#0080ff44]"
                                        : "bg-[#0080ff66]"
                                    : "bg-[#0080ffd1]"
                            }`}
                        >
                            <Text
                                className={`font-bold text-[25px] ${
                                    isInputEmpty
                                        ? "text-white/60"
                                        : "text-white"
                                }`}
                            >
                                {btnName}
                            </Text>
                        </Pressable>

                        {loadError ? (
                            <Text
                                className={`text-center mt-6 ${
                                    isDark ? "text-red-400" : "text-red-500"
                                }`}
                            >
                                حصل خطأ أثناء تحميل المهام!
                            </Text>
                        ) : !isTasksLoaded ? (
                            <Text
                                className={`text-xl text-center mt-6 ${
                                    isDark ? "text-gray-200" : "text-black"
                                }`}
                            >
                                جاري تحميل المهام...
                            </Text>
                        ) : (
                            <FlatList
                                className="mt-4"
                                contentContainerClassName="items-center pb-4"
                                data={tasks}
                                keyExtractor={(item) => item.id}
                                renderItem={({ item }) => (
                                    <View
                                        className={`flex-row items-center w-[90%] rounded-xl p-3 mb-2 gap-2 ${
                                            isDark
                                                ? "bg-gray-800"
                                                : "bg-white"
                                        }`}
                                    >
                                        <Text
                                            className={`flex-1 text-xl ${
                                                item.completed
                                                    ? isDark
                                                        ? "text-gray-500 line-through"
                                                        : "text-gray-400 line-through"
                                                    : isDark
                                                      ? "text-white"
                                                      : "text-black"
                                            }`}
                                        >
                                            {item.title}
                                        </Text>

                                        <View className="flex-row items-center gap-1">
                                            <Pressable
                                                onPress={() =>
                                                    handleToggleTask(item.id)
                                                }
                                                accessibilityLabel={
                                                    item.completed
                                                        ? "إلغاء إتمام المهمة"
                                                        : "إتمام المهمة"
                                                }
                                                className="h-[40px] w-[40px] items-center justify-center rounded-full"
                                            >
                                                <Text className="text-[20px]">
                                                    {item.completed ? "✖️" : "✔️"}
                                                </Text>
                                            </Pressable>

                                            <Pressable
                                                onPress={() =>
                                                    handleEditTask(item.id)
                                                }
                                                accessibilityLabel="تعديل المهمة"
                                                className="h-[40px] w-[40px] items-center justify-center rounded-full"
                                            >
                                                <Text className="text-[20px]">
                                                    ✏️
                                                </Text>
                                            </Pressable>

                                            <Pressable
                                                onPress={() =>
                                                    handleDeleteTask(item.id)
                                                }
                                                accessibilityLabel="حذف المهمة"
                                                className="h-[40px] w-[40px] items-center justify-center rounded-full"
                                            >
                                                <Text className="text-[20px]">
                                                    🚮
                                                </Text>
                                            </Pressable>
                                        </View>
                                    </View>
                                )}
                                ListEmptyComponent={
                                    <View className="flex-1 justify-center items-center mt-[40%]">
                                        <Text
                                            className={`text-[35px] font-bold ${
                                                isDark
                                                    ? "text-gray-400"
                                                    : "text-gray-500"
                                            }`}
                                        >
                                            مفيش مهام لسه 🗒
                                        </Text>
                                    </View>
                                }
                            />
                        )}
                    </View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </SafeAreaProvider>
    );
}
