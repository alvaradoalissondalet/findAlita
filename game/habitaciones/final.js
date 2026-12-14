import { TEXTOS } from "../datos.js";

const URL_SITIO = "https://youfoundalita.netlify.app/";

export default {
  id: "final",
  vista: "vistas/final.html",
  css: "css/habitaciones/final.css",

  montar(raiz, { estado, ui }) {
    const alita = raiz.querySelector(".final-alita");
    const banner = raiz.querySelector(".final-banner");
    const carta = raiz.querySelector(".final-carta");
    const enlace = raiz.querySelector(".final-sobre");
    const inicio = raiz.querySelector(".final-inicio");
    let ocupado = false;

    if (enlace) enlace.setAttribute("href", URL_SITIO);

    function actualizar() {
      const progreso = estado.leer();
      banner.hidden = !progreso.alitaEncontrada;
      carta.hidden = !progreso.recompensaMostrada;
      inicio.hidden = !progreso.recompensaMostrada;
    }

    alita.addEventListener("click", async () => {
      if (ocupado) return;
      ocupado = true;
      estado.guardar({ 
        alitaEncontrada: true 
      });
      actualizar();
      await ui.elegir(TEXTOS.final.encuentro, [{ 
        valor: "seguir", etiqueta: "continuar" 
      }]);
      await ui.elegir(TEXTOS.final.recompensa, [{ 
        valor: "seguir", etiqueta: "continuar" 
      }]);
      await ui.decir(TEXTOS.final.despedida);
      estado.guardar({ 
        recompensaMostrada: true 
      });
      actualizar();
      ocupado = false;
    });
    actualizar();
  },
};
