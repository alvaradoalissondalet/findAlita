import { TEXTOS, TEXTOS_UI } from "../datos.js";

export default {
  id: "jardin",
  vista: "vistas/jardin.html",
  css: "css/habitaciones/jardin.css",

  montar(raiz, { estado, ui, ir }) {
    const T = TEXTOS.jardin;
    const salida = raiz.querySelector('[data-objeto="biblioteca"]');
    const banca = raiz.querySelector('[data-objeto="banca"]');
    let ocupado = false;

    function actualizarSalida() {
      salida.toggleAttribute("hidden", !estado.puedeEntrar("biblioteca"));
    }

    async function preguntarBurrito() {
      if (ocupado) return;
      ocupado = true;
      await ui.decir(T.banca[0]);
      const respuesta = await ui.elegir(T.banca[1], [
        { valor: "si", etiqueta: "sí" },
        { valor: "no", etiqueta: "no" },
      ]);
      if (respuesta === "si") {
        await ui.decir([T.aceptar, T.bano]);
        await ir("dormitorio");
      } else {
        await ui.decir(T.rechazar);
        const primeraVez = !estado.leer().burritoRechazado;
        estado.guardar({ burritoRechazado: true });
        actualizarSalida();
        if (primeraVez) ui.aviso(TEXTOS_UI.bibliotecaNueva);
        banca.focus({ 
          preventScroll: true 
        });
      }
      ocupado = false;
    }

    const acciones = {
      cielo: () => ui.decir(T.cielo),
      pasto: () => ui.decir(T.pasto),
      banca: preguntarBurrito,
      biblioteca: () => ir("biblioteca"),
    };
    function activar(punto, accion) {
      punto.addEventListener("click", accion);
      punto.addEventListener("keydown", (e) => {
        if (!e.repeat && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          e.stopPropagation();
          accion();
        }
      });
    }
    raiz.querySelectorAll("[data-objeto]").forEach((punto) => activar(punto, acciones[punto.dataset.objeto]));
    activar(raiz.querySelector(".jardin-regreso"), () => ir("dormitorio"));
    actualizarSalida();
  },
};
