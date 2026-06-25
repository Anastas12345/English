import { ImageBackground, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <ImageBackground
        source={require("../assets/images/start.png")}
        style={styles.background}
        resizeMode="cover"
      >

        {/* NO */}
        <Pressable
          style={styles.noButton}
          onPress={() => console.log("NO")}
        />

        {/* YES */}
        <Pressable
          style={styles.yesButton}
          onPress={() => router.push("/story")}
        />

      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  background: {
    flex: 1,
    width: "100%",
    height: "94%",
  },

  noButton: {
    position: "absolute",
    bottom: 75,
    left: 0,

    width: 120,
    height: 90,

  },

  yesButton: {
    position: "absolute",
    bottom: 75,
    right: 0,

    width: 120,
    height: 90,

   
  },
});