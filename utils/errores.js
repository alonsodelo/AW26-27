export function crearError(estado, mensaje, details = []) {
    const error = new Error(mensaje);
    error.estado = estado;
    error.details = details;
    return error;
}