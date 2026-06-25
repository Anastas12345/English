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

const LESSON_ID = "39df52f4-5549-4d91-8f46-017ab82d8955";

type SchoolImageKey =
  | "BOOK"
  | "PEN"
  | "BAG"
  | "DESK"
  | "CHAIR"
  | "TEACHER"
  | "SCHOOL";

type SchoolItem = {
  word: string;
  translation: string;
  image: any;
};

const schoolImages: Record<SchoolImageKey, any> = {
  BOOK: require("../assets/images/book.png"),
  PEN: require("../assets/images/pen.png"),
  BAG: require("../assets/images/bag.png"),
  DESK: require("../assets/images/desk.png"),
  CHAIR: require("../assets/images/chair.png"),
  TEACHER: require("../assets/images/teacher.png"),
  SCHOOL: require("../assets/images/school.png"),
};

const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

export default function Level5TasksScreen() {
  const [stage, setStage] = useState<
    "intro" | "cards" | "odd" | "picture" | "complete"
  >("intro");

  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [cardIndex, setCardIndex] = useState(0);

  const [oddIndex, setOddIndex] = useState(0);
  const [selectedOdd, setSelectedOdd] = useState("");
  const [oddFeedback, setOddFeedback] = useState<"correct" | "wrong" | null>(
    null
  );

  const [pictureIndex, setPictureIndex] = useState(0);
  const [selectedPictureAnswer, setSelectedPictureAnswer] = useState("");
  const [pictureFeedback, setPictureFeedback] = useState<
    "correct" | "wrong" | null
  >(null);
  const [pictureOptions, setPictureOptions] = useState<string[]>([]);

  useEffect(() => {
    fetch(`${API_URL}/lesson/${LESSON_ID}`)
      .then((res) => res.json())
      .then((data) => {
        setTasks(data.data.tasks);
        setLoading(false);
      })
      .catch((error) => {
        console.log("Помилка завантаження Level 5:", error);
        setLoading(false);
      });
  }, []);

  const flashcardTask = tasks.find((task) => task.type === "flashcard");
  const oddTask = tasks.find((task) => task.title === "School Odd Word");
  const pictureTask = tasks.find(
    (task) => task.title === "School Picture Word"
  );

  const schoolItems: SchoolItem[] =
    flashcardTask?.questions?.map((word: string, index: number) => ({
      word,
      translation: flashcardTask.options[index],
      image: schoolImages[word as SchoolImageKey],
    })) || [];

  const oddQuestions: string[] = oddTask?.questions || [];
  const oddAnswers: string[] = oddTask?.correctAnswers || [];

  const pictureQuestions: string[] = pictureTask?.questions || [];
  const allPictureOptions: string[] = pictureTask?.options || [];
  const pictureAnswers: string[] = pictureTask?.correctAnswers || [];

  useEffect(() => {
    if (allPictureOptions.length > 0 && pictureQuestions.length > 0) {
      const currentWord = pictureQuestions[pictureIndex];

      const options = shuffleArray([
        currentWord,
        ...allPictureOptions
          .filter((item) => item !== currentWord)
          .slice(0, 2),
      ]);

      setPictureOptions(options);
    }
  }, [tasks, pictureIndex]);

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
      console.log("Помилка збереження прогресу Level 5:", error);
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

    if (stage === "odd") {
      setOddIndex(0);
      setSelectedOdd("");
      setOddFeedback(null);
      setStage("cards");
    }

    if (stage === "picture") {
      setPictureIndex(0);
      setSelectedPictureAnswer("");
      setPictureFeedback(null);
      setStage("odd");
    }

    if (stage === "complete") {
      setPictureIndex(0);
      setSelectedPictureAnswer("");
      setPictureFeedback(null);
      setStage("picture");
    }
  };

  const nextCard = () => {
    if (cardIndex < schoolItems.length - 1) {
      setCardIndex(cardIndex + 1);
    } else {
      setOddIndex(0);
      setSelectedOdd("");
      setOddFeedback(null);
      setStage("odd");
    }
  };

  const checkOddWord = (word: string) => {
    const correctAnswer = oddAnswers[oddIndex];

    setSelectedOdd(word);

    if (word === correctAnswer) {
      setOddFeedback("correct");

      setTimeout(() => {
        if (oddIndex < oddQuestions.length - 1) {
          setOddIndex(oddIndex + 1);
          setSelectedOdd("");
          setOddFeedback(null);
        } else {
          setPictureIndex(0);
          setSelectedPictureAnswer("");
          setPictureFeedback(null);
          setStage("picture");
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

  const checkPictureAnswer = (answer: string) => {
    const correctAnswer = pictureAnswers[pictureIndex];

    setSelectedPictureAnswer(answer);

    if (answer === correctAnswer) {
      setPictureFeedback("correct");

      setTimeout(async () => {
        if (pictureIndex < pictureQuestions.length - 1) {
          setPictureIndex(pictureIndex + 1);
          setSelectedPictureAnswer("");
          setPictureFeedback(null);
        } else {
          await saveLessonProgress();
          setStage("complete");
        }
      }, 700);
    } else {
      setPictureFeedback("wrong");

      setTimeout(() => {
        setSelectedPictureAnswer("");
        setPictureFeedback(null);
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
        source={require("../assets/images/level5_final.png")}
        style={styles.fullBackground}
        resizeMode="cover"
      >
        <Pressable style={styles.backButton} onPress={goBackTask}>
          <Text style={styles.backButtonText}>←</Text>
        </Pressable>

        <Pressable
          style={styles.hiddenNextButton}
          onPress={() => router.push("/chapters?level=6" as any)}
        />
      </ImageBackground>
    );
  }

  if (stage === "intro") {
    return (
      <ImageBackground
        source={require("../assets/images/level5_intro.png")}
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
      source={require("../assets/images/level5.png")}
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
              {flashcardTask?.text || "Запамʼятай шкільні слова"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {cardIndex + 1}/{schoolItems.length}
              </Text>

              <Image
                source={schoolItems[cardIndex]?.image}
                style={styles.schoolImage}
                resizeMode="contain"
              />

              <Text style={styles.word}>{schoolItems[cardIndex]?.word}</Text>

              <Text style={styles.translation}>
                {schoolItems[cardIndex]?.translation}
              </Text>

              <Pressable style={styles.button} onPress={nextCard}>
                <Text style={styles.buttonText}>ДАЛІ</Text>
              </Pressable>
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
                      onPress={() => checkOddWord(word)}
                    >
                      <Text style={styles.optionText}>{word}</Text>
                    </Pressable>
                  ))}
              </View>
            </View>
          </>
        )}

        {stage === "picture" && (
          <>
            <Text style={styles.taskTitle}>
              {pictureTask?.text || "Обери слово до картинки"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {pictureIndex + 1}/{pictureQuestions.length}
              </Text>

              <Image
                source={
                  schoolImages[
                    pictureQuestions[pictureIndex] as SchoolImageKey
                  ]
                }
                style={styles.schoolImage}
                resizeMode="contain"
              />

              <View style={styles.optionsBox}>
                {pictureOptions.map((option) => (
                  <Pressable
                    key={option}
                    style={[
                      styles.optionButton,
                      selectedPictureAnswer === option &&
                        pictureFeedback === "correct" &&
                        styles.correct,
                      selectedPictureAnswer === option &&
                        pictureFeedback === "wrong" &&
                        styles.wrong,
                    ]}
                    onPress={() => checkPictureAnswer(option)}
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

  schoolImage: {
    width: 300,
    height: 300,
    marginBottom: 10,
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
});