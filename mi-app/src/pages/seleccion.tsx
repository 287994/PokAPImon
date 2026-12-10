import React from "react";
import "./seleccion.css";
//Exporta variable con los tipos de paginas
export type OpcionMenu = "crear-sala" | "unirse-sala" | "Batalla" | "ArmarEquipo";
//Se asignan funciones de respaldo        
interface MenuSeleccionProps {
  onElegir?: (opcion: OpcionMenu) => void;
  onCerrarSesion?: () => void;
}

//Arreglo de opciones para los 4 paneles
const opciones: {
  id: OpcionMenu;
  titulo: string;
  descripcion: string;
  fondo: string;
  texto: string;
}[] = [
  {
    id: "crear-sala",
    titulo: "Empezar sala PVP",
    descripcion: "Crea una sala y espera a tu rival",
    fondo: "#d7263d",
    texto: "#ffffff",
  },
  {
    id: "unirse-sala",
    titulo: "Unirse a sala PVP",
    descripcion: "Entra con el código de una sala",
    fondo: "#1d2b4f",
    texto: "#ffffff",
  },
  {
    id: "Batalla",
    titulo: "Luchar contra la IA",
    descripcion: "Practica contra la máquina",
    fondo: "#1f7a6f",
    texto: "#ffffff",
  },
  {
    id: "ArmarEquipo",
    titulo: "Crear equipo",
    descripcion: "Arma tu equipo de Pokémon",
    fondo: "#f4b942",
    texto: "#1d2b4f",
  },
];
export default function MenuSeleccion({
  onElegir = (opcion) => console.log("Opción elegida:", opcion),
  onCerrarSesion = () => console.log("Sesión cerrada"),
}: MenuSeleccionProps) {
  return (
    <>
      <main className="menu">
        <button className="menu__salir" onClick={onCerrarSesion}>
          ← Cerrar sesión
        </button>
        {//Recorre el arreglo para generar los paneles dinamicamentw con .map
        }
        {opciones.map((op) => (
          <button
            key={op.id}
            className="menu__panel"
            style={{ background: op.fondo, color: op.texto }}
            onClick={() => onElegir(op.id)}
          >
            <span className="menu__titulo">{op.titulo}</span>
            <span className="menu__desc">{op.descripcion}</span>
          </button>
        ))}
      </main>
    </>
  );
}