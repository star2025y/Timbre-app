import { router } from "expo-router";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth"; // Import auth functions
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { auth } from "../firebase/firebase.js"; // Corregida la ruta

// --- BellIcon (sin cambios, solo para referencia) ---
function BellIcon({ size = 120 }) {
  const safeSize = typeof size === "number" && !isNaN(size) ? size : 120;

  return (
    <Svg width={safeSize} height={safeSize} viewBox="0 0 24 24">
      <Defs>
        <LinearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#ff4d4d" />
          <Stop offset="100%" stopColor="#800000" />
        </LinearGradient>
      </Defs>
      <Path
        fill="url(#grad)"
        d="M12 24c1.104 0 2-.896 2-2h-4c0 1.104.896 2 2 2zm6.364-6c-.504-.758-1.364-2.041-1.364-6 
        0-3.519-2.613-6.432-6-6.92v-.58c0-.828-.672-1.5-1.5-1.5S8 3.672 8 4.5v.58c-3.387.488-6 3.401-6 6.92 
        0 3.959-.861 5.242-1.364 6-.328.494-.516 1.072-.516 1.682 
        0 1.262 1.029 2.291 2.291 2.291h15.178c1.262 0 2.291-1.029 2.291-2.291 
        0-.61-.188-1.188-.516-1.682z"
      />
    </Svg>
  );
}
// --- Fin BellIcon ---

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);

  const handleLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      Alert.alert("✅ Login exitoso", `Bienvenido ${email}`);
      router.replace("/(tabs)");
    } catch (error) {
      if (error instanceof Error) {
        Alert.alert("❌ Error", error.message);
      } else {
        Alert.alert("❌ Error", "Ocurrió un error desconocido.");
      }
    }
  };

  const handleRegister = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      Alert.alert("✅ Registro exitoso", "Ya puedes iniciar sesión");
      setIsLogin(true);
    } catch (error) {
      if (error instanceof Error) {
        Alert.alert("❌ Error", error.message);
      } else {
        Alert.alert("❌ Error", "Ocurrió un error desconocido.");
      }
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <BellIcon size={100} /> 
      <Text style={styles.title}>{isLogin ? "Iniciar Sesión" : "Registro"}</Text>
      <TextInput
        style={styles.input}
        placeholder="Correo"
        placeholderTextColor="#999"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        placeholderTextColor="#999"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={isLogin ? styles.primaryButton : styles.secondaryButton}
          onPress={isLogin ? handleLogin : handleRegister}
          activeOpacity={0.7}
        >
          <Text style={styles.primaryButtonText}>
            {isLogin ? "Entrar" : "Registrar"}
          </Text>
        </TouchableOpacity>
        <View style={{ marginVertical: 20 }}> 
          <BellIcon size={60} />
        </View>
        <TouchableOpacity
          style={styles.switchButton}
          onPress={() => setIsLogin(!isLogin)}
          activeOpacity={0.7}
        >
          <Text style={styles.switchButtonText}>
            {isLogin ? "Crear cuenta nueva" : "Ya tengo cuenta"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "black",
    padding: 20,
  },
  title: { 
    color: "white", 
    fontSize: 40,
    fontWeight: 'bold',
    marginBottom: 20, 
    marginTop: 10
  },
  input: {
    width: "85%",
    backgroundColor: "#222",
    color: 'white',
    marginBottom: 15,
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#444', 
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: '#ff4d4d',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
    width: '85%',
    alignItems: 'center',
    shadowColor: "#ff4d4d",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  secondaryButton: {
    backgroundColor: '#800000',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
    width: '85%',
    alignItems: 'center',
    shadowColor: "#800000", 
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  switchButton: {
    backgroundColor: 'transparent',
    padding: 10,
    marginTop: 10,
  },
  switchButtonText: {
    color: '#ff4d4d',
    fontSize: 14,
    fontWeight: 'bold',
  },
});