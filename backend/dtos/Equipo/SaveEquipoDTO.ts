export interface PokemonEquipoDTO {
    especie: number;
    movs: string[];
    objeto: string | null;
}

export class SaveEquipoDTO {
    public readonly idUser: number;
    public readonly nombre: string;
    public readonly pokemones: PokemonEquipoDTO[];

    private constructor(idUser: number, nombre: string, pokemones: PokemonEquipoDTO[]) {
        this.idUser = idUser;
        this.nombre = nombre;
        this.pokemones = pokemones;
    }

    public static create(obj: unknown): SaveEquipoDTO {
        if (!obj || typeof obj !== "object") {
            throw new Error("el equipo debe ser un objeto");
        }

        const { idUser, nombre, pokemones } = obj as Record<string, unknown>;

        if (typeof idUser !== "number" || !Number.isInteger(idUser) || idUser <= 0) {
            throw new Error("idUser es obligatorio");
        }

        const nombreLimpio = typeof nombre === "string" && nombre.trim() ? nombre.trim().slice(0, 30) : "Mi equipo";

        if (!Array.isArray(pokemones) || pokemones.length < 1 || pokemones.length > 6) {
            throw new Error("el equipo debe tener entre 1 y 6 Pokémon");
        }

        const lista = pokemones.map((p, i) => {
            if (!p || typeof p !== "object") throw new Error(`Pokémon ${i + 1} inválido`);
            const { especie, movs, objeto } = p as Record<string, unknown>;

            if (typeof especie !== "number" || !Number.isInteger(especie) || especie < 1 || especie > 1025) {
                throw new Error(`la especie del Pokémon ${i + 1} es inválida`);
            }
            if (!Array.isArray(movs) || movs.length < 1 || movs.length > 4) {
                throw new Error(`el Pokémon ${i + 1} debe tener entre 1 y 4 movimientos`);
            }
            const movsLimpios = movs.map((m) => {
                if (typeof m !== "string" || !/^[a-z0-9-]{1,40}$/.test(m)) throw new Error(`movimiento inválido en el Pokémon ${i + 1}`);
                return m;
            });
            if (new Set(movsLimpios).size !== movsLimpios.length) {
                throw new Error(`el Pokémon ${i + 1} tiene movimientos repetidos`);
            }
            if (objeto !== null && objeto !== undefined && (typeof objeto !== "string" || !/^[a-z0-9-]{1,40}$/.test(objeto))) {
                throw new Error(`objeto inválido en el Pokémon ${i + 1}`);
            }
            return { especie, movs: movsLimpios, objeto: typeof objeto === "string" ? objeto : null };
        });

        return new SaveEquipoDTO(idUser, nombreLimpio, lista);
    }
}
