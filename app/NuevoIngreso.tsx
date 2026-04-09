import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { crearRegistro } from '@/utils/CrudGastosEntradas';
import { useAuth } from '../Context/AuthProvider';

export default function NuevoIngreso() {
  const [monto, setMonto] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [origen, setOrigen] = useState('');
  const [campoActivo, setCampoActivo] = useState<string | null>(null);
  
  const [cargando, setCargando] = useState(false);

  const router = useRouter();
  const { user } = useAuth();

  const guardarIngreso = async () => {
    if (!monto || !descripcion) {
      Alert.alert('Error', 'Por favor ingresa un monto y una descripción.');
      return;
    }

    if (!user || !user.id) {
      Alert.alert('Error', 'No se detectó una sesión activa.');
      return;
    }

    setCargando(true);
    
    // Convertimos a número
    const montoNumerico = parseFloat(monto);

    // Llamamos a la base de datos con el tipo 'ingreso'
    const { error } = await crearRegistro(montoNumerico, 'ingreso', user.id);

    setCargando(false);

    if (error) {
      Alert.alert('Error ❌', 'Hubo un problema al guardar el ingreso en la base de datos.');
    } else {
      Alert.alert('Guardado 🎉', 'El ingreso se registró correctamente.');
      router.back();
    }
  };

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Registrar Ingreso</Text>
      
      <View style={styles.formulario}>
        <Text style={styles.label}>Monto ($)</Text>
        <TextInput
          style={[styles.input, campoActivo === 'monto' ? styles.inputActivoVerde : null]}
          onFocus={() => setCampoActivo('monto')}
          onBlur={() => setCampoActivo(null)}
          placeholder="0.00"
          placeholderTextColor="#aaa"
          keyboardType="numeric"
          value={monto}
          onChangeText={(texto) => setMonto(texto.replace(/[^0-9.]/g, ''))}
        />

        <Text style={styles.label}>Descripción</Text>
        <TextInput
          style={[styles.input, campoActivo === 'descripcion' ? styles.inputActivoVerde : null]}
          onFocus={() => setCampoActivo('descripcion')}
          onBlur={() => setCampoActivo(null)}
          placeholder="Ej. Pago de quincena"
          placeholderTextColor="#aaa"
          value={descripcion}
          onChangeText={setDescripcion}
        />

        <Text style={styles.label}>Origen</Text>
        <TextInput
          style={[styles.input, campoActivo === 'origen' ? styles.inputActivoVerde : null]}
          onFocus={() => setCampoActivo('origen')}
          onBlur={() => setCampoActivo(null)}
          placeholder="Ej. Salario"
          placeholderTextColor="#aaa"
          value={origen}
          onChangeText={setOrigen}
        />

        <TouchableOpacity 
          style={styles.botonGuardar} 
          onPress={guardarIngreso}
          disabled={cargando}
        >
          {cargando ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.textoBoton}>Guardar Ingreso</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.botonCancelar} onPress={() => router.back()} disabled={cargando}>
          <Text style={styles.textoCancelar}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ... mantén tus mismos estilos exactos aquí abajo ...
const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#FFFFFF', paddingHorizontal: 30, justifyContent: 'center' },
  titulo: { fontSize: 32, fontWeight: 'bold', color: '#2e7d32', marginBottom: 40 },
  formulario: { width: '100%' },
  label: { fontSize: 14, fontWeight: '500', color: '#444', marginBottom: 8, marginLeft: 4 },
  input: { width: '100%', height: 55, backgroundColor: '#F8F9FA', borderRadius: 12, paddingHorizontal: 15, marginBottom: 20, borderWidth: 1, borderColor: '#E9ECEF', fontSize: 16, color: '#333' },
  inputActivoVerde: { borderColor: '#2e7d32', borderWidth: 2 },
  botonGuardar: { width: '100%', height: 55, backgroundColor: '#2e7d32', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 15, shadowColor: '#2e7d32', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5 },
  textoBoton: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  botonCancelar: { width: '100%', height: 55, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  textoCancelar: { color: '#666', fontSize: 16, fontWeight: '600' },
});