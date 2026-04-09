import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// 1. Importamos el contexto y la función de la base de datos (Ajusta las rutas si es necesario)
import { crearRegistro } from '@/utils/CrudGastosEntradas';
import { useAuth } from '../Context/AuthProvider';

export default function Nuevogasto() {
  const [monto, setMonto] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria] = useState('');
  const [campoActivo, setCampoActivo] = useState<string | null>(null);
  
  // Estado para la ruedita de carga
  const [cargando, setCargando] = useState(false);
  
  const router = useRouter();
  // 2. Extraemos al usuario de la nube global
  const { user } = useAuth();

  const guardarGasto = async () => {
    if (!monto || !descripcion) {
      Alert.alert('Error', 'Por favor ingresa un monto y una descripción.');
      return;
    }

    if (!user || !user.id) {
      Alert.alert('Error', 'No se detectó una sesión activa.');
      return;
    }

    setCargando(true); // Bloqueamos el botón

    // Convertimos el texto del monto ("50.50") a un número matemático real (50.5)
    const montoNumerico = parseFloat(monto);

    // 3. Llamamos a tu función enviando: monto, 'gasto' y el ID del usuario
    const { error } = await crearRegistro(montoNumerico, 'gasto', user.id);

    setCargando(false); // Desbloqueamos el botón

    if (error) {
      Alert.alert('Error ❌', 'Hubo un problema al guardar el gasto en la base de datos.');
    } else {
      Alert.alert('Guardado 🎉', 'El gasto se registró correctamente.');
      router.back(); // Regresa al Dashboard
    }
  };

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Registrar Gasto</Text>
      
      <View style={styles.formulario}>
        <Text style={styles.label}>Monto ($)</Text>
        <TextInput
          style={[styles.input, campoActivo === 'monto' ? styles.inputActivoRojo : null]}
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
          style={[styles.input, campoActivo === 'descripcion' ? styles.inputActivoRojo : null]}
          onFocus={() => setCampoActivo('descripcion')}
          onBlur={() => setCampoActivo(null)}
          placeholder="Ej. Cena en restaurante"
          placeholderTextColor="#aaa"
          value={descripcion}
          onChangeText={setDescripcion}
        />

        <Text style={styles.label}>Categoría</Text>
        <TextInput
          style={[styles.input, campoActivo === 'categoria' ? styles.inputActivoRojo : null]}
          onFocus={() => setCampoActivo('categoria')}
          onBlur={() => setCampoActivo(null)}
          placeholder="Ej. Alimentación"
          placeholderTextColor="#aaa"
          value={categoria}
          onChangeText={setCategoria}
        />

        <TouchableOpacity 
          style={styles.botonGuardar} 
          onPress={guardarGasto}
          disabled={cargando}
        >
          {cargando ? (
             <ActivityIndicator color="#ffffff" />
          ) : (
             <Text style={styles.textoBoton}>Guardar Gasto</Text>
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
  titulo: { fontSize: 32, fontWeight: 'bold', color: '#d6391d', marginBottom: 40 },
  formulario: { width: '100%' },
  label: { fontSize: 14, fontWeight: '500', color: '#444', marginBottom: 8, marginLeft: 4 },
  input: { width: '100%', height: 55, backgroundColor: '#F8F9FA', borderRadius: 12, paddingHorizontal: 15, marginBottom: 20, borderWidth: 1, borderColor: '#E9ECEF', fontSize: 16, color: '#333' },
  inputActivoRojo: { borderColor: '#d6391d', borderWidth: 2 },
  botonGuardar: { width: '100%', height: 55, backgroundColor: '#d6391d', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 15, shadowColor: '#d6391d', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5 },
  textoBoton: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  botonCancelar: { width: '100%', height: 55, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  textoCancelar: { color: '#666', fontSize: 16, fontWeight: '600' },
});