import React, { useEffect, useMemo, useState } from 'react';
import { MOVS, POKEDEX, especieDe } from '../batalla/datos';
import { OBJETOS_EQUIPABLES } from '../batalla/objetosEquipables';
import type { Pokemon, Tipo } from '../batalla/tipos';
import { IconoObjeto, IconoPokemon } from '../components/Iconos';
import { SpritePokemon } from '../components/spritePokemon';
//Importa los tipos y funciones para crear o editar el equipo
import {
    type EquipoGuardado,
    type PayloadEquipo,
    type PokemonEquipo,
    actualizarEquipo,
    crearEquipo,
} from '../services/equiposService';
import { type Aprendibles, movimientosSugeridos, obtenerMovimientosAprendibles } from '../services/learnsets';
import './ArmarEquipo.css';

interface ArmarEquipoProps {
    idUser: number;
    equipoAEditar?: EquipoGuardado | null;
    onGuardado: () => void;
    onCancelar: () => void;
}

//Opciones para los botones de filtros
const TIPOS_DISPONIBLES: ('Todos' | Tipo)[] = [
    'Todos', 'Normal', 'Fuego', 'Agua', 'Planta', 'Eléctrico', 'Hielo', 'Lucha', 'Veneno', 'Tierra',
    'Volador', 'Psíquico', 'Bicho', 'Roca', 'Fantasma', 'Dragón', 'Siniestro', 'Acero', 'Hada',
];

//Etiquetas ordenadas de los stats
const ETIQUETAS_STATS = ['PS', 'ATQ', 'DEF', 'AT.ESP', 'DF.ESP', 'VEL'];
const TAMANO_PAGINA = 90;
const MAX_MOVS = 4;

const listaObjetos = Object.entries(OBJETOS_EQUIPABLES)
    .map(([clave, o]) => ({ clave, nombre: o.n }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

export const ArmarEquipo: React.FC<ArmarEquipoProps> = ({ idUser, equipoAEditar = null, onGuardado, onCancelar }) => {     //Transforma el objeto pokedex en un arreglo iterable
    const listaPokedex = useMemo(
        () => Object.entries(POKEDEX).map(([idStr, especie]) => ({ id: Number(idStr), especie })),
        []
    );

    const [nombreEquipo, setNombreEquipo] = useState(equipoAEditar?.nombre ?? '');
    const [slots, setSlots] = useState<(PokemonEquipo | null)[]>(() => {
        const base: (PokemonEquipo | null)[] = Array(6).fill(null);
        equipoAEditar?.pokemones.slice(0, 6).forEach((p, i) => {
            base[i] = { ...p, movs: [...p.movs] };
        });
        return base;
    });
    const [slotActivo, setSlotActivo] = useState(0);
    const [busqueda, setBusqueda] = useState('');
    //Tipo seleccionado para filtrar
    const [filtroTipo, setFiltroTipo] = useState<'Todos' | Tipo>('Todos');
   
     //Id del pokemon previsualizado
      const [limite, setLimite] = useState(TAMANO_PAGINA);
    const [inspeccionadoId, setInspeccionadoId] = useState<number>(equipoAEditar?.pokemones[0]?.especie ?? listaPokedex[0]?.id ?? 1);
      //Bloquea el boton de gyardar
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');

    const [aprendibles, setAprendibles] = useState<Record<number, Aprendibles>>({});
    const [busquedaMov, setBusquedaMov] = useState('');
    const [busquedaObjeto, setBusquedaObjeto] = useState('');
    const [panelObjetos, setPanelObjetos] = useState(false);

    const pokemonActivo = slots[slotActivo];
    const especieActiva = pokemonActivo?.especie ?? null;

    useEffect(() => {
        const necesarios = new Set(slots.filter((s): s is PokemonEquipo => s !== null).map((s) => s.especie));
        if (especieActiva !== null) necesarios.add(especieActiva);
        necesarios.forEach((id) => {
            if (aprendibles[id]) return;
            void obtenerMovimientosAprendibles(id).then((r) => setAprendibles((prev) => ({ ...prev, [id]: r })));
        });
    }, [slots, especieActiva, aprendibles]);

    //Filtra la pokedex en tiempo real considerando los filtros elegidos
    const pokedexFiltrada = useMemo(() => {
        const q = busqueda.trim().toLowerCase();
        return listaPokedex.filter(({ id, especie }) => {
            const coincideTexto = !q || especie.n.toLowerCase().includes(q) || String(id) === q;
            const coincideTipo = filtroTipo === 'Todos' || especie.t.includes(filtroTipo);
            return coincideTexto && coincideTipo;
        });
    }, [listaPokedex, busqueda, filtroTipo]);

    useEffect(() => setLimite(TAMANO_PAGINA), [busqueda, filtroTipo]);

    const modificarSlot = (i: number, cambio: (p: PokemonEquipo) => PokemonEquipo) =>
        setSlots((prev) => prev.map((p, j) => (j === i && p ? cambio(p) : p)));

    const asignarPokemonASlot = (pokeId: number) => {
        setInspeccionadoId(pokeId);
        const destino = slots[slotActivo] === null ? slotActivo : slots.findIndex((s) => s === null) !== -1 ? slots.findIndex((s) => s === null) : slotActivo;
        setSlots((prev) => prev.map((p, i) => (i === destino ? { especie: pokeId, movs: [], objeto: null } : p)));
        setSlotActivo(destino);
        setBusquedaMov('');
        void obtenerMovimientosAprendibles(pokeId).then((r) => {
            setAprendibles((prev) => ({ ...prev, [pokeId]: r }));
            setSlots((prev) =>
                prev.map((p, i) => (i === destino && p && p.especie === pokeId && p.movs.length === 0 ? { ...p, movs: movimientosSugeridos(pokeId, r.movs) } : p))
            );
        });
    };

    //Vacia el slot al presionar la x
    const limpiarSlot = (index: number, e: React.MouseEvent) => {
        e.stopPropagation();
        setSlots((prev) => prev.map((p, i) => (i === index ? null : p)));
        setSlotActivo(index);
    };

    //Verifica que los slots esten ocupados
    const equipoCompleto = slots.every((s): s is PokemonEquipo => s !== null);
    const alternarMovimiento = (clave: string) => {
        if (!pokemonActivo) return;
        modificarSlot(slotActivo, (p) => {
            if (p.movs.includes(clave)) return { ...p, movs: p.movs.filter((m) => m !== clave) };
            if (p.movs.length >= MAX_MOVS) return p;
            return { ...p, movs: [...p.movs, clave] };
        });
    };

    const elegidos = slots.filter((s): s is PokemonEquipo => s !== null);
    const sinMovimientos = elegidos.some((p) => p.movs.length === 0);
    const puedeGuardar = elegidos.length > 0 && !sinMovimientos && !guardando;

    //Construye el objeto payloadequipo
    const handleGuardar = async () => {
        if (!puedeGuardar) return;
        setGuardando(true);
        setError('');
        const payload: PayloadEquipo = {
            idUser,
            nombre: nombreEquipo.trim() || 'Mi equipo',
            pokemones: elegidos.map((p) => ({ especie: p.especie, movs: p.movs, objeto: p.objeto })),
        };
        try {
            if (equipoAEditar) await actualizarEquipo(equipoAEditar.idEquipo, payload);
            else await crearEquipo(payload);
            onGuardado();
        } catch (e) {
            setError(e instanceof Error ? e.message : 'No se pudo guardar el equipo');
        } finally {
            setGuardando(false);
        }
    };

    //Obtiene los datos del pokemon inspeccionado
    const especieInspeccionada = especieDe(inspeccionadoId);
    const aprendiblesActivo = especieActiva !== null ? aprendibles[especieActiva] : undefined;

    const movsDisponibles = useMemo(() => {
        const q = busquedaMov.trim().toLowerCase();
        return (aprendiblesActivo?.movs ?? []).filter((k) => !q || MOVS[k].n.toLowerCase().includes(q) || MOVS[k].t.toLowerCase().includes(q));
    }, [aprendiblesActivo, busquedaMov]);

    const objetosFiltrados = useMemo(() => {
        const q = busquedaObjeto.trim().toLowerCase();
        return listaObjetos.filter((o) => !q || o.nombre.toLowerCase().includes(q));
    }, [busquedaObjeto]);

    return (
        <div className="armar-page">
            <div className="armar-container">
                <header className="armar-topbar">
                    <h1>{equipoAEditar ? `EDITANDO: ${equipoAEditar.nombre}` : 'ARMAR NUEVO EQUIPO'}</h1>
                    <input
                        className="buscador-input nombre-equipo"
                        placeholder="Nombre del equipo"
                        maxLength={30}
                        value={nombreEquipo}
                        onChange={(e) => setNombreEquipo(e.target.value)}
                    />
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button className="btn-retro btn-secundario" onClick={onCancelar}>
                            Cancelar
                        </button>
                        {/*Boton deshabilitado hasta completar los 6 slots */
                        }
                        <button
                            className="btn-retro btn-guardar-equipo"
                            disabled={!equipoCompleto || guardando}
                            onClick={() => void handleGuardar()}
                        >
                            {guardando
                                ? 'Guardando...'
                                : elegidos.length === 0
                                    ? 'Elige un Pokémon'
                                    : sinMovimientos
                                        ? 'Falta elegir movimientos'
                                        : `Guardar Equipo (${elegidos.length}/6)`}
                        </button>
                    </div>
                </header>
                {/*Seccion de los 6 slots para los pokemon */
                }

                {error && <div className="armar-error">{error}</div>}

                <section className="slots-bandeja" aria-label="Espacios del equipo">
                    {slots.map((poke, idx) => (
                        <div key={idx} className={`slot-box ${slotActivo === idx ? 'activo' : ''}`} onClick={() => setSlotActivo(idx)}>
                            <span className="slot-numero">
                                Pk{idx + 1} {idx === 0 ? '(Líder)' : ''}
                            </span>
                            {/*Si el slot tiene algun pokemon muestra la x, el sprite y nombre*/
                            }
                            {poke !== null ? (
                                <>
                                    <button type="button" className="slot-quitar" title="Quitar Pokémon" onClick={(e) => limpiarSlot(idx, e)}>
                                        x
                                    </button>
                                    <SpritePokemon id={poke.especie} size={64} />
                                    <span className="slot-nombre">{especieDe(poke.especie).n}</span>
                                    <span className="slot-detalle">
                                        {poke.movs.length}/{MAX_MOVS} mov.
                                        {poke.objeto && <IconoObjeto clave={poke.objeto} alto={16} />}
                                    </span>
                                </>
                            ) : (
                                <span style={{ color: '#64748b', fontSize: '0.8rem' }}>+ Vacío</span>
                            )}
                        </div>
                    ))}
                </section>
                
                {/*Pokedex en la parte de la izquierda y stats del pokemon seleccionado en la derecha */
                }

                {pokemonActivo && (
                    <section className="config-pokemon">
                        <div className="config-cabecera">
                            <SpritePokemon id={pokemonActivo.especie} size={72} />
                            <div>
                                <h2 style={{ margin: 0 }}>{especieDe(pokemonActivo.especie).n}</h2>
                                <small style={{ color: '#94a3b8' }}>
                                    {aprendiblesActivo
                                        ? aprendiblesActivo.origen === 'aproximado'
                                            ? 'Sin conexión con PokeAPI: se muestran movimientos por tipo (aproximado).'
                                            : `${aprendiblesActivo.movs.length} movimientos aprendibles`
                                        : 'Cargando movimientos aprendibles...'}
                                </small>
                            </div>
                            <button type="button" className="btn-retro btn-secundario" onClick={() => setPanelObjetos((v) => !v)}>
                                {pokemonActivo.objeto ? (
                                    <span className="objeto-actual">
                                        <IconoObjeto clave={pokemonActivo.objeto} alto={22} /> {OBJETOS_EQUIPABLES[pokemonActivo.objeto]?.n}
                                    </span>
                                ) : (
                                    'Sin objeto'
                                )}
                                {panelObjetos ? ' ▲' : ' ▼'}
                            </button>
                        </div>

                        <div className="movs-elegidos">
                            {Array.from({ length: MAX_MOVS }, (_, i) => {
                                const clave = pokemonActivo.movs[i];
                                const mov = clave ? MOVS[clave] : null;
                                return mov ? (
                                    <button key={clave} type="button" className="mov-elegido" onClick={() => alternarMovimiento(clave)} title="Quitar movimiento">
                                        <strong>{mov.n}</strong>
                                        <span className={`tag-tipo tipo-${mov.t}`}>{mov.t}</span>
                                    </button>
                                ) : (
                                    <div key={`v${i}`} className="mov-elegido vacio">
                                        Movimiento {i + 1}
                                    </div>
                                );
                            })}
                        </div>

                        {panelObjetos && (
                            <div className="panel-objetos">
                                <input
                                    className="buscador-input"
                                    placeholder="Buscar objeto..."
                                    value={busquedaObjeto}
                                    onChange={(e) => setBusquedaObjeto(e.target.value)}
                                />
                                <div className="objetos-grid">
                                    <button
                                        type="button"
                                        className={`objeto-card ${pokemonActivo.objeto === null ? 'elegido' : ''}`}
                                        onClick={() => modificarSlot(slotActivo, (p) => ({ ...p, objeto: null }))}
                                    >
                                        Ninguno
                                    </button>
                                    {objetosFiltrados.map((o) => (
                                        <button
                                            key={o.clave}
                                            type="button"
                                            className={`objeto-card ${pokemonActivo.objeto === o.clave ? 'elegido' : ''}`}
                                            onClick={() => {
                                                modificarSlot(slotActivo, (p) => ({ ...p, objeto: o.clave }));
                                                setPanelObjetos(false);
                                            }}
                                        >
                                            <IconoObjeto clave={o.clave} alto={22} /> {o.nombre}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <input
                            className="buscador-input"
                            placeholder="Buscar movimiento aprendible por nombre o tipo..."
                            value={busquedaMov}
                            onChange={(e) => setBusquedaMov(e.target.value)}
                        />
                        <div className="movs-aprendibles">
                            {movsDisponibles.map((k) => {
                                const m = MOVS[k];
                                const marcado = pokemonActivo.movs.includes(k);
                                const lleno = !marcado && pokemonActivo.movs.length >= MAX_MOVS;
                                return (
                                    <button
                                        key={k}
                                        type="button"
                                        className={`mov-aprendible ${marcado ? 'marcado' : ''}`}
                                        disabled={lleno}
                                        onClick={() => alternarMovimiento(k)}
                                    >
                                        <strong>{m.n}</strong>
                                        <span className={`tag-tipo tipo-${m.t}`}>{m.t}</span>
                                        <small>
                                            {m.c === 's' ? 'Estado' : m.c === 'a' ? 'Físico' : 'Especial'} · POD {m.p ?? '—'} · PP {m.pp}
                                        </small>
                                    </button>
                                );
                            })}
                            {aprendiblesActivo && movsDisponibles.length === 0 && <p style={{ color: '#94a3b8' }}>Sin resultados.</p>}
                        </div>
                    </section>
                )}

                <div className="armar-workspace">
                    <section className="pokedex-panel">
                        <div className="filtros-bar">
                            <input
                                type="text"
                                className="buscador-input"
                                placeholder="Buscar Pokémon por nombre o #ID..."
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                            />
                            <div className="tipos-filtros">
                                {TIPOS_DISPONIBLES.map((tipo) => (
                                    <button
                                        key={tipo}
                                        type="button"
                                        className={`chip-filtro ${filtroTipo === tipo ? 'seleccionado' : ''}`}
                                        onClick={() => setFiltroTipo(tipo)}
                                    >
                                        {tipo}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/*Pokedex filtrada, al pasar el mouse inspecciona para mostrar los datos y click selecciona */}
                        <div className="pokedex-grid">
                            {pokedexFiltrada.slice(0, limite).map(({ id, especie }) => (
                                <button
                                    key={id}
                                    type="button"
                                    className={`poke-card ${inspeccionadoId === id ? 'inspeccionado' : ''}`}
                                    onMouseEnter={() => setInspeccionadoId(id)}
                                    onClick={() => asignarPokemonASlot(id)}
                                >
                                    <small style={{ color: '#94a3b8' }}>#{id}</small>
                                    <IconoPokemon id={id} alto={44} />
                                    <strong>{especie.n}</strong>
                                    <div className="poke-tipos">
                                        {especie.t.map((t) => (
                                            <span key={t} className={`tag-tipo tipo-${t}`}>
                                                {t}
                                            </span>
                                        ))}
                                    </div>
                                </button>
                            ))}
                            {pokedexFiltrada.length > limite && (
                                <button type="button" className="chip-filtro mas-resultados" onClick={() => setLimite((l) => l + TAMANO_PAGINA)}>
                                    Mostrar más ({pokedexFiltrada.length - limite})
                                </button>
                            )}
                        </div>
                    </section>

                    {/*Panel lateral con los datos del pokemon*/
                    }
                    <aside className="inspector-panel">
                        <div className="inspector-header">
                            <SpritePokemon id={inspeccionadoId} size={84} />
                            <div>
                                <small style={{ color: '#38bdf8' }}>#{inspeccionadoId}</small>
                                <h2 style={{ margin: '2px 0 6px' }}>{especieInspeccionada.n}</h2>
                                <div className="poke-tipos" style={{ justifyContent: 'flex-start' }}>
                                    {especieInspeccionada.t.map((t) => (
                                        <span key={t} className={`tag-tipo tipo-${t}`}>
                                            {t}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/*Dibuja las barras de las 6 stats y toma 130 como referencia */
                        }
                        <h3 style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                            ESTADÍSTICAS BASE
                        </h3>
                        <div className="stats-lista">
                            {especieInspeccionada.b.map((valor, i) => (
                                <div key={ETIQUETAS_STATS[i]} className="stat-fila">
                                    <span>{ETIQUETAS_STATS[i]}</span>
                                    <strong>{valor}</strong>
                                    <div className="stat-barra-bg">
                                        <div className="stat-barra-fill" style={{ width: `${Math.min(100, (valor / 200) * 100)}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/*Busca cada clave de los movimientos */
                        }
                        <h3 style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                            MOVIMIENTOS
                        </h3>
                        <div className="movs-lista">
                            {especieInspeccionada.m.map((claveMov) => {
                                const mov = MOVS[claveMov];
                                if (!mov) return null;
                                return (
                                    <div key={claveMov} className="mov-item">
                                        <div style={{ fontWeight: 'bold', marginBottom: 3 }}>
                                            {mov.n}
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8' }}>
                                            <span className={`tag-tipo tipo-${mov.t}`}>{mov.t}</span>
                                            <span>POD: {mov.p ?? '—'}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/*Boton para agregar el pokemon inspeccionado en el espacio vacio */
                        }
                        <button
                            type="button"
                            className="btn-agregar-slot"
                            onClick={() => asignarPokemonASlot(inspeccionadoId)}
                        >
                            + Colocar en Pk{slotActivo + 1}
                        </button>
                    </aside>
                </div>
            </div>
        </div>
    );
};

