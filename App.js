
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

export default function App() {
    const [task, setTask] = useState("");
    const [tasks, setTasks] = useState([]);
    const [editingTask, setEditingTask] = useState(null);
    const [btnName, setBtnName] = useState("أضف المهمة");
    const [isTasksLoaded, setIsTasksLoaded] = useState(false);
    const [loadError, setLoadError] = useState(false);

    // تحميل المهام من الجهاز
    useEffect(() => {
        const loadTasks = async () => {
            try {
                const savedTasks = await AsyncStorage.getItem("tasks");

                if (savedTasks !== null) {
                    setTasks(JSON.parse(savedTasks));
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
    const handlePreessing = () => {
        Keyboard.dismiss();

        if (!task.trim()) return;

        if (editingTask !== null) {
            setTasks((prevTasks) =>
                prevTasks.map((item) =>
                    item.id === editingTask
                        ? { ...item, title: task.trim() }
                        : item
                )
            );

            setEditingTask(null);
            setBtnName("أضف المهمة");
        } else {
            const newTask = {
                id: Date.now().toString(),
                title: task.trim(),
                completed: false,
            };

            setTasks((prevTasks) => [...prevTasks, newTask]);
        }

        setTask("");
    };

    // تغيير حالة المهمة
    const handleToggleTask = (id) => {
        setTasks((prevTasks) =>
            prevTasks.map((task) =>
                task.id === id
                    ? { ...task, completed: !task.completed }
                    : task
            )
        );
    };

    // حذف مهمة
    const handleDeleteTask = (id) => {
        setTasks((prevTasks) =>
            prevTasks.filter((task) => task.id !== id)
        );

        if (editingTask === id) {
            setEditingTask(null);
            setTask("");
            setBtnName("أضف المهمة");
        }
    };

    // اختيار مهمة للتعديل
    const handleEditTask = (id) => {
        const selectedTask = tasks.find((task) => task.id === id);

        if (!selectedTask) return;

        setBtnName("إحفظ التعديل");
        setTask(selectedTask.title);
        setEditingTask(selectedTask.id);
    };

    return (
        <KeyboardAvoidingView
            className="flex-1 bg-gray-200 pt-10 px-4"
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <View className="flex-1 justify-center">
                <Text className="text-2xl font-bold mb-2 self-center">
                    أضف مهامك !
                </Text>

                <TextInput
                    value={task}
                    onChangeText={setTask}
                    placeholder="أكتب المهمة هنا"
                    className="border border-gray-400 rounded-xl px-4 py-3 w-[90%] self-center"
                />

                <Pressable
                    onPress={handlePreessing}
                    className="mt-3 px-[30px] py-[10px] bg-[#0080ffd1] rounded-full self-center justify-center items-center"
                >
                    <Text className="font-bold text-[25px]">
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
                            <View className="flex-row w-[90%] bg-white rounded-xl p-3 mb-2 justify-between">
                                <Text
                                    className={`text-2xl ${
                                        item.completed
                                            ? "text-gray-400 line-through"
                                            : "text-black"
                                    }`}
                                >
                                    {item.title}
                                </Text>

                                <Pressable
                                    onPress={() =>
                                        handleToggleTask(item.id)
                                    }
                                >
                                    <Text className="h-[40px] w-[40px] text-[20px]">
                                        {item.completed ? "✖️" : "✔️"}
                                    </Text>
                                </Pressable>

                                <Pressable
                                    onPress={() => handleEditTask(item.id)}
                                >
                                    <Text className="h-[40px] w-[40px] text-[20px]">
                                        ✏️
                                    </Text>
                                </Pressable>

                                <Pressable
                                    onPress={() => handleDeleteTask(item.id)}
                                >
                                    <Text className="h-[40px] w-[40px] text-[20px]">
                                        🚮
                                    </Text>
                                </Pressable>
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
    );
}
