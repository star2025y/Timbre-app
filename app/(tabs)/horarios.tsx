import DateTimePicker from "@react-native-community/datetimepicker";
import { onValue, push, ref, remove, set } from "firebase/database"; // Importar funciones de Realtime Database
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Platform, StyleSheet, Text, TouchableOpacity, View, } from "react-native";
import { db } from "../../firebase/firebase"; // Importar la DB de Firebase

// --- Constantes y Funciones Auxiliares (sin cambios) ---
const DAYS_OF_WEEK = ["L", "M", "M", "J", "V", "S", "D"];

const formatTime = (date: Date) => {
  return date.toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const formatDaysArrayToString = (daysArray: string[]) => {
  if (!daysArray || daysArray.length === 0) return "Ningún día";
  if (daysArray.length === 7) return "Todos los días";
  // Ordena los días según DAYS_OF_WEEK antes de unirlos
  return daysArray
    .slice() // Crea una copia para no mutar el estado original
    .sort((a, b) => DAYS_OF_WEEK.indexOf(a) - DAYS_OF_WEEK.indexOf(b))
    .join(", ");
};

export default function Horarios() {
  const [horarios, setHorarios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados del Formulario
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [currentTimeDate, setCurrentTimeDate] = useState(new Date());
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // --- LÓGICA DE FIREBASE ---

  useEffect(() => {
    // Referencia a la colección 'horarios' en la base de datos
    const horariosRef = ref(db, "horarios/");
    setLoading(true);

    // onValue escucha cambios en tiempo real
    const unsubscribe = onValue(horariosRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Convierte el objeto de Firebase a un array para la FlatList
        const horariosList = Object.keys(data).map((key) => ({
          id: key, // La clave de Firebase es nuestro ID
          ...data[key],
        }));
        setHorarios(horariosList);
      } else {
        setHorarios([]); // Si no hay datos, establece un array vacío
      }
      setLoading(false);
    });

    // Devuelve una función de limpieza para dejar de escuchar cuando el componente se desmonte
    return () => unsubscribe();
  }, []);

  const handleSaveSchedule = async () => {
    if (selectedDays.length === 0) {
      Alert.alert("Error", "Debes seleccionar al menos un día.");
      return;
    }

    const timeString = formatTime(currentTimeDate);
    const scheduleData = {
      time: timeString,
      days: selectedDays, // Guarda el array de días directamente
    };

    try {
      if (editingId) {
        // --- EDITAR HORARIO ---
        const scheduleRef = ref(db, `horarios/${editingId}`);
        await set(scheduleRef, scheduleData);
        Alert.alert("Éxito", "Horario actualizado correctamente.");
      } else {
        // --- CREAR NUEVO HORARIO ---
        const horariosListRef = ref(db, "horarios/");
        const newScheduleRef = push(horariosListRef); // Crea un ID único
        await set(newScheduleRef, scheduleData);
        Alert.alert("Éxito", "Horario creado correctamente.");
      }
      resetForm();
    } catch (error) {
      console.error("Error guardando en Firebase:", error);
      Alert.alert("Error", "No se pudo guardar el horario.");
    }
  };
  
  const handleDelete = (id: string) => {
    Alert.alert(
      "Confirmar Eliminación",
      "¿Estás seguro de que quieres eliminar este horario?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              const scheduleRef = ref(db, `horarios/${id}`);
              await remove(scheduleRef);
              Alert.alert("Éxito", "Horario eliminado.");
            } catch (error) {
               console.error("Error eliminando en Firebase:", error);
               Alert.alert("Error", "No se pudo eliminar el horario.");
            }
          },
        },
      ]
    );
  };

  // --- MANEJO DEL FORMULARIO ---

  const resetForm = () => {
    setCurrentTimeDate(new Date());
    setSelectedDays([]);
    setEditingId(null);
    setIsFormVisible(false);
  };

  const handleEdit = (item: any) => {
    // 1. Establecer la Hora
    const [timePart, ampm] = item.time.split(" ");
    let [hours, minutes] = timePart.split(":").map(Number);
    if (ampm === "PM" && hours < 12) hours += 12;
    if (ampm === "AM" && hours === 12) hours = 0;
    
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    setCurrentTimeDate(date);

    // 2. Establecer los Días (ahora es un array)
    setSelectedDays(item.days || []);

    setEditingId(item.id);
    setIsFormVisible(true);
  };

  const toggleDaySelection = (day: string) => {
    setSelectedDays((prevDays) =>
      prevDays.includes(day)
        ? prevDays.filter((d) => d !== day)
        : [...prevDays, day]
    );
  };
  
  const onTimeChange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || currentTimeDate;
    setShowTimePicker(Platform.OS === "ios");
    setCurrentTimeDate(currentDate);
  };

  // --- RENDERIZADO ---

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#ff4d4d" />
        <Text style={{ color: "white", marginTop: 10 }}>Cargando horarios...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sistema de Timbres Digital</Text>
      <Text style={styles.subtitle}>Horarios</Text>

      {!isFormVisible && (
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            resetForm();
            setIsFormVisible(true);
          }}
        >
          <Text style={styles.addButtonText}>➕ Crear Nuevo Horario</Text>
        </TouchableOpacity>
      )}

      {isFormVisible && (
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>
            {editingId ? "Editar Horario" : "Crear Horario"}
          </Text>
          
          <View style={styles.timeDisplayContainer}>
            <Text style={styles.timeDisplayText}>{formatTime(currentTimeDate)}</Text>
            <TouchableOpacity style={styles.timeButton} onPress={() => setShowTimePicker(true)}>
              <Text style={styles.timeButtonText}>Cambiar Hora</Text>
            </TouchableOpacity>
          </View>
          
          {showTimePicker && (
            <DateTimePicker
              value={currentTimeDate}
              mode="time"
              display="default"
              onChange={onTimeChange}
            />
          )}

          <Text style={styles.daysLabel}>Días de la Semana:</Text>
          <View style={styles.daysContainer}>
            {DAYS_OF_WEEK.map((day, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dayButton,
                  selectedDays.includes(day) && styles.dayButtonSelected,
                ]}
                onPress={() => toggleDaySelection(day)}
              >
                <Text style={[styles.dayButtonText, selectedDays.includes(day) && styles.dayButtonTextSelected]}>
                  {day}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.formButtonRow}>
            <TouchableOpacity style={[styles.formButton, { backgroundColor: "#ff4d4d" }]} onPress={handleSaveSchedule}>
              <Text style={styles.buttonText}>{editingId ? "Guardar Cambios" : "Crear"}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.formButton, { backgroundColor: "#555" }]} onPress={resetForm}>
              <Text style={styles.buttonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <FlatList
        data={horarios}
        keyExtractor={(item) => item.id}
        style={{ width: "100%" }}
        contentContainerStyle={{ alignItems: "center" }}
        renderItem={({ item }) => (
          <View style={styles.scheduleItem}>
            <View>
              <Text style={styles.itemTime}>{item.time}</Text>
              <Text style={styles.itemDays}>{formatDaysArrayToString(item.days)}</Text>
            </View>
            <View style={styles.itemActions}>
               <TouchableOpacity style={styles.editButton} onPress={() => handleEdit(item)}>
                 <Text style={{ color: "#4e9fec", fontWeight: "bold" }}>Editar</Text>
               </TouchableOpacity>
               <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item.id)}>
                 <Text style={{ color: "#ff4d4d", fontWeight: "bold" }}>Eliminar</Text>
               </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={() => (
          !isFormVisible && <Text style={{color: '#888', marginTop: 40}}>No hay horarios. ¡Crea uno!</Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "black", alignItems: "center", padding: 20 },
  title: { color: "white", fontSize: 24, fontWeight: "bold", marginBottom: 5 },
  subtitle: { color: "white", fontSize: 18, marginBottom: 20 },
  scheduleItem: { backgroundColor: "#222", padding: 15, borderRadius: 10, marginVertical: 8, width: "95%", flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  itemTime: { color: "white", fontWeight: "bold", fontSize: 18 },
  itemDays: { color: "#ccc", fontSize: 14, marginTop: 4 },
  itemActions: { flexDirection: 'row' },
  editButton: { padding: 8 },
  deleteButton: { padding: 8, marginLeft: 8 },
  addButton: { backgroundColor: "#ff4d4d", paddingVertical: 12, paddingHorizontal: 20, borderRadius: 25, marginBottom: 20, elevation: 5 },
  addButtonText: { color: "white", fontWeight: "bold", fontSize: 16 },
  formContainer: { backgroundColor: "#1c1c1c", padding: 20, borderRadius: 10, marginBottom: 20, width: "95%", alignItems: "center", borderWidth: 1, borderColor: "#333" },
  formTitle: { color: "white", fontSize: 20, fontWeight: "bold", marginBottom: 20 },
  formButtonRow: { flexDirection: "row", marginTop: 20, justifyContent: "space-around", width: "100%" },
  formButton: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8, alignItems: "center", width: "45%" },
  buttonText: { color: "white", fontWeight: "bold", fontSize: 16 },
  timeDisplayContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', backgroundColor: '#2a2a2a', borderRadius: 8, padding: 12, marginBottom: 20 },
  timeDisplayText: { color: 'white', fontSize: 26, fontWeight: 'bold' },
  timeButton: { backgroundColor: '#444', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 5 },
  timeButtonText: { color: 'white' },
  daysLabel: { color: "white", fontSize: 16, marginBottom: 12, alignSelf: "flex-start" },
  daysContainer: { flexDirection: "row", justifyContent: "space-around", width: "100%" },
  dayButton: { backgroundColor: "#333", width: 38, height: 38, borderRadius: 19, justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: "#555" },
  dayButtonSelected: { backgroundColor: "#ff4d4d", borderColor: "#ff7070" },
  dayButtonText: { color: "white", fontWeight: "bold", fontSize: 14 },
  dayButtonTextSelected: { color: "white" },
});
