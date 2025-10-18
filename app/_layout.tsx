import { Stack } from "expo-router";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { auth } from "../firebase/firebase.js"; // Corregida la ruta

export default function RootLayout() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
    });

    // Limpiar el listener al desmontar el componente
    return () => unsubscribe();
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        // Cuando ya inició sesión → mostrar el menú de tabs
        <Stack.Screen name="(tabs)" />
      ) : (
        // Pantalla inicial → login / registro
        <Stack.Screen name="login" />
      )}
    </Stack>
  );
}
