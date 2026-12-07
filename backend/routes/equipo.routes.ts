import {Router} from "express";
import {equipoController} from "../controllers/equipo.controller";
const userController=new equipoController();

export class equipoRoutes{
    static get Router():Router{
        const router = Router();
        router.get('/:id', userController.getAllEquiposByUserID);
        return router;
    }
}