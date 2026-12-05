// Cliente HTTP central con axios: agrega el token Bearer a cada petición
// autenticada y maneja el formato de error uniforme del backend
// ({ error, detalles }). Inspirado en el uso de axios de StoreApp.
import axios from 'axios';
import { useAuth } from '../provides/AuthContext';

// Crea una instancia apuntando a un microservicio, con el token ya cargado
export function crearCliente(baseURL, token) {
  return axios.create({
    baseURL,
    timeout: 25000, // Render gratuito tarda ~1 min en despertar: dar margen
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
}

// Traduce los errores del backend a un mensaje claro para la UI
export function mensajeDeError(error) {
  const datos = error?.response?.data;
  if (datos?.error) {
    return datos.detalles?.length ? `${datos.error}: ${datos.detalles[0]}` : datos.error;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'El servicio tardó demasiado en responder (puede estar despertando). Intenta de nuevo.';
  }
  return 'No fue posible conectar con el servidor';
}
