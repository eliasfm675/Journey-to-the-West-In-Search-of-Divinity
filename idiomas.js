// Idiomas. El texto original es el castellano; los demás están en textos1.js y textos2.js, en el mismo orden que CLAVES.
const LENGUAS = { es: 'Castellano', ast: 'Asturianu', en: 'English', fr: 'Français', it: 'Italiano', de: 'Deutsch', pt: 'Português', ja: '日本語', zh: '中文' };
const TEXTOS = {}; let idioma = 'es';
const partes = s => s.trim().split('\n'), dicc = {};
function T(s, ...v) {
  let r = s;
  if (idioma !== 'es') { const d = dicc[idioma] || (dicc[idioma] = new Map(partes(TEXTOS.es).map((k, i) => [k, partes(TEXTOS[idioma])[i]]))); r = d.get(s) || s; }
  return v.length ? r.replace(/\{(\d)\}/g, (_, i) => v[i]) : r;
}
