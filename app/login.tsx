import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, StyleSheet, Alert} from 'react-native';
import {useRouter} from 'expo-router';

export default function LoginScreen() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const iniciarSesion = async () => {
        // 1. Validar campos vacíos
        if (email === '' || password === '') {
            Alert.alert('Error', 'Por favor llena todos los campos');
            return;
        }

        try {
            console.log("Intentando conectar con el servidor...");

            // 2. CONEXIÓN AL SERVIDOR
            // ⚠️ REVISA QUE ESTA SEA TU IP ACTUAL (192.168.68.119)
            const response = await fetch('http://192.168.68.119:8000/api/login/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const data = await response.json();
            console.log("Respuesta del servidor:", data);

            // 3. VERIFICACIÓN DE ÉXITO
            if (response.ok && data.status === 'ok') {
                Alert.alert('¡Bienvenido!', `Hola, ${data.nombre}`);

                // Navegamos pasando el ID del usuario para usarlo en las reservas
                router.replace({
                    pathname: '/(tabs)',
                    params: {userId: data.user_id}
                });
            } else {
                // Si Django dice que las credenciales están mal
                Alert.alert('Error de acceso', data.mensaje || 'Credenciales incorrectas');
            }

        } catch (error) {
            console.error(error);
            Alert.alert('Error de Conexión', 'No se pudo conectar con tu PC. Verifica:\n1. Que la IP sea 192.168.68.119\n2. Que Django esté corriendo.\n3. Que estén en el mismo WiFi.');
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <Text style={styles.titulo}>Bienvenido</Text>
                <Text style={styles.subtitulo}>Ingresa a tu cuenta de Canchas</Text>

                <Text style={styles.label}>Usuario / Correo</Text>
                <TextInput
                    style={styles.input}
                    placeholder="ejemplo@correo.com"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                />

                <Text style={styles.label}>Contraseña</Text>
                <TextInput
                    style={styles.input}
                    placeholder="******"
                    secureTextEntry={true}
                    value={password}
                    onChangeText={setPassword}
                />

                <TouchableOpacity style={styles.boton} onPress={iniciarSesion}>
                    <Text style={styles.textoBoton}>Iniciar Sesión</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {flex: 1, backgroundColor: '#2c3e50', justifyContent: 'center', padding: 20},
    card: {backgroundColor: 'white', borderRadius: 20, padding: 30, elevation: 5},
    titulo: {fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 5, color: '#333'},
    subtitulo: {fontSize: 14, color: '#777', textAlign: 'center', marginBottom: 30},
    label: {fontSize: 16, fontWeight: '600', marginBottom: 5, color: '#333'},
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 15,
        borderRadius: 10,
        marginBottom: 20,
        fontSize: 16,
        backgroundColor: '#f9f9f9'
    },
    boton: {backgroundColor: '#27ae60', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10},
    textoBoton: {color: 'white', fontSize: 18, fontWeight: 'bold'}
});