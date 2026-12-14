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
import { SalaPVP } from './pages/SalaPVP';
import type { ConexionPVP } from './services/pvpService';

//Se define vista como las posibles pantallas que puede haber
type Vista = 'menu' | 'nivel' | 'SeleccionEquipo' | 'ArmarEquipo' | 'SalaPVP' | 'preparando' | 'Batalla';

const App: React.FC = () => {
  // Revisa si hay un usuario guardado en localStorage al abrir la página
  //se usa la funcion lambda para tener la sesion iniciada incluso recargando la pagina
  
  const [user, setUser] = useState<Usuario | null>(() => leerSesion());
  const [vista, setVista] = useState<Vista>('menu');
  const [modoBatalla, setModoBatalla] = useState<OpcionMenu>('Batalla'); //Guarda que boton eligio el usuario
  const [nivel, setNivel] = useState(NIVEL_POR_DEFECTO);
  const [equipoAEditar, setEquipoAEditar] = useState<EquipoGuardado | null>(null);   //valida si hay exipos existentes
  const [equipoAliado, setEquipoAliado] = useState<MiembroEquipo[]>([]);
  const [equipoRival, setEquipoRival] = useState<MiembroEquipo[]>([]);
  const [partida, setPartida] = useState(0);
  const [sesionPvp, setSesionPvp] = useState<ConexionPVP | null>(null);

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
    setModoBatalla(opcion);
    setEquipoAEditar(null);
    setSesionPvp(null);

    if (opcion === 'ArmarEquipo') {
      setVista('ArmarEquipo');
    } else if (opcion === 'unirse-sala') {
      // Quien se une entra directo a elegir equipo; el nivel lo define quien creó la sala
      setVista('SeleccionEquipo');
    } else {
      // Tanto 'Batalla' (IA) como 'crear-sala' configuran primero el nivel del combate
      setVista('nivel');
    }
  };

  const empezarPartida = async (equipo: EquipoGuardado) => {
    setEquipoAliado(aMiembros(equipo));
    setVista('preparando');
    setEquipoRival(await generarEquipoRival());
    setPartida((n) => n + 1);
    setVista('Batalla');
  };

  //Renderizado condicional de vista
  if (vista === 'ArmarEquipo') {
    return (
      <ArmarEquipo
        idUser={user.idUser}
        equipoAEditar={equipoAEditar}
        onGuardado={() => {
          setEquipoAEditar(null);
          setVista('SeleccionEquipo');
        }}
        onCancelar={() => {
          setEquipoAEditar(null);
          setVista('SeleccionEquipo');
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
          setVista('SeleccionEquipo');
        }}
        onVolver={() => setVista('menu')}
      />
    );
  }

  if (vista === 'SeleccionEquipo') {
    const esSoloGestion = modoBatalla === 'ArmarEquipo';
    return (
      <SeleccionEquipo
        idUser={user.idUser}
        nombreUsuario={user.name}
        tituloContexto={esSoloGestion ? 'GESTIONAR MIS EQUIPOS' : `ELIGE UN EQUIPO PARA COMBATIR (NV. ${nivel})`}
        permitirCombate={!esSoloGestion}
        onSeleccionarParaBatalla={(equipo) => {
          const miembros = aMiembros(equipo); // Convierte EquipoGuardado -> MiembroEquipo[]
          if (modoBatalla === 'crear-sala' || modoBatalla === 'unirse-sala') {
            setEquipoAliado(miembros);
            setVista('SalaPVP'); // Va al lobby para generar o ingresar el código de sala
          } else {
            void empezarPartida(equipo); // Flujo normal contra la IA
          }
        }}
        onCrearNuevo={() => {
          setEquipoAEditar(null);
          setVista('ArmarEquipo');
        }}
        onEditarEquipo={(equipo) => {
          setEquipoAEditar(equipo);
          setVista('ArmarEquipo');
        }}
        onVolver={() => setVista('menu')}
      />
    );
  }

  // Renderiza la sala de espera PVP para generar o ingresar el código
  if (vista === 'SalaPVP') {
    return (
      <SalaPVP
        modo={modoBatalla === 'crear-sala' ? 'crear' : 'unirse'}
        usuario={user.name}
        equipo={equipoAliado}
        nivel={nivel}
        onConectado={(sesion) => {
          setSesionPvp(sesion); // Guarda la sesión WebRTC para usarla en Batalla
          setNivel(sesion.nivel); // Aplica el nivel configurado por el anfitrión
          setEquipoRival(sesion.rival.equipo); // Carga los Pokémon del rival recibidos por P2P
          setPartida((n) => n + 1);
          setVista('Batalla');
        }}
        onVolver={() => setVista('SeleccionEquipo')}
      />
    );
  }

  if (vista === 'preparando') {
    return <div className="cargando-partida">Preparando al rival...</div>;
  }

  if (vista === 'Batalla') {
    return (
      <Batalla
        key={partida}
        entrenador1={user.name}
        entrenador2={sesionPvp ? sesionPvp.rival.entrenador : 'CPU'}
        equipoAliado={equipoAliado}
        equipoRival={equipoRival}
        nivel={nivel}
        pvp={sesionPvp ?? undefined}
        onSalir={() => {
          sesionPvp?.cerrar(); // Cierra el túnel WebRTC y libera el código en PeerJS
          setSesionPvp(null);
          setVista('menu');
        }}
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

