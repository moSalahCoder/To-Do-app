import { FlatList, View, Text } from "react-native";
import TaskItem from "./TaskItem";

export default function TaskList({ tasks, onToggle, onEdit, onDelete }) {
    return (
        <FlatList
            className="mt-4"
            contentContainerClassName="items-center pb-4"
            data={tasks}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
                <TaskItem
                    item={item}
                    onToggle={onToggle}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            )}
            ListEmptyComponent={
                <View className="flex-1 justify-center items-center mt-[40%]">
                    <Text className="text-gray-500 text-[35px] font-bold">
                        مفيش مهام لسه 🗒
                    </Text>
                </View>
            }
        />
    );
}
