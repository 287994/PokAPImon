import React, { useState } from 'react';
import { NIVEL_POR_DEFECTO, limitarNivel } from '../batalla/calculo';
import './SeleccionEquipo.css';
import './ConfigurarCombate.css';

interface ConfigurarCombateProps {
    titulo: string;
    nivelInicial?: number;
    onContinuar: (nivel: number) => void;
    onVolver: () => void;
}

const PRESETS = [5, 25, 50, 75, 100];

export const ConfigurarCombate: React.FC<ConfigurarCombateProps> = ({ titulo, nivelInicial = NIVEL_POR_DEFECTO, onContinuar, onVolver }) => {
    const [nivel, setNivel] = useState(limitarNivel(nivelInicial));

    return (
        <div className="sel-equipo-page">
            <div className="sel-equipo-container">
                <header className="sel-equipo-header">
                    <div>
                        <h1>{titulo}</h1>
                        <small>El nivel se aplica a todos los Pokémon de ambos equipos.</small>
                    </div>
                    <div className="sel-equipo-acciones-top">
                        <button className="btn-retro btn-secundario" onClick={onVolver}>
                            ← Menú
                        </button>
                    </div>
                </header>

                <section className="config-combate">
                    <h2>NIVEL DEL COMBATE</h2>
                    <div className="nivel-valor">Nv. {nivel}</div>
                    <input
                        className="nivel-slider"
                        type="range"
                        min={1}
                        max={100}
                        value={nivel}
                        onChange={(e) => setNivel(limitarNivel(Number(e.target.value)))}
                    />
                    <div className="nivel-presets">
                        {PRESETS.map((p) => (
                            <button key={p} type="button" className={`chip-filtro ${nivel === p ? 'seleccionado' : ''}`} onClick={() => setNivel(p)}>
                                {p}
                            </button>
                        ))}
                        <input
                            className="nivel-numero"
                            type="number"
                            min={1}
                            max={100}
                            value={nivel}
                            onChange={(e) => setNivel(limitarNivel(Number(e.target.value)))}
                        />
                    </div>
                    <button className="btn-retro btn-nuevo" onClick={() => onContinuar(nivel)}>
                        Elegir equipo →
                    </button>
                </section>
            </div>
        </div>
    );
};
