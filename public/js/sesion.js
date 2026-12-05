document.addEventListener("DOMContentLoaded", async () => {
    const menuUsuario = document.getElementById("menuUsuario");
    if (!menuUsuario) return;

    const avisoSesion = document.createElement("div"); // para mostrar un error si falla el logout

    // Mientras responde el servidor se ocultan los enlaces privados
    actualizarMenuPrincipal(null);

    let usuario = null; // null = visitante
    try {
        const resultado = await peticionAPI("/api/sesion");
        usuario = resultado.usuario;
    } catch (error) {
        console.warn("No se pudo consultar la sesión, se muestra el menú de visitante:", error);
    }

    actualizarMenuPrincipal(usuario);
    renderizarMenuUsuario(usuario);

    function actualizarMenuPrincipal(usuario) {
        const esAlumno = usuario?.rol === "alumno";
        const esAdmin = usuario?.rol === "admin";

        mostrarEnlace("docentes.html", esAlumno || esAdmin);
        mostrarEnlace("aulas.html", esAlumno || esAdmin);
        mostrarEnlace("matriculas.html", esAlumno);
        mostrarEnlace("administracion.html", esAdmin);
        mostrarEnlace("accesibilidad.html", esAlumno || esAdmin);
    }

    function mostrarEnlace(href, visible) {
        const enlace = document.querySelector(`.navbarPrincipal a[href="${href}"]`);
        if (enlace) {
            enlace.closest("li").hidden = !visible;
        }
    }

    async function cerrarSesion() {
        try {
            await peticionAPI("/api/logout", "POST");
            window.location.href = "index.html";
        } catch (error) {
            if (error.estado === 401) { // la sesión ya no era válida
                window.location.href = "index.html";
                return;
            }
            document.querySelector("main").prepend(avisoSesion);
            mostrarErrorAPI(avisoSesion, error);
        }
    }

    function renderizarMenuUsuario(usuario) {
        menuUsuario.textContent = "";

        if (usuario) {
            const liNombre = document.createElement("li");
            liNombre.className = "nav-item";
            const textoNombre = document.createElement("span");
            textoNombre.className = "navbar-text text-white";
            textoNombre.textContent = usuario.nombre;
            liNombre.appendChild(textoNombre);

            const liCerrar = document.createElement("li");
            liCerrar.className = "nav-item";
            const botonCerrar = document.createElement("button");
            botonCerrar.type = "button";
            botonCerrar.className = "nav-link border-0 bg-transparent";
            botonCerrar.textContent = "Cerrar sesión";
            botonCerrar.addEventListener("click", cerrarSesion);

            liCerrar.appendChild(botonCerrar);
            menuUsuario.appendChild(liNombre);
            menuUsuario.appendChild(liCerrar);

        } else {
            const liLogin = document.createElement("li");
            liLogin.className = "nav-item";
            const enlaceLogin = document.createElement("a");
            enlaceLogin.className = "nav-link";
            enlaceLogin.href = "login.html";
            enlaceLogin.textContent = "Iniciar sesión";
            liLogin.appendChild(enlaceLogin);

            const liRegistro = document.createElement("li");
            liRegistro.className = "nav-item";
            const enlaceRegistro = document.createElement("a");
            enlaceRegistro.className = "nav-link";
            enlaceRegistro.href = "registro.html";
            enlaceRegistro.textContent = "Registrarse";
            liRegistro.appendChild(enlaceRegistro);

            menuUsuario.appendChild(liLogin);
            menuUsuario.appendChild(liRegistro);
        }
    }
});