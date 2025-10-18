import { Picker } from '@react-native-picker/picker';
import { onValue, ref, set } from 'firebase/database';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { db } from '../../firebase/firebase.js'; // Asegúrate que la ruta sea correcta

// --- Componente de Icono (sin cambios) ---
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
        d="M12 24c1.104 0 2-.896 2-2h-4c0 1.104.896 2 2 2zm6.364-6c-.504-.758-1.364-2.041-1.364-6 0-3.519-2.613-6.432-6-6.92v-.58c0-.828-.672-1.5-1.5-1.5S8 3.672 8 4.5v.58c-3.387.488-6 3.401-6 6.92 0 3.959-.861 5.242-1.364 6-.328.494-.516 1.072-.516 1.682 0 1.262 1.029 2.291 2.291 2.291h15.178c1.262 0 2.291-1.029 2.291-2.291 0-.61-.188-1.188-.516-1.682z"
      />
    </Svg>
  );
}

// --- Valores por defecto para la configuración ---
const DEFAULT_CONFIG = {
  notificaciones: true,
  vibracion: true,
  sonido: 'alarm1',
  duracion: 10, // Duración en segundos
};

export default function ConfigScreen() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);

  // --- Carga y Sincronización con Firebase ---
  useEffect(() => {
    const configRef = ref(db, 'configuracion/');

    const unsubscribe = onValue(configRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setConfig(data);
      } else {
        // Si no hay configuración en la DB, guarda la de por defecto
        set(configRef, DEFAULT_CONFIG);
      }
      setLoading(false);
    });

    // Limpia el listener al desmontar el componente
    return () => unsubscribe();
  }, []);

  // --- Manejadores de Cambios ---
  const handleValueChange = (key: string, value: any) => {
    setConfig(prevConfig => ({ ...prevConfig, [key]: value }));
  };

  const handleSaveChanges = async () => {
    try {
      const configRef = ref(db, 'configuracion/');
      await set(configRef, config);
      Alert.alert('Éxito', 'La configuración se ha guardado correctamente.');
    } catch (error) {
      console.error("Error guardando configuración:", error);
      Alert.alert('Error', 'No se pudo guardar la configuración.');
    }
  };
  
  const handleTestSound = () => {
    Alert.alert('Probando Sonido', `Reproduciendo ${config.sonido}`);
  };

  // --- Renderizado ---
  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#c62828" />
        <Text style={styles.loadingText}>Cargando configuración...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Configuración del Timbre</Text>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Notificaciones Push</Text>
        <Switch
          trackColor={{ false: '#767577', true: '#e57373' }}
          thumbColor={config.notificaciones ? '#c62828' : '#f4f3f4'}
          onValueChange={(value) => handleValueChange('notificaciones', value)}
          value={config.notificaciones}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Vibración (en el teléfono)</Text>
        <Switch
          trackColor={{ false: '#767577', true: '#e57373' }}
          thumbColor={config.vibracion ? '#c62828' : '#f4f3f4'}
          onValueChange={(value) => handleValueChange('vibracion', value)}
          value={config.vibracion}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Sonido del Timbre</Text>
        <Picker
          selectedValue={config.sonido}
          style={styles.picker}
          onValueChange={(itemValue) => handleValueChange('sonido', itemValue)}
          dropdownIconColor="#fff"
        >
          <Picker.Item label="Timbre Clásico" value="alarm1" color="#000" />
          <Picker.Item label="Campana Digital" value="alarm2" color="#000"/>
          <Picker.Item label="Alerta Suave" value="alarm3" color="#000"/>
        </Picker>
        <TouchableOpacity style={styles.buttonRed} onPress={handleTestSound}>
          <Text style={styles.buttonText}>Probar sonido</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Duración del Timbre (segundos)</Text>
        <View style={styles.durationControl}>
          <TouchableOpacity onPress={() => handleValueChange('duracion', Math.max(1, config.duracion - 1))}>
            <Text style={styles.durationButton}>-</Text>
          </TouchableOpacity>
          <Text style={styles.durationValue}>{`${config.duracion} seg`}</Text>
          <TouchableOpacity onPress={() => handleValueChange('duracion', config.duracion + 1)}>
            <Text style={styles.durationButton}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={handleSaveChanges}>
        <Text style={styles.buttonText}>Guardar Cambios</Text>
      </TouchableOpacity>

      <View style={{alignItems: 'center', marginTop: 20, opacity: 0.8}}>
        <BellIcon size={80}/>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#0f0f0f',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: 'white',
    marginTop: 10,
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 25,
    color: '#fff',
    textAlign: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  settingLabel: {
    fontSize: 18,
    color: '#fff',
  },
  card: {
    backgroundColor: '#1f1f1f',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#fff',
  },
  picker: {
    height: 50,
    width: '100%',
    color: '#fff',
    backgroundColor: '#2f2f2f',
    borderRadius: 5,
  },
  buttonRed: {
    backgroundColor: '#c62828',
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  durationControl: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  durationButton: {
    fontSize: 28,
    paddingHorizontal: 20,
    color: '#ff4d4d',
    fontWeight: 'bold',
  },
  durationValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  saveButton: {
    backgroundColor: '#ff4d4d',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
    elevation: 5,
  },
});