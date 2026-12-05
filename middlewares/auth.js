import { crearError } from "../utils/errores.js";
import { buscarUsuarioActivo } from "../services/usuarios.service.js";

export async function requiereLogin(req, res, next) {
    try {
        const id = req.session.usuario?.id_usuario;
        const usuario = id ? await buscarUsuarioActivo(id) : null;
        if (!usuario) throw crearError(401, "Debes iniciar sesión");
        req.session.usuario = usuario;
        next();
    } catch (err) {
        next(err);
    }
}

export function requiereAdmin(req, res, next) {
    if (req.session.usuario.rol !== "admin")
        return next(crearError(403, "No tienes permiso"));
    next();
}

export function requiereAlumno(req, res, next) {
    if (req.session.usuario.rol !== "alumno")
        return next(crearError(403, "No tienes permiso"));
    next();
}
