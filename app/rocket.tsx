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

export default function RocketScreen() {
  const [completedCount, setCompletedCount] = useState(0);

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

      const count = LESSONS.filter((lessonTitle) =>
        completedLessons.find(
          (item: any) => item.lesson?.title === lessonTitle
        )
      ).length;

      setCompletedCount(count);
    } catch (error) {
      console.log("Помилка завантаження ракети:", error);
    }
  };

  const isRocketComplete = completedCount >= 9;

  return (
    <ImageBackground
      source={require("../assets/images/rocket_bg.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>←</Text>
      </Pressable>

      <View style={styles.card}>
        <Text style={styles.title}>Деталі ракети</Text>
        <Text style={styles.subtitle}>
          Пройдено рівнів: {completedCount}/9
        </Text>

        <View style={styles.rocketBox}>
          {isRocketComplete ? (
            <>
              <Image
                source={require("../assets/images/rocket_full.png")}
                style={styles.fullRocket}
                resizeMode="contain"
              />

              <Text style={styles.completeText}>
                Ракету зібрано!
              </Text>

              <Text style={styles.completeSubText}>
                Герой готовий повернутися додому 🚀
              </Text>
            </>
          ) : (
            <>
              {completedCount >= 1 && (
                <Image
                  source={require("../assets/images/rocket_detail1.png")}
                  style={[styles.part, styles.part1]}
                  resizeMode="contain"
                />
              )}

              {completedCount >= 2 && (
                <Image
                  source={require("../assets/images/rocket_detail2.png")}
                  style={[styles.part, styles.part2]}
                  resizeMode="contain"
                />
              )}

              {completedCount >= 3 && (
                <Image
                  source={require("../assets/images/rocket_detail3.png")}
                  style={[styles.part, styles.part3]}
                  resizeMode="contain"
                />
              )}

              {completedCount >= 4 && (
                <Image
                  source={require("../assets/images/rocket_detail4.png")}
                  style={[styles.part, styles.part4]}
                  resizeMode="contain"
                />
              )}

              {completedCount >= 5 && (
                <Image
                  source={require("../assets/images/rocket_detail5.png")}
                  style={[styles.part, styles.part5]}
                  resizeMode="contain"
                />
              )}

              {completedCount >= 6 && (
                <Image
                  source={require("../assets/images/rocket_detail6.png")}
                  style={[styles.part, styles.part6]}
                  resizeMode="contain"
                />
              )}

              {completedCount >= 7 && (
                <Image
                  source={require("../assets/images/rocket_detail7.png")}
                  style={[styles.part, styles.part7]}
                  resizeMode="contain"
                />
              )}

              {completedCount >= 8 && (
                <Image
                  source={require("../assets/images/rocket_detail8.png")}
                  style={[styles.part, styles.part8]}
                  resizeMode="contain"
                />
              )}

              <Text style={styles.hintText}>
                Проходь рівні, щоб зібрати всі частини ракети
              </Text>
            </>
          )}
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },

  backButton: {
    position: "absolute",
    top: 45,
    left: 20,
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 20,
  },

  backText: {
    color: "white",
    fontSize: 30,
    fontWeight: "bold",
  },

  card: {
    marginTop: 85,
    alignSelf: "center",
    width: "88%",
    height: "82%",
    backgroundColor: "rgba(20, 18, 70, 0.78)",
    borderRadius: 28,
    padding: 18,
    alignItems: "center",
  },

  title: {
    color: "white",
    fontSize: 30,
    fontWeight: "bold",
  },

  subtitle: {
    color: "#cfefff",
    fontSize: 17,
    marginTop: 6,
  },

  rocketBox: {
    marginTop: 20,
    width: "100%",
    height: 520,
    alignItems: "center",
    justifyContent: "center",
  },

  part: {
    position: "absolute",
    width: 550,
    height: 550,
  },

  part1: {
    top: -180,
    left: -110,
  },

  part2: {
    top: -50,
    left: -60,
  },

  part3: {
    top: -70,
    left: -175,
  },

  part4: {
    top: 10,
    left: -120,
  },

  part5: {
    top: -100,
    left: -110,
  },

  part6: {
    top: 100,
    left: -140,
  },

  part7: {
    top: 80,
    left: -100,
  },

  part8: {
    top: 170,
    left: -110,
  },

  fullRocket: {
    width: 260,
    height: 430,
  },

  hintText: {
    position: "absolute",
    bottom: 10,
    color: "#b8ff5c",
    fontSize: 17,
    textAlign: "center",
    fontWeight: "bold",
    paddingHorizontal: 10,
  },

  completeText: {
    color: "#b8ff5c",
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 10,
  },

  completeSubText: {
    color: "white",
    fontSize: 16,
    textAlign: "center",
    marginTop: 8,
  },
});