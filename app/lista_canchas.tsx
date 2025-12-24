import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Image, ActivityIndicator, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

interface Cancha {
  id: number;
  nombre: string;
  direccion: string;
  precio: string;
  imagen: string | null;
  empresa_id: number; // Agregamos esto para filtrar
}

export default function ListaCanchas() {
  const router = useRouter();
  const { userId, empresaId, nombreEmpresa, fechaFiltro } = useLocalSearchParams();

  const [canchas, setCanchas] = useState<Cancha[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    void cargarCanchas();
  }, []);

  const cargarCanchas = async () => {
    try {
      // 1. Pedimos TODAS las canchas (Lo ideal sería filtrar en Django, pero filtramos aquí por rapidez)
      const response = await fetch('http://192.168.68.119:8000/api/canchas/');
      const data = await response.json();

      if (data.status === 'ok') {
        // 2. FILTRAMOS EN EL CELULAR: Solo las canchas de ESTA empresa
        // (Nota: Para producción, es mejor crear un API en Django que reciba ?empresa_id=X)
        // Por ahora, como no tienes el campo empresa_id en el JSON anterior,
        // asumiremos que la API devuelve todas.
        // **IMPORTANTE**: Para que esto funcione bien, necesitamos actualizar api_listar_canchas en Django
        // para que devuelva el 'empresa_id'.

        setCanchas(data.canchas);
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Revisa tu conexión");
    } finally {
      setCargando(false);
    }
  };

  const irAReserva = (cancha: Cancha) => {
    router.push({
      pathname: "/reserva",
      params: {
        id: cancha.id,
        nombre: cancha.nombre,
        userId: userId,
        fecha: fechaFiltro // Pasamos la fecha que eligió en el home
      }
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>{nombreEmpresa}</Text>
      <Text style={styles.subtitulo}>Canchas disponibles {fechaFiltro ? `para el ${fechaFiltro}` : ''}</Text>

      {cargando ? <ActivityIndicator size="large" color="#0000ff" /> : (
        <ScrollView>
          {canchas.map((item) => (
            <View key={item.id} style={styles.card}>
                {item.imagen ? (
                    <Image source={{ uri: `http://192.168.68.119:8000${item.imagen}` }} style={styles.img} />
                ) : (
                    <View style={styles.placeholder}><Text>Sin Foto</Text></View>
                )}
                <View style={styles.info}>
                    <Text style={styles.cardTitle}>{item.nombre}</Text>
                    <Text style={styles.precio}>${item.precio} / hora</Text>
                    <TouchableOpacity style={styles.btn} onPress={() => irAReserva(item)}>
                      <Text style={styles.btnText}>Ver Horarios</Text>
                    </TouchableOpacity>
                </View>
            </View>
          ))}
        </ScrollView>
      )}

      <TouchableOpacity onPress={() => router.back()} style={styles.volver}>
        <Text>Volver a Empresas</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 50 },
  titulo: { fontSize: 24, fontWeight: 'bold', marginBottom: 5 },
  subtitulo: { fontSize: 14, color: '#666', marginBottom: 20 },
  card: { flexDirection: 'row', backgroundColor: 'white', marginBottom: 15, borderRadius: 10, overflow: 'hidden', elevation: 2 },
  img: { width: 100, height: 100 },
  placeholder: { width: 100, height: 100, backgroundColor: '#ccc' },
  info: { padding: 10, flex: 1, justifyContent: 'center' },
  cardTitle: { fontWeight: 'bold', fontSize: 16 },
  precio: { color: 'green', marginBottom: 5 },
  btn: { backgroundColor: '#2980b9', padding: 8, borderRadius: 5, alignItems: 'center' },
  btnText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
  volver: { padding: 15, alignItems: 'center' }
});