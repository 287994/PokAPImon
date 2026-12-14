import React, { useEffect, useRef, useState } from 'react';
import { especieDe } from '../batalla/datos';
import type { MiembroEquipo } from '../batalla/tipos';
import { SpritePokemon } from '../components/spritePokemon';
import {
    type ConexionPVP,
    crearSalaPVP,
    generarCodigoSala,
    unirseSalaPVP,
} from '../services/pvpService';
import './SalaPVP.css';

interface SalaPVPProps {
    modo: 'crear' | 'unirse';
    usuario: string;
    equipo: MiembroEquipo[];
    nivel: number;
    onConectado: (sesion: ConexionPVP) => void;
    onVolver: () => void;
}

export const SalaPVP: React.FC<SalaPVPProps> = ({
    modo,
    usuario,
    equipo,
    nivel,
    onConectado,
    onVolver,
}) => {
    // Genera el código de 5 caracteres una sola vez al montar la sala
    const [codigo] = useState<string>(() => generarCodigoSala());
    const [codigoInput, setCodigoInput] = useState('');
    const [estado, setEstado] = useState<string>(
        modo === 'crear' ? 'Generando código de sala...' : 'Ingresa el código de tu rival'
    );
    const [conectando, setConectando] = useState(false);
    const [copiado, setCopiado] = useState(false);

    // Referencias para cerrar el Peer si el usuario cancela, pero mantenerlo vivo al pasar a Batalla
    const cancelarRef = useRef<(() => void) | null>(null);
    const transferidoRef = useRef(false);
    const onConectadoRef = useRef(onConectado);
    onConectadoRef.current = onConectado;

    // Si es anfitrión, abre la sala automáticamente al entrar a esta pantalla
    useEffect(() => {
        if (modo !== 'crear') return;

        const { promesa, cancelar } = crearSalaPVP(
            codigo,
            { entrenador: usuario, equipo, nivel },
            () => setEstado('Sala lista. Comparte el código y espera a tu rival...')
        );
        cancelarRef.current = cancelar;

        promesa
            .then((sesion) => {
                transferidoRef.current = true;
                onConectadoRef.current(sesion);
            })
            .catch(() => {
                setEstado('Error al crear la sala. Intenta volver y generar otro código.');
            });

        return () => {
            if (!transferidoRef.current) {
                cancelar();
            }
        };
    }, [modo, codigo, usuario, equipo, nivel]);

    // Maneja el envío del código cuando el invitado pulsa "Entrar al combate"
    const handleUnirse = (e: React.FormEvent) => {
        e.preventDefault();
        const limpio = codigoInput.trim().toUpperCase();
        if (limpio.length < 4 || conectando) return;

        setConectando(true);
        setEstado(`Buscando sala ${limpio}...`);

        const { promesa, cancelar } = unirseSalaPVP(limpio, {
            entrenador: usuario,
            equipo,
            nivel,
        });
        cancelarRef.current = cancelar;

        promesa
            .then((sesion) => {
                transferidoRef.current = true;
                onConectadoRef.current(sesion);
            })
            .catch(() => {
                setConectando(false);
                setEstado('No se encontró la sala. Verifica el código e intenta de nuevo.');
            });
    };

    // Copia el código al portapapeles para compartirlo fácilmente
    const copiarCodigo = async () => {
        await navigator.clipboard.writeText(codigo);
        setCopiado(true);
        setTimeout(() => setCopiado(false), 2000);
    };

    return (
        <div className="pvp-page">
            <div className="pvp-card">
                <h2>{modo === 'crear' ? `SALA PVP (NV. ${nivel})` : 'UNIRSE A SALA PVP'}</h2>

                {/* Vista previa del equipo de hasta 6 Pokémon que llevará el jugador */}
                <div className="pvp-equipo-preview">
                    <small>Entrenador: {usuario}</small>
                    <div className="pvp-sprites-fila">
                        {equipo.map((m, idx) => (
                            <div key={idx} className="pvp-mini-poke" title={especieDe(m.id).n}>
                                <SpritePokemon id={m.id} size={48} />
                            </div>
                        ))}
                    </div>
                </div>

                {modo === 'crear' ? (
                    <div className="pvp-codigo-panel">
                        <span>CÓDIGO DE SALA</span>
                        <div className="pvp-codigo-valor">{codigo}</div>
                        <button type="button" className="btn-pvp-sec" onClick={() => void copiarCodigo()}>
                            {copiado ? '¡Código copiado!' : 'Copiar código'}
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleUnirse} className="pvp-form">
                        <input
                            type="text"
                            maxLength={6}
                            value={codigoInput}
                            onChange={(e) => setCodigoInput(e.target.value.toUpperCase())}
                            placeholder="EJ. K7P2M"
                            className="pvp-input"
                        />
                        <button
                            type="submit"
                            className="btn-pvp-prim"
                            disabled={conectando || codigoInput.trim().length < 4}
                        >
                            {conectando ? 'Conectando...' : 'Entrar al combate'}
                        </button>
                    </form>
                )}

                <p className="pvp-estado">{estado}</p>

                <button
                    type="button"
                    className="btn-pvp-sec"
                    onClick={() => {
                        cancelarRef.current?.();
                        onVolver();
                    }}
                >
                    ← Cambiar equipo
                </button>
            </div>
        </div>
    );
};