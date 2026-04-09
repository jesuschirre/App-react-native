import { supabase } from '@/utils/supabase';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';

// 1. Agregamos 'refrescarPerfil' a la interfaz
interface AuthContextType {
  user: any | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error: any }>; 
  logout: () => Promise<void>;
  refrescarPerfil: () => Promise<void>; 
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true); 

  // Sacamos esta función fuera del useEffect para poder reutilizarla
  const obtenerPerfilCompleto = async (userId: string) => {
    const { data, error } = await supabase
      .from('usuario')
      .select('*') 
      .eq('id_auth', userId)
      .single();  

    if (error) {
      console.error("Error buscando el perfil en la tabla:", error.message);
      return null;
    }
    return data;
  };

  // 3. CREAMOS EL GATILLO para actualizar los datos cuando quieras
  const refrescarPerfil = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const perfil = await obtenerPerfilCompleto(session.user.id);
      setUser(perfil);
    }
  };

  useEffect (  () => { 
    const xd = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const perfil = await obtenerPerfilCompleto(session.user.id);
      setUser(perfil);
    }}
    xd();
  } ,[user] ) 

  useEffect(() => {
    // Carga inicial usando nuestro nuevo gatillo
    const verificarSesionInicial = async () => {
      try {
        await refrescarPerfil();
      } catch (error) {
        console.error("Error obteniendo sesión:", error);
      } finally {
        setLoading(false);
      }
    };
    
    verificarSesionInicial();

    // Listener (Vigilante en tiempo real)
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
          await refrescarPerfil(); // Actualiza los datos al hacer login
        }

        if (event === "SIGNED_OUT") {
          setUser(null);
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error }; 
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    // 4. Repartimos refrescarPerfil a toda la app
    <AuthContext.Provider value={{ user, loading, login, logout, refrescarPerfil }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}