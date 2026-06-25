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

const LESSON_ID = "4007c7ba-85c8-4a7b-8581-459fe4fbf071";

type TravelImageKey =
  | "CAR"
  | "BUS"
  | "TRAIN"
  | "PLANE"
  | "SHIP"
  | "ROAD"
  | "MAP";

type TravelItem = {
  word: string;
  translation: string;
  image: any;
};

type MemoryCard = {
  id: string;
  value: string;
  pair: string;
  type: "word" | "image";
};

const travelImages: Record<TravelImageKey, any> = {
  CAR: require("../assets/images/car.png"),
  BUS: require("../assets/images/bus.png"),
  TRAIN: require("../assets/images/train.png"),
  PLANE: require("../assets/images/plane.png"),
  SHIP: require("../assets/images/ship.png"),
  ROAD: require("../assets/images/road.png"),
  MAP: require("../assets/images/map.png"),
};

const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

export default function Level7TasksScreen() {
  const [stage, setStage] = useState<
    "intro" | "cards" | "missing" | "memory" | "complete"
  >("intro");

  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [cardIndex, setCardIndex] = useState(0);

  const [missingIndex, setMissingIndex] = useState(0);
  const [showMissingQuestion, setShowMissingQuestion] = useState(false);
  const [selectedMissing, setSelectedMissing] = useState("");
  const [missingFeedback, setMissingFeedback] = useState<
    "correct" | "wrong" | null
  >(null);
  const [missingOptions, setMissingOptions] = useState<string[]>([]);

  const [memoryCards, setMemoryCards] = useState<MemoryCard[]>([]);
  const [openedCards, setOpenedCards] = useState<MemoryCard[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);

  useEffect(() => {
    fetch(`${API_URL}/lesson/${LESSON_ID}`)
      .then((res) => res.json())
      .then((data) => {
        setTasks(data.data.tasks);
        setLoading(false);
      })
      .catch((error) => {
        console.log("Помилка завантаження Level 7:", error);
        setLoading(false);
      });
  }, []);

  const flashcardTask = tasks.find((task) => task.type === "flashcard");
  const missingTask = tasks.find((task) => task.title === "Travel Missing");
  const memoryTask = tasks.find((task) => task.title === "Travel Memory");

  const travelItems: TravelItem[] =
    flashcardTask?.questions?.map((word: string, index: number) => ({
      word,
      translation: flashcardTask.options[index],
      image: travelImages[word as TravelImageKey],
    })) || [];

  const missingQuestions: string[] = missingTask?.questions || [];
  const allMissingOptions: string[] = missingTask?.options || [];
  const missingAnswers: string[] = missingTask?.correctAnswers || [];

  const memoryPairs: string[] = memoryTask?.correctAnswers || [];

  useEffect(() => {
    if (allMissingOptions.length > 0 && missingAnswers.length > 0) {
      const correctAnswer = missingAnswers[missingIndex];

      const options = shuffleArray([
        correctAnswer,
        ...allMissingOptions
          .filter((item) => item !== correctAnswer)
          .slice(0, 2),
      ]);

      setMissingOptions(options);
    }
  }, [tasks, missingIndex]);

  useEffect(() => {
    if (memoryPairs.length > 0) {
      resetMemory();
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
      console.log("Помилка збереження прогресу Level 7:", error);
    }
  };

  const resetMissing = () => {
    setMissingIndex(0);
    setShowMissingQuestion(false);
    setSelectedMissing("");
    setMissingFeedback(null);
  };

  const resetMemory = () => {
    setOpenedCards([]);
    setMatchedPairs([]);

    const cards: MemoryCard[] = [];

    memoryPairs.forEach((pair) => {
      const [word] = pair.split("=");

      cards.push({
        id: `${word}-word`,
        value: word,
        pair: word,
        type: "word",
      });

      cards.push({
        id: `${word}-image`,
        value: word,
        pair: word,
        type: "image",
      });
    });

    setMemoryCards(shuffleArray(cards));
  };

  const goBackTask = () => {
    if (stage === "intro") {
      router.back();
    }

    if (stage === "cards") {
      setCardIndex(0);
      setStage("intro");
    }

    if (stage === "missing") {
      resetMissing();
      setStage("cards");
    }

    if (stage === "memory") {
      resetMemory();
      setStage("missing");
    }

    if (stage === "complete") {
      resetMemory();
      setStage("memory");
    }
  };

  const nextCard = () => {
    if (cardIndex < travelItems.length - 1) {
      setCardIndex(cardIndex + 1);
    } else {
      resetMissing();
      setStage("missing");
    }
  };

  const startMissingQuestion = () => {
    setShowMissingQuestion(true);
  };

  const checkMissing = (answer: string) => {
    const correctAnswer = missingAnswers[missingIndex];

    setSelectedMissing(answer);

    if (answer === correctAnswer) {
      setMissingFeedback("correct");

      setTimeout(() => {
        if (missingIndex < missingQuestions.length - 1) {
          setMissingIndex(missingIndex + 1);
          setShowMissingQuestion(false);
          setSelectedMissing("");
          setMissingFeedback(null);
        } else {
          resetMemory();
          setStage("memory");
        }
      }, 700);
    } else {
      setMissingFeedback("wrong");

      setTimeout(() => {
        setSelectedMissing("");
        setMissingFeedback(null);
      }, 700);
    }
  };

  const openMemoryCard = (card: MemoryCard) => {
    if (matchedPairs.includes(card.pair)) return;
    if (openedCards.find((item) => item.id === card.id)) return;
    if (openedCards.length === 2) return;

    const newOpened = [...openedCards, card];
    setOpenedCards(newOpened);

    if (newOpened.length === 2) {
      const [first, second] = newOpened;

      if (first.pair === second.pair && first.type !== second.type) {
        setTimeout(() => {
          const newMatched = [...matchedPairs, first.pair];

          setMatchedPairs(newMatched);
          setOpenedCards([]);

          if (newMatched.length === memoryPairs.length) {
            saveLessonProgress();
            setStage("complete");
          }
        }, 700);
      } else {
        setTimeout(() => {
          setOpenedCards([]);
        }, 700);
      }
    }
  };

  const currentMissingSet =
    missingQuestions[missingIndex]?.split("|").map((item) => item.trim()) || [];

  const missingWord = missingAnswers[missingIndex];

  const visibleMissingSet = showMissingQuestion
    ? currentMissingSet.filter((item) => item !== missingWord)
    : currentMissingSet;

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
        source={require("../assets/images/level7_final.png")}
        style={styles.fullBackground}
        resizeMode="cover"
      >
        <Pressable style={styles.backButton} onPress={goBackTask}>
          <Text style={styles.backButtonText}>←</Text>
        </Pressable>

        <Pressable
          style={styles.hiddenNextButton}
          onPress={() => router.push("/chapters?level=8" as any)}
        />
      </ImageBackground>
    );
  }

  if (stage === "intro") {
    return (
      <ImageBackground
        source={require("../assets/images/level7_intro.png")}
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
      source={require("../assets/images/level7.png")}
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
              {flashcardTask?.text || "Запамʼятай подорож"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {cardIndex + 1}/{travelItems.length}
              </Text>

              <Image
                source={travelItems[cardIndex]?.image}
                style={styles.travelImage}
                resizeMode="contain"
              />

              <Text style={styles.word}>{travelItems[cardIndex]?.word}</Text>

              <Text style={styles.translation}>
                {travelItems[cardIndex]?.translation}
              </Text>

              <Pressable style={styles.button} onPress={nextCard}>
                <Text style={styles.buttonText}>ДАЛІ</Text>
              </Pressable>
            </View>
          </>
        )}

        {stage === "missing" && (
          <>
            <Text style={styles.taskTitle}>
              {missingTask?.text || "Що зникло?"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {missingIndex + 1}/{missingQuestions.length}
              </Text>

              <View style={styles.missingImagesBox}>
                {visibleMissingSet.map((word) => (
                  <View key={word} style={styles.missingImageItem}>
                    <Image
                      source={travelImages[word as TravelImageKey]}
                      style={styles.smallTravelImage}
                      resizeMode="contain"
                    />
                  </View>
                ))}
              </View>

              {!showMissingQuestion ? (
                <Pressable
                  style={styles.button}
                  onPress={startMissingQuestion}
                >
                  <Text style={styles.buttonText}>ПЕРЕВІРИТИ</Text>
                </Pressable>
              ) : (
                <>
                  <Text style={styles.questionText}>ЩО ЗНИКЛО?</Text>

                  <View style={styles.optionsBox}>
                    {missingOptions.map((option) => (
                      <Pressable
                        key={option}
                        style={[
                          styles.optionButton,
                          selectedMissing === option &&
                            missingFeedback === "correct" &&
                            styles.correct,
                          selectedMissing === option &&
                            missingFeedback === "wrong" &&
                            styles.wrong,
                        ]}
                        onPress={() => checkMissing(option)}
                      >
                        <Text style={styles.optionText}>{option}</Text>
                      </Pressable>
                    ))}
                  </View>
                </>
              )}
            </View>
          </>
        )}

        {stage === "memory" && (
          <>
            <Text style={styles.taskTitle}>
              {memoryTask?.text || "Знайди пару"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.hintText}>Відкрий слово і картинку</Text>

              <View style={styles.memoryGrid}>
                {memoryCards.map((card) => {
                  const isOpen = openedCards.some(
                    (item) => item.id === card.id
                  );
                  const isMatched = matchedPairs.includes(card.pair);

                  return (
                    <Pressable
                      key={card.id}
                      style={[
                        styles.memoryCard,
                        isOpen && styles.selected,
                        isMatched && styles.done,
                      ]}
                      onPress={() => openMemoryCard(card)}
                    >
                      {isOpen || isMatched ? (
                        card.type === "word" ? (
                          <Text style={styles.memoryText}>{card.value}</Text>
                        ) : (
                          <Image
                            source={
                              travelImages[card.value as TravelImageKey]
                            }
                            style={styles.memoryImage}
                            resizeMode="contain"
                          />
                        )
                      ) : (
                        <Text style={styles.memoryText}>?</Text>
                      )}
                    </Pressable>
                  );
                })}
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

  travelImage: {
    width: 150,
    height: 150,
    marginBottom: 10,
  },

  smallTravelImage: {
    width: 200,
    height: 200,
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
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 16,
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

  missingImagesBox: {
    flexDirection: "row",
    gap: 12,
    marginVertical: 20,
  },

  missingImageItem: {
    backgroundColor: "rgba(255,255,255,0.15)",
    width: 105,
    height: 105,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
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

  hintText: {
    color: "#cfefff",
    fontSize: 16,
    marginBottom: 15,
    textAlign: "center",
  },

  memoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
  },

  memoryCard: {
    width: 95,
    height: 75,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },

  memoryText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },

  memoryImage: {
    width: 65,
    height: 65,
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
});