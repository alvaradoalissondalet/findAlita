const CLAVE = "find-alita:progreso:v1";
const ESCENAS = ["dormitorio", "jardin", "biblioteca", "final"];
const INICIAL = {
  escena: "dormitorio",
  fotoVolteada: false,
  burritoRechazado: false,
  pistasBiblioteca: [],
  puertaDesbloqueada: false,
  alitaEncontrada: false,
  recompensaMostrada: false,
};

(function aplicarReset() {
  const url = new URL(location.href);
  if (!url.searchParams.has("reset")) return;
  try { 
    localStorage.removeItem(CLAVE); 
  } catch { /* sin storage: nada que borrar */ }
  url.searchParams.delete("reset");
  history.replaceState(null, "", url);
})();

function copiaInicial() {
  return { 
    ...INICIAL, pistasBiblioteca: [] 
  };
}

function normalizar(datos) {
  const e = copiaInicial();
  if (!datos || typeof datos !== "object") return e;

  if (ESCENAS.includes(datos.escena)) e.escena = datos.escena;
  for (const k of ["fotoVolteada", "burritoRechazado", "puertaDesbloqueada", "alitaEncontrada", "recompensaMostrada"]) {
    if (typeof datos[k] === "boolean") e[k] = datos[k];
  }
  if (Array.isArray(datos.pistasBiblioteca)) {
    e.pistasBiblioteca = [...new Set(datos.pistasBiblioteca.filter((p) => typeof p === "string"))];
  }
  return e;
}

function cargar() {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo ? normalizar(JSON.parse(crudo)) : copiaInicial();
  } catch {
    return copiaInicial(); // storage bloqueado o JSON dañado: empezamos de cero
  }
}

let actual = cargar();

function persistir() {
  try { 
    localStorage.setItem(CLAVE, JSON.stringify(actual)); 
  } catch { /* modo privado: el juego sigue igual */ }
}

// --- API pública --------------------------------------------------------
export function leer() {
  return { 
    ...actual, pistasBiblioteca: [...actual.pistasBiblioteca] 
  };
}

export function guardar(parcial) {
  actual = normalizar({ ...actual, ...parcial });
  persistir();
}

export function reiniciar() {
  actual = copiaInicial();
  persistir();
}
export function puedeEntrar(escena) {
  const e = actual;
  switch (escena) {
    case "dormitorio": return true;
    case "jardin":     return e.fotoVolteada;
    case "biblioteca": return e.fotoVolteada && e.burritoRechazado;
    case "final":      return e.fotoVolteada && e.burritoRechazado && e.puertaDesbloqueada;
    default:           return false;
  }
}
