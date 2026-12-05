import { Router } from "express";
import { registrarUsuario, autenticarUsuario, buscarUsuarioActivo } from "../services/usuarios.service.js";
import { requiereLogin } from "../middlewares/auth.js";

const router = Router();

router.post("/registro", async (req, res, next) => {
    try {
        const usuario = await registrarUsuario(req.body ?? {});
        res.status(201).json(usuario);
    } catch (err) {
        next(err);
    }
});

router.post("/login", async (req, res, next) => {
    try {
        const { email, password } = req.body ?? {};
        const usuario = await autenticarUsuario(email, password);
        req.session.usuario = usuario;
        res.status(200).json({ usuario });
    } catch (err) {
        next(err);
    }
});

router.get("/sesion", async (req, res, next) => {
    try {
        const id = req.session.usuario?.id_usuario;
        const usuario = id ? await buscarUsuarioActivo(id) : null;
        res.status(200).json({ usuario });
    } catch (err) {
        next(err);
    }
});

router.post("/logout", requiereLogin, (req, res, next) => {
    req.session.destroy((err) => {
        if (err)
            return next(err);
        res.clearCookie("connect.sid");
        res.status(204).end();
    });
});

export default router;
