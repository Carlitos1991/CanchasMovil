import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, ActivityIndicator, FlatList, TouchableOpacity, Alert} from 'react-native';
import {useLocalSearchParams, useRouter} from 'expo-router';

// 1. INTERFAZ PARA DEFINIR LOS DATOS
interface Horario {
    id: number;
    fecha: string;
    hora_inicio: string;
    hora_fin: string;
    estado: string;
}

export default function PantallaReserva() {
    const router = useRouter();

    // 2. RECIBIMOS LOS PARÁMETROS (INCLUIDO EL userId)
    const params = useLocalSearchParams();
    const {id, nombre, userId} = params;

    // Estado con el tipo correcto <Horario[]>
    const [horarios, setHorarios] = useState<Horario[]>([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        if (id) {
            void cargarHorarios();
        }
    }, [id]);

    const cargarHorarios = async () => {
        try {
            // ⚠️ REVISA QUE ESTA SEA TU IP ACTUAL (192.168.68.119)
            const response = await fetch(`http://192.168.68.119:8000/api/canchas/${id}/horarios/`);
            const data = await response.json();

            if (data.success) {
                setHorarios(data.horarios);
            } else {
                // Puede que no haya horarios generados para hoy
                // No mostramos alerta para no ser molestos, solo lista vacía
            }
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "No se pudieron cargar los horarios.");
        } finally {
            setCargando(false);
        }
    };

    const seleccionarHorario = (horario: Horario) => {
        // Si ya está reservado, no hacemos nada o mostramos aviso
        if (horario.estado !== 'LIBRE') {
            Alert.alert("Ocupado", "Este horario ya está reservado.");
            return;
        }

        // Confirmación antes de reservar
        Alert.alert(
            "Confirmar Reserva",
            `¿Quieres reservar de ${horario.hora_inicio} a ${horario.hora_fin}?`,
            [
                {text: "Cancelar", style: "cancel"},
                {
                    text: "Sí, Reservar",
                    onPress: async () => {
                        await realizarReserva(horario.id);
                    }
                }
            ]
        );
    };

    const realizarReserva = async (horarioId: number) => {
        try {
            console.log(`Enviando reserva: User ${userId} - Horario ${horarioId}`);

            const response = await fetch('http://192.168.68.119:8000/api/reservar/', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    user_id: userId,
                    horario_id: horarioId
                })
            });

            const data = await response.json();

            if (data.success) {
                Alert.alert("¡Éxito!", data.message);
                // Recargamos la lista para ver el cambio de color a GRIS (Ocupado)
                cargarHorarios();
            } else {
                Alert.alert("Error", data.message);
            }
        } catch (e) {
            console.error(e);
            Alert.alert("Error", "No se pudo conectar con el servidor.");
        }
    };

    return (
        <View style={styles.container}>
            {/* Convertimos a String para asegurar que React no se queje */}
            <Text style={styles.titulo}>{String(nombre)}</Text>
            <Text style={styles.subtitulo}>Selecciona un horario</Text>

            {cargando ? (
                <ActivityIndicator size="large" color="#0000ff" style={{marginTop: 50}}/>
            ) : (
                <FlatList
                    data={horarios}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={{paddingBottom: 50}}
                    ListEmptyComponent={<Text style={styles.vacio}>No hay turnos disponibles para hoy.</Text>}
                    renderItem={({item}) => (
                        <TouchableOpacity
                            style={[
                                styles.itemHorario,
                                item.estado === 'RESERVADO' ? styles.ocupado : styles.libre
                            ]}
                            onPress={() => seleccionarHorario(item)}
                        >
                            <Text style={styles.textoHora}>
                                ⏱ {item.hora_inicio} - {item.hora_fin}
                            </Text>
                            <Text style={styles.textoEstado}>
                                {item.estado === 'LIBRE' ? 'DISPONIBLE' : 'OCUPADO'}
                            </Text>
                        </TouchableOpacity>
                    )}
                />
            )}

            <TouchableOpacity style={styles.btnVolver} onPress={() => router.back()}>
                <Text style={{color: '#666'}}>Volver</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {flex: 1, padding: 20, backgroundColor: '#fff', paddingTop: 50},
    titulo: {fontSize: 26, fontWeight: 'bold', textAlign: 'center', marginBottom: 5},
    subtitulo: {fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 20},
    vacio: {textAlign: 'center', marginTop: 50, fontSize: 18, color: '#999'},
    itemHorario: {
        padding: 20,
        borderRadius: 10,
        marginBottom: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#eee',
        elevation: 2,
    },
    libre: {backgroundColor: '#e8f8f5', borderColor: '#2ecc71'}, // Verde claro
    ocupado: {backgroundColor: '#f2f3f4', borderColor: '#95a5a6', opacity: 0.6}, // Gris
    textoHora: {fontSize: 18, fontWeight: 'bold', color: '#333'},
    textoEstado: {fontWeight: 'bold', fontSize: 12, color: '#555'},
    btnVolver: {padding: 15, alignItems: 'center', marginTop: 10}
});