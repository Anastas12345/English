import { router } from "expo-router";
import { ImageBackground, Pressable, StyleSheet, View } from "react-native";

export default function Level1IntroScreen() {
  return (
    <View style={styles.container}>
      <ImageBackground
        source={require("../assets/images/level1_intro.png")}
        style={styles.background}
        resizeMode="cover"
      >
        <Pressable
          style={styles.nextButton}
          onPress={() => router.push("/level1-tasks" as any)}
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

  nextButton: {
    position: "absolute",
    right: 1,
    bottom: 80,
    width: 100,
    height: 50,
    
  },
});