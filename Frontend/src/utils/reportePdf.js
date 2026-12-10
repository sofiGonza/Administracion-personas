// Descarga del reporte PDF compatible con web y con la app Android/iOS.
// En web se descarga con el navegador; en el celular se guarda en la caché y se
// abre el menú del sistema para guardarlo o compartirlo.
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { crearCliente } from '../provides/apiClient';
import { API_REPORTES } from '../config';

const RUTA_REPORTE = '/api/reportes/personas';

async function descargarEnWeb(token) {
  const cliente = crearCliente(API_REPORTES, token);
  const respuesta = await cliente.get(RUTA_REPORTE, { responseType: 'blob' });

  const url = window.URL.createObjectURL(new Blob([respuesta.data], { type: 'application/pdf' }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = 'reporte_personas.pdf';
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  window.URL.revokeObjectURL(url);

  return 'Reporte descargado correctamente.';
}

async function descargarEnMovil(token) {
  const destino = new FileSystem.File(FileSystem.Paths.cache, 'reporte_personas.pdf');
  const archivo = await FileSystem.File.downloadFileAsync(
    `${API_REPORTES}${RUTA_REPORTE}`,
    destino,
    {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      // Si ya existe un reporte anterior, se reemplaza.
      idempotent: true
    }
  );

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(archivo.uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Reporte de personas',
      UTI: 'com.adobe.pdf'
    });
    return 'Reporte listo. Elige dónde guardarlo o compartirlo.';
  }

  return `Reporte guardado en: ${archivo.uri}`;
}

export async function descargarReportePdf(token) {
  return Platform.OS === 'web' ? descargarEnWeb(token) : descargarEnMovil(token);
}
