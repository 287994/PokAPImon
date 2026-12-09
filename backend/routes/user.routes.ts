import {Router} from "express";
import {UserController} from "../controllers/user.controller";
const userController=new UserController();

export class UserRoutes{
    static get Router():Router{
        const router = Router();
        router.get('/:name', userController.getUserByName);
        router.get('/:id', userController.getUserByID);
        router.get('/', userController.getMostScored);
        router.post('/', userController.createUser);
        return router;
    }
}