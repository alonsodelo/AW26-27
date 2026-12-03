import { query, pool } from "../db/mariadb.js";
import { crearError } from "../utils/errores.js";

const regexFecha = /^\d{4}-\d{2}-\d{2}$/;
const imagenesCurso = ["img/cursos/curso01.png", "img/cursos/curso02.png", "img/cursos/curso03.png", "img/cursos/curso04.png",
    "img/cursos/curso05.png", "img/cursos/curso06.png", "img/cursos/curso07.png", "img/cursos/curso08.png"];

const sqlCursos = `
    SELECT
        c.id_curso, c.id_docente, c.id_aula, c.nombre, c.descripcion,
        c.fecha_inicio, c.fecha_fin, c.horario, c.plazas, c.imagen, c.estado,
        d.nombre AS docente, d.especialidad,
        a.nombre AS aula, a.edificio,
        (SELECT COUNT(*) FROM matriculas AS m
         WHERE m.id_curso = c.id_curso AND m.estado = 'activa') AS matriculados
    FROM cursos AS c
    JOIN docentes AS d ON d.id_docente = c.id_docente
    JOIN aulas AS a ON a.id_aula = c.id_aula
`;

// Las plazas libres se calculan en JS
export function conPlazasLibres(curso) {
    return { ...curso, plazas_libres: curso.plazas - curso.matriculados };
}

function esEnteroPositivo(valor) {
    return Number.isInteger(valor) && valor > 0;
}

function fechaValida(texto) {
    if (!regexFecha.test(texto)) return false;
    const fecha = new Date(texto);
    return !isNaN(fecha) && fecha.toISOString().startsWith(texto); // rechaza 2027-02-31
}

export async function listarCursos() {
    const cursos = await query(sqlCursos + " ORDER BY c.id_curso ASC");
    return cursos.map(conPlazasLibres);
}

export async function obtenerCurso(id) {
    const cursos = await query(sqlCursos + " WHERE c.id_curso = ?", [id]);
    if (cursos.length === 0)
        throw crearError(404, "El curso no existe");
    return conPlazasLibres(cursos[0]);
}

// Valido y devuelvo los datos limpios
async function validarCurso(datos) {
    const { descripcion, horario, fecha_inicio, fecha_fin, plazas, imagen, estado, id_docente, id_aula } = datos;

    if (typeof datos.nombre !== "string" || typeof fecha_inicio !== "string" ||
        typeof fecha_fin !== "string" || typeof estado !== "string") {
        throw crearError(400, "Faltan datos o no son válidos");
    }

    const nombre = datos.nombre.trim();
    const errores = [];

    if (nombre.length === 0 || nombre.length > 100)
        errores.push("El nombre es obligatorio y debe tener 100 caracteres como máximo.");

    if (horario != null && (typeof horario !== "string" || horario.length > 100))
        errores.push("El horario debe ser texto de 100 caracteres como máximo.");

    if (descripcion != null && typeof descripcion !== "string")
        errores.push("La descripción debe ser texto.");

    const inicioOk = fechaValida(fecha_inicio);
    const finOk = fechaValida(fecha_fin);
    if (!inicioOk) errores.push("La fecha de inicio no es válida (AAAA-MM-DD).");
    if (!finOk) errores.push("La fecha de fin no es válida (AAAA-MM-DD).");
    if (inicioOk && finOk && fecha_fin < fecha_inicio)
        errores.push("La fecha de fin no puede ser anterior a la de inicio.");

    if (!esEnteroPositivo(plazas))
        errores.push("Las plazas deben ser un número entero mayor que 0.");

    if (estado !== "activo" && estado !== "inactivo")
        errores.push("El estado debe ser activo o inactivo.");

    if (imagen != null && !imagenesCurso.includes(imagen))
        errores.push("La imagen no es válida.");

    if (!esEnteroPositivo(id_docente)) {
        errores.push("El docente no es válido.");
    } else {
        const docentes = await query("SELECT id_docente FROM docentes WHERE id_docente = ?", [id_docente]);
        if (docentes.length === 0)
            errores.push("El docente no existe.");
    }

    if (!esEnteroPositivo(id_aula)) {
        errores.push("El aula no es válida.");
    } else {
        const aulas = await query("SELECT capacidad FROM aulas WHERE id_aula = ?", [id_aula]);
        if (aulas.length === 0)
            errores.push("El aula no existe.");
        else if (esEnteroPositivo(plazas) && plazas > aulas[0].capacidad)
            errores.push(`Las plazas no pueden superar la capacidad del aula (${aulas[0].capacidad}).`);
    }

    if (errores.length > 0)
        throw crearError(400, "Datos del curso no válidos", errores);

    return {
        id_docente, id_aula, nombre, fecha_inicio, fecha_fin, plazas, estado,
        descripcion: descripcion?.trim() || null,
        horario: horario?.trim() || null,
        imagen: imagen ?? null
    };
}

export async function crearCurso(datos) {
    const c = await validarCurso(datos);

    const resultado = await query(
        `INSERT INTO cursos (id_docente, id_aula, nombre, descripcion, fecha_inicio, fecha_fin, horario, plazas, imagen, estado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [c.id_docente, c.id_aula, c.nombre, c.descripcion, c.fecha_inicio, c.fecha_fin, c.horario, c.plazas, c.imagen, c.estado]
    );
    return await obtenerCurso(resultado.insertId);
}

export async function modificarCurso(id, datos) {
    const c = await validarCurso(datos); // antes de abrir la transacción

    //aqui literal que no se como hacerlo, pero lo que quiero es que si hay matriculas activas, no se pueda modificar el curso para que tenga menos plazas de las que ya tiene ocupadas.
    let conn;
    try {
        conn = await pool.getConnection();
        await conn.beginTransaction();

        // Bloquea el curso primero: una matrícula simultánea tendrá que esperar
        const cursos = await conn.query("SELECT id_curso FROM cursos WHERE id_curso = ? FOR UPDATE", [id]);
        if (cursos.length === 0)
            throw crearError(404, "El curso no existe");

        const ocupadas = await conn.query(
            "SELECT COUNT(*) AS total FROM matriculas WHERE id_curso = ? AND estado = 'activa'",
            [id]
        );
        if (c.plazas < ocupadas[0].total)
            throw crearError(400, "Datos del curso no válidos",
                [`Hay ${ocupadas[0].total} matrículas activas: no se pueden dejar menos plazas.`]);

        await conn.query(
            `UPDATE cursos SET id_docente = ?, id_aula = ?, nombre = ?, descripcion = ?, fecha_inicio = ?,
                 fecha_fin = ?, horario = ?, plazas = ?, imagen = ?, estado = ?
             WHERE id_curso = ?`,
            [c.id_docente, c.id_aula, c.nombre, c.descripcion, c.fecha_inicio, c.fecha_fin, c.horario, c.plazas, c.imagen, c.estado, id]
        );

        await conn.commit();
    } catch (err) {
        if (conn) await conn.rollback();
        throw err;
    } finally {
        if (conn) conn.release();
    }
    return await obtenerCurso(id);
}

export async function eliminarCurso(id) {
    try {
        const resultado = await query("DELETE FROM cursos WHERE id_curso = ?", [id]);
        if (resultado.affectedRows === 0)
            throw crearError(404, "El curso no existe");
        return { eliminado: true };
    } catch (err) {
        if (err.errno !== 1451) 
            throw err;
    }

    await query("UPDATE cursos SET estado = 'inactivo' WHERE id_curso = ?", [id]);
    return { eliminado: false };
}