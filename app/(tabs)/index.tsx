import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Image, ActivityIndicator, TextInput, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';

interface Empresa {
  id: number;
  nombre: string;
  direccion: string;
  imagen: string | null;
}

export default function DashboardCliente() {
  const router = useRouter();
  const { userId } = useLocalSearchParams(); // Mantenemos el ID del usuario

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados para el Buscador
  const [fecha, setFecha] = useState(new Date());
  const [mostrarPicker, setMostrarPicker] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    void cargarEmpresas();
  }, []);

  const cargarEmpresas = async () => {
    try {
      const response = await fetch('http://192.168.68.119:8000/api/empresas/');
      const data = await response.json();
      if (data.status === 'ok') setEmpresas(data.empresas);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const irAEmpresa = (empresa: Empresa) => {
    // Navegamos a la lista de canchas, llevando el ID de la empresa y la fecha elegida
    router.push({
      pathname: "/lista_canchas",
      params: {
        userId: userId,
        empresaId: empresa.id,
        nombreEmpresa: empresa.nombre,
        fechaFiltro: fecha.toISOString().split('T')[0] // Enviamos formato YYYY-MM-DD
      }
    });
  };

  // Filtrado local por nombre
  const empresasFiltradas = empresas.filter(e =>
    e.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const onChangeFecha = (event: any, selectedDate?: Date) => {
    setMostrarPicker(false);
    if (selectedDate) setFecha(selectedDate);
  };

  return (
    <View style={styles.mainContainer}>
      {/* --- HEADER CON BUSCADOR --- */}
      <View style={styles.headerContainer}>
        <Text style={styles.welcomeText}>👋 Hola, Usuario</Text>
        <Text style={styles.headerTitle}>¿Dónde quieres jugar?</Text>

        {/* Buscador Texto */}
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar complejo deportivo..."
          value={busqueda}
          onChangeText={setBusqueda}
        />

        {/* Buscador Fecha */}
        <TouchableOpacity style={styles.dateButton} onPress={() => setMostrarPicker(true)}>
          <Text style={styles.dateText}>📅 Fecha: {fecha.toLocaleDateString()}</Text>
        </TouchableOpacity>

        {mostrarPicker && (
          <DateTimePicker
            value={fecha}
            mode="date"
            display="default"
            minimumDate={new Date()}
            onChange={onChangeFecha}
          />
        )}
      </View>

      {/* --- LISTA DE EMPRESAS --- */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>Complejos Disponibles</Text>

        {loading ? <ActivityIndicator size="large" color="#2c3e50" /> : (
          empresasFiltradas.map((empresa) => (
            <TouchableOpacity key={empresa.id} style={styles.card} onPress={() => irAEmpresa(empresa)}>
               {/* Imagen */}
               <View style={styles.imageContainer}>
                  {empresa.imagen ? (
                    <Image source={{ uri: `http://192.168.68.119:8000${empresa.imagen}` }} style={styles.cardImage} />
                  ) : (
                    <View style={[styles.cardImage, {backgroundColor: '#ccc', justifyContent: 'center', alignItems: 'center'}]}>
                        <Text>🏢</Text>
                    </View>
                  )}
               </View>

               {/* Info */}
               <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle}>{empresa.nombre}</Text>
                  <Text style={styles.cardAddress}>📍 {empresa.direccion}</Text>
                  <View style={styles.btnVer}>
                    <Text style={{color: 'white', fontSize: 12, fontWeight: 'bold'}}>Ver Canchas ➜</Text>
                  </View>
               </View>
            </TouchableOpacity>
          ))
        )}
        <View style={{height: 50}} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#f8f9fa' },
  headerContainer: { backgroundColor: '#2c3e50', padding: 20, paddingTop: 60, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  welcomeText: { color: '#bdc3c7', fontSize: 14 },
  headerTitle: { color: 'white', fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  searchInput: { backgroundColor: 'white', padding: 12, borderRadius: 10, marginBottom: 10, fontSize: 16 },
  dateButton: { backgroundColor: 'rgba(255,255,255,0.2)', padding: 12, borderRadius: 10 },
  dateText: { color: 'white', fontWeight: 'bold', textAlign: 'center' },

  scrollContent: { padding: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, color: '#333' },

  card: { backgroundColor: 'white', borderRadius: 15, marginBottom: 20, elevation: 4, overflow: 'hidden' },
  imageContainer: { height: 120, width: '100%' },
  cardImage: { width: '100%', height: '100%' },
  cardInfo: { padding: 15 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50' },
  cardAddress: { color: '#7f8c8d', fontSize: 14, marginBottom: 10 },
  btnVer: { backgroundColor: '#e67e22', padding: 8, borderRadius: 20, alignSelf: 'flex-start', paddingHorizontal: 15 }
});