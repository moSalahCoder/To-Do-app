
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
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useState, useEffect } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

export default function App() {
    const [task, setTask] = useState("");
    const [tasks, setTasks] = useState([]);
    const [editingTask, setEditingTask] = useState(null);
    const [isTasksLoaded, setIsTasksLoaded] = useState(false);
    const [loadError, setLoadError] = useState(false);

    const isInputEmpty = !task.trim();
    const btnName = editingTask !== null ? "احفظ التعديل" : "أضف المهمة";

    // تحميل المهام من الجهاز
    useEffect(() => {
        const loadTasks = async () => {
            try {
                const savedTasks = await AsyncStorage.getItem("tasks");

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

        loadTasks();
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
            <SafeAreaView style={{ flex: 1, backgroundColor: "#e5e7eb" }}>
                <KeyboardAvoidingView
                    className="flex-1 bg-gray-200 px-4 pt-4"
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                >
                    <View className="flex-1 justify-center">
                        <Text className="text-2xl font-bold mb-2 self-center">
                            أضف مهامك !
                        </Text>

                        <TextInput
                            value={task}
                            onChangeText={setTask}
                            placeholder="اكتب المهمة هنا"
                            onSubmitEditing={handlePress}
                            returnKeyType="done"
                            className="border border-gray-400 rounded-xl px-4 py-3 w-[90%] self-center bg-white"
                        />

                        <Pressable
                            onPress={handlePress}
                            disabled={isInputEmpty}
                            className={`mt-3 px-[30px] py-[10px] rounded-full self-center justify-center items-center ${
                                isInputEmpty
                                    ? "bg-[#0080ff66]"
                                    : "bg-[#0080ffd1]"
                            }`}
                        >
                            <Text className="font-bold text-[25px] text-white">
                                {btnName}
                            </Text>
                        </Pressable>

                        {loadError ? (
                            <Text className="text-red-500 text-center mt-6">
                                حصل خطأ أثناء تحميل المهام!
                            </Text>
                        ) : !isTasksLoaded ? (
                            <Text className="text-xl text-center mt-6">
                                جاري تحميل المهام...
                            </Text>
                        ) : (
                            <FlatList
                                className="mt-4"
                                contentContainerClassName="items-center pb-4"
                                data={tasks}
                                keyExtractor={(item) => item.id}
                                renderItem={({ item }) => (
                                    <View className="flex-row items-center w-[90%] bg-white rounded-xl p-3 mb-2 gap-2">
                                        <Text
                                            className={`flex-1 text-xl ${
                                                item.completed
                                                    ? "text-gray-400 line-through"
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
                                        <Text className="text-gray-500 text-[35px] font-bold">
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
