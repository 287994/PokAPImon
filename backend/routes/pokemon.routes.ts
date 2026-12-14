import {Router} from "express";
import {pokemonController} from "../controllers/pokemon.controller";
const controller=new pokemonController();

export class pokemonRoutes{
    static get Router():Router{
        const router = Router();
        router.get('/pokemon/', controller.getAllPokemons);
        return router;
    }
}
