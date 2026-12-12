import "./global.css";
import { View, Text, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function App() {
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "red" }}>
            <View className="flex-1 items-center justify-center bg-[#1369c4] mx-[20px] my-[200px] rounded-2xl">
                <View className="relative w-64 h-40 bg-blue-300 rounded-xl">
                    <Image
                        source={{
                            uri: "https://png.pngtree.com/png-vector/20260607/ourmid/pngtree-citrus-fizz-lemon-soda-can-image-png-image_19491574.webp",
                        }}
                        className="w-full h-full"
                        resizeMode="cover"
                    />
                    <View className="absolute top-1 right-1 py-2 px-1 rounded-full bg-[#ffff46ba]">
                        <Text className="text-[#000000] font-bold text-[20px]">
                            NEW
                        </Text>
                    </View>
                </View>
                <View className="flex-row justify-between gap-[50px] mt-2">
                    <Text className="text-[#000000] font-bold text-[20px] ">
                        lemon soda
                    </Text>
                    <Text className="text-[#2ca60c] font-bold text-[20px] bg-[#ffae00] rounded-full px-1 py-2  ">
                        25$
                    </Text>
                </View>
                <View className="absolute bottom-6 self-center">
                    <Text className="bg-[#ce46da] font-bold text-[25px] rounded-full px-1 py-2">
                        Order new by 25$
                    </Text>
                </View>
            </View>
        </SafeAreaView>
    );
}
