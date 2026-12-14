import * as estado from "./estado.js";
import * as ui from "./ui.js";
import { TEXTOS_UI } from "./datos.js";

const REGISTRO = {
  dormitorio: () => import("./habitaciones/dormitorio.js"),
  jardin: () => import("./habitaciones/jardin.js"),
  biblioteca: () => import("./habitaciones/biblioteca.js"),
  final: () => import("./habitaciones/final.js"),
};

const raiz = document.getElementById("escena");
const cssCargados = new Set();

let actual = null;       // módulo de la escena activa
let cambiando = false;   // evita dobles transiciones

export const existe = (nombre) => nombre in REGISTRO;

function cargarCss(href) {
  if (cssCargados.has(href)) return Promise.resolve();
  return new Promise((ok, fallo) => {
    const enlace = document.createElement("link");
    enlace.rel = "stylesheet";
    enlace.href = href;
    enlace.onload = () => { cssCargados.add(href); ok(); };
    enlace.onerror = () => fallo(new Error(`No se pudo cargar ${href}`));
    document.head.append(enlace);
  });
}

async function cargarVista(href) {
  const r = await fetch(href);
  if (!r.ok) throw new Error(`No se pudo cargar ${href} (${r.status})`);
  return r.text();
}

export async function ir(nombre) {
  if (cambiando) return false;
  if (!estado.puedeEntrar(nombre)) return false;           // candado de progreso
  if (!existe(nombre)) {
    ui.aviso(nombre === "biblioteca" ? TEXTOS_UI.bibliotecaPendiente : TEXTOS_UI.errorCarga);
    return false;
  }

  cambiando = true;
  try {
    await ui.fundido(true);

    const escena = (await REGISTRO[nombre]()).default;
    const [html] = await Promise.all([cargarVista(escena.vista), cargarCss(escena.css)]);

    if (actual && actual.desmontar) actual.desmontar();
    actual = null;
    raiz.innerHTML = html;
    raiz.dataset.escena = nombre;
    await escena.montar(raiz, { estado, ui, ir });
    actual = escena;

    estado.guardar({ escena: nombre });
    await ui.fundido(false);
    return true;
  } catch (error) {
    console.error(error);
    ui.aviso(TEXTOS_UI.errorCarga, 6000);
    await ui.fundido(false);
    return false;
  } finally {
    cambiando = false;
  }
}
