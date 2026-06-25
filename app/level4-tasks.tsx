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

const LESSON_ID = "bab05e20-83d3-44de-85a8-ab7be59fafea";

type FamilyImageKey =
  | "MOTHER"
  | "FATHER"
  | "SISTER"
  | "BROTHER"
  | "GRANDMA"
  | "GRANDPA"
  | "BABY";

type FamilyItem = {
  word: string;
  translation: string;
  image: any;
};

type MemoryCard = {
  id: string;
  value: string;
  pair: string;
  type: "word" | "translation";
};

const familyImages: Record<FamilyImageKey, any> = {
  MOTHER: require("../assets/images/mother.png"),
  FATHER: require("../assets/images/father.png"),
  SISTER: require("../assets/images/sister.png"),
  BROTHER: require("../assets/images/brother.png"),
  GRANDMA: require("../assets/images/grandma.png"),
  GRANDPA: require("../assets/images/grandpa.png"),
  BABY: require("../assets/images/baby.png"),
};

const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

export default function Level4TasksScreen() {
  const [stage, setStage] = useState<
    "intro" | "cards" | "memory" | "missing" | "complete"
  >("intro");

  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [cardIndex, setCardIndex] = useState(0);

  const [memoryCards, setMemoryCards] = useState<MemoryCard[]>([]);
  const [openedCards, setOpenedCards] = useState<MemoryCard[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);

  const [missingIndex, setMissingIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [answerFeedback, setAnswerFeedback] = useState<
    "correct" | "wrong" | null
  >(null);

  useEffect(() => {
    fetch(`${API_URL}/lesson/${LESSON_ID}`)
      .then((res) => res.json())
      .then((data) => {
        setTasks(data.data.tasks);
        setLoading(false);
      })
      .catch((error) => {
        console.log("Помилка завантаження Level 4:", error);
        setLoading(false);
      });
  }, []);

  const flashcardTask = tasks.find((task) => task.type === "flashcard");
  const memoryTask = tasks.find((task) => task.title === "Family Memory");
  const missingTask = tasks.find((task) => task.title === "Family Missing Word");

  const familyItems: FamilyItem[] =
    flashcardTask?.questions?.map((word: string, index: number) => ({
      word,
      translation: flashcardTask.options[index],
      image: familyImages[word as FamilyImageKey],
    })) || [];

  const memoryPairs: string[] = memoryTask?.correctAnswers || [];
  const missingQuestions: string[] = missingTask?.questions || [];
  const missingOptions: string[] = missingTask?.options || [];
  const missingAnswers: string[] = missingTask?.correctAnswers || [];

  useEffect(() => {
    if (memoryPairs.length > 0) {
      const cards: MemoryCard[] = [];

      memoryPairs.forEach((pair) => {
        const [word, translation] = pair.split("=");

        cards.push({
          id: `${word}-word`,
          value: word,
          pair: word,
          type: "word",
        });

        cards.push({
          id: `${word}-translation`,
          value: translation,
          pair: word,
          type: "translation",
        });
      });

      setMemoryCards(shuffleArray(cards));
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
      console.log("Помилка збереження прогресу Level 4:", error);
    }
  };

  const resetMemory = () => {
    setOpenedCards([]);
    setMatchedPairs([]);

    const cards: MemoryCard[] = [];

    memoryPairs.forEach((pair) => {
      const [word, translation] = pair.split("=");

      cards.push({
        id: `${word}-word`,
        value: word,
        pair: word,
        type: "word",
      });

      cards.push({
        id: `${word}-translation`,
        value: translation,
        pair: word,
        type: "translation",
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

    if (stage === "memory") {
      resetMemory();
      setStage("cards");
    }

    if (stage === "missing") {
      setMissingIndex(0);
      setSelectedAnswer("");
      setAnswerFeedback(null);
      setStage("memory");
    }

    if (stage === "complete") {
      setMissingIndex(0);
      setSelectedAnswer("");
      setAnswerFeedback(null);
      setStage("missing");
    }
  };

  const nextCard = () => {
    if (cardIndex < familyItems.length - 1) {
      setCardIndex(cardIndex + 1);
    } else {
      resetMemory();
      setStage("memory");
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
            setMissingIndex(0);
            setSelectedAnswer("");
            setAnswerFeedback(null);
            setStage("missing");
          }
        }, 700);
      } else {
        setTimeout(() => {
          setOpenedCards([]);
        }, 700);
      }
    }
  };

  const checkMissingAnswer = (answer: string) => {
    const correctAnswer = missingAnswers[missingIndex];

    setSelectedAnswer(answer);

    if (answer === correctAnswer) {
      setAnswerFeedback("correct");

      setTimeout(async () => {
        if (missingIndex < missingQuestions.length - 1) {
          setMissingIndex(missingIndex + 1);
          setSelectedAnswer("");
          setAnswerFeedback(null);
        } else {
          await saveLessonProgress();
          setStage("complete");
        }
      }, 700);
    } else {
      setAnswerFeedback("wrong");

      setTimeout(() => {
        setSelectedAnswer("");
        setAnswerFeedback(null);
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
        source={require("../assets/images/level4_final.png")}
        style={styles.fullBackground}
        resizeMode="cover"
      >
        <Pressable style={styles.backButton} onPress={goBackTask}>
          <Text style={styles.backButtonText}>←</Text>
        </Pressable>

        <Pressable
          style={styles.hiddenNextButton}
          onPress={() => router.push("/chapters?level=5" as any)}
        />
      </ImageBackground>
    );
  }

  if (stage === "intro") {
    return (
      <ImageBackground
        source={require("../assets/images/level4_intro.png")}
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
      source={require("../assets/images/level4.png")}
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
              {flashcardTask?.text || "Запамʼятай сімʼю"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {cardIndex + 1}/{familyItems.length}
              </Text>

              <Image
                source={familyItems[cardIndex]?.image}
                style={styles.familyImage}
                resizeMode="contain"
              />

              <Text style={styles.word}>{familyItems[cardIndex]?.word}</Text>

              <Text style={styles.translation}>
                {familyItems[cardIndex]?.translation}
              </Text>

              <Pressable style={styles.button} onPress={nextCard}>
                <Text style={styles.buttonText}>ДАЛІ</Text>
              </Pressable>
            </View>
          </>
        )}

        {stage === "memory" && (
          <>
            <Text style={styles.taskTitle}>
              {memoryTask?.text || "Знайди пару"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.hintText}>
                Відкрий слово і його переклад
              </Text>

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
                      <Text style={styles.memoryText}>
                        {isOpen || isMatched ? card.value : "?"}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </>
        )}

        {stage === "missing" &&
          (() => {
            const currentMissingWord = missingQuestions[missingIndex];

            const currentMissingOptions = shuffleArray([
              currentMissingWord,
              ...missingOptions
                .filter((item: string) => item !== currentMissingWord)
                .slice(0, 2),
            ]);

            return (
              <>
                <Text style={styles.taskTitle}>
                  {missingTask?.text || "Встав слово у речення"}
                </Text>

                <View style={styles.card}>
                  <Text style={styles.progress}>
                    {missingIndex + 1}/{missingQuestions.length}
                  </Text>

                  <Image
                    source={
                      familyImages[currentMissingWord as FamilyImageKey]
                    }
                    style={styles.familyImage}
                    resizeMode="contain"
                  />

                  <Text style={styles.questionText}>MY ___</Text>

                  <View style={styles.optionsBox}>
                    {currentMissingOptions.map((option) => (
                      <Pressable
                        key={option}
                        style={[
                          styles.optionButton,
                          selectedAnswer === option &&
                            answerFeedback === "correct" &&
                            styles.correct,
                          selectedAnswer === option &&
                            answerFeedback === "wrong" &&
                            styles.wrong,
                        ]}
                        onPress={() => checkMissingAnswer(option)}
                      >
                        <Text style={styles.optionText}>{option}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              </>
            );
          })()}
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

  familyImage: {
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
    height: 70,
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

  questionText: {
    color: "white",
    fontSize: 34,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 20,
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