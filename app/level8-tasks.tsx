import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { API_URL } from "../api";

const LESSON_ID = "a381b4b3-0273-4cab-8857-8e01b048e5ca";

type ColorKey =
  | "RED"
  | "BLUE"
  | "GREEN"
  | "YELLOW"
  | "PINK"
  | "ORANGE"
  | "PURPLE";

const colorValues: Record<ColorKey, string> = {
  RED: "#ff4b4b",
  BLUE: "#4b8bff",
  GREEN: "#53c96b",
  YELLOW: "#ffd84b",
  PINK: "#ff8ed1",
  ORANGE: "#ff9b3d",
  PURPLE: "#9b6bff",
};

const objectColors: Record<string, string> = {
  APPLE: "🍎",
  SUN: "☀️",
  GRASS: "🌿",
};

const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

export default function Level8TasksScreen() {
  const [stage, setStage] = useState<
    "intro" | "cards" | "chooseColor" | "objectColor" | "complete"
  >("intro");

  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [cardIndex, setCardIndex] = useState(0);

  const [chooseIndex, setChooseIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState("");
  const [colorFeedback, setColorFeedback] = useState<"correct" | "wrong" | null>(
    null
  );
  const [colorOptions, setColorOptions] = useState<string[]>([]);

  const [objectIndex, setObjectIndex] = useState(0);
  const [selectedObjectColor, setSelectedObjectColor] = useState("");
  const [objectFeedback, setObjectFeedback] = useState<
    "correct" | "wrong" | null
  >(null);
  const [objectOptions, setObjectOptions] = useState<string[]>([]);

  useEffect(() => {
    fetch(`${API_URL}/lesson/${LESSON_ID}`)
      .then((res) => res.json())
      .then((data) => {
        setTasks(data.data.tasks);
        setLoading(false);
      })
      .catch((error) => {
        console.log("Помилка завантаження Level 8:", error);
        setLoading(false);
      });
  }, []);

  const flashcardTask = tasks.find((task) => task.type === "flashcard");
  const chooseColorTask = tasks.find((task) => task.title === "Colors Choose");
  const objectColorTask = tasks.find((task) => task.title === "Colors Object");

  const colorWords: string[] = flashcardTask?.questions || [];
  const colorTranslations: string[] = flashcardTask?.options || [];

  const chooseQuestions: string[] = chooseColorTask?.questions || [];
  const allChooseOptions: string[] = chooseColorTask?.options || [];
  const chooseAnswers: string[] = chooseColorTask?.correctAnswers || [];

  const objectQuestions: string[] = objectColorTask?.questions || [];
  const allObjectOptions: string[] = objectColorTask?.options || [];
  const objectAnswers: string[] = objectColorTask?.correctAnswers || [];

  useEffect(() => {
    if (allChooseOptions.length > 0 && chooseQuestions.length > 0) {
      const correctAnswer = chooseAnswers[chooseIndex];

      setColorOptions(
        shuffleArray([
          correctAnswer,
          ...allChooseOptions
            .filter((item) => item !== correctAnswer)
            .slice(0, 2),
        ])
      );
    }
  }, [tasks, chooseIndex]);

  useEffect(() => {
    if (allObjectOptions.length > 0 && objectQuestions.length > 0) {
      const correctAnswer = objectAnswers[objectIndex];

      setObjectOptions(
        shuffleArray([
          correctAnswer,
          ...allObjectOptions
            .filter((item) => item !== correctAnswer)
            .slice(0, 2),
        ])
      );
    }
  }, [tasks, objectIndex]);

  const saveLessonProgress = async () => {
    try {
      const userId = await AsyncStorage.getItem("userId");

      if (!userId) {
        console.log("userId не знайдено");
        return;
      }

      await fetch(`${API_URL}/progress/complete-lesson`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          lessonId: LESSON_ID,
        }),
      });
    } catch (error) {
      console.log("Помилка збереження прогресу Level 8:", error);
    }
  };

  const goBackTask = () => {
    if (stage === "intro") {
      router.back();
    }

    if (stage === "cards") {
      setCardIndex(0);
      setStage("intro");
    }

    if (stage === "chooseColor") {
      setChooseIndex(0);
      setSelectedColor("");
      setColorFeedback(null);
      setStage("cards");
    }

    if (stage === "objectColor") {
      setObjectIndex(0);
      setSelectedObjectColor("");
      setObjectFeedback(null);
      setStage("chooseColor");
    }

    if (stage === "complete") {
      setObjectIndex(0);
      setSelectedObjectColor("");
      setObjectFeedback(null);
      setStage("objectColor");
    }
  };

  const nextCard = () => {
    if (cardIndex < colorWords.length - 1) {
      setCardIndex(cardIndex + 1);
    } else {
      setChooseIndex(0);
      setSelectedColor("");
      setColorFeedback(null);
      setStage("chooseColor");
    }
  };

  const checkColor = (color: string) => {
    const correctAnswer = chooseAnswers[chooseIndex];

    setSelectedColor(color);

    if (color === correctAnswer) {
      setColorFeedback("correct");

      setTimeout(() => {
        if (chooseIndex < chooseQuestions.length - 1) {
          setChooseIndex(chooseIndex + 1);
          setSelectedColor("");
          setColorFeedback(null);
        } else {
          setObjectIndex(0);
          setSelectedObjectColor("");
          setObjectFeedback(null);
          setStage("objectColor");
        }
      }, 700);
    } else {
      setColorFeedback("wrong");

      setTimeout(() => {
        setSelectedColor("");
        setColorFeedback(null);
      }, 700);
    }
  };

  const checkObjectColor = (color: string) => {
    const correctAnswer = objectAnswers[objectIndex];

    setSelectedObjectColor(color);

    if (color === correctAnswer) {
      setObjectFeedback("correct");

      setTimeout(async () => {
        if (objectIndex < objectQuestions.length - 1) {
          setObjectIndex(objectIndex + 1);
          setSelectedObjectColor("");
          setObjectFeedback(null);
        } else {
          await saveLessonProgress();
          setStage("complete");
        }
      }, 700);
    } else {
      setObjectFeedback("wrong");

      setTimeout(() => {
        setSelectedObjectColor("");
        setObjectFeedback(null);
      }, 700);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <Text style={styles.loadingText}>Завантаження...</Text>
      </View>
    );
  }

  if (stage === "complete") {
    return (
      <ImageBackground
        source={require("../assets/images/level8_final.png")}
        style={styles.fullBackground}
        resizeMode="cover"
      >
        <Pressable style={styles.backButton} onPress={goBackTask}>
          <Text style={styles.backButtonText}>←</Text>
        </Pressable>

        <Pressable
          style={styles.hiddenNextButton}
          onPress={() => router.push("/chapters?level=9" as any)}
        />
      </ImageBackground>
    );
  }

  if (stage === "intro") {
    return (
      <ImageBackground
        source={require("../assets/images/level8_intro.png")}
        style={styles.fullBackground}
        resizeMode="cover"
      >
        <Pressable style={styles.backButton} onPress={goBackTask}>
          <Text style={styles.backButtonText}>←</Text>
        </Pressable>

        <Pressable
          style={styles.hiddenNextButton}
          onPress={() => setStage("cards")}
        />
      </ImageBackground>
    );
  }

  return (
    <ImageBackground
      source={require("../assets/images/level8.png")}
      style={styles.fullBackground}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backButton} onPress={goBackTask}>
          <Text style={styles.backButtonText}>←</Text>
        </Pressable>

        {stage === "cards" && (
          <>
            <Text style={styles.taskTitle}>
              {flashcardTask?.text || "Запамʼятай кольори"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {cardIndex + 1}/{colorWords.length}
              </Text>

              <View
                style={[
                  styles.bigColorCircle,
                  {
                    backgroundColor:
                      colorValues[colorWords[cardIndex] as ColorKey],
                  },
                ]}
              />

              <Text style={styles.word}>{colorWords[cardIndex]}</Text>

              <Text style={styles.translation}>
                {colorTranslations[cardIndex]}
              </Text>

              <Pressable style={styles.button} onPress={nextCard}>
                <Text style={styles.buttonText}>ДАЛІ</Text>
              </Pressable>
            </View>
          </>
        )}

        {stage === "chooseColor" && (
          <>
            <Text style={styles.taskTitle}>
              {chooseColorTask?.text || "Обери правильний колір"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {chooseIndex + 1}/{chooseQuestions.length}
              </Text>

              <Text style={styles.word}>{chooseQuestions[chooseIndex]}</Text>

              <View style={styles.colorOptionsBox}>
                {colorOptions.map((color) => (
                  <Pressable
                    key={color}
                    style={[
                      styles.colorButton,
                      {
                        backgroundColor: colorValues[color as ColorKey],
                      },
                      selectedColor === color &&
                        colorFeedback === "correct" &&
                        styles.correctBorder,
                      selectedColor === color &&
                        colorFeedback === "wrong" &&
                        styles.wrongBorder,
                    ]}
                    onPress={() => checkColor(color)}
                  />
                ))}
              </View>
            </View>
          </>
        )}

        {stage === "objectColor" && (
          <>
            <Text style={styles.taskTitle}>
              {objectColorTask?.text || "ЯКИЙ ЦЕ КОЛІР?"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {objectIndex + 1}/{objectQuestions.length}
              </Text>

              <Text style={styles.objectEmoji}>
                {objectColors[objectQuestions[objectIndex]]}
              </Text>

              <Text style={styles.questionText}>ЯКИЙ ЦЕ КОЛІР?</Text>

              <View style={styles.optionsBox}>
                {objectOptions.map((option) => (
                  <Pressable
                    key={option}
                    style={[
                      styles.optionButton,
                      selectedObjectColor === option &&
                        objectFeedback === "correct" &&
                        styles.correct,
                      selectedObjectColor === option &&
                        objectFeedback === "wrong" &&
                        styles.wrong,
                    ]}
                    onPress={() => checkObjectColor(option)}
                  >
                    <Text style={styles.optionText}>{option}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </>
        )}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  fullBackground: {
    flex: 1,
    width: "100%",
    height: "100%",
  },

  loadingScreen: {
    flex: 1,
    backgroundColor: "#101826",
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    color: "white",
    fontSize: 24,
    fontWeight: "bold",
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.22)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  card: {
    width: "90%",
    backgroundColor: "rgba(20, 35, 55, 0.9)",
    borderRadius: 25,
    padding: 24,
    alignItems: "center",
  },

  progress: {
    color: "#cfefff",
    fontSize: 18,
    marginBottom: 8,
  },

  taskTitle: {
    color: "white",
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 18,
  },

  bigColorCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    marginBottom: 16,
    borderWidth: 5,
    borderColor: "white",
  },

  word: {
    color: "white",
    fontSize: 38,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },

  translation: {
    color: "#b9ff7a",
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 22,
  },

  colorOptionsBox: {
    flexDirection: "row",
    gap: 16,
    marginTop: 20,
  },

  colorButton: {
    width: 85,
    height: 85,
    borderRadius: 45,
    borderWidth: 4,
    borderColor: "white",
  },

  correctBorder: {
    borderColor: "#6bcf75",
    borderWidth: 7,
  },

  wrongBorder: {
    borderColor: "#ff5c5c",
    borderWidth: 7,
  },

  objectEmoji: {
    fontSize: 90,
    marginVertical: 12,
  },

  questionText: {
    color: "white",
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 18,
  },

  optionsBox: {
    width: "100%",
    gap: 12,
  },

  optionButton: {
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: "center",
  },

  optionText: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },

  correct: {
    backgroundColor: "#6bcf75",
  },

  wrong: {
    backgroundColor: "#ff5c5c",
  },

  button: {
    backgroundColor: "#8b6cff",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 20,
  },

  buttonText: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },

  backButton: {
    position: "absolute",
    top: 55,
    left: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(20,35,55,0.85)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },

  backButtonText: {
    color: "white",
    fontSize: 28,
    fontWeight: "bold",
  },

  hiddenNextButton: {
    position: "absolute",
    bottom: 20,
    right: 20,
    width: 160,
    height: 130,
    backgroundColor: "transparent",
  },
});