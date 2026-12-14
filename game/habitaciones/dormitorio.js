import { TEXTOS, TEXTOS_UI } from "../datos.js";
const RUTA_FOTO_REAL = "assets/foto.png"; 
const PLANTILLA_FOTO = `
<div class="foto-detalle" hidden>
  <div class="foto-detalle__fondo" data-cerrar></div>
  <div class="foto-detalle__contenido">
    <div class="foto-escena">
      <div class="foto-carta">
        <div class="foto-cara foto-cara--frente">
          <svg class="foto-arte" viewBox="0 0 24 30" preserveAspectRatio="xMidYMid slice" aria-label="Nuestra foto favorita" role="img">
            <use href="#foto-arte"/>
          </svg>
        </div>
        <div class="foto-cara foto-cara--reverso" aria-hidden="true">
          <p class="foto-nota"></p>
          <span class="foto-corazon" aria-hidden="true">♡</span>
        </div>
      </div>
    </div>
    <div class="foto-acciones">
      <button type="button" class="btn" data-voltear></button>
      <button type="button" class="btn btn--suave" data-cerrar></button>
    </div>
  </div>
</div>
`;

export default {
  id: "dormitorio",
  vista: "vistas/dormitorio.html",
  css: "css/habitaciones/dormitorio.css",

  montar(raiz, { estado, ui, ir }) {
    const T = TEXTOS.dormitorio;

    if (!raiz.querySelector(".foto-detalle")) raiz.insertAdjacentHTML("beforeend", PLANTILLA_FOTO);
    const q = (sel) => {
      const el = raiz.querySelector(sel);
      if (!el) throw new Error(`en vistas/dormitorio.html falta el elemento "${sel}" (¿el archivo está completo?)`);
      return el;
    };

    const escenario = q(".escenario");
    const detalle = q(".foto-detalle");
    const carta = q(".foto-carta");
    const nota = q(".foto-nota");
    const caraFrente = q(".foto-cara--frente");
    const caraReverso = q(".foto-cara--reverso");
    const botonVoltear = q("[data-voltear]");
    const botonCerrar = q(".foto-acciones [data-cerrar]");
    const puntoFoto = q('[data-objeto="foto"]');
    const puntoPuerta = q('[data-objeto="puerta"]');

    let fotoAbierta = false;
    nota.textContent = T.foto.reverso;
    botonCerrar.textContent = TEXTOS_UI.cerrar;

    // ---------- foto real (assets/foto.png) ----------
    // Se agrega encima del marcador. Si el archivo no existe, se quita y se
    // queda el dibujo provisorio (y avisa en la consola).
    const simbolo = raiz.querySelector("#foto-arte");
    if (simbolo) {
      const img = document.createElementNS("http://www.w3.org/2000/svg", "image");
      img.setAttribute("href", RUTA_FOTO_REAL);
      img.setAttribute("x", "0");
      img.setAttribute("y", "0");
      img.setAttribute("width", "24");
      img.setAttribute("height", "30");
      img.setAttribute("preserveAspectRatio", "xMidYMid slice");
      img.addEventListener("error", () => {
        img.remove();
        console.warn(`No encontré la foto en "${RUTA_FOTO_REAL}" (ruta relativa a game.html).`);
      });
      simbolo.append(img);
    }

    function actualizarPuerta() {
      const abierta = estado.puedeEntrar("jardin");
      raiz.dataset.jardin = abierta ? "abierto" : "cerrado";
      puntoPuerta.setAttribute("aria-label", abierta ? "Puerta al jardín" : "Puerta cerrada");
    }
    function usarPuerta() {
      if (estado.puedeEntrar("jardin")) ir("jardin");
      else ui.aviso(TEXTOS_UI.puertaCerrada);
    }

    function pintarBotonVoltear() {
      const atras = carta.classList.contains("volteada");
      botonVoltear.textContent = atras ? TEXTOS_UI.verFoto : T.foto.voltear;
      caraFrente.setAttribute("aria-hidden", String(atras));
      caraReverso.setAttribute("aria-hidden", String(!atras));
    }
    function abrirFoto() {
      carta.classList.remove("volteada");
      pintarBotonVoltear();
      detalle.hidden = false;
      escenario.inert = true;
      fotoAbierta = true;
      botonVoltear.focus({ 
        preventScroll: true 
      });
    }
    function cerrarFoto() {
      detalle.hidden = true;
      escenario.inert = false;
      fotoAbierta = false;
      puntoFoto.focus({ 
        preventScroll: true 
      });
    }
    function voltearFoto() {
      carta.classList.toggle("volteada");
      pintarBotonVoltear();
      const viendoReverso = carta.classList.contains("volteada");
      if (viendoReverso && !estado.leer().fotoVolteada) {
        estado.guardar({ fotoVolteada: true });
        actualizarPuerta();
        setTimeout(() => ui.aviso(TEXTOS_UI.zonaNueva, 3600), 650);
      }
    }
    botonVoltear.addEventListener("click", voltearFoto);
    detalle.querySelectorAll("[data-cerrar]").forEach((b) => b.addEventListener("click", cerrarFoto));
    this._alTeclear = (e) => {
      if (fotoAbierta && e.key === "Escape") { 
        e.preventDefault(); cerrarFoto(); 
      }
    };
    document.addEventListener("keydown", this._alTeclear);

    const acciones = {
      cama: () => ui.decir(T.cama),
      computadora: () => ui.decir(T.computadora),
      canasto: () => ui.decir(T.canasto),
      foto: abrirFoto,
      puerta: usarPuerta,
    };

    const arteDe = (nombre) => raiz.querySelector(`[data-arte="${nombre}"]`);
    function destellar(nombre) {
      const arte = arteDe(nombre);
      if (!arte) return;
      arte.classList.add("destello");
      setTimeout(() => arte.classList.remove("destello"), 380);
    }
    raiz.querySelectorAll("[data-objeto]").forEach((punto) => {
      const nombre = punto.dataset.objeto;
      const accion = acciones[nombre];
      const arte = arteDe(nombre);

      if (arte) {
        const encender = () => arte.classList.add("brillo");
        const apagar = () => arte.classList.remove("brillo");
        punto.addEventListener("pointerenter", (e) => { 
          if (e.pointerType !== "touch") encender(); 
        });
        punto.addEventListener("pointerleave", apagar);
        punto.addEventListener("pointercancel", apagar);
        punto.addEventListener("focus", () => { 
          if (punto.matches(":focus-visible")) encender(); 
        });
        punto.addEventListener("blur", apagar);
      }

      punto.addEventListener("click", () => { 
        destellar(nombre); accion(); 
      });
      punto.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation(); // que ese mismo Enter no cierre el diálogo recién abierto
          destellar(nombre);
          accion();
        }
      });
    });

    actualizarPuerta();
  },

  desmontar() {
    document.removeEventListener("keydown", this._alTeclear);
  },
};
