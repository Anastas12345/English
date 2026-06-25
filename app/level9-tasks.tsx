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


const LESSON_ID = "bd16b0da-a871-46b9-9f3f-ceb01a126aa9";

type ImageKey =
  | "DOG"
  | "BANANA"
  | "FATHER"
  | "SCHOOL"
  | "TREE";

const finalImages: Record<ImageKey, any> = {
  DOG: require("../assets/images/dog.png"),
  BANANA: require("../assets/images/banana.png"),
  FATHER: require("../assets/images/father.png"),
  SCHOOL: require("../assets/images/school.png"),
  TREE: require("../assets/images/tree.png"),
};

const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

export default function Level9TasksScreen() {
  const [stage, setStage] = useState<
    "intro" | "quiz" | "picture" | "odd" | "complete"
  >("intro");
const [achievement, setAchievement] = useState<null | {
  icon: string;
  title: string;
  text: string;
}>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedQuiz, setSelectedQuiz] = useState("");
  const [quizFeedback, setQuizFeedback] = useState<"correct" | "wrong" | null>(
    null
  );
  const [quizOptions, setQuizOptions] = useState<string[]>([]);

  const [pictureIndex, setPictureIndex] = useState(0);
  const [selectedPicture, setSelectedPicture] = useState("");
  const [pictureFeedback, setPictureFeedback] = useState<
    "correct" | "wrong" | null
  >(null);
  const [pictureOptions, setPictureOptions] = useState<string[]>([]);

  const [oddIndex, setOddIndex] = useState(0);
  const [selectedOdd, setSelectedOdd] = useState("");
  const [oddFeedback, setOddFeedback] = useState<"correct" | "wrong" | null>(
    null
  );
  const [oddOptions, setOddOptions] = useState<string[]>([]);

  useEffect(() => {
    fetch(`${API_URL}/lesson/${LESSON_ID}`)
      .then((res) => res.json())
      .then((data) => {
        setTasks(data.data.tasks);
        setLoading(false);
      })
      .catch((error) => {
        console.log("Помилка завантаження фіналу:", error);
        setLoading(false);
      });
  }, []);

  const mixedQuizTask = tasks.find((task) => task.title === "Final Mixed Quiz");
  const pictureQuizTask = tasks.find(
    (task) => task.title === "Final Picture Quiz"
  );
  const oddTask = tasks.find((task) => task.title === "Final Odd Word");

  const quizQuestions: string[] = mixedQuizTask?.questions || [];
  const allQuizOptions: string[] = mixedQuizTask?.options || [];
  const quizAnswers: string[] = mixedQuizTask?.correctAnswers || [];

  const pictureQuestions: string[] = pictureQuizTask?.questions || [];
  const allPictureOptions: string[] = pictureQuizTask?.options || [];
  const pictureAnswers: string[] =
  pictureQuizTask?.correctAnswers?.map((item: string) =>
    item.includes("=") ? item.split("=")[0] : item
  ) || [];

  const oddQuestions: string[] = oddTask?.questions || [];
  const oddAnswers: string[] = oddTask?.correctAnswers || [];
const logout = async () => {
  await AsyncStorage.removeItem("accessToken");
  await AsyncStorage.removeItem("refreshToken");
  await AsyncStorage.removeItem("userId");
  await AsyncStorage.removeItem("email");

  router.replace("/auth");
};
  useEffect(() => {
    if (allQuizOptions.length > 0 && quizAnswers.length > 0) {
      const correctAnswer = quizAnswers[quizIndex];

      setQuizOptions(
        shuffleArray([
          correctAnswer,
          ...allQuizOptions
            .filter((item) => item !== correctAnswer)
            .slice(0, 2),
        ])
      );
    }
  }, [tasks, quizIndex]);

  useEffect(() => {
    if (allPictureOptions.length > 0 && pictureAnswers.length > 0) {
      const correctAnswer = pictureAnswers[pictureIndex];

      setPictureOptions(
        shuffleArray([
          correctAnswer,
          ...allPictureOptions
            .filter((item) => item !== correctAnswer)
            .slice(0, 2),
        ])
      );
    }
  }, [tasks, pictureIndex]);

  useEffect(() => {
    if (oddQuestions.length > 0) {
      const options = oddQuestions[oddIndex]
        .split("|")
        .map((word) => word.trim());

      setOddOptions(shuffleArray(options));
    }
  }, [tasks, oddIndex]);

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
      console.log("Помилка збереження фіналу:", error);
    }
  };
const showFinalAchievement = async () => {
  setAchievement({
    icon: "🚀",
    title: "Досягнення отримано!",
    text: "Герой галактики",
  });

  setTimeout(() => {
    setAchievement(null);
  }, 2500);
};
  const goBackTask = () => {
    if (stage === "intro") {
      router.back();
    }

    if (stage === "quiz") {
      setQuizIndex(0);
      setSelectedQuiz("");
      setQuizFeedback(null);
      setStage("intro");
    }

    if (stage === "picture") {
      setPictureIndex(0);
      setSelectedPicture("");
      setPictureFeedback(null);
      setStage("quiz");
    }

    if (stage === "odd") {
      setOddIndex(0);
      setSelectedOdd("");
      setOddFeedback(null);
      setStage("picture");
    }

    if (stage === "complete") {
      setOddIndex(0);
      setSelectedOdd("");
      setOddFeedback(null);
      setStage("odd");
    }
  };

  const checkQuiz = (answer: string) => {
    const correctAnswer = quizAnswers[quizIndex];

    setSelectedQuiz(answer);

    if (answer === correctAnswer) {
      setQuizFeedback("correct");

      setTimeout(() => {
        if (quizIndex < quizQuestions.length - 1) {
          setQuizIndex(quizIndex + 1);
          setSelectedQuiz("");
          setQuizFeedback(null);
        } else {
          setPictureIndex(0);
          setSelectedPicture("");
          setPictureFeedback(null);
          setStage("picture");
        }
      }, 700);
    } else {
      setQuizFeedback("wrong");

      setTimeout(() => {
        setSelectedQuiz("");
        setQuizFeedback(null);
      }, 700);
    }
  };

  const checkPicture = (answer: string) => {
    const correctAnswer = pictureAnswers[pictureIndex];

    setSelectedPicture(answer);

    if (answer === correctAnswer) {
      setPictureFeedback("correct");

      setTimeout(() => {
        if (pictureIndex < pictureQuestions.length - 1) {
          setPictureIndex(pictureIndex + 1);
          setSelectedPicture("");
          setPictureFeedback(null);
        } else {
          setOddIndex(0);
          setSelectedOdd("");
          setOddFeedback(null);
          setStage("odd");
        }
      }, 700);
    } else {
      setPictureFeedback("wrong");

      setTimeout(() => {
        setSelectedPicture("");
        setPictureFeedback(null);
      }, 700);
    }
  };

  const checkOdd = (word: string) => {
    const correctAnswer = oddAnswers[oddIndex];

    setSelectedOdd(word);

    if (word === correctAnswer) {
      setOddFeedback("correct");

      setTimeout(async () => {
        if (oddIndex < oddQuestions.length - 1) {
          setOddIndex(oddIndex + 1);
          setSelectedOdd("");
          setOddFeedback(null);
        } else {
          await saveLessonProgress();
          await showFinalAchievement();
setStage("complete");
        }
      }, 700);
    } else {
      setOddFeedback("wrong");

      setTimeout(() => {
        setSelectedOdd("");
        setOddFeedback(null);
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
      source={require("../assets/images/level9_final.png")}
      style={styles.fullBackground}
      resizeMode="cover"
    >
      <View style={styles.finalBanner}>
  <Text style={styles.finalTitle}>
    🚀 Місію виконано!
  </Text>

  <Text style={styles.finalText}>
    Герой успішно повернувся додому.
  </Text>

  <View style={styles.finalButtonsRow}>
    <Pressable
      style={styles.smallFinalButton}
      onPress={() => router.replace("/chapters")}
    >
      <Text style={styles.smallFinalButtonText}>
        Лобі
      </Text>
    </Pressable>

    <Pressable
      style={styles.smallFinalButton}
      onPress={logout}
    >
      <Text style={styles.smallFinalButtonText}>
        Вийти
      </Text>
    </Pressable>
  </View>
</View>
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
              <Text style={styles.achievementButtonText}>ОК</Text>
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
        source={require("../assets/images/level9_intro.png")}
        style={styles.fullBackground}
        resizeMode="cover"
      >
        <Pressable style={styles.backButton} onPress={goBackTask}>
          <Text style={styles.backButtonText}>←</Text>
        </Pressable>

        <Pressable
          style={styles.hiddenNextButton}
          onPress={() => setStage("quiz")}
        />
      </ImageBackground>
    );
  }

  return (
    <ImageBackground
      source={require("../assets/images/level9.png")}
      style={styles.fullBackground}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backButton} onPress={goBackTask}>
          <Text style={styles.backButtonText}>←</Text>
        </Pressable>

        {stage === "quiz" && (
          <>
            <Text style={styles.taskTitle}>
              {mixedQuizTask?.text || "Обери правильний переклад"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {quizIndex + 1}/{quizQuestions.length}
              </Text>

              <Text style={styles.word}>{quizQuestions[quizIndex]}</Text>

              <View style={styles.optionsBox}>
                {quizOptions.map((option) => (
                  <Pressable
                    key={option}
                    style={[
                      styles.optionButton,
                      selectedQuiz === option &&
                        quizFeedback === "correct" &&
                        styles.correct,
                      selectedQuiz === option &&
                        quizFeedback === "wrong" &&
                        styles.wrong,
                    ]}
                    onPress={() => checkQuiz(option)}
                  >
                    <Text style={styles.optionText}>{option}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </>
        )}

        {stage === "picture" && (
          <>
            <Text style={styles.taskTitle}>
              {pictureQuizTask?.text || "Обери слово до картинки"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {pictureIndex + 1}/{pictureQuestions.length}
              </Text>

              <Image
                source={
                  finalImages[pictureQuestions[pictureIndex] as ImageKey]
                }
                style={styles.pictureImage}
                resizeMode="contain"
              />

              <View style={styles.optionsBox}>
                {pictureOptions.map((option) => (
                  <Pressable
                    key={option}
                    style={[
                      styles.optionButton,
                      selectedPicture === option &&
                        pictureFeedback === "correct" &&
                        styles.correct,
                      selectedPicture === option &&
                        pictureFeedback === "wrong" &&
                        styles.wrong,
                    ]}
                    onPress={() => checkPicture(option)}
                  >
                    <Text style={styles.optionText}>{option}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </>
        )}

        {stage === "odd" && (
          <>
            <Text style={styles.taskTitle}>
              {oddTask?.text || "Знайди зайве слово"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {oddIndex + 1}/{oddQuestions.length}
              </Text>

              <View style={styles.optionsBox}>
                {oddQuestions[oddIndex]
                  ?.split("|")
                  .map((item) => item.trim())
                  .map((word) => (
                    <Pressable
                      key={word}
                      style={[
                        styles.optionButton,
                        selectedOdd === word &&
                          oddFeedback === "correct" &&
                          styles.correct,
                        selectedOdd === word &&
                          oddFeedback === "wrong" &&
                          styles.wrong,
                      ]}
                      onPress={() => checkOdd(word)}
                    >
                      <Text style={styles.optionText}>{word}</Text>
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
    height: "97%",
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
    backgroundColor: "rgba(0,0,0,0.28)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  card: {
    width: "90%",
    backgroundColor: "rgba(20, 35, 55, 0.92)",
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

  word: {
    color: "white",
    fontSize: 38,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },

  pictureImage: {
    width: 300,
    height: 300,
    marginBottom: 20,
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
finalBanner: {
  position: "absolute",
  top: 60,

  alignSelf: "center",

  width: "90%",

  backgroundColor: "rgba(20,18,70,0.65)",

  borderRadius: 24,

  paddingVertical: 14,
  paddingHorizontal: 16,

  alignItems: "center",
},

finalTitle: {
  color: "white",
  fontSize: 24,
  fontWeight: "bold",
},

finalText: {
  color: "white",
  fontSize: 15,
  marginTop: 4,
  textAlign: "center",
},

finalButtonsRow: {
  flexDirection: "row",
  marginTop: 12,
},

smallFinalButton: {
  backgroundColor: "#b8ff5c",

  borderRadius: 18,

  paddingHorizontal: 18,
  paddingVertical: 10,

  marginHorizontal: 6,
},

smallFinalButtonText: {
  color: "#27235c",
  fontWeight: "bold",
},
});