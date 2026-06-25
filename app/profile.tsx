import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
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

const WORDS = [
  { word: "HELLO", translation: "Привіт", level: 1 },
  { word: "GOODBYE", translation: "Бувай", level: 1 },
  { word: "CAT", translation: "Кіт", level: 2 },
  { word: "DOG", translation: "Собака", level: 2 },
  { word: "APPLE", translation: "Яблуко", level: 3 },
  { word: "BANANA", translation: "Банан", level: 3 },
  { word: "MOTHER", translation: "Мама", level: 4 },
  { word: "FATHER", translation: "Тато", level: 4 },
  { word: "BOOK", translation: "Книга", level: 5 },
  { word: "SCHOOL", translation: "Школа", level: 5 },
  { word: "TREE", translation: "Дерево", level: 6 },
  { word: "SUN", translation: "Сонце", level: 6 },
  { word: "CAR", translation: "Машина", level: 7 },
  { word: "PLANE", translation: "Літак", level: 7 },
  { word: "RED", translation: "Червоний", level: 8 },
  { word: "BLUE", translation: "Синій", level: 8 },
];

export default function ProfileScreen() {
  const [email, setEmail] = useState("");
  const [completedCount, setCompletedCount] = useState(0);

  const [showBlitz, setShowBlitz] = useState(false);
  const [cards, setCards] = useState<typeof WORDS>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  const loadProfile = async () => {
    try {
      const savedEmail = await AsyncStorage.getItem("email");
      const userId = await AsyncStorage.getItem("userId");

      if (savedEmail) {
        setEmail(savedEmail);
      }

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
      console.log("Помилка завантаження профілю:", error);
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem("accessToken");
    await AsyncStorage.removeItem("refreshToken");
    await AsyncStorage.removeItem("userId");
    await AsyncStorage.removeItem("email");

    router.replace("/auth");
  };

  const startBlitz = () => {
    const availableWords = WORDS.filter(
      (item) => item.level <= completedCount
    );

    const randomCards = [...availableWords]
      .sort(() => Math.random() - 0.5)
      .slice(0, 5);

    setCards(randomCards);
    setCardIndex(0);
    setShowTranslation(false);
    setShowBlitz(true);
  };

  const nextCard = () => {
    if (cardIndex < cards.length - 1) {
      setCardIndex(cardIndex + 1);
      setShowTranslation(false);
    } else {
      setShowBlitz(false);
      setCardIndex(0);
      setShowTranslation(false);
    }
  };

  const progressPercent = Math.round((completedCount / 9) * 100);

  return (
    <ImageBackground
      source={require("../assets/images/profile.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>←</Text>
      </Pressable>

      <Pressable style={styles.logoutButton} onPress={logout}>
  <Text style={styles.logoutText}>Вийти</Text>
</Pressable>

      <View style={styles.profileCard}>
        <Text style={styles.title}>Профіль</Text>

        <Text style={styles.email}>{email || "Користувач"}</Text>

        <Text style={styles.progressText}>
          Прогрес: {completedCount}/9 рівнів
        </Text>

        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${progressPercent}%` },
            ]}
          />
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{completedCount}</Text>
            <Text style={styles.statText}>Рівнів</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{completedCount * 7}</Text>
            <Text style={styles.statText}>Слів</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{completedCount * 3}</Text>
            <Text style={styles.statText}>Завдань</Text>
          </View>
        </View>

        <Text style={styles.achievementTitle}>Досягнення</Text>

        <View style={styles.achievements}>
          <View style={styles.achievementBox}>
            <Text
              style={[
                styles.achievement,
                completedCount < 1 && styles.locked,
              ]}
            >
              🏆
            </Text>
            <Text style={styles.achievementText}>Перший крок</Text>
          </View>

          <View style={styles.achievementBox}>
            <Text
              style={[
                styles.achievement,
                completedCount < 3 && styles.locked,
              ]}
            >
              📚
            </Text>
            <Text style={styles.achievementText}>Словознавець</Text>
          </View>

          <View style={styles.achievementBox}>
            <Text
              style={[
                styles.achievement,
                completedCount < 6 && styles.locked,
              ]}
            >
              ⭐
            </Text>
            <Text style={styles.achievementText}>Дослідник</Text>
          </View>

          <View style={styles.achievementBox}>
            <Text
              style={[
                styles.achievement,
                completedCount < 9 && styles.locked,
              ]}
            >
              🚀
            </Text>
            <Text style={styles.achievementText}>Герой</Text>
          </View>
        </View>
      </View>

      {showBlitz && cards.length > 0 && (
        <View style={styles.blitzCard}>
          <Text style={styles.blitzTitle}>Бліц-повторення</Text>

          <Text style={styles.counter}>
            {cardIndex + 1}/{cards.length}
          </Text>

          <Text style={styles.word}>{cards[cardIndex].word}</Text>

          {showTranslation && (
            <Text style={styles.translation}>
              {cards[cardIndex].translation}
            </Text>
          )}

          {!showTranslation ? (
            <Pressable
              style={styles.smallButton}
              onPress={() => setShowTranslation(true)}
            >
              <Text style={styles.smallButtonText}>ПОКАЗАТИ ПЕРЕКЛАД</Text>
            </Pressable>
          ) : (
            <Pressable style={styles.smallButton} onPress={nextCard}>
              <Text style={styles.smallButtonText}>ДАЛІ</Text>
            </Pressable>
          )}
        </View>
      )}

      {!showBlitz && (
        <Pressable style={styles.startButton} onPress={startBlitz}>
          <Text style={styles.startButtonText}>ВПЕРЕД</Text>
        </Pressable>
      )}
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
    zIndex: 10,
  },

  backText: {
    color: "white",
    fontSize: 30,
    fontWeight: "bold",
  },

  logoutButton: {
  position: "absolute",
  top: 45,
  right: 20,
  paddingHorizontal: 15,
  height: 40,
  borderRadius: 20,
  backgroundColor: "rgba(255,255,255,0.25)",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 10,
},

logoutText: {
  color: "white",
  fontSize: 16,
  fontWeight: "bold",
},

  profileCard: {
    position: "absolute",
    top: 80,
    alignSelf: "center",
    width: "86%",
    backgroundColor: "rgba(20, 18, 70, 0.75)",
    borderRadius: 24,
    padding: 18,
    alignItems: "center",
  },

  title: {
    color: "white",
    fontSize: 30,
    fontWeight: "bold",
  },

  email: {
    color: "#cfefff",
    fontSize: 15,
    marginTop: 5,
  },

  progressText: {
    color: "white",
    fontSize: 17,
    marginTop: 12,
    fontWeight: "bold",
  },

  progressBar: {
    width: "100%",
    height: 14,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 10,
    marginTop: 8,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#b8ff5c",
    borderRadius: 10,
  },

  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 15,
  },

  statBox: {
    width: 79,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 16,
    padding: 4,
    alignItems: "center",
  },

  statNumber: {
    color: "#b8ff5c",
    fontSize: 24,
    fontWeight: "bold",
  },

  statText: {
    color: "white",
    fontSize: 12,
  },

  achievementTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 14,
  },

  achievements: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
  },

  achievementBox: {
    width: 65,
    alignItems: "center",
  },

  achievement: {
    fontSize: 28,
  },

  achievementText: {
    color: "white",
    fontSize: 9,
    textAlign: "center",
    marginTop: 3,
  },

  locked: {
    opacity: 0.25,
  },

  blitzCard: {
    position: "absolute",
    top: 360,
    alignSelf: "center",
    width: "82%",
    backgroundColor: "rgba(255,255,255,0.93)",
    borderRadius: 24,
    padding: 20,
    alignItems: "center",
  },

  blitzTitle: {
    color: "#27235c",
    fontSize: 24,
    fontWeight: "bold",
  },

  counter: {
    color: "#666",
    marginTop: 5,
  },

  word: {
    color: "#27235c",
    fontSize: 42,
    fontWeight: "bold",
    marginTop: 15,
  },

  translation: {
    color: "#4c9a2a",
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 8,
  },

  smallButton: {
    backgroundColor: "#b8ff5c",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 20,
    marginTop: 18,
  },

  smallButtonText: {
    color: "#27235c",
    fontWeight: "bold",
  },

  startButton: {
    position: "absolute",
    bottom: 90,
    alignSelf: "center",
    width: 190,
    height: 70,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },

  startButtonText: {
    color: "transparent",
  },
});