import { crearError } from "../utils/errores.js";
import { query, pool } from "../db/mariadb.js";

export async function matricular(idUsuario, idCurso) {
    let conn;
    try {
        conn = await pool.getConnection();
        await conn.beginTransaction();

        const cursos = await conn.query(
            "SELECT plazas, estado FROM cursos WHERE id_curso = ? FOR UPDATE", [idCurso]);
        if (cursos.length === 0)
            throw crearError(404, "El curso no existe");
        if (cursos[0].estado !== "activo")
            throw crearError(400, "El curso no está activo");

        const previas = await conn.query(
            "SELECT id_matricula, estado FROM matriculas WHERE id_usuario = ? AND id_curso = ?",
            [idUsuario, idCurso]);
        if (previas.length > 0 && previas[0].estado === "activa")
            throw crearError(400, "Ya estás matriculado en este curso");

        const ocupadas = await conn.query(
            "SELECT COUNT(*) AS total FROM matriculas WHERE id_curso = ? AND estado = 'activa'",
            [idCurso]);
        if (ocupadas[0].total >= cursos[0].plazas)
            throw crearError(400, "No quedan plazas disponibles");

        const reactivada = previas.length > 0;
        if (reactivada) {
            await conn.query(
                "UPDATE matriculas SET estado = 'activa', fecha_matricula = NOW() WHERE id_matricula = ?",
                [previas[0].id_matricula]);
        } else {
            await conn.query(
                "INSERT INTO matriculas (id_usuario, id_curso) VALUES (?, ?)",
                [idUsuario, idCurso]);
        }

        await conn.commit();
        return { reactivada };
    } catch (err) {
        if (conn) await conn.rollback();
        if (err.errno === 1062)
            throw crearError(400, "Ya estás matriculado en este curso");
        throw err;
    } finally {
        if (conn) conn.release();
    }
}

export async function cancelarMatricula(idMatricula, usuario) {
    const filas = await query(
        "SELECT id_matricula, id_usuario, estado FROM matriculas WHERE id_matricula = ?", [idMatricula]);
    if (filas.length === 0)
        throw crearError(404, "La matrícula no existe");
    if (usuario.rol === "alumno" && filas[0].id_usuario !== usuario.id_usuario)
        throw crearError(403, "No puedes cancelar la matrícula de otro alumno");
    if (filas[0].estado === "cancelada")
        throw crearError(400, "La matrícula ya está cancelada");

    const resultado = await query(
        "UPDATE matriculas SET estado = 'cancelada' WHERE id_matricula = ? AND estado = 'activa'", [idMatricula]);
    if (resultado.affectedRows === 0)
        throw crearError(400, "La matrícula ya está cancelada");

    return { mensaje: "Matrícula cancelada" };
}
/*
async function mostrarMatricula(idUsuario, idCurso){
    const matricula = await query(
        "SELECT id_matricula, id_usuario, id_curso, fecha_matricula, estado FROM matriculas WHERE id_usuario = ? AND id_curso = ?", 
        [idUsuario, idCurso]
    );
    return matricula ?? null;
} */

export async function listarMatriculas() {
    return await query(`
        SELECT m.id_matricula, m.fecha_matricula, m.estado,
               u.nombre AS alumno, u.email, c.nombre AS curso
        FROM matriculas AS m
        JOIN usuarios AS u ON u.id_usuario = m.id_usuario
        JOIN cursos AS c ON c.id_curso = m.id_curso
        ORDER BY m.fecha_matricula DESC`);
}

export async function listarMatriculasPorAlumno(idAlumno) {
    return await query(`
        SELECT m.id_matricula, m.id_curso, m.fecha_matricula, m.estado,
               c.nombre AS curso, c.fecha_inicio, c.fecha_fin, c.horario
        FROM matriculas AS m
        JOIN cursos AS c ON c.id_curso = m.id_curso
        WHERE m.id_usuario = ?
        ORDER BY m.fecha_matricula DESC`, [idAlumno]);
}