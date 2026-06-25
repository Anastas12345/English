import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { API_URL } from "../api";

const LESSON_ID = "36f375b7-72d4-4a03-a27b-ee695932a54e";

type NatureImageKey =
  | "TREE"
  | "FLOWER"
  | "SUN"
  | "MOON"
  | "STAR"
  | "RAIN"
  | "CLOUD";

type NatureItem = {
  word: string;
  translation: string;
  image: any;
};

const natureImages: Record<NatureImageKey, any> = {
  TREE: require("../assets/images/tree.png"),
  FLOWER: require("../assets/images/flower.png"),
  SUN: require("../assets/images/sun.png"),
  MOON: require("../assets/images/moon.png"),
  STAR: require("../assets/images/star.png"),
  RAIN: require("../assets/images/rain.png"),
  CLOUD: require("../assets/images/cloud.png"),
};

const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

export default function Level6TasksScreen() {
  const [stage, setStage] = useState<
    "intro" | "cards" | "chooseImage" | "translation" | "complete"
  >("intro");
const [achievement, setAchievement] = useState<null | {
  icon: string;
  title: string;
  text: string;
}>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [cardIndex, setCardIndex] = useState(0);

  const [imageIndex, setImageIndex] = useState(0);
  const [selectedImage, setSelectedImage] = useState("");
  const [imageFeedback, setImageFeedback] = useState<"correct" | "wrong" | null>(
    null
  );
  const [imageOptions, setImageOptions] = useState<string[]>([]);

  const [translationIndex, setTranslationIndex] = useState(0);
  const [selectedTranslation, setSelectedTranslation] = useState("");
  const [translationFeedback, setTranslationFeedback] = useState<
    "correct" | "wrong" | null
  >(null);
  const [translationOptions, setTranslationOptions] = useState<string[]>([]);

  useEffect(() => {
    fetch(`${API_URL}/lesson/${LESSON_ID}`)
      .then((res) => res.json())
      .then((data) => {
        setTasks(data.data.tasks);
        setLoading(false);
      })
      .catch((error) => {
        console.log("Помилка завантаження Level 6:", error);
        setLoading(false);
      });
  }, []);

  const flashcardTask = tasks.find((task) => task.type === "flashcard");
  const chooseImageTask = tasks.find(
    (task) => task.title === "Nature Choose Image"
  );
  const translationTask = tasks.find(
    (task) => task.title === "Nature Translation"
  );

  const natureItems: NatureItem[] =
    flashcardTask?.questions?.map((word: string, index: number) => ({
      word,
      translation: flashcardTask.options[index],
      image: natureImages[word as NatureImageKey],
    })) || [];

  const imageQuestions: string[] = chooseImageTask?.questions || [];
  const allImageOptions: string[] = chooseImageTask?.options || [];
  const imageAnswers: string[] = chooseImageTask?.correctAnswers || [];

  const translationQuestions: string[] = translationTask?.questions || [];
  const allTranslationOptions: string[] = translationTask?.options || [];
  const translationAnswers: string[] = translationTask?.correctAnswers || [];

  useEffect(() => {
    if (allImageOptions.length > 0 && imageQuestions.length > 0) {
      const currentWord = imageQuestions[imageIndex];

      const options = shuffleArray([
        currentWord,
        ...allImageOptions
          .filter((item) => item !== currentWord)
          .slice(0, 2),
      ]);

      setImageOptions(options);
    }
  }, [tasks, imageIndex]);

  useEffect(() => {
    if (allTranslationOptions.length > 0 && translationQuestions.length > 0) {
      const correctAnswer = translationAnswers[translationIndex];

      const options = shuffleArray([
        correctAnswer,
        ...allTranslationOptions
          .filter((item) => item !== correctAnswer)
          .slice(0, 2),
      ]);

      setTranslationOptions(options);
    }
  }, [tasks, translationIndex]);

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
      console.log("Помилка збереження прогресу Level 6:", error);
    }
  };
const showLevel6Achievement = async () => {
  setAchievement({
    icon: "⭐",
    title: "Досягнення отримано!",
    text: "Дослідник",
  });

  setTimeout(() => {
    setAchievement(null);
  }, 2500);
};
  const goBackTask = () => {
    if (stage === "intro") {
      router.back();
    }

    if (stage === "cards") {
      setCardIndex(0);
      setStage("intro");
    }

    if (stage === "chooseImage") {
      setImageIndex(0);
      setSelectedImage("");
      setImageFeedback(null);
      setStage("cards");
    }

    if (stage === "translation") {
      setTranslationIndex(0);
      setSelectedTranslation("");
      setTranslationFeedback(null);
      setStage("chooseImage");
    }

    if (stage === "complete") {
      setTranslationIndex(0);
      setSelectedTranslation("");
      setTranslationFeedback(null);
      setStage("translation");
    }
  };

  const nextCard = () => {
    if (cardIndex < natureItems.length - 1) {
      setCardIndex(cardIndex + 1);
    } else {
      setImageIndex(0);
      setSelectedImage("");
      setImageFeedback(null);
      setStage("chooseImage");
    }
  };

  const checkImage = (word: string) => {
    const correctAnswer = imageAnswers[imageIndex];

    setSelectedImage(word);

    if (word === correctAnswer) {
      setImageFeedback("correct");

      setTimeout(() => {
        if (imageIndex < imageQuestions.length - 1) {
          setImageIndex(imageIndex + 1);
          setSelectedImage("");
          setImageFeedback(null);
        } else {
          setTranslationIndex(0);
          setSelectedTranslation("");
          setTranslationFeedback(null);
          setStage("translation");
        }
      }, 700);
    } else {
      setImageFeedback("wrong");

      setTimeout(() => {
        setSelectedImage("");
        setImageFeedback(null);
      }, 700);
    }
  };

  const checkTranslation = (answer: string) => {
    const correctAnswer = translationAnswers[translationIndex];

    setSelectedTranslation(answer);

    if (answer === correctAnswer) {
      setTranslationFeedback("correct");

      setTimeout(async () => {
        if (translationIndex < translationQuestions.length - 1) {
          setTranslationIndex(translationIndex + 1);
          setSelectedTranslation("");
          setTranslationFeedback(null);
        } else {
          await saveLessonProgress();
await showLevel6Achievement();
setStage("complete");
        }
      }, 700);
    } else {
      setTranslationFeedback("wrong");

      setTimeout(() => {
        setSelectedTranslation("");
        setTranslationFeedback(null);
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
      source={require("../assets/images/level6_final.png")}
      style={styles.fullBackground}
      resizeMode="cover"
    >
      <Pressable style={styles.backButton} onPress={goBackTask}>
        <Text style={styles.backButtonText}>←</Text>
      </Pressable>

      <Pressable
        style={styles.hiddenNextButton}
        onPress={() => router.push("/chapters?level=7" as any)}
      />

      {achievement && (
        <View style={styles.achievementOverlay}>
          <View style={styles.achievementPopup}>
            <Text style={styles.achievementIcon}>{achievement.icon}</Text>
            <Text style={styles.achievementTitle}>{achievement.title}</Text>
            <Text style={styles.achievementText}>{achievement.text}</Text>

            <Pressable
              style={styles.achievementButton}
              onPress={() => setAchievement(null)}
            >
              <Text style={styles.achievementButtonText}>OK</Text>
            </Pressable>
          </View>
        </View>
      )}
    </ImageBackground>
  );
}

  if (stage === "intro") {
    return (
      <ImageBackground
        source={require("../assets/images/level6_intro.png")}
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
      source={require("../assets/images/level6.png")}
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
              {flashcardTask?.text || "Запамʼятай природу"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {cardIndex + 1}/{natureItems.length}
              </Text>

              <Image
                source={natureItems[cardIndex]?.image}
                style={styles.natureImage}
                resizeMode="contain"
              />

              <Text style={styles.word}>{natureItems[cardIndex]?.word}</Text>

              <Text style={styles.translation}>
                {natureItems[cardIndex]?.translation}
              </Text>

              <Pressable style={styles.button} onPress={nextCard}>
                <Text style={styles.buttonText}>ДАЛІ</Text>
              </Pressable>
            </View>
          </>
        )}

        {stage === "chooseImage" && (
          <>
            <Text style={styles.taskTitle}>
              {chooseImageTask?.text || "Обери правильну картинку"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {imageIndex + 1}/{imageQuestions.length}
              </Text>

              <Text style={styles.word}>{imageQuestions[imageIndex]}</Text>

              <View style={styles.imageOptionsBox}>
                {imageOptions.map((word) => (
                  <Pressable
                    key={word}
                    style={[
                      styles.imageOption,
                      selectedImage === word &&
                        imageFeedback === "correct" &&
                        styles.correct,
                      selectedImage === word &&
                        imageFeedback === "wrong" &&
                        styles.wrong,
                    ]}
                    onPress={() => checkImage(word)}
                  >
                    <Image
                      source={natureImages[word as NatureImageKey]}
                      style={styles.optionImage}
                      resizeMode="contain"
                    />
                  </Pressable>
                ))}
              </View>
            </View>
          </>
        )}

        {stage === "translation" && (
          <>
            <Text style={styles.taskTitle}>
              {translationTask?.text || "Обери англійський переклад"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {translationIndex + 1}/{translationQuestions.length}
              </Text>

              <Text style={styles.translationQuestion}>
                {translationQuestions[translationIndex]}
              </Text>

              <View style={styles.optionsBox}>
                {translationOptions.map((option) => (
                  <Pressable
                    key={option}
                    style={[
                      styles.optionButton,
                      selectedTranslation === option &&
                        translationFeedback === "correct" &&
                        styles.correct,
                      selectedTranslation === option &&
                        translationFeedback === "wrong" &&
                        styles.wrong,
                    ]}
                    onPress={() => checkTranslation(option)}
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

  natureImage: {
    width: 300,
    height: 300,
    marginBottom: 10,
  },

  word: {
    color: "white",
    fontSize: 38,
    fontWeight: "bold",
    marginBottom: 18,
    textAlign: "center",
  },

  translation: {
    color: "#b9ff7a",
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 22,
  },

  translationQuestion: {
    color: "#b9ff7a",
    fontSize: 34,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 20,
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

  imageOptionsBox: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
    marginTop: 10,
  },

  imageOption: {
    backgroundColor: "rgba(255,255,255,0.15)",
    width: 95,
    height: 95,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },

  optionImage: {
    width: 75,
    height: 75,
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
  achievementOverlay: {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0,0,0,0.55)",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 999,
},

achievementPopup: {
  width: "82%",
  backgroundColor: "rgba(25, 25, 80, 0.96)",
  borderRadius: 28,
  padding: 24,
  alignItems: "center",
  borderWidth: 3,
  borderColor: "#b8ff5c",
},

achievementIcon: {
  fontSize: 55,
  marginBottom: 10,
},

achievementTitle: {
  color: "white",
  fontSize: 24,
  fontWeight: "bold",
  textAlign: "center",
},

achievementText: {
  color: "#b8ff5c",
  fontSize: 22,
  fontWeight: "bold",
  textAlign: "center",
  marginTop: 8,
},

achievementButton: {
  marginTop: 20,
  backgroundColor: "#b8ff5c",
  paddingVertical: 12,
  paddingHorizontal: 35,
  borderRadius: 20,
},

achievementButtonText: {
  color: "#27235c",
  fontSize: 18,
  fontWeight: "bold",
},
});