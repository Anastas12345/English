import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { API_URL } from "../api";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    if (!email || !password || (!isLogin && !username)) {
      Alert.alert("Помилка", "Заповни всі поля");
      return;
    }

    try {
      setLoading(true);

      const endpoint = isLogin ? "/auth/login" : "/auth/register";

      const body = isLogin
        ? {
            email,
            password,
          }
        : {
            email,
            username,
            password,
          };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        Alert.alert("Помилка", "Невірні дані або користувач уже існує");
        return;
      }

      console.log("AUTH RESULT:", result);

await AsyncStorage.setItem("accessToken", result.data.accessToken);
await AsyncStorage.setItem("refreshToken", result.data.refreshToken);
await AsyncStorage.setItem("userId", result.data.userId);

router.push("/chapters" as any);
    } catch (error) {
      console.log(error);
      Alert.alert("Помилка", "Не вдалося підключитися до сервера");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require("../assets/images/level1.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>
            {isLogin ? "Вхід" : "Реєстрація"}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#cfefff"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />

          {!isLogin && (
            <TextInput
              style={styles.input}
              placeholder="Username"
              placeholderTextColor="#cfefff"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />
          )}

          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#cfefff"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Pressable style={styles.button} onPress={handleAuth}>
            <Text style={styles.buttonText}>
              {loading
                ? "Зачекай..."
                : isLogin
                ? "Увійти"
                : "Зареєструватися"}
            </Text>
          </Pressable>

          <Pressable onPress={() => setIsLogin(!isLogin)}>
            <Text style={styles.switchText}>
              {isLogin
                ? "Немає акаунта? Зареєструватися"
                : "Вже є акаунт? Увійти"}
            </Text>
          </Pressable>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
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

  title: {
    color: "white",
    fontSize: 30,
    fontWeight: "bold",
    marginBottom: 25,
  },

  input: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 15,
    paddingVertical: 14,
    paddingHorizontal: 18,
    color: "white",
    fontSize: 18,
    marginBottom: 15,
  },

  button: {
    backgroundColor: "#8b6cff",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 20,
    marginTop: 10,
    marginBottom: 18,
  },

  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },

  switchText: {
    color: "#ebd4f4",
    fontSize: 16,
    textAlign: "center",
  },
});