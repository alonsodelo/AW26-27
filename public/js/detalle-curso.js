document.addEventListener("DOMContentLoaded", () => {
    const mensajeDetalle = document.getElementById("mensajeDetalle");
    const detalleCurso = document.getElementById("detalleCurso");
    const zonaMatricula = document.getElementById("zonaMatricula");
    const mensajeMatricula = document.getElementById("mensajeMatricula");

    const id = Number(new URLSearchParams(window.location.search).get("id"));
    let usuario = null;
    let yaMatriculado = false;

    function mostrarCurso(curso) {
        document.title = `${curso.nombre} - Centro de Formación`;

        const imagen = document.getElementById("imagenCurso");
        imagen.src = curso.imagen ?? "img/logo-mini.png";
        imagen.alt = `Imagen del curso ${curso.nombre}`;

        document.getElementById("nombreCurso").textContent = curso.nombre;

        const estado = document.getElementById("estadoCurso");
        estado.className = curso.estado === "activo" ? "badge bg-success mb-3" : "badge bg-secondary mb-3";
        estado.textContent = curso.estado === "activo" ? "Activo" : "Inactivo";

        document.getElementById("descripcionCurso").textContent = curso.descripcion ?? "Sin descripción.";
        document.getElementById("docenteCurso").textContent = curso.docente;
        document.getElementById("especialidadCurso").textContent = curso.especialidad ?? "-";
        document.getElementById("aulaCurso").textContent = `${curso.aula} (${curso.edificio})`;
        document.getElementById("fechasCurso").textContent =
            `Del ${formatearFecha(curso.fecha_inicio)} al ${formatearFecha(curso.fecha_fin)}`;
        document.getElementById("horarioCurso").textContent = curso.horario ?? "Por determinar";
        document.getElementById("plazasCurso").textContent = `${curso.plazas_libres} de ${curso.plazas}`;

        renderizarZonaMatricula(curso);
        mensajeDetalle.textContent = "";
        detalleCurso.hidden = false;
    }

    function renderizarZonaMatricula(curso) {
        zonaMatricula.textContent = "";
        if (usuario?.rol === "admin") return;

        if (!usuario) {
            const enlace = document.createElement("a");
            enlace.href = "login.html";
            enlace.className = "btn btn-registro";
            enlace.textContent = "Inicia sesión para matricularte";
            zonaMatricula.appendChild(enlace);
            return;
        }

        const completo = curso.plazas_libres <= 0;
        const inactivo = curso.estado !== "activo";
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "btn btn-registro";
        if (yaMatriculado) boton.textContent = "Ya estás matriculado";
        else if (inactivo) boton.textContent = "No disponible";
        else if (completo) boton.textContent = "Sin plazas";
        else boton.textContent = "Matricularse";
        boton.disabled = yaMatriculado || inactivo || completo;
        boton.addEventListener("click", () => matricular(boton));
        zonaMatricula.appendChild(boton);
    }

    async function matricular(boton) {
        boton.disabled = true;
        try {
            const resultado = await peticionAPI("/api/matriculas", "POST", { id_curso: id });
            mostrarExito(mensajeMatricula, resultado.mensaje);
            await cargarCurso();
        } catch (error) {
            mostrarErrorAPI(mensajeMatricula, error);
            boton.disabled = false;
        }
    }

    async function cargarCurso() {
        try {
            const curso = await peticionAPI(`/api/cursos/${id}`);
            if (usuario?.rol === "alumno") {
                const matriculas = await peticionAPI("/api/matriculas/mias");
                yaMatriculado = matriculas.some((m) => m.id_curso === id && m.estado === "activa");
            }
            mostrarCurso(curso);
        } catch (error) {
            detalleCurso.hidden = true;
            mostrarErrorAPI(mensajeDetalle, error);
        }
    }

    async function iniciar() {
        if (!Number.isInteger(id) || id <= 0) {
            const error = new Error("El curso indicado no es válido.");
            error.estado = 400;
            mostrarErrorAPI(mensajeDetalle, error);
            return;
        }
        try {
            usuario = (await peticionAPI("/api/sesion")).usuario;
        } catch (error) {
            usuario = null;
        }
        await cargarCurso();
    }

    iniciar();
});
