document.addEventListener("DOMContentLoaded", async () => {
    let usuario = null;
    try {
        usuario = (await peticionAPI("/api/sesion")).usuario;
    } catch (error) {
        usuario = null;
    }

    const perfilesVisibles = usuario ? ["usuario", usuario.rol] : ["visitante"];

    document.querySelectorAll("main [data-perfil]").forEach((elemento) => {
        elemento.hidden = !perfilesVisibles.includes(elemento.dataset.perfil);
    });
});
