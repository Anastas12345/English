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

const LESSON_ID = "b5b28700-27bd-4798-a9a8-f12992b20530";

type AnimalImageKey =
  | "CAT"
  | "DOG"
  | "DUCK"
  | "FISH"
  | "BIRD"
  | "RABBIT"
  | "HORSE";

type AnimalItem = {
  word: string;
  translation: string;
  image: any;
};

type PairItem = {
  en: string;
  ua: string;
};

const animalImages: Record<AnimalImageKey, any> = {
  CAT: require("../assets/images/cat.png"),
  DOG: require("../assets/images/dog.png"),
  DUCK: require("../assets/images/duck.png"),
  FISH: require("../assets/images/fish.png"),
  BIRD: require("../assets/images/bird.png"),
  RABBIT: require("../assets/images/rabbit.png"),
  HORSE: require("../assets/images/horse.png"),
};

const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

export default function Level2TasksScreen() {
  const [stage, setStage] = useState<
    "intro" | "cards" | "choice" | "match" | "complete"
  >("intro");

  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [cardIndex, setCardIndex] = useState(0);
  const [choiceIndex, setChoiceIndex] = useState(0);

  const [selectedChoice, setSelectedChoice] = useState("");
  const [choiceFeedback, setChoiceFeedback] = useState<"correct" | "wrong" | null>(
    null
  );

  const [selectedWord, setSelectedWord] = useState("");
  const [matched, setMatched] = useState<string[]>([]);
  const [matchFeedback, setMatchFeedback] = useState<{
    word: string;
    imageWord: string;
    correct: boolean;
  } | null>(null);

  const [shuffledChoiceOptions, setShuffledChoiceOptions] = useState<string[]>(
    []
  );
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
        console.log("Помилка завантаження Level 2:", error);
        setLoading(false);
      });
  }, []);

  const flashcardTask = tasks.find((task) => task.type === "flashcard");
  const choiceTask = tasks.find((task) => task.type === "options");
  const matchingTask = tasks.find((task) => task.type === "matching");

  const animals: AnimalItem[] =
    flashcardTask?.questions?.map((word: string, index: number) => ({
      word,
      translation: flashcardTask.options[index],
      image: animalImages[word as AnimalImageKey],
    })) || [];

  const choiceQuestions: string[] = choiceTask?.questions || [];
  const choiceOptions: string[] = choiceTask?.options || [];
  const choiceAnswers: string[] = choiceTask?.correctAnswers || [];

  const matchWords: string[] = matchingTask?.questions || [];

  const matchPairs: PairItem[] =
    matchingTask?.correctAnswers?.map((pair: string) => {
      const [en, ua] = pair.split("=");

      return {
        en,
        ua,
      };
    }) || [];

  useEffect(() => {
    if (choiceOptions.length > 0) {
      setShuffledChoiceOptions(shuffleArray(choiceOptions));
    }

    if (matchWords.length > 0) {
      setShuffledMatchWords(shuffleArray(matchWords));
      setShuffledMatchImages(shuffleArray(matchWords));
    }
  }, [tasks, choiceIndex]);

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
      console.log("Помилка збереження прогресу Level 2:", error);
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

    if (stage === "choice") {
      setChoiceIndex(0);
      setSelectedChoice("");
      setChoiceFeedback(null);
      setStage("cards");
    }

    if (stage === "match") {
      setSelectedWord("");
      setMatched([]);
      setMatchFeedback(null);
      setStage("choice");
    }

    if (stage === "complete") {
      setSelectedWord("");
      setMatched([]);
      setMatchFeedback(null);
      setStage("match");
    }
  };

  const nextCard = () => {
    if (cardIndex < animals.length - 1) {
      setCardIndex(cardIndex + 1);
    } else {
      setChoiceIndex(0);
      setSelectedChoice("");
      setChoiceFeedback(null);
      setShuffledChoiceOptions(shuffleArray(choiceOptions));
      setStage("choice");
    }
  };

  const checkChoice = (option: string) => {
    const correctAnswer = choiceAnswers[choiceIndex];

    setSelectedChoice(option);

    if (option === correctAnswer) {
      setChoiceFeedback("correct");

      setTimeout(() => {
        if (choiceIndex < choiceQuestions.length - 1) {
          setChoiceIndex(choiceIndex + 1);
          setSelectedChoice("");
          setChoiceFeedback(null);
          setShuffledChoiceOptions(shuffleArray(choiceOptions));
        } else {
          setSelectedChoice("");
          setChoiceFeedback(null);
          setSelectedWord("");
          setMatched([]);
          setShuffledMatchWords(shuffleArray(matchWords));
          setShuffledMatchImages(shuffleArray(matchWords));
          setStage("match");
        }
      }, 700);
    } else {
      setChoiceFeedback("wrong");

      setTimeout(() => {
        setSelectedChoice("");
        setChoiceFeedback(null);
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
        source={require("../assets/images/level2_final.png")}
        style={styles.fullBackground}
        resizeMode="cover"
      >
        <Pressable style={styles.backButton} onPress={goBackTask}>
          <Text style={styles.backButtonText}>←</Text>
        </Pressable>

        <Pressable
          style={styles.hiddenNextButton}
          onPress={() => router.push("/chapters?level=3" as any)}
        />
      </ImageBackground>
    );
  }

  if (stage === "intro") {
    return (
      <ImageBackground
        source={require("../assets/images/level2_intro.png")}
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
      source={require("../assets/images/level2.png")}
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
              {flashcardTask?.text || "Запамʼятай тварин"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {cardIndex + 1}/{animals.length}
              </Text>

              <Image
                source={animals[cardIndex]?.image}
                style={styles.animalImage}
                resizeMode="contain"
              />

              <Text style={styles.word}>{animals[cardIndex]?.word}</Text>

              <Text style={styles.translation}>
                {animals[cardIndex]?.translation}
              </Text>

              <Pressable style={styles.button} onPress={nextCard}>
                <Text style={styles.buttonText}>ДАЛІ</Text>
              </Pressable>
            </View>
          </>
        )}

        {stage === "choice" && (
          <>
            <Text style={styles.taskTitle}>
              {choiceTask?.text || "Обери правильний переклад"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {choiceIndex + 1}/{choiceQuestions.length}
              </Text>

              <Text style={styles.word}>{choiceQuestions[choiceIndex]}</Text>

              <View style={styles.optionsBox}>
                {shuffledChoiceOptions.map((option) => (
                  <Pressable
                    key={option}
                    style={[
                      styles.optionButton,
                      selectedChoice === option &&
                        choiceFeedback === "correct" &&
                        styles.correct,
                      selectedChoice === option &&
                        choiceFeedback === "wrong" &&
                        styles.wrong,
                    ]}
                    onPress={() => checkChoice(option)}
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
              {matchingTask?.text || "Зʼєднай слово з картинкою"}
            </Text>

            <View style={styles.card}>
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
                        source={animalImages[word as AnimalImageKey]}
                        style={styles.matchAnimalImage}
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

  animalImage: {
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
    marginTop: 10,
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

  matchAnimalImage: {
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
});