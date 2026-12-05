import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";

export function crearHash(password) {
    const sal = randomBytes(16).toString("hex"); // creamos un hexadecimal aleatorio que se llama sal (clave del hash masomenos)
    return `${sal}:${scryptSync(password, sal, 64).toString("hex")}`; // lo encripta en una llave segura y se devuelve en string con la sal (el hash que se crea es siempre distinto por la sal)
}

export function comprobarPassword(password, guardado) {
    const [sal, hash] = guardado.split(":");
    if (!sal || !hash)
        return false;
    const original = Buffer.from(hash, "hex"); // cogemos el hash original
    const calculado = scryptSync(password, sal, 64); // encriptamos otra vez como al crear el hash y ver si es igual
    return original.length === calculado.length && timingSafeEqual(original, calculado); // comparamos el hash nuevo con el original
}
