import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { Login } from './pages/Login';
import './style.css';

import { NIVEL_POR_DEFECTO } from './batalla/calculo';
import type { MiembroEquipo } from './batalla/tipos';
import Batalla from './pages/Batalla';
import { ArmarEquipo } from './pages/ArmarEquipo';
import { ConfigurarCombate } from './pages/ConfigurarCombate';
import MenuSeleccion, { type OpcionMenu } from './pages/seleccion';
import { SeleccionEquipo } from './pages/SeleccionEquipo';
import { generarEquipoRival } from './services/equipoRival';
import { type EquipoGuardado, aMiembros } from './services/equiposService';
import { type Usuario, borrarSesion, guardarSesion, leerSesion } from './services/sesion';

//Se define vista como las posibles pantallas que puede haber
type Vista = 'menu' | 'nivel' | 'seleccion-equipo' | 'armar-equipo' | 'preparando' | 'batalla';

const App: React.FC = () => {
  // Revisa si hay un usuario guardado en localStorage al abrir la página
  //se usa la funcion lambda para tener la sesion iniciada incluso recargando la pagina
  
  const [user, setUser] = useState<Usuario | null>(() => leerSesion());
  const [vista, setVista] = useState<Vista>('menu');
  const [modoBatalla, setModoBatalla] = useState<OpcionMenu>('contra-ia'); //Guarda que boton eligio el usuario
  const [nivel, setNivel] = useState(NIVEL_POR_DEFECTO);
  const [equipoAEditar, setEquipoAEditar] = useState<EquipoGuardado | null>(null);   //valida si hay exipos existentes
  const [equipoAliado, setEquipoAliado] = useState<MiembroEquipo[]>([]);
  const [equipoRival, setEquipoRival] = useState<MiembroEquipo[]>([]);
  const [partida, setPartida] = useState(0);

  const handleLoginSuccess = (usuario: Usuario) => {
    guardarSesion(usuario);
    setUser(usuario);
    setVista('menu');
  };

  const handleLogout = () => {
    borrarSesion();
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
    if (opcion === 'crear-equipo' || opcion === 'unirse-sala') {
      setVista('seleccion-equipo');
    } else {
      setVista('nivel');
    }
  };

  const empezarPartida = async (equipo: EquipoGuardado) => {
    setEquipoAliado(aMiembros(equipo));
    setVista('preparando');
    setEquipoRival(await generarEquipoRival());
    setPartida((n) => n + 1);
    setVista('batalla');
  };

  //Renderizado condicional de vista
  if (vista === 'armar-equipo') {
    return (
      <ArmarEquipo
        idUser={user.idUser}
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

  if (vista === 'nivel') {
    return (
      <ConfigurarCombate
        titulo={modoBatalla === 'crear-sala' ? 'CREAR SALA PVP' : 'COMBATE CONTRA LA IA'}
        nivelInicial={nivel}
        onContinuar={(n) => {
          setNivel(n);
          setVista('seleccion-equipo');
        }}
        onVolver={() => setVista('menu')}
      />
    );
  }

  if (vista === 'seleccion-equipo') {
    const esSoloGestion = modoBatalla === 'crear-equipo';
    return (
      <SeleccionEquipo
        idUser={user.idUser}
        nombreUsuario={user.name}
        tituloContexto={esSoloGestion ? 'GESTIONAR MIS EQUIPOS' : `ELIGE UN EQUIPO PARA COMBATIR (NV. ${nivel})`}
        permitirCombate={!esSoloGestion}
        onSeleccionarParaBatalla={(equipo) => void empezarPartida(equipo)}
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

  if (vista === 'preparando') {
    return <div className="cargando-partida">Preparando al rival...</div>;
  }

  if (vista === 'batalla') {
    return (
      <Batalla
        key={partida}
        entrenador1={user.name}
        entrenador2={modoBatalla === 'contra-ia' ? 'CPU' : 'Rival'}
        equipoAliado={equipoAliado}
        equipoRival={equipoRival}
        nivel={nivel}
        onSalir={() => setVista('menu')}
      />
    );
  }

  return <MenuSeleccion onElegir={handleElegirMenu} onCerrarSesion={handleLogout} />;
};

const contenedor = document.getElementById('root') || document.getElementById('app');

//Conecta react con el index.html
ReactDOM.createRoot(contenedor!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
