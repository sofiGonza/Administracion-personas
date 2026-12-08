// Utilidades de texto compartidas por los buscadores y el autocompletado.
// Se evita String.normalize para que funcione igual en web y en Hermes.

const ACENTOS = {
  á: 'a', à: 'a', ä: 'a', â: 'a', ã: 'a',
  é: 'e', è: 'e', ë: 'e', ê: 'e',
  í: 'i', ì: 'i', ï: 'i', î: 'i',
  ó: 'o', ò: 'o', ö: 'o', ô: 'o', õ: 'o',
  ú: 'u', ù: 'u', ü: 'u', û: 'u',
  ñ: 'n', ç: 'c'
};

export function normalizarTexto(valor) {
  return String(valor || '')
    .toLowerCase()
    .replace(/[áàäâãéèëêíìïîóòöôõúùüûñç]/g, letra => ACENTOS[letra] || letra)
    .trim();
}

// Coincide si el nombre empieza por la consulta o si alguna de sus palabras
// empieza por ella. Asi, al escribir la primera letra ya aparecen opciones.
export function coincideNombre(nombre, consulta) {
  const buscado = normalizarTexto(consulta);
  if (!buscado) return false;

  const completo = normalizarTexto(nombre);
  if (completo.startsWith(buscado) || completo.includes(buscado)) return true;

  return completo.split(/\s+/).some(palabra => palabra.startsWith(buscado));
}
