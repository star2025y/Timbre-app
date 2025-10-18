import { Audio } from "expo-av";
import { useRef, useState } from "react";
import { Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";

function BellIcon({ size = 150 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="url(#grad)">
      <Defs>
        <LinearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#ff4d4d" />
          <Stop offset="100%" stopColor="#800000" />
        </LinearGradient>
      </Defs>
      <Path
        d="M12 24c1.104 0 2-.896 2-2h-4c0 1.104.896 2 2 2zm6.364-6c-.504-.758-1.364-2.041-1.364-6 
        0-3.519-2.613-6.432-6-6.92v-.58c0-.828-.672-1.5-1.5-1.5S8 3.672 8 4.5v.58c-3.387.488-6 3.401-6 6.92 
        0 3.959-.861 5.242-1.364 6-.328.494-.516 1.072-.516 1.682 
        0 1.262 1.029 2.291 2.291 2.291h15.178c1.262 0 2.291-1.029 2.291-2.291 
        0-.61-.188-1.188-.516-1.682z"
      />
    </Svg>
  );
}

export default function Activar() {
  const scale = useRef(new Animated.Value(1)).current;
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // 🔊 Activar sonido
  const playSound = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
       require("../../assets/sounds/bell.mp3")
 // 
      );
      setSound(sound);
      await sound.playAsync();
      setIsPlaying(true);

      // animación
      Animated.sequence([
        Animated.spring(scale, { toValue: 1.2, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
      ]).start();

      // cuando termine, restablecer estado
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && !status.isPlaying) {
          setIsPlaying(false);
        }
      });
    } catch (error) {
      console.log("Error al reproducir sonido:", error);
    }
  };

  // 🛑 Detener sonido
  const stopSound = async () => {
    try {

      if (sound) {
        
        await sound.stopAsync();
        await sound.unloadAsync();
        setSound(null);
        setIsPlaying(false);
      }
      
    } catch (error) {
      console.log("Error al detener sonido:", error
      );
    }
     
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Timbre Inteligente</Text>

      <Animated.View style={{ transform: [{ scale }] }}>
        <BellIcon size={180} />
      </Animated.View>

      {/* 🔘 Botones */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#b30000" }]}
          onPress={playSound}
          disabled={isPlaying}
        >
          <Text style={styles.buttonText}>🔔 Activar Timbre</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#333" }]}
          onPress={stopSound}
          disabled={!isPlaying}
        >
          <Text style={styles.buttonText}>🛑 Alto</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// 🎨 Estilos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f0f0f",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 25,
  },
  buttonContainer: {
    marginTop: 40,
    width: "80%",
    gap: 15,
  },
  button: {
    paddingVertical: 18,
    borderRadius: 50,
    shadowColor: "#ff4d4d",
    shadowOpacity: 0.6,
    shadowRadius: 15,
    elevation: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
});
