import { useAuth } from '@/Context/AuthProvider';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [campoActivo, setCampoActivo] = useState<string>("");
  const [cargando, setCargando] = useState(false);
  
  const router = useRouter();
  
  // Extraemos la función 'login' de nuestra "nube" global
  const { login } = useAuth();

  const iniciarSesion = async () => {
    // Validamos que los campos no estén vacíos
    if (!email || !password) {
      Alert.alert('Error', 'Por favor, llena todos los campos');
      return;
    }
    setCargando(true);
    // Usamos la función del contexto. Ella se encarga de hablar con Supabase
    // y de actualizar el estado global automáticamente si hay éxito.
    const { error } = await login(email, password);

    setCargando(false); // Apagamos la ruedita de carga

    if (error) {
      // Si la contraseña está mal o el usuario no existe
      Alert.alert('Error al entrar ❌', 'Correo o contraseña incorrectos.');
    } else {
      // Si todo está correcto, lo dejamos pasar al Dashboard
      router.replace('/Dashboard'); 
    }
  };

  return (
    <View style={styles.contenedor}>
      
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>Ingresa a tu cuenta</Text>
        <View style={styles.filaSubtitulo}>
          <Text style={styles.textoGris}>¿No tienes cuenta? </Text>
          <TouchableOpacity onPress={() => router.push('/Registro')}>
            <Text style={styles.subtituloEnlace}>Crea una cuenta nueva</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.formulario}>
        <Text style={styles.label}>Correo electrónico</Text>
        <TextInput
          style={[styles.input, campoActivo === 'email' ? styles.inputActivo : null]}
          onFocus={() => setCampoActivo('email')}
          onBlur={() => setCampoActivo("")}
          placeholder="ejemplo@correo.com"
          placeholderTextColor="#aaa"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Contraseña</Text>
        <TextInput
          style={[styles.input, campoActivo === 'password' ? styles.inputActivo : null]}
          onFocus={() => setCampoActivo('password')}
          onBlur={() => setCampoActivo("")}
          placeholder="********"
          placeholderTextColor="#aaa"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={true}
        />

        {/* Botón dinámico (Muestra texto o ruedita de carga) */}
        <TouchableOpacity 
          style={styles.boton} 
          onPress={iniciarSesion}
          disabled={cargando}
        >
          {cargando ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.textoBoton}>Entrar</Text>
          )}
        </TouchableOpacity>
      </View>
      
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#FFFFFF', paddingHorizontal: 30, justifyContent: 'center' },
  encabezado: { marginBottom: 40, marginTop: -40 },
  titulo: { fontSize: 34, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 8 },
  filaSubtitulo: { flexDirection: 'row', alignItems: 'center' },
  textoGris: { fontSize: 15, color: '#666' },
  subtituloEnlace: { fontSize: 15, fontWeight: '600', color: '#d6391d' },
  formulario: { width: '100%' },
  label: { fontSize: 14, fontWeight: '500', color: '#444', marginBottom: 8, marginLeft: 4 },
  input: { width: '100%', height: 55, backgroundColor: '#F8F9FA', borderRadius: 12, paddingHorizontal: 15, marginBottom: 20, borderWidth: 1, borderColor: '#E9ECEF', fontSize: 16, color: '#333' },
  inputActivo: { borderColor: '#000000', borderWidth: 2 },
  boton: { width: '100%', height: 55, backgroundColor: '#d6391d', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 15, shadowColor: '#d6391d', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5 },
  textoBoton: { color: '#fff', fontSize: 18, fontWeight: 'bold', letterSpacing: 0.5 },
});