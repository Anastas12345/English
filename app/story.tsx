import { useState } from "react";
import { ImageBackground, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";

const slides = [
  require("../assets/images/story1.png"),
  require("../assets/images/story2.png"),
  require("../assets/images/story3.png"),
  require("../assets/images/story4.png"),
];

export default function StoryScreen() {
  const [index, setIndex] = useState(0);

  const nextSlide = () => {
    if (index < slides.length - 1) {
      setIndex(index + 1);
    } else {
      router.push("/auth" as any);
    }
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={slides[index]}
        style={styles.background}
        resizeMode="cover"
      >
        {/* Для перших 3 картинок */}
        {index < 3 && (
          <Pressable
            style={styles.arrowButton}
            onPress={nextSlide}
          />
        )}

        {/* Для останньої картинки */}
        {index === 3 && (
          <Pressable
            style={styles.startButton}
            onPress={nextSlide}
          />
        )}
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
    height: "95%",
  },

  // Натискання на стрілку
  arrowButton: {
    position: "absolute",
    right: 15,
    bottom: 55,
    width: 120,
    height: 100,
  },

  // Натискання на START
  startButton: {
    position: "absolute",
    top: "23%",
    left: "27%",
    width: 180,
    height: 80,
  },
});