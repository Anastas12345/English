import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { API_URL } from "../api";

const LESSONS = [
  "Vocabulary Lesson 1",
  "Animals Lesson",
  "Food Lesson",
  "Family Lesson",
  "School Lesson",
  "Nature Lesson",
  "Travel Lesson",
  "Colors Lesson",
  "Final Mission Lesson",
];

const LEVELS = [
  { number: 1, route: "/level1", top: 580, left: 265 },
  { number: 2, route: "/level2-tasks", top: 512, left: 105 },
  { number: 3, route: "/level3-tasks", top: 420, left: 255 },
  { number: 4, route: "/level4-tasks", top: 350, left: 107 },
  { number: 5, route: "/level5-tasks", top: 270, left: 258 },
  { number: 6, route: "/level6-tasks", top: 205, left: 115 },
  { number: 7, route: "/level7-tasks", top: 128, left: 255 },
  { number: 8, route: "/level8-tasks", top: 70, left: 117 },
  { number: 9, route: "/level9-tasks", top: 60, left: 330 },
];

export default function ChaptersScreen() {
  const [currentLevel, setCurrentLevel] = useState(1);

  useFocusEffect(
    useCallback(() => {
      loadProgress();
    }, [])
  );

  const loadProgress = async () => {
    try {
      const userId = await AsyncStorage.getItem("userId");
      if (!userId) return;

      const response = await fetch(`${API_URL}/progress/user/${userId}`);
      const result = await response.json();
      const completedLessons = result.data || [];

      let level = 1;

      LESSONS.forEach((lessonTitle, index) => {
        const completed = completedLessons.find(
          (item: any) => item.lesson?.title === lessonTitle
        );

        if (completed) {
          level = index + 2;
        }
      });

      setCurrentLevel(level);
    } catch (error) {
      console.log("Помилка завантаження прогресу:", error);
    }
  };

  const heroLevel = Math.min(currentLevel, 9);
  const heroPosition =
    LEVELS.find((level) => level.number === heroLevel) || LEVELS[0];

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require("../assets/images/chapter.png")}
        style={styles.background}
        resizeMode="cover"
      >
        {LEVELS.map((level) => {
          const isUnlocked = currentLevel >= level.number;
          const isCompleted = currentLevel > level.number;
          const isFinal = level.number === 9;

          return (
            <View
              key={level.number}
              style={[
                styles.levelWrapper,
                {
                  top: level.top,
                  left: level.left,
                  width: isFinal ? 120 : 88,
                  height: isFinal ? 120 : 88,
                },
              ]}
            >
              {isUnlocked && (
  <Pressable
    style={[
      styles.levelButton,
      isFinal && {
        top: 15,
        left: -155,
      },
    ]}
    onPress={() => router.push(level.route as any)}
  />
)}

              {!isUnlocked && (
                <Image
                  source={require("../assets/images/lock_button.png")}
                  style={[
                    styles.lockIcon,
                    isFinal && styles.finalLockIcon,
                  ]}
                />
              )}

              {isCompleted && (
  <View pointerEvents="none" style={styles.completedWrapper}>
    <Image
      source={require("../assets/images/complete_button.png")}
      style={[
        styles.completedIcon,
        isFinal && styles.finalCompletedIcon,
      ]}
    />
  </View>
)}
            </View>
          );
        })}
<Pressable
  style={styles.profileButton}
  onPress={() => router.push("/profile" as any)}
>
  <Image
    source={require("../assets/images/profile_button.png")}
    style={styles.profileIcon}
  />
</Pressable>
<Pressable
  style={styles.rocketButton}
  onPress={() => router.push("/rocket" as any)}
>
  <Image
    source={require("../assets/images/rocket_button.png")}
    style={styles.rocketButtonImage}
  />
</Pressable>

        <View pointerEvents="none">
  <Image
    source={require("../assets/images/alien.png")}
    style={[
      styles.hero,
      {
        top: heroPosition.top + 115,
        left: heroPosition.left - 7,
      },
      heroLevel === 9 && styles.heroFinal,
    ]}
  />
</View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#8bdc56",
  },

  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },

  levelWrapper: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 20,
  },

 levelButton: {
  width: "100%",
  height: "100%",
  borderRadius: 100,

  

  top: 140,      
  left: -18,
},

  lockIcon: {
    position: "absolute",
    width: 200,
    height: 200,
    resizeMode: "contain",
    zIndex: 30,
    top: 80,      
  left: -75,    
  },

  finalLockIcon: {
    position: "absolute",
    width: 300,
    height: 300,
    resizeMode: "contain",
    zIndex: 30,
    top: -80,      
  left: -245,
  },

  completedIcon: {
  position: "absolute",
  width: 300,
  height: 300,
  resizeMode: "contain",
  zIndex: 35,

  top: 40,      
  left: -130,    
},

  finalCompletedIcon: {
    position: "absolute",
  width: 430,
  height: 430,
  resizeMode: "contain",
  zIndex: 35,

  top: -125,      
  left: -317,
  },

  hero: {
    position: "absolute",
    width: 100,
    height: 100,
    resizeMode: "contain",
    zIndex: 50,
  },

  heroFinal: {
    width: 72,
    height: 72,
  },

  completedWrapper: {
  position: "absolute",
  width: "100%",
  height: "100%",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 35,
},

profileButton: {
  position: "absolute",
  top: 40,
  right: 340,

  width: 60,
  height: 60,

  borderRadius: 30,
  overflow: "hidden",

  zIndex: 100,
},

profileIcon: {
  width: "100%",
  height: "100%",
},

rocketButtonText: {
  fontSize: 28,
},
rocketButton: {
  position: "absolute",
  top: 40,
  right: 14,

  width: 70,
  height: 70,

  zIndex: 100,
},

rocketButtonImage: {
  width: "100%",
  height: "100%",
  resizeMode: "contain",
},
});