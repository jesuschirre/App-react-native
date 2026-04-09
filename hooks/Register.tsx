import { supabase } from "@/utils/supabase";

interface DatosRegistro {
  email: string;
  password: string;
  nombre: string;
  apellido: string;

}

export const CrearUsua = async (datos: DatosRegistro) => {
  try {
    // PASO 1: Crear la cuenta en el sistema de Autenticación
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: datos.email,
      password: datos.password,
    });

    // Si hubo un error al crear el correo/contraseña, detenemos todo y devolvemos el error
    if (authError) {
      return { data: null, error: authError };
    }

    // PASO 2: Si el registro fue exitoso, guardamos los datos extra en tu tabla 'usuario'
    if (authData.user) {
      const { error: tablaError } = await supabase
        .from('usuario') // El nombre exacto de tu tabla
        .insert([
          {
            id_auth: authData.user.id, // Opcional pero MUY recomendado: Guardar el ID de autenticación para vincularlos
            nombre: datos.nombre,
            apellido: datos.apellido,
            totalMoney: 0 // Iniciamos el saldo en 0
          }
        ]);

      // Si hubo un error guardando en la tabla (ej. falta una columna)
      if (tablaError) {
        return { data: null, error: tablaError };
      }
    }

    // Si ambos pasos salieron bien, devolvemos éxito
    return { data: authData, error: null };
    
  } catch (err) {
    console.log("Error de conexión:", err);
    return { data: null, error: err };
  }
};