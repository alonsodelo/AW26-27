async function peticionAPI(url, metodo = "GET", datos = null) {
    const opciones = { method: metodo, headers: { "Accept": "application/json" } };
    
    if(datos) {
        opciones.headers["Content-Type"] = "application/json";
        opciones.body = JSON.stringify(datos);
    }
    
    const respuesta = await fetch(url, opciones);
    if (respuesta.status === 204) return null;

    const resultado = await respuesta.json();
    if (!respuesta.ok) {
        const error = new Error(resultado.error ?? "Error en la petición");
        error.estado = respuesta.status;
        error.details = resultado.details ?? [];
        throw error;
    }
    return resultado;
}

function mostrarErrorAPI(contenedor, error) {
    console.error(error);
    contenedor.textContent = "";

    const alerta = document.createElement("div");
    alerta.className = "alert alert-danger";
    alerta.setAttribute("role", "alert");

    const mensaje = document.createElement("p");
    mensaje.className = "mb-0";
    mensaje.textContent = error.estado ? error.message : "No se pudo conectar con el servidor";
    alerta.appendChild(mensaje);

    const detalles = error.details ?? [];
    if (detalles.length > 0) {
        const lista = document.createElement("ul");
        lista.className = "mb-0";
        detalles.forEach((detalle) => {
            const elemento = document.createElement("li");
            elemento.textContent = detalle;
            lista.appendChild(elemento);
        });
        alerta.appendChild(lista);
    }

    contenedor.appendChild(alerta);
}

function mostrarExito(contenedor, mensaje) {
    contenedor.textContent = "";
    const alerta = document.createElement("div");
    alerta.className = "alert alert-success";
    alerta.textContent = mensaje;
    contenedor.appendChild(alerta);
}

function formatearFecha(texto) {
    return texto ? texto.slice(0, 10).split("-").reverse().join("/") : "-";
}