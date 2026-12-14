const reducirMovimiento = matchMedia("(prefers-reduced-motion: reduce)");
const $ = (id) => document.getElementById(id);
const el = {
  escena: $("escena"),
  fondo: $("dialogo-fondo"),
  dialogo: $("dialogo"),
  texto: $("dialogo-texto"),
  lector: $("dialogo-lector"),
  siguiente: $("dialogo-siguiente"),
  opciones: $("dialogo-opciones"),
  aviso: $("aviso"),
  fundido: $("fundido"),
};

const VELOCIDAD_MS = 22;       
const GUARDA_MS = 150;         

let accionAvanzar = null;      
let abiertoEn = 0;
let temporizadorAviso = 0;

export const esperar = (ms) =>
  new Promise((ok) => setTimeout(ok, reducirMovimiento.matches ? 0 : ms));

function avanzar() {
  if (!accionAvanzar) return;
  if (performance.now() - abiertoEn < GUARDA_MS) return;
  accionAvanzar();
}

el.fondo.addEventListener("click", avanzar);
el.dialogo.addEventListener("click", avanzar);

document.addEventListener("keydown", (e) => {
  if (!accionAvanzar || e.repeat) return;
  if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
    e.preventDefault();
    avanzar();
  }
});

function abrir() {
  abiertoEn = performance.now();
  el.fondo.hidden = false;
  el.dialogo.hidden = false;
  el.escena.inert = true; // nada del cuarto recibe toques/tab mientras se lee
}

function cerrar() {
  el.fondo.hidden = true;
  el.dialogo.hidden = true;
  el.escena.inert = false;
}

function mostrarLinea(texto) {
  return new Promise((resolver) => {
    const letras = Array.from(texto);
    let i = 0;
    let escribiendo = true;
    let timer = 0;

    el.lector.textContent = texto;        
    el.texto.textContent = "";
    el.siguiente.hidden = true;

    const terminarDeEscribir = () => {
      clearTimeout(timer);
      escribiendo = false;
      el.texto.textContent = texto;
      el.siguiente.hidden = false;
    };

    const paso = () => {
      i += 1;
      el.texto.textContent = letras.slice(0, i).join("");
      if (i >= letras.length) terminarDeEscribir();
      else timer = setTimeout(paso, VELOCIDAD_MS);
    };

    accionAvanzar = () => {
      if (escribiendo) {
        terminarDeEscribir();
      } else {
        accionAvanzar = null;
        resolver();
      }
    };

    if (reducirMovimiento.matches) terminarDeEscribir();
    else paso();
  });
}

export async function decir(textos) {
  const lineas = Array.isArray(textos) ? textos : [textos];
  const previo = document.activeElement;
  abrir();
  for (const linea of lineas) await mostrarLinea(linea);
  cerrar();
  if (previo && previo.isConnected && typeof previo.focus === "function") previo.focus({
     preventScroll: true 
    });
}

// Pregunta con botones dentro de la misma caja que los diálogos.
export async function elegir(texto, opciones) {
  const previo = document.activeElement;
  abrir();
  el.dialogo.classList.add("dialogo--eleccion");
  el.texto.textContent = texto;
  el.lector.textContent = texto;
  el.siguiente.hidden = true;
  el.opciones.hidden = false;
  const respuesta = await new Promise((resolver) => {
    opciones.forEach(({ valor, etiqueta }, indice) => {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = indice ? "btn btn--suave" : "btn";
      boton.textContent = etiqueta;
      boton.addEventListener("click", () => resolver(valor), { 
        once: true 
      });
      el.opciones.append(boton);
    });
    el.opciones.querySelector("button").focus({ 
      preventScroll: true 
    });
  });
  el.opciones.hidden = true;
  el.opciones.replaceChildren();
  el.dialogo.classList.remove("dialogo--eleccion");
  cerrar();
  if (previo && previo.isConnected && typeof previo.focus === "function") previo.focus({ 
    preventScroll: true 
  });
  return respuesta;
}

export function aviso(texto, ms = 2800) {
  clearTimeout(temporizadorAviso);
  el.aviso.textContent = texto;
  el.aviso.hidden = false;
  temporizadorAviso = setTimeout(() => { 
    el.aviso.hidden = true; 
  }, ms);
}

export async function fundido(oscuro) {
  el.fundido.classList.toggle("activo", oscuro);
  await esperar(260);
}
