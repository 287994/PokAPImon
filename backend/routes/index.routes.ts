import { Router } from "express";
import {equipoRoutes} from "./equipo.routes.ts";
import {UserRoutes} from "./user.routes.ts";
import {pokemonRoutes} from "./pokemon.routes.ts";

export class AppRoutes {
    static get router(): Router {
        const router = Router();
        router.use("/equipos", equipoRoutes.Router);
        router.use("/usuarios", UserRoutes.Router);
        router.use("/pokemons", pokemonRoutes.Router);
        return router;
    }
}