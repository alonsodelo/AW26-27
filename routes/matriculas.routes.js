import { Router } from "express";
import { listarMatriculas, listarMatriculasPorAlumno, matricular, cancelarMatricula } from "../services/matriculas.service.js";
import { requiereLogin, requiereAlumno, requiereAdmin } from "../middlewares/auth.js";
import { crearError } from "../utils/errores.js";

const router = Router();

router.get("/mias", requiereLogin, requiereAlumno, async (req, res, next) => {
    try {
        const matriculas = await listarMatriculasPorAlumno(req.session.usuario.id_usuario); // usuario sacado de sesion
        res.status(200).json(matriculas);
    } catch (err) {
        next(err);
    }
});

router.get("/", requiereLogin, requiereAdmin, async (req, res, next) => {
    try {
        const matriculas = await listarMatriculas();
        res.status(200).json(matriculas);
    } catch (err) {
        next(err);
    }
});

router.post("/", requiereLogin, requiereAlumno, async (req, res, next) => {
    try {
        const idUsuario = req.session.usuario.id_usuario; // id usuario de la sesion
        const idCurso = Number(req.body?.id_curso); // id curso pasado por opciones desde matriculas.js(peticionAPI)

        if (!Number.isInteger(idCurso) || idCurso < 0)
            throw crearError(400, "El curso no es válido");

        const { reactivada } = await matricular(idUsuario, idCurso);
        res.status(reactivada ? 200 : 201).json({ mensaje: "Matrícula realizada" });
    } catch (err) {
        next(err);
    }
});

router.patch("/:id", requiereLogin, async (req, res, next) => {
    try {
        const idMatricula = Number(req.params.id); // id matricula sacado de la URL
        if (!Number.isInteger(idMatricula) || idMatricula < 0)
            throw crearError(400, "Matrícula no válida");

        if (req.body?.estado !== "cancelada")
            throw crearError(400, "Solo se puede cancelar la matrícula");

        const matricula = await cancelarMatricula(idMatricula, req.session.usuario);
        res.status(200).json(matricula);
    } catch (err) {
        next(err);
    }
});

export default router;
