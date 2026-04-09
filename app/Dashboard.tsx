import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useAuth } from '@/Context/AuthProvider';
// 1. Importamos la función para leer los gastos
import { obtenerRegistrosPorUsuario } from '@/utils/CrudGastosEntradas';

export default function Dashboard() {
  const { user, logout } = useAuth();
  
  // 2. Creamos un estado real para guardar el historial
  const [historial, setHistorial] = useState<any[]>([]);

  // 3. Tu vigilante personalizado (Ahora hace trabajo real)
  useEffect(() => {
    const cargarHistorial = async () => {
      if (user && user.id) {
        // Vamos a la base de datos a traer la lista de este usuario
        const { data, error } = await obtenerRegistrosPorUsuario(user.id);
        
        if (!error && data) {
          setHistorial(data); // Guardamos los datos reales en el estado
        }
      }
    };

    cargarHistorial();
  }, [historial]); 

  const manejarLogout = async () => {
    await logout();
  };

  // 4. Adaptamos la tarjeta para que lea los datos reales de Supabase
  const dibujarGasto = ({ item }: { item: any }) => {
    // Verificamos si es ingreso o gasto para cambiar colores y símbolos
    const esIngreso = item.tipo === 'ingreso' || item.tipo === 'Ingreso';

    // Formateamos la fecha (Supabase devuelve algo como "2024-03-12T15:00:00")
    const fechaLimpia = new Date(item.created_at).toLocaleDateString('es-ES', {
      day: '2-digit', month: 'short'
    });

    return (
      <View style={styles.tarjetaGasto}>
        <View style={styles.infoGasto}>
          {/* Si no has creado la columna 'descripcion' en tu BD, mostraremos el 'tipo' */}
          <Text style={styles.descripcionGasto}>
            {item.descripcion ? item.descripcion : item.tipo.toUpperCase()}
          </Text>
          <Text style={styles.fechaGasto}>{fechaLimpia}</Text>
        </View>
        
        {/* Cambiamos el color dependiendo si sumó o restó dinero */}
        <Text style={[
          styles.montoGasto, 
          { color: esIngreso ? '#2e7d32' : '#d6391d' } // Verde para ingreso, Rojo para gasto
        ]}>
          {esIngreso ? '+' : '-'} S/ {item.monto.toFixed(2)}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.contenedor}>
      
      {/* Encabezado */}
      <View style={styles.header}>
        <Text style={styles.textoBienvenida}>
          Hola,  {user?.nombre + " " + user?.apellido  || 'Usuario'}
        </Text>
        <TouchableOpacity onPress={manejarLogout} style={styles.botonSalir}>
          <AntDesign name="logout" size={20} color="#d6391d" />
          <Text style={styles.textoSalir}>Salir</Text>
        </TouchableOpacity>
      </View>

      {/* Saldo */}
      <View style={styles.tarjetaSaldo}>
        <Text style={styles.tituloSaldo}>Saldo Disponible</Text>
        {/* Protegemos el toFixed por si totalMoney es undefined un milisegundo */}
        <Text style={styles.cantidadSaldo}>S/ {(user?.totalMoney || 0).toFixed(2)}</Text>
      </View>

      {/* Botones */}
      <View style={styles.botonesForm}>
        <TouchableOpacity 
          style={styles.botonAccion} 
          onPress={() => router.push('/Nuevogasto')}
        >
          <AntDesign name="shopping" size={30} color="#d6391d" />
          <Text style={styles.textoBotonAccion}>Nuevo Gasto</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.botonAccion} 
          onPress={() => router.push('/NuevoIngreso')}
        >
          <FontAwesome name="money" size={24} color="#2e7d32" />
          <Text style={styles.textoBotonAccion}>Nuevo Ingreso</Text>
        </TouchableOpacity>
      </View>

      {/* Historial Monetario Real */}
      <View style={styles.seccionGastos}>
        <Text style={styles.tituloGastos}>Historial Monetario</Text>
        
        {/* Usamos nuestro estado 'historial' en lugar de GASTOS_PRUEBA */}
        {historial.length === 0 ? (
          <Text style={{ textAlign: 'center', marginTop: 20, color: '#888' }}>
            Aún no tienes movimientos registrados.
          </Text>
        ) : (
          <FlatList
            data={historial}
            keyExtractor={(item) => item.id.toString()}
            renderItem={dibujarGasto}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

    </View>
  );
}

// ... mantén tus mismos estilos exactos aquí abajo ...
const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#F8F9FA', paddingHorizontal: 20, paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  textoBienvenida: { fontSize: 18, fontWeight: 'bold', color: '#333', textTransform: 'capitalize' },
  botonSalir: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffebe8', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  textoSalir: { marginLeft: 6, color: '#d6391d', fontWeight: 'bold' },
  tarjetaSaldo: { backgroundColor: '#d6391d', padding: 30, borderRadius: 20, alignItems: 'center', marginBottom: 20, shadowColor: '#d6391d', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 8 },
  tituloSaldo: { color: '#E3F2FD', fontSize: 16, fontWeight: '600', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 },
  cantidadSaldo: { color: '#FFFFFF', fontSize: 42, fontWeight: 'bold' },
  seccionGastos: { flex: 1 },
  tituloGastos: { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 15 },
  botonesForm: { flexDirection: 'row', justifyContent: 'space-between', gap: 15, marginBottom: 20 },
  botonAccion: { flex: 1, backgroundColor: '#ecebeb', padding: 15, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexDirection: 'column' },
  textoBotonAccion: { marginTop: 8, fontSize: 16, fontWeight: '800', color: '#0a0a0a' },
  tarjetaGasto: { backgroundColor: '#ecebeb', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, borderRadius: 15, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  infoGasto: { flex: 1 },
  descripcionGasto: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 4 },
  fechaGasto: { fontSize: 13, color: '#888' },
  montoGasto: { fontSize: 16, fontWeight: 'bold' }, // El color se maneja dinámicamente arriba
});