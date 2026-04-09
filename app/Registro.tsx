import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { supabase } from '../utils/supabase'; // Asegúrate de que esta ruta sea correcta

// =====================================================================
// 1. LÓGICA DE BASE DE DATOS (La función que guarda la información)
// =====================================================================
interface DatosRegistro {
  email: string;
  password: string;
  nombre: string;
  apellido: string;
  edad: string;
}

const CrearUsua = async (datos: DatosRegistro) => {
  try {
    // PASO 1: Crear la cuenta en Auth (Correo y contraseña)
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: datos.email,
      password: datos.password,
    });

    if (authError) return { data: null, error: authError };

    // PASO 2: Guardar los datos personales en la tabla 'usuario'
    if (authData.user) {
      const { error: tablaError } = await supabase
        .from('usuario') // Asegúrate de que tu tabla en Supabase se llame exactamente así
        .insert([
          {
            id_auth: authData.user.id, // Vinculamos la cuenta con esta fila
            nombre: datos.nombre,
            apellido: datos.apellido,
            totalMoney: 0 // Iniciamos el saldo en 0
          }
        ]);

      if (tablaError) return { data: null, error: tablaError };
    }

    return { data: authData, error: null };
    
  } catch (err) {
    console.log("Error de conexión:", err);
    return { data: null, error: err };
  }
};

// =====================================================================
// 2. INTERFAZ VISUAL (Tu pantalla de Registro)
// =====================================================================
export default function Registro() {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [edad, setEdad] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [campoActivo, setCampoActivo] = useState<string>("");
  
  // Estados nuevos para la navegación y la carga
  const [cargando, setCargando] = useState(false);
  const router = useRouter();

  // Función que se ejecuta al presionar el botón "Registrar"
  const manejarRegistro = async () => {
    // Validamos que no falten datos
    if (!nombre || !apellido || !edad || !email || !password) {
      Alert.alert('Error', 'Por favor completa todos los campos.');
      return;
    }

    setCargando(true); // Encendemos la ruedita de carga

    // Llamamos a la función de arriba
    const { error } = await CrearUsua({
      email,
      password,
      nombre,
      apellido,
      edad
    });

    setCargando(false); // Apagamos la ruedita de carga

    if (error) {
      Alert.alert('Error al registrar ❌', error.message);
    } else {
      Alert.alert('¡Éxito! 🎉', 'Tu cuenta ha sido creada correctamente.');
      router.push('/Dashboard'); // Regresa al Login
    }
  };

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Crear una nueva cuenta</Text>
      
      <View style={styles.formulario}>
        
        <Text style={styles.label}>Nombre</Text>
        <TextInput
          style={[styles.input, campoActivo === 'nombre' ? styles.inputActivo : null]}
          onFocus={() => setCampoActivo('nombre')}
          onBlur={() => setCampoActivo("")}
          placeholder="Juan Carlos"
          placeholderTextColor="#aaa"
          value={nombre}
          onChangeText={setNombre}
          autoCapitalize="words"
        />

        <Text style={styles.label}>Apellido</Text>
        <TextInput
          style={[styles.input, campoActivo === 'apellido' ? styles.inputActivo : null]}
          onFocus={() => setCampoActivo('apellido')}
          onBlur={() => setCampoActivo("")}
          placeholder="Perez Gonzales"
          placeholderTextColor="#aaa"
          value={apellido}
          onChangeText={setApellido}
          autoCapitalize="words"
        />

        <Text style={styles.label}>Edad</Text>
        <TextInput
          style={[styles.input, campoActivo === 'edad' ? styles.inputActivo : null]}
          onFocus={() => setCampoActivo('edad')}
          onBlur={() => setCampoActivo("")}
          placeholder="Ej. 25"
          placeholderTextColor="#aaa"
          keyboardType="numeric"
          maxLength={3}
          value={edad}
          onChangeText={(texto) => setEdad(texto.replace(/[^0-9]/g, ''))}
        />

        <Text style={styles.label}>Correo electrónico</Text>
        <TextInput
          style={[styles.input, campoActivo === 'email' ? styles.inputActivo : null]}
          onFocus={() => setCampoActivo('email')}
          onBlur={() => setCampoActivo("")}
          placeholder="ejemplo@correo.com"
          placeholderTextColor="#aaa"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Contraseña</Text>
        <TextInput
          style={[styles.input, campoActivo === 'password' ? styles.inputActivo : null]}
          onFocus={() => setCampoActivo('password')}
          onBlur={() => setCampoActivo("")}
          placeholder="********"
          placeholderTextColor="#aaa"
          secureTextEntry={true}
          value={password}
          onChangeText={setPassword}
        />

        {/* Botón con estado de carga */}
        <TouchableOpacity 
          style={styles.boton} 
          onPress={manejarRegistro}
          disabled={cargando}
        >
          {cargando ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.textoBoton}>Registrar</Text>
          )}
        </TouchableOpacity>
        
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#FFFFFF', paddingHorizontal: 30, justifyContent: 'center' },
  titulo: { fontSize: 32, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 40 },
  formulario: { width: '100%' },
  label: { fontSize: 14, fontWeight: '500', color: '#444', marginBottom: 8, marginLeft: 4 },
  input: { width: '100%', height: 55, backgroundColor: '#fefeff', borderRadius: 12, paddingHorizontal: 15, marginBottom: 20, borderWidth: 1, borderColor: '#d2d5d8', fontSize: 16, color: '#333' },
  inputActivo: { borderColor: '#000000', borderWidth: 2 },
  boton: { width: '100%', height: 55, backgroundColor: '#d6391d', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 15, shadowColor: '#d6391d', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5 },
  textoBoton: { color: '#fff', fontSize: 18, fontWeight: 'bold', letterSpacing: 0.5 },
});