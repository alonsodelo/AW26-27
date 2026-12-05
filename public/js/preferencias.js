const preferenciasPorDefecto = { tamanoLetra: "normal", altoContraste: false, sinAnimaciones: false };

function leerPreferencias() {
    try {
        const guardadas = JSON.parse(localStorage.getItem("preferenciasAccesibilidad"));
        const preferencias = { ...preferenciasPorDefecto, ...guardadas };
        if (!["normal", "grande", "muy-grande"].includes(preferencias.tamanoLetra)) {
            preferencias.tamanoLetra = "normal";
        }
        return preferencias;
    } catch (e) {
        return { ...preferenciasPorDefecto };
    }
}

function guardarPreferencias(preferencias) {
    try {
        localStorage.setItem("preferenciasAccesibilidad", JSON.stringify(preferencias));
        return true;
    } catch (e) {
        console.warn("No se pudieron guardar las preferencias:", e);
        return false;
    }
}

function aplicarPreferencias(preferencias) {
    const raiz = document.documentElement;
    raiz.classList.toggle("letra-grande", preferencias.tamanoLetra === "grande");
    raiz.classList.toggle("letra-muy-grande", preferencias.tamanoLetra === "muy-grande");
    raiz.classList.toggle("alto-contraste", preferencias.altoContraste);
    raiz.classList.toggle("sin-animaciones", preferencias.sinAnimaciones);
}

aplicarPreferencias(leerPreferencias());
