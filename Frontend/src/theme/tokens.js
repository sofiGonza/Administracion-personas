// Paleta de tokens de diseño: empresarial pero con aire, inspirado en la
// sobriedad de BFUNIELES y la calidez de StoreApp (sin copiar ninguno).
// Superficies claras, un azul corporativo profundo como acento y toques ámbar.
export const colores = {
  // Superficies
  fondo: '#F6F7F9',          // fondo general (gris cálido, no blanco puro)
  superficie: '#FFFFFF',     // cards
  superficieAlterna: '#F0F3F7',
  // Acento principal
  primario: '#1F3A5F',       // azul corporativo profundo
  primarioSuave: '#E8EEF6',  // mismo azul, para fondos sutiles
  // Acento secundario (acciones destacadas)
  acento: '#C8912A',         // ámbar/dorado sobrio
  acentoSuave: '#F7EDDA',
  // Texto
  texto: '#1C2430',
  textoSuave: '#66707E',
  // Bordes
  borde: '#DDE3EA',
  // Estados
  peligro: '#B3474D',
  peligroSuave: '#F9ECEC',
  exito: '#3E7C4F',
  exitoSuave: '#EAF3EC',
  // Menú inferior
  tabActivo: '#1F3A5F',
  tabInactivo: '#8A94A2'
};

export const radios = {
  card: 16,
  input: 12,
  boton: 12,
  chip: 20
};

export const espaciado = {
  pantalla: 20,
  card: 16,
  entreCards: 14
};

export const tipografia = {
  titulo: { fontSize: 24, fontWeight: '800', color: colores.texto },
  subtitulo: { fontSize: 15, fontWeight: '600', color: colores.textoSuave },
  cuerpo: { fontSize: 14, color: colores.texto },
  etiqueta: { fontSize: 12, fontWeight: '600', color: colores.textoSuave, textTransform: 'uppercase', letterSpacing: 0.5 }
};
