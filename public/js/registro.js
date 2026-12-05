document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("formRegistro");
    const contenedorResumen = document.getElementById("resumenConfirmacion");

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        limpiarErrores();
        contenedorResumen.textContent = "";

        const inputNombre = document.getElementById("nombre");
        const inputEmail = document.getElementById("email")
        const inputPassword = document.getElementById("password")
        const inputPasswordConfirm = document.getElementById("confirmarPassword")
    
        const nombre = inputNombre.value.trim();
        const email = inputEmail.value.trim();
        const password = inputPassword.value;
        const passwordConfirm = inputPasswordConfirm.value;

        let ok = true;

        if (nombre === "") {
            mostrarError(inputNombre, "error-nombre", "El nombre es obligatorio.");
            ok = false;
        } else if (nombre.length < 2) {
            mostrarError(inputNombre, "error-nombre", "El nombre debe tener al menos 2 caracteres.");
            ok = false;
        }

        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email === "") {
            mostrarError(inputEmail, "error-email", "El correo electrónico es obligatorio.");
            ok = false;
        } else if (!regexEmail.test(email)) {
            mostrarError(inputEmail, "error-email", "Introduce un correo electrónico con formato válido (ejemplo@dominio.com).");
            ok = false;
        }

        const regexPassword = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
        if (password === "") {
            mostrarError(inputPassword, "error-password", "Debes introducir una contraseña.");
            ok = false;
        } else if (!regexPassword.test(password)) {
            mostrarError(inputPassword, "error-password", "La contraseña debe tener al menos 8 caracteres e incluir letras y números.");
            ok = false;
        }

        if (passwordConfirm === "") {
            mostrarError(inputPasswordConfirm, "error-passwordConfirm", "Debes confirmar la contraseña.");
            ok = false;
        } else if (password !== passwordConfirm) {
            mostrarError(inputPasswordConfirm, "error-passwordConfirm", "Las contraseñas no coinciden.");
            ok = false;
        }

        if (!ok) {

            formulario.querySelector(".is-invalid").focus();

        }


        if (ok) {
           try {
            await peticionAPI("/api/registro", "POST", { nombre, email, password, confirmarPassword: passwordConfirm });
            mostrarConfirmacionDOM();

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1200);
           } catch (err) {
             mostrarErrorAPI(contenedorResumen, err);
           }
            
        }
    });

    function mostrarError(inputElemento, idDivError, mensaje) {
        inputElemento.classList.add("is-invalid");
        inputElemento.setAttribute("aria-invalid", "true");
        const divError = document.getElementById(idDivError);
        divError.textContent = mensaje;
    }

    function limpiarErrores() {
        const campos = formulario.querySelectorAll(".is-invalid");
        campos.forEach((campo) => {
            campo.classList.remove("is-invalid");
            campo.removeAttribute("aria-invalid");
        });

        const mensajesError = formulario.querySelectorAll(".invalid-feedback");
        mensajesError.forEach((div) => (div.textContent = ""));
    }

    function mostrarConfirmacionDOM() {
        const alerta = document.createElement("div");
        alerta.className = "alert alert-success";
        alerta.setAttribute("role", "alert");

        const titulo = document.createElement("h2");
        titulo.className = "h5 fw-bold mb-2";
        titulo.textContent = "Se ha registrado el usuario correctamente";

        alerta.appendChild(titulo);

        contenedorResumen.appendChild(alerta);
    }
});