import { Router } from "express";
import { listarUsuarios } from "../services/usuarios.service.js";
import { requiereLogin, requiereAdmin } from "../middlewares/auth.js";

const router = Router();

router.get("/", requiereLogin, requiereAdmin, async (req, res, next) => {
    try {
        const usuarios = await listarUsuarios();
        res.status(200).json(usuarios);
    } catch (err) {
        next(err);
    }
});

export default router;
