export function crearError(estado, mensaje, details = []) {
    const error = new Error(mensaje);
    error.estado = estado;
    error.details = details;
    return error;
}
export function leerId(valor) {
    const id = Number(valor);
    if(!Number.isInteger(id) || id <= 0) {
        throw crearError(400, "El id debe ser un número entero positivo");
    }       
    return id;
}