document.addEventListener("DOMContentLoaded", () => {
    const tablaMatriculas = document.getElementById("tablaMatriculas");
    const mensajeMatriculas = document.getElementById("mensajeMatriculas");

    function crearCelda(texto, clase = "") {
        const celda = document.createElement("td");
        celda.className = clase;
        celda.textContent = texto ?? "-";
        return celda;
    }

    function renderizarMatriculas(matriculas) {
        tablaMatriculas.textContent = "";

        matriculas.forEach((m) => {
            const activa = m.estado === "activa";
            const fila = document.createElement("tr");

            const celdaEstado = document.createElement("td");
            const badge = document.createElement("span");
            badge.className = activa ? "badge badge-activo" : "badge bg-secondary";
            badge.textContent = activa ? "Activa" : "Cancelada";
            celdaEstado.appendChild(badge);

            const celdaAccion = document.createElement("td");
            celdaAccion.className = "text-center pe-4";
            const boton = document.createElement("button");
            boton.type = "button";
            boton.className = activa ? "btn btn-outline-danger btn-sm" : "btn btn-curso btn-sm";
            boton.textContent = activa ? "Cancelar" : "Volver a matricularme";
            boton.dataset.accion = activa ? "cancelar" : "reactivar";
            boton.dataset.matricula = m.id_matricula;
            boton.dataset.curso = m.id_curso;
            celdaAccion.appendChild(boton);

            fila.appendChild(crearCelda(m.curso, "ps-4 fw-bold"));
            fila.appendChild(crearCelda(formatearFecha(m.fecha_inicio)));
            fila.appendChild(crearCelda(formatearFecha(m.fecha_fin)));
            fila.appendChild(crearCelda(m.horario ?? "Por determinar"));
            fila.appendChild(crearCelda(formatearFecha(m.fecha_matricula)));
            fila.appendChild(celdaEstado);
            fila.appendChild(celdaAccion);
            tablaMatriculas.appendChild(fila);
        });
    }

    function mostrarAvisoLogin() {
        mensajeMatriculas.textContent = "";
        const alerta = document.createElement("div");
        alerta.className = "alert alert-warning";
        const texto = document.createElement("span");
        texto.textContent = "Debes iniciar sesión como alumno para ver tus matrículas. ";
        const enlace = document.createElement("a");
        enlace.href = "login.html";
        enlace.className = "alert-link";
        enlace.textContent = "Iniciar sesión";
        alerta.appendChild(texto);
        alerta.appendChild(enlace);
        mensajeMatriculas.appendChild(alerta);
    }

    async function cargarMatriculas(textoExito = "") {
        try {
            const matriculas = await peticionAPI("/api/matriculas/mias");
            renderizarMatriculas(matriculas);
            mensajeMatriculas.textContent = matriculas.length === 0 ? "Todavía no tienes matrículas." : "";
            if (textoExito) mostrarExito(mensajeMatriculas, textoExito);
        } catch (error) {
            if (error.estado === 401) mostrarAvisoLogin();
            else mostrarErrorAPI(mensajeMatriculas, error);
        }
    }

    tablaMatriculas.addEventListener("click", async (evento) => {
        const boton = evento.target.closest("button[data-accion]");
        if (!boton) return;

        boton.disabled = true;
        try {
            if (boton.dataset.accion === "cancelar") {
                await peticionAPI(`/api/matriculas/${boton.dataset.matricula}`, "PATCH", { estado: "cancelada" });
                await cargarMatriculas("Matrícula cancelada.");
            } else {
                await peticionAPI("/api/matriculas", "POST", { id_curso: Number(boton.dataset.curso) });
                await cargarMatriculas("Te has vuelto a matricular.");
            }
        } catch (error) {
            mostrarErrorAPI(mensajeMatriculas, error);
            boton.disabled = false;
        }
    });

    mensajeMatriculas.textContent = "Cargando matrículas...";
    cargarMatriculas();
});
