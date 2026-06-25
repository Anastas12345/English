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

const LESSON_ID = "238fb300-7954-43c3-94c9-9367f43df321";

type FoodImageKey =
  | "APPLE"
  | "BANANA"
  | "BREAD"
  | "MILK"
  | "EGG"
  | "CHEESE"
  | "WATER";

type FoodItem = {
  word: string;
  translation: string;
  image: any;
};

const foodImages: Record<FoodImageKey, any> = {
  APPLE: require("../assets/images/apple.png"),
  BANANA: require("../assets/images/banana.png"),
  BREAD: require("../assets/images/bread.png"),
  MILK: require("../assets/images/milk.png"),
  EGG: require("../assets/images/egg.png"),
  CHEESE: require("../assets/images/cheese.png"),
  WATER: require("../assets/images/water.png"),
};

const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

export default function Level3TasksScreen() {
  const [stage, setStage] = useState<
    "intro" | "cards" | "trueFalse" | "match" | "complete"
  >("intro");
const [achievement, setAchievement] = useState<null | {
  icon: string;
  title: string;
  text: string;
}>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [cardIndex, setCardIndex] = useState(0);
  const [trueFalseIndex, setTrueFalseIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [trueFalseFeedback, setTrueFalseFeedback] = useState<
    "correct" | "wrong" | null
  >(null);

  const [selectedWord, setSelectedWord] = useState("");
  const [matched, setMatched] = useState<string[]>([]);
  const [matchFeedback, setMatchFeedback] = useState<{
    word: string;
    imageWord: string;
    correct: boolean;
  } | null>(null);

  const [shuffledMatchWords, setShuffledMatchWords] = useState<string[]>([]);
  const [shuffledMatchImages, setShuffledMatchImages] = useState<string[]>([]);

  useEffect(() => {
    fetch(`${API_URL}/lesson/${LESSON_ID}`)
      .then((res) => res.json())
      .then((data) => {
        setTasks(data.data.tasks);
        setLoading(false);
      })
      .catch((error) => {
        console.log("Помилка завантаження Level 3:", error);
        setLoading(false);
      });
  }, []);

  const flashcardTask = tasks.find((task) => task.type === "flashcard");
  const trueFalseTask = tasks.find((task) => task.type === "text");
  const matchingTask = tasks.find((task) => task.type === "matching");

  const foodItems: FoodItem[] =
    flashcardTask?.questions?.map((word: string, index: number) => ({
      word,
      translation: flashcardTask.options[index],
      image: foodImages[word as FoodImageKey],
    })) || [];

  const trueFalseQuestions: string[] = trueFalseTask?.questions || [];
  const trueFalseOptions: string[] = trueFalseTask?.options || [];
  const trueFalseAnswers: string[] = trueFalseTask?.correctAnswers || [];

  const matchWords: string[] = matchingTask?.questions || [];

  useEffect(() => {
    if (matchWords.length > 0) {
      setShuffledMatchWords(shuffleArray(matchWords));
      setShuffledMatchImages(shuffleArray(matchWords));
    }
  }, [tasks]);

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
      console.log("Помилка збереження прогресу Level 3:", error);
    }
  };
const showLevel3Achievement = async () => {
  setAchievement({
    icon: "📚",
    title: "Досягнення отримано!",
    text: "Словознавець",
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

    if (stage === "trueFalse") {
      setTrueFalseIndex(0);
      setSelectedAnswer("");
      setTrueFalseFeedback(null);
      setStage("cards");
    }

    if (stage === "match") {
      setSelectedWord("");
      setMatched([]);
      setMatchFeedback(null);
      setShuffledMatchWords(shuffleArray(matchWords));
      setShuffledMatchImages(shuffleArray(matchWords));
      setStage("trueFalse");
    }

    if (stage === "complete") {
      setSelectedWord("");
      setMatched([]);
      setMatchFeedback(null);
      setShuffledMatchWords(shuffleArray(matchWords));
      setShuffledMatchImages(shuffleArray(matchWords));
      setStage("match");
    }
  };

  const nextCard = () => {
    if (cardIndex < foodItems.length - 1) {
      setCardIndex(cardIndex + 1);
    } else {
      setTrueFalseIndex(0);
      setSelectedAnswer("");
      setTrueFalseFeedback(null);
      setStage("trueFalse");
    }
  };

  const checkTrueFalse = (answer: string) => {
    const correctAnswer = trueFalseAnswers[trueFalseIndex];

    setSelectedAnswer(answer);

    if (answer === correctAnswer) {
      setTrueFalseFeedback("correct");

      setTimeout(() => {
        if (trueFalseIndex < trueFalseQuestions.length - 1) {
          setTrueFalseIndex(trueFalseIndex + 1);
          setSelectedAnswer("");
          setTrueFalseFeedback(null);
        } else {
          setSelectedWord("");
          setMatched([]);
          setMatchFeedback(null);
          setShuffledMatchWords(shuffleArray(matchWords));
          setShuffledMatchImages(shuffleArray(matchWords));
          setStage("match");
        }
      }, 700);
    } else {
      setTrueFalseFeedback("wrong");

      setTimeout(() => {
        setSelectedAnswer("");
        setTrueFalseFeedback(null);
      }, 700);
    }
  };

  const checkImageMatch = (imageWord: string) => {
    if (!selectedWord) return;

    const isCorrect = selectedWord === imageWord;

    setMatchFeedback({
      word: selectedWord,
      imageWord,
      correct: isCorrect,
    });

    if (isCorrect) {
      const newMatched = [...matched, selectedWord];

      setTimeout(async () => {
        setMatched(newMatched);
        setSelectedWord("");
        setMatchFeedback(null);

        if (newMatched.length === matchWords.length) {
          await saveLessonProgress();
await showLevel3Achievement();
setStage("complete");
        }
      }, 700);
    } else {
      setTimeout(() => {
        setSelectedWord("");
        setMatchFeedback(null);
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
      source={require("../assets/images/level3_final.png")}
      style={styles.fullBackground}
      resizeMode="cover"
    >
      <Pressable style={styles.backButton} onPress={goBackTask}>
        <Text style={styles.backButtonText}>←</Text>
      </Pressable>

      <Pressable
        style={styles.hiddenNextButton}
        onPress={() => router.push("/chapters?level=4" as any)}
      />

      {achievement && (
        <View style={styles.achievementOverlay}>
          <View style={styles.achievementPopup}>
            <Text style={styles.achievementIcon}>{achievement.icon}</Text>
            <Text style={styles.achievementTitle}>
              {achievement.title}
            </Text>
            <Text style={styles.achievementText}>
              {achievement.text}
            </Text>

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
        source={require("../assets/images/level3_intro.png")}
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
      source={require("../assets/images/level3.png")}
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
              {flashcardTask?.text || "Запамʼятай їжу"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {cardIndex + 1}/{foodItems.length}
              </Text>

              <Image
                source={foodItems[cardIndex]?.image}
                style={styles.foodImage}
                resizeMode="contain"
              />

              <Text style={styles.word}>{foodItems[cardIndex]?.word}</Text>

              <Text style={styles.translation}>
                {foodItems[cardIndex]?.translation}
              </Text>

              <Pressable style={styles.button} onPress={nextCard}>
                <Text style={styles.buttonText}>ДАЛІ</Text>
              </Pressable>
            </View>
          </>
        )}

        {stage === "trueFalse" && (
          <>
            <Text style={styles.taskTitle}>
              {trueFalseTask?.text || "Правда чи неправда"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {trueFalseIndex + 1}/{trueFalseQuestions.length}
              </Text>

              <Text style={styles.questionText}>
                {trueFalseQuestions[trueFalseIndex]}
              </Text>

              <View style={styles.trueFalseBox}>
                {trueFalseOptions.map((option) => (
                  <Pressable
                    key={option}
                    style={[
                      styles.trueFalseButton,
                      selectedAnswer === option &&
                        trueFalseFeedback === "correct" &&
                        styles.correct,
                      selectedAnswer === option &&
                        trueFalseFeedback === "wrong" &&
                        styles.wrong,
                    ]}
                    onPress={() => checkTrueFalse(option)}
                  >
                    <Text style={styles.optionText}>{option}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </>
        )}

        {stage === "match" && (
          <>
            <Text style={styles.taskTitle}>
              {matchingTask?.text || "Перетягни слово до картинки"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.hintText}>
                Натисни слово, потім відповідну картинку
              </Text>

              <View style={styles.matchContainer}>
                <View>
                  {shuffledMatchWords.map((word) => (
                    <Pressable
                      key={word}
                      disabled={matched.includes(word)}
                      style={[
                        styles.matchButton,
                        selectedWord === word && styles.selected,
                        matched.includes(word) && styles.done,
                        matchFeedback?.word === word &&
                          (matchFeedback.correct
                            ? styles.correct
                            : styles.wrong),
                      ]}
                      onPress={() => setSelectedWord(word)}
                    >
                      <Text style={styles.matchText}>{word}</Text>
                    </Pressable>
                  ))}
                </View>

                <View>
                  {shuffledMatchImages.map((word) => (
                    <Pressable
                      key={word}
                      disabled={matched.includes(word)}
                      style={[
                        styles.imageOption,
                        matched.includes(word) && styles.done,
                        matchFeedback?.imageWord === word &&
                          (matchFeedback.correct
                            ? styles.correct
                            : styles.wrong),
                      ]}
                      onPress={() => checkImageMatch(word)}
                    >
                      <Image
                        source={foodImages[word as FoodImageKey]}
                        style={styles.matchFoodImage}
                        resizeMode="contain"
                      />
                    </Pressable>
                  ))}
                </View>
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

  foodImage: {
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

  questionText: {
    color: "white",
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 25,
  },

  trueFalseBox: {
    flexDirection: "row",
    gap: 14,
  },

  trueFalseButton: {
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingVertical: 15,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: "center",
  },

  optionText: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },

  hintText: {
    color: "#cfefff",
    fontSize: 16,
    marginBottom: 15,
    textAlign: "center",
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

  matchContainer: {
    flexDirection: "row",
    gap: 24,
    alignItems: "center",
  },

  matchButton: {
    backgroundColor: "rgba(255,255,255,0.15)",
    width: 130,
    paddingVertical: 16,
    borderRadius: 15,
    marginBottom: 12,
    alignItems: "center",
  },

  matchText: {
    color: "white",
    fontSize: 17,
    fontWeight: "bold",
    textAlign: "center",
  },

  imageOption: {
    backgroundColor: "rgba(255,255,255,0.15)",
    width: 95,
    height: 95,
    borderRadius: 18,
    marginBottom: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  matchFoodImage: {
    width: 75,
    height: 75,
  },

  selected: {
    backgroundColor: "#8b6cff",
  },

  done: {
    backgroundColor: "#6bcf75",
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