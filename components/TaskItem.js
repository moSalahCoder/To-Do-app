import { View, Text, Pressable } from "react-native";

export default function TaskItem({ item, onToggle, onEdit, onDelete }) {
    return (
        <View className="flex-row w-[90%] bg-white rounded-xl p-3 mb-2 justify-between">
            <Text
                className={`text-2xl ${
                    item.completed ? "text-gray-400 line-through" : "text-black"
                }`}
            >
                {item.title}
            </Text>

            <Pressable onPress={() => onToggle(item.id)}>
                <Text className="h-[40px] w-[40px] text-[20px]">
                    {item.completed ? "✖️" : "✔️"}
                </Text>
            </Pressable>

            <Pressable onPress={() => onEdit(item.id)}>
                <Text className="h-[40px] w-[40px] text-[20px]">✏️</Text>
            </Pressable>

            <Pressable onPress={() => onDelete(item.id)}>
                <Text className="h-[40px] w-[40px] text-[20px]">🚮</Text>
            </Pressable>
        </View>
    );
}
