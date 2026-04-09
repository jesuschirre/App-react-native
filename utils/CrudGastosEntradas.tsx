import { supabase } from './supabase';

// Crear un nuevo gasto o ingreso y actualizar el saldo total
export const crearRegistro = async (monto: number, tipo: string, idUsu: number) => {
  try {
    // PASO 1: Obtener el saldo actual del usuario
    const { data: usuario, error: errorLectura } = await supabase
      .from('usuario')
      .select('totalMoney')
      .eq('id', idUsu)
      .single();

    if (errorLectura) throw errorLectura;

    // PASO 2: Calcular el nuevo saldo dependiendo de si es ingreso o gasto
    // (Asegúrate de que la palabra 'ingreso' coincida exactamente con lo que envías desde tu formulario)
    let nuevoSaldo = usuario.totalMoney;
    
    if (tipo === 'ingreso' || tipo === 'Ingreso') {
      nuevoSaldo = nuevoSaldo + monto; // Sumamos
    } else {
      nuevoSaldo = nuevoSaldo - monto; // Restamos
    }

    // PASO 3: Guardar el nuevo saldo en la tabla de usuario
    const { error: errorActualizacion } = await supabase
      .from('usuario')
      .update({ totalMoney: nuevoSaldo })
      .eq('id', idUsu);

    if (errorActualizacion) throw errorActualizacion;

    // PASO 4: Guardar el registro en el historial (gastosEntradas)
    const { data, error: errorInsercion } = await supabase
      .from('gastosEntradas')
      .insert([
        { monto: monto, tipo: tipo, idUsu: idUsu }
      ])
      .select()
      .single();

    if (errorInsercion) throw errorInsercion;

    // Si todo salió bien, devolvemos los datos
    return { data, error: null };
    
  } catch (err: any) {
    console.error("Error en la transacción:", err.message);
    return { data: null, error: err };
  }
};

// Obtener todos los registros de un usuario específico
export const obtenerRegistrosPorUsuario = async (idUsu: number) => {
  try {
    const { data, error } = await supabase
      .from('gastosEntradas')
      .select('*')
      .eq('idUsu', idUsu) // Filtramos solo los del usuario logueado
      .order('id', { ascending: false }); // Los más nuevos primero

    if (error) throw error;
    return { data, error: null };
  } catch (err: any) {
    console.error("Error al obtener registros:", err.message);
    return { data: null, error: err };
  }
};

// Actualizar el monto o tipo de un registro existente
export const actualizarRegistro = async (idRegistro: number, nuevoMonto: number, nuevoTipo: string) => {
  try {
    const { data, error } = await supabase
      .from('gastosEntradas')
      .update({ monto: nuevoMonto, tipo: nuevoTipo })
      .eq('id', idRegistro) // Buscamos el registro por su ID exacto
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (err: any) {
    console.error("Error al actualizar registro:", err.message);
    return { data: null, error: err };
  }
};

// 4. DELETE: Eliminar un registro
export const eliminarRegistro = async (idRegistro: number) => {
  try {
    const { error } = await supabase
      .from('gastosEntradas')
      .delete()
      .eq('id', idRegistro);

    if (error) throw error;
    return { exito: true, error: null };
  } catch (err: any) {
    console.error("Error al eliminar registro:", err.message);
    return { exito: false, error: err };
  }
};