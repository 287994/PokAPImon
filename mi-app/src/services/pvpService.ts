import Peer, { type DataConnection } from 'peerjs';
import type { MiembroEquipo } from '../batalla/tipos';

//Representa la acción de un turno en formato JSON puro para enviarla por red
export type AccionRed =
    | { k: 'm'; idx: number } // Movimiento (idx = índice en mov[], o -1 si es Forcejeo)
    | { k: 'o'; obj: string; i?: number } // Objeto de mochila aplicado al Pokémon i
    | { k: 'c'; i: number }; // Cambio voluntario al Pokémon i del equipo

//Estructura de los paquetes que viajan entre ambos navegadores
export type MensajePVP =
    | { tipo: 'INICIO'; entrenador: string; equipo: MiembroEquipo[]; nivel: number } // Handshake inicial
    | { tipo: 'TURNO'; accion: AccionRed; semilla?: number } // Jugada del turno + semilla del Host
    | { tipo: 'CAMBIO_FORZADO'; i: number }; // Índice del Pokémon elegido cuando uno se debilita o usa Ida y Vuelta

export interface InfoRival {
    entrenador: string;
    equipo: MiembroEquipo[];
}

export interface ConexionPVP {
    esHost: boolean;
    codigoSala: string;
    nivel: number;
    rival: InfoRival;
    enviarTurno: (accion: AccionRed) => number | undefined;
    esperarTurnoRival: () => Promise<{ accion: AccionRed; semilla?: number }>;
    enviarCambioForzado: (i: number) => void;
    esperarCambioForzado: () => Promise<number>;
    onDesconexion: (cb: () => void) => void;
    cerrar: () => void;
}

//Prefijo para evitar colisiones con otros usuarios en el servidor público de PeerJS
const PREFIJO_SALA = 'pokapimon-sala-';

//Genera un código corto de 5 caracteres sin letras/números confusos (O, 0, I, 1)
export function generarCodigoSala(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let codigo = '';
    for (let i = 0; i < 5; i++) {
        codigo += chars[Math.floor(Math.random() * chars.length)];
    }
    return codigo;
}

//Generador pseudoaleatorio determinista (Mulberry32): dada la misma semilla,
//produce exactamente la misma secuencia de decimales [0, 1) en ambos navegadores
export function crearRng(semilla: number): () => number {
    let a = semilla >>> 0;
    return () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

//Envuelve el canal de datos de PeerJS con colas FIFO para turnos y cambios forzados
function envolverConexion(
    peer: Peer,
    conn: DataConnection,
    esHost: boolean,
    codigoSala: string,
    miInfo: { entrenador: string; equipo: MiembroEquipo[]; nivel: number }
): Promise<ConexionPVP> {
    return new Promise((resolve, reject) => {
        let handshakeResuelto = false;
        let cbDesconexion: (() => void) | null = null;

        //Colas para almacenar mensajes si el rival responde antes de que nuestro motor llegue a leerlos
        const colaTurnos: { accion: AccionRed; semilla?: number }[] = [];
        let resolverTurno: ((dato: { accion: AccionRed; semilla?: number }) => void) | null = null;

        const colaCambios: number[] = [];
        let resolverCambio: ((i: number) => void) | null = null;

        //Al abrirse el túnel P2P, ambos envían su nombre, equipo completo y nivel
        conn.on('open', () => {
            const saludo: MensajePVP = {
                tipo: 'INICIO',
                entrenador: miInfo.entrenador,
                equipo: miInfo.equipo,
                nivel: miInfo.nivel,
            };
            conn.send(saludo);
        });

        conn.on('data', (raw) => {
            const msg = raw as MensajePVP;
            if (!msg || typeof msg !== 'object') return;

            if (msg.tipo === 'INICIO' && !handshakeResuelto) {
                handshakeResuelto = true;
                //El nivel oficial de la partida siempre lo dicta el anfitrión (Host)
                const nivelAcordado = esHost ? miInfo.nivel : msg.nivel;

                resolve({
                    esHost,
                    codigoSala,
                    nivel: nivelAcordado,
                    rival: {
                        entrenador: msg.entrenador,
                        // Normaliza los campos opcionales de 'null' a 'undefined' tras la serialización binaria de PeerJS
                        equipo: msg.equipo.map((m) => ({
                            id: m.id,
                            movs: m.movs ?? undefined,
                            objeto: m.objeto ?? undefined,
                        })),
                    },

                    //Envía la jugada propia; si somos Host, adjunta la semilla aleatoria del turno
                    enviarTurno(accion) {
                        const semilla = esHost ? Math.floor(Math.random() * 1_000_000_000) : undefined;
                        conn.send({ tipo: 'TURNO', accion, semilla } satisfies MensajePVP);
                        return semilla;
                    },

                    //Devuelve la jugada del rival desde la cola o espera hasta que llegue
                    esperarTurnoRival() {
                        const pendiente = colaTurnos.shift();
                        if (pendiente) return Promise.resolve(pendiente);
                        return new Promise((res) => {
                            resolverTurno = res;
                        });
                    },

                    //Envía el índice del Pokémon seleccionado tras un debilitamiento o movimiento de relevo
                    enviarCambioForzado(i) {
                        conn.send({ tipo: 'CAMBIO_FORZADO', i } satisfies MensajePVP);
                    },

                    //Espera a que el rival elija qué Pokémon sacar tras un debilitamiento
                    esperarCambioForzado() {
                        const pendiente = colaCambios.shift();
                        if (pendiente !== undefined) return Promise.resolve(pendiente);
                        return new Promise((res) => {
                            resolverCambio = res;
                        });
                    },

                    onDesconexion(cb) {
                        cbDesconexion = cb;
                    },

                    cerrar() {
                        try { conn.close(); } catch { /* noop */ }
                        try { peer.destroy(); } catch { /* noop */ }
                    },
                });
            } else if (msg.tipo === 'TURNO') {
                const dato = { accion: msg.accion, semilla: msg.semilla };
                if (resolverTurno) {
                    const r = resolverTurno;
                    resolverTurno = null;
                    r(dato);
                } else {
                    colaTurnos.push(dato);
                }
            } else if (msg.tipo === 'CAMBIO_FORZADO') {
                if (resolverCambio) {
                    const r = resolverCambio;
                    resolverCambio = null;
                    r(msg.i);
                } else {
                    colaCambios.push(msg.i);
                }
            }
        });

        conn.on('close', () => cbDesconexion?.());
        conn.on('error', (err) => {
            if (!handshakeResuelto) reject(err);
            else cbDesconexion?.();
        });
    });
}

//Jugador 1 (Host): registra la sala en PeerJS con el código generado y espera al rival
export function crearSalaPVP(
    codigoSala: string,
    miInfo: { entrenador: string; equipo: MiembroEquipo[]; nivel: number },
    onPeerListo?: () => void
): { promesa: Promise<ConexionPVP>; cancelar: () => void } {
    const peer = new Peer(`${PREFIJO_SALA}${codigoSala.toUpperCase()}`);

    const promesa = new Promise<ConexionPVP>((resolve, reject) => {
        peer.on('open', () => onPeerListo?.());
        peer.on('connection', (conn) => {
            envolverConexion(peer, conn, true, codigoSala, miInfo).then(resolve).catch(reject);
        });
        peer.on('error', (err) => reject(err));
    });

    return {
        promesa,
        cancelar: () => {
            try { peer.destroy(); } catch { /* noop */ }
        },
    };
}

//Jugador 2 (Guest): busca la sala usando el código que le compartió el Jugador 1
export function unirseSalaPVP(
    codigoSala: string,
    miInfo: { entrenador: string; equipo: MiembroEquipo[]; nivel: number }
): { promesa: Promise<ConexionPVP>; cancelar: () => void } {
    const peer = new Peer();

    const promesa = new Promise<ConexionPVP>((resolve, reject) => {
        peer.on('open', () => {
            const conn = peer.connect(`${PREFIJO_SALA}${codigoSala.trim().toUpperCase()}`, {
                reliable: true,
            });
            envolverConexion(peer, conn, false, codigoSala.toUpperCase(), miInfo)
                .then(resolve)
                .catch(reject);
        });
        peer.on('error', (err) => reject(err));
    });

    return {
        promesa,
        cancelar: () => {
            try { peer.destroy(); } catch { /* noop */ }
        },
    };
}