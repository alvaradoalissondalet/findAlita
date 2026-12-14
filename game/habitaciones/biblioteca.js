import { TEXTOS, TEXTOS_UI } from "../datos.js";

export default {
  id: "biblioteca",
  vista: "vistas/biblioteca.html",
  css: "css/habitaciones/biblioteca.css",

  montar(raiz, { estado, ui, ir }) {
    const pistas = TEXTOS.biblioteca;
    let ocupado = false;
    const puerta = raiz.querySelector(".biblioteca-puerta");
    const escenario = raiz.querySelector(".escenario");
    const fondo = raiz.querySelector(".candado-fondo");
    const formulario = raiz.querySelector(".candado");
    const clave = raiz.querySelector("#clave-puerta");
    const error = raiz.querySelector("#error-clave");

    function cerrarCandado() {
      fondo.hidden = true;
      escenario.inert = false;
      puerta.focus({ preventScroll: true });
    }

    async function usarPuerta() {
      if (ocupado) return;
      ocupado = true;
      if (estado.leer().puertaDesbloqueada) {
        await ir("final");
      } else {
        const opcion = await ui.elegir(pistas.puerta, [
          { 
            valor: "candado", etiqueta: "ver candado" 
          },
          { 
            valor: "forzar", etiqueta: "forzar la puerta" 
          },
        ]);
        if (opcion === "forzar") await ui.decir(pistas.forzar);
        else {
          clave.value = "";
          error.hidden = true;
          escenario.inert = true;
          fondo.hidden = false;
          clave.focus({ 
            preventScroll: true 
          });
        }
      }
      ocupado = false;
    }

    formulario.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (clave.value.trim().toUpperCase() !== "TEAMO") {
        error.textContent = pistas.incorrecta;
        error.hidden = false;
        clave.focus({ 
          preventScroll: true 
        });
        return;
      }
      cerrarCandado();
      estado.guardar({ 
        puertaDesbloqueada: true 
      });
      ocupado = true;
      await ui.decir(pistas.correcta);
      if (await ir("final")) ui.aviso(TEXTOS_UI.finalNuevo, 3600);
      ocupado = false;
    });
    raiz.querySelector("[data-cerrar-candado]").addEventListener("click", cerrarCandado);
    formulario.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { 
        e.preventDefault(); cerrarCandado(); 
      }
    });

    function actualizarPistas() {
      const descubiertas = estado.leer().pistasBiblioteca;
      raiz.querySelectorAll("[data-pista]").forEach((punto) => {
        punto.classList.toggle("descubierta", descubiertas.includes(punto.dataset.pista));
      });
    }

    async function examinar(nombre) {
      if (ocupado) return;
      ocupado = true;
      const descubiertas = estado.leer().pistasBiblioteca;
      if (!descubiertas.includes(nombre)) {
        estado.guardar({ pistasBiblioteca: [...descubiertas, nombre] });
      }
      actualizarPistas();
      await ui.decir(pistas[nombre]);
      ocupado = false;
    }

    function activar(punto, accion) {
      const encender = () => punto.classList.add("brillo");
      const apagar = () => punto.classList.remove("brillo");
      const ejecutar = () => {
        punto.classList.add("destello");
        setTimeout(() => punto.classList.remove("destello"), 380);
        accion();
      };
      punto.addEventListener("pointerenter", (e) => { 
        if (e.pointerType !== "touch") encender(); 
      });
      punto.addEventListener("pointerleave", apagar);
      punto.addEventListener("pointercancel", apagar);
      punto.addEventListener("focus", () => { 
        if (punto.matches(":focus-visible")) encender(); 
      });
      punto.addEventListener("blur", apagar);
      punto.addEventListener("click", ejecutar);
      punto.addEventListener("keydown", (e) => {
        if (!e.repeat && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          e.stopPropagation();
          ejecutar();
        }
      });
    }

    raiz.querySelectorAll("[data-pista]").forEach((punto) => {
      activar(punto, () => examinar(punto.dataset.pista));
    });
    activar(raiz.querySelector(".biblioteca-regreso"), () => ir("jardin"));
    activar(puerta, usarPuerta);
    actualizarPistas();
  },
};
