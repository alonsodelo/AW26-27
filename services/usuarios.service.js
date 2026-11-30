import {query} from "../db/mariadb.js";
import { crearError } from "../utils/errores.js";
import { comprobarPassword, crearHash } from "../utils/password.js";

const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const regexPassword = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;


export async function registrarUsuario(datos){
    const { password, confirmarPassword} = datos;

       if (typeof datos.nombre !== "string" || typeof datos.email !== "string" ||
        typeof password !== "string" || typeof confirmarPassword !== "string") {
        throw crearError(400, "Faltan datos o no son válidos");
    }

    const nombre = datos.nombre.trim();
    const email = datos.email.trim();
    const errores = [];

    if (nombre.length < 2 || nombre.length > 100)
        errores.push("El nombre debe tener entre 2 y 100 caracteres.");

    if (email.length > 150 || !regexEmail.test(email))
        errores.push("Introduce un correo electrónico válido de 150 caracteres como máximo.");

    if (password.length > 255 || !regexPassword.test(password))
        errores.push("La contraseña debe tener entre 8 y 255 caracteres e incluir letras y números.");

    if (password !== confirmarPassword)
        errores.push("Las contraseñas no coinciden.");

    if (errores.length > 0)
        throw crearError(400, "Datos de registro no válidos", errores);
    
    try {
        const resultado = await query(
            "INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)", 
            [nombre, email, crearHash(datos.password), "alumno"]);
            return { id_usuario: resultado.insertId, nombre, email, rol: "alumno"}
    } catch (err) {
        if (err.errno === 1062) // email repetido
            throw crearError(400, "Ya hay una cuenta con ese email");
        throw err;
    }
}

export async function autenticarUsuario(email, password) {
    if(typeof email !== "string" || typeof password !== "string")
        throw crearError(401, "Correo o contraseña incorrectos");
    
    const usuarios = await query(
        "SELECT id_usuario, nombre, email, password, rol, activo FROM usuarios WHERE email = ?",
        [email.trim()]
    );
    
    const usuario = usuarios[0];
    
    if(!usuario || !usuario.activo || !comprobarPassword(password, usuario.password))
        throw crearError(401, "Correo o contraseña incorrectos");

    return { id_usuario: usuario.id_usuario, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol };
}

export async function buscarUsuarioActivo(id) {
    const usuarios = await query(
        "SELECT id_usuario, nombre, email, rol FROM usuarios WHERE id_usuario = ? AND activo = 1",
        [id]
    );
    return usuarios [0] ?? null;
}

export async function listarUsuarios(){
    const usuarios = await query("SELECT id_usuario, nombre, email, rol, fecha_registro, activo FROM usuarios");
    return usuarios;
}