// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import Batalla from './pages/Batalla'

import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { Login } from './pages/Login';
import './style.css';

import MenuSeleccion, { type OpcionMenu } from './pages/seleccion';
import { SeleccionEquipo } from './pages/SeleccionEquipo';
import { ArmarEquipo } from './pages/ArmarEquipo';
import type { EquipoGuardado } from './services/equiposService';

//Se define vista como las posibles pantallas que puede haber
type Vista = 'menu' | 'seleccion-equipo' | 'armar-equipo' | 'batalla';

const App: React.FC = () => {
  // Revisa si hay un usuario guardado en localStorage al abrir la página
  //se usa la funcion lambda para tener la sesion iniciada incluso recargando la pagina
  const [user, setUser] = useState<string | null>(() => {
    return localStorage.getItem('pokapimon_user');
  });
  const [vista, setVista] = useState<Vista>('menu');
  const [modoBatalla, setModoBatalla] = useState<OpcionMenu>('contra-ia');  //Guarda que boton eligio el usuario
  const [equipoAEditar, setEquipoAEditar] = useState<EquipoGuardado | null>(null);  //valida si hay exipos existentes
  const [, setEquipoElegido] = useState<EquipoGuardado | null>(null);

  const handleLoginSuccess = (username: string) => {
    localStorage.setItem('pokapimon_user', username);
    setUser(username);
    setVista('menu');
  };

  const handleLogout = () => {
    localStorage.removeItem('pokapimon_user');
    setUser(null);
  };

  //Si no hay usuario logueado, muestra el Login y no renderiza las pantallas
  if (!user) {
    return <Login onAuthSuccess={handleLoginSuccess} />;
  }

  //Manejador del menu principal
  const handleElegirMenu = (opcion: OpcionMenu) => {
    if (opcion === 'crear-sala' || opcion === 'unirse-sala') {
      return;
    }
    setModoBatalla(opcion);
    setEquipoAEditar(null);
    //Si se elige crear equipo lo manda a seleccion equipo, si eligio contra ia, primero manda a armar equipo
    setVista(opcion === 'crear-equipo' ? 'armar-equipo' : 'seleccion-equipo');
  };

  //Renderizado condicional de vista
  if (vista === 'armar-equipo') {
    return (
      <ArmarEquipo
        idUser={user}
        equipoAEditar={equipoAEditar}
        onGuardado={() => {
          setEquipoAEditar(null);
          setVista('seleccion-equipo');
        }}
        onCancelar={() => {
          setEquipoAEditar(null);
          setVista('seleccion-equipo');
        }}
      />
    );
  }

  if (vista === 'seleccion-equipo') {
    const esSoloGestion = modoBatalla === 'crear-equipo';
    return (
      <SeleccionEquipo
        idUser={user}
        tituloContexto={
          esSoloGestion
            ? 'GESTIONAR MIS EQUIPOS'
            : 'ELIGE UN EQUIPO PARA COMBATIR'
        }
        permitirCombate={!esSoloGestion}
        onSeleccionarParaBatalla={(equipo) => {
          setEquipoElegido(equipo);
          setVista('batalla');
        }}
        onCrearNuevo={() => {
          setEquipoAEditar(null);
          setVista('armar-equipo');
        }}
        onEditarEquipo={(equipo) => {
          setEquipoAEditar(equipo);
          setVista('armar-equipo');
        }}
        onVolver={() => setVista('menu')}
      />
    );
  }

  if (vista === 'batalla') {
    return (
      <Batalla
        entrenador1={user}
        entrenador2={modoBatalla === 'contra-ia' ? 'CPU' : 'Rival'}
      />
    );
  }

  // Si ya inició sesión, muestra la pantalla principal
  return (
    <MenuSeleccion
        onElegir={handleElegirMenu}
        onCerrarSesion={handleLogout}
    />
  );
};

const contenedor = document.getElementById('root') || document.getElementById('app');

//Conecta react con el index.html
ReactDOM.createRoot(contenedor!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
