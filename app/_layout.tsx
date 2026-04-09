import { AuthProvider, useAuth } from '@/Context/AuthProvider';
import { Stack, usePathname, useRouter } from 'expo-router'; // 1. Importamos usePathname
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';


function LayoutInterno() {
  const { user, loading } = useAuth();
  const pathname = usePathname(); // 2. Usamos el pathname en lugar de segments
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    // Evaluamos la ruta exacta (mucho más limpio y sin errores de TypeScript)
    const enPantallaLogin = pathname === '/';
    const enPantallaRegistro = pathname === '/Registro';

    // Si NO hay usuario y quiere entrar a zonas privadas, al Login
    if (!user && !enPantallaLogin && !enPantallaRegistro) {
      router.replace('/');
    } 
    // Si SÍ hay usuario y trata de ir al Login/Registro, al Dashboard
    else if (user && (enPantallaLogin || enPantallaRegistro)) {
      router.replace('/Dashboard');
    }
  }, [user, loading, pathname]); // Actualizamos las dependencias del useEffect

  // Pantalla de carga mientras verifica la sesión
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' }}>
        <ActivityIndicator size="large" color="#d6391d" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />   
      <Stack.Screen name="Registro" /> 
      <Stack.Screen name="Dashboard" /> 
      <Stack.Screen name="Nuevogasto" /> 
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <LayoutInterno />
    </AuthProvider>
  );
}