import * as estado from "./estado.js";
import { ir, existe } from "./escenas.js";

document.addEventListener("gesturestart", (e) => e.preventDefault());
const guardada = estado.leer().escena;
const inicial = existe(guardada) && estado.puedeEntrar(guardada) ? guardada : "dormitorio";
ir(inicial);
