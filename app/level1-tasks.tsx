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
import AsyncStorage from "@react-native-async-storage/async-storage";

const LESSON_ID = "1bbac662-3588-4c84-89a1-ba532ae5c3dc";

type WordItem = {
  word: string;
  transcription: string;
  translation: string;
};

type LetterItem = {
  id: number;
  letter: string;
};

type PairItem = {
  en: string;
  ua: string;
};

const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

export default function Level1TasksScreen() {
  const [stage, setStage] = useState<
    "cards" | "build" | "match" | "complete"
  >("cards");
const [achievement, setAchievement] = useState<null | {
  icon: string;
  title: string;
  text: string;
}>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [builtWord, setBuiltWord] = useState("");
  const [usedLetters, setUsedLetters] = useState<number[]>([]);
  const [selectedEn, setSelectedEn] = useState("");
  const [matched, setMatched] = useState<PairItem[]>([]);

  const [feedback, setFeedback] = useState<{
    en: string;
    ua: string;
    correct: boolean;
  } | null>(null);

  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [shuffledLetters, setShuffledLetters] = useState<LetterItem[]>([]);
  const [shuffledLeftWords, setShuffledLeftWords] = useState<string[]>([]);
  const [shuffledRightWords, setShuffledRightWords] = useState<string[]>([]);

  useEffect(() => {
    fetch(`${API_URL}/lesson/${LESSON_ID}`)
      .then((res) => res.json())
      .then((data) => {
        setTasks(data.data.tasks);
        setLoading(false);
      })
      .catch((error) => {
        console.log("Помилка завантаження завдань:", error);
        setLoading(false);
      });
  }, []);

  const flashcardTask = tasks.find((task) => task.type === "flashcard");
  const buildWordTask = tasks.find((task) => task.type === "build_word");
  const matchingTask = tasks.find((task) => task.type === "matching");

  const words: WordItem[] =
    flashcardTask?.questions?.map((word: string, index: number) => ({
      word,
      transcription: "",
      translation: flashcardTask.options[index],
    })) || [];

  const letters: LetterItem[] =
    buildWordTask?.options?.map((letter: string, index: number) => ({
      id: index + 1,
      letter,
    })) || [];

  const correctWord = buildWordTask?.correctAnswers?.[0] || "";

  const pairs: PairItem[] =
    matchingTask?.correctAnswers?.map((pair: string) => {
      const [en, ua] = pair.split("=");

      return {
        en,
        ua,
      };
    }) || [];

  const leftWords: string[] = matchingTask?.questions || [];
  const rightWords: string[] = matchingTask?.options || [];

  useEffect(() => {
    if (letters.length > 0) {
      setShuffledLetters(shuffleArray(letters));
    }

    if (leftWords.length > 0 && rightWords.length > 0) {
      setShuffledLeftWords(shuffleArray(leftWords));
      setShuffledRightWords(shuffleArray(rightWords));
    }
  }, [tasks]);

  const resetBuildTask = () => {
    setBuiltWord("");
    setUsedLetters([]);
    setShuffledLetters(shuffleArray(letters));
  };

  const resetMatchTask = () => {
    setSelectedEn("");
    setMatched([]);
    setFeedback(null);
    setShuffledLeftWords(shuffleArray(leftWords));
    setShuffledRightWords(shuffleArray(rightWords));
  };

  const goBackTask = () => {
    if (stage === "cards") {
      router.back();
    }

    if (stage === "build") {
      resetBuildTask();
      setStage("cards");
      setCardIndex(0);
    }

    if (stage === "match") {
      resetMatchTask();
      resetBuildTask();
      setStage("build");
    }

    if (stage === "complete") {
      resetMatchTask();
      setStage("match");
    }
  };

  const nextCard = () => {
    if (cardIndex < words.length - 1) {
      setCardIndex(cardIndex + 1);
    } else {
      resetBuildTask();
      setStage("build");
    }
  };

  const addLetter = (id: number, letter: string) => {
    const newWord = builtWord + letter;

    setBuiltWord(newWord);
    setUsedLetters((prev) => [...prev, id]);

    if (newWord === correctWord) {
      setTimeout(() => {
        resetMatchTask();
        setStage("match");
      }, 700);
    }

    if (!correctWord.startsWith(newWord)) {
      setTimeout(() => {
        setBuiltWord("");
        setUsedLetters([]);
      }, 700);
    }
  };

  const clearBuildTask = () => {
    setBuiltWord("");
    setUsedLetters([]);
  };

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
    console.log("Помилка збереження прогресу:", error);
  }
};
const showLevel1Achievement = async () => {
  setAchievement({
    icon: "🏆",
    title: "Досягнення отримано!",
    text: "Перший крок",
  });

  setTimeout(() => {
    setAchievement(null);
  }, 2500);
};
  const checkMatch = async (ua: string) => {
    if (!selectedEn) return;

    const pair = pairs.find((item) => item.en === selectedEn);
    const isCorrect = pair?.ua === ua;

    setFeedback({
      en: selectedEn,
      ua,
      correct: isCorrect,
    });

    if (isCorrect) {
      const newMatched = [...matched, { en: selectedEn, ua }];

      setTimeout(async () => {
        setMatched(newMatched);
        setSelectedEn("");
        setFeedback(null);

        if (newMatched.length === pairs.length) {
  await saveLessonProgress();
await showLevel1Achievement();
setStage("complete");
}
      }, 700);
    } else {
      setTimeout(() => {
        setSelectedEn("");
        setFeedback(null);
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
      source={require("../assets/images/level1_final.png")}
      style={styles.completeBackground}
      resizeMode="cover"
    >
      <Pressable style={styles.backButton} onPress={goBackTask}>
        <Text style={styles.backButtonText}>←</Text>
      </Pressable>

      <Pressable
        style={styles.hiddenNextButton}
        onPress={() => router.push("/chapters?level=2" as any)}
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

  return (
    <ImageBackground
      source={require("../assets/images/level1.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backButton} onPress={goBackTask}>
          <Text style={styles.backButtonText}>←</Text>
        </Pressable>

        {stage === "cards" && (
          <>
            <Text style={styles.taskTitle}>
              {flashcardTask?.text || "Запамʼятай слово"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.progress}>
                {cardIndex + 1}/{words.length}
              </Text>

              <Text style={styles.word}>{words[cardIndex]?.word}</Text>

              <Text style={styles.transcription}>
                {words[cardIndex]?.transcription}
              </Text>

              <Text style={styles.translation}>
                {words[cardIndex]?.translation}
              </Text>

              <Pressable style={styles.button} onPress={nextCard}>
                <Text style={styles.buttonText}>ДАЛІ</Text>
              </Pressable>
            </View>
          </>
        )}

        {stage === "build" && (
          <>
            <Text style={styles.taskTitle}>
              {buildWordTask?.text || "Склади слово"}
            </Text>

            <View style={styles.card}>
              <Text style={styles.translation}>
                {buildWordTask?.questions?.[0]}
              </Text>

              <View style={styles.answerBox}>
                <Text style={styles.answerText}>
                  {builtWord || "_ ".repeat(correctWord.length)}
                </Text>
              </View>

              <View style={styles.lettersRow}>
                {shuffledLetters
                  .filter((item) => !usedLetters.includes(item.id))
                  .map((item) => (
                    <Pressable
                      key={item.id}
                      style={styles.letterButton}
                      onPress={() => addLetter(item.id, item.letter)}
                    >
                      <Text style={styles.letterText}>{item.letter}</Text>
                    </Pressable>
                  ))}
              </View>

              <Pressable style={styles.smallButton} onPress={clearBuildTask}>
                <Text style={styles.buttonText}>Очистити</Text>
              </Pressable>
            </View>
          </>
        )}

        {stage === "match" && (
          <>
            <Text style={styles.taskTitle}>
              {matchingTask?.text || "Зʼєднай слова"}
            </Text>

            <View style={styles.card}>
              <View style={styles.matchContainer}>
                <View>
                  {shuffledLeftWords.map((en) => (
                    <Pressable
                      key={en}
                      disabled={matched.some((item) => item.en === en)}
                      style={[
                        styles.matchButton,
                        selectedEn === en && styles.selected,
                        matched.some((item) => item.en === en) && styles.done,
                        feedback?.en === en &&
                          (feedback.correct ? styles.correct : styles.wrong),
                      ]}
                      onPress={() => setSelectedEn(en)}
                    >
                      <Text style={styles.matchText}>{en}</Text>
                    </Pressable>
                  ))}
                </View>

                <View>
                  {shuffledRightWords.map((ua) => (
                    <Pressable
                      key={ua}
                      disabled={matched.some((item) => item.ua === ua)}
                      style={[
                        styles.matchButton,
                        matched.some((item) => item.ua === ua) && styles.done,
                        feedback?.ua === ua &&
                          (feedback.correct ? styles.correct : styles.wrong),
                      ]}
                      onPress={() => checkMatch(ua)}
                    >
                      <Text style={styles.matchText}>{ua}</Text>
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
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },

  completeBackground: {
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
    backgroundColor: "rgba(0,0,0,0.25)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  card: {
    width: "90%",
    backgroundColor: "rgba(20, 35, 55, 0.92)",
    borderRadius: 25,
    padding: 25,
    alignItems: "center",
  },

  progress: {
    color: "#cfefff",
    fontSize: 18,
    marginBottom: 10,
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
    marginBottom: 10,
    textAlign: "center",
  },

  transcription: {
    color: "#cfefff",
    fontSize: 22,
    marginBottom: 20,
  },

  translation: {
    color: "#b9ff7a",
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 25,
  },

  button: {
    backgroundColor: "#8b6cff",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 20,
  },

  smallButton: {
    backgroundColor: "#8b6cff",
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 18,
    marginTop: 20,
  },

  buttonText: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },

  answerBox: {
    backgroundColor: "rgba(255,255,255,0.15)",
    padding: 20,
    borderRadius: 18,
    marginBottom: 25,
    minWidth: 220,
    alignItems: "center",
  },

  answerText: {
    color: "white",
    fontSize: 32,
    fontWeight: "bold",
    letterSpacing: 4,
  },

  lettersRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
  },

  letterButton: {
    backgroundColor: "#b9ff7a",
    width: 55,
    height: 55,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },

  letterText: {
    color: "#203040",
    fontSize: 26,
    fontWeight: "bold",
  },

  matchContainer: {
    flexDirection: "row",
    gap: 20,
  },

  matchButton: {
    backgroundColor: "rgba(255,255,255,0.15)",
    width: 140,
    paddingVertical: 15,
    borderRadius: 15,
    marginBottom: 12,
    alignItems: "center",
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

  matchText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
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
    bottom: 25,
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