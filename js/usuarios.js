console.log(
    "MediCare: administración de usuarios iniciada."
);

/* =========================================
   SESIÓN
========================================= */

const usuarioGuardado =
    sessionStorage.getItem(
        "usuario"
    );

if (!usuarioGuardado) {

    window.location.href =
        "index.html";

} else {

    iniciarUsuarios();
}

/* =========================================
   INICIO
========================================= */

function iniciarUsuarios() {

    const usuarioSesion =
        JSON.parse(
            usuarioGuardado
        );

    /*
     * Protección adicional de interfaz.
     */

    if (
        usuarioSesion.rol !==
        "ADMINISTRADOR"
    ) {

        window.location.href =
            "dashboard.html";

        return;
    }

    let usuarios = [];

    let usuarioSeleccionado =
        null;

    /* =====================================
       ELEMENTOS
    ====================================== */

    const usersTableBody =
        document.getElementById(
            "usersTableBody"
        );

    const searchUser =
        document.getElementById(
            "searchUser"
        );

    const filterUserRole =
        document.getElementById(
            "filterUserRole"
        );

    const filterUserStatus =
        document.getElementById(
            "filterUserStatus"
        );

    const userModal =
        document.getElementById(
            "userModal"
        );

    const userDetailModal =
        document.getElementById(
            "userDetailModal"
        );

    const userForm =
        document.getElementById(
            "userForm"
        );

    const userFormMessage =
        document.getElementById(
            "userFormMessage"
        );

    const userDetailMessage =
        document.getElementById(
            "userDetailMessage"
        );

    const saveUserButton =
        document.getElementById(
            "saveUserButton"
        );

    const toggleUserStatusButton =
        document.getElementById(
            "toggleUserStatusButton"
        );

    const deleteUserButton =
        document.getElementById(
            "deleteUserButton"
        );

    /* =====================================
       INFORMACIÓN DE SESIÓN
    ====================================== */

    document.getElementById(
        "userName"
    ).textContent =
        `${usuarioSesion.nombre} ${usuarioSesion.apellido}`;

    document.getElementById(
        "userRole"
    ).textContent =
        formatearRol(
            usuarioSesion.rol
        );

    document.getElementById(
        "userAvatar"
    ).textContent =
        obtenerIniciales(
            usuarioSesion.nombre,
            usuarioSesion.apellido
        );

    /* =====================================
       CARGAR USUARIOS
    ====================================== */

    async function cargarUsuarios() {

        try {

            usuarios =
                await apiRequest(
                    "/usuarios"
                );

            renderizarUsuarios(
                aplicarFiltros()
            );

            actualizarResumen();

        } catch (error) {

            usersTableBody.innerHTML = `

                <tr>

                    <td colspan="7">

                        <div
                            class="alert alert-danger"
                            style="margin:15px;"
                        >
                            ${escapeHTML(
                                error.message
                            )}
                        </div>

                    </td>

                </tr>
            `;
        }
    }

    /* =====================================
       TABLA
    ====================================== */

    function renderizarUsuarios(
        lista
    ) {

        document.getElementById(
            "userCount"
        ).textContent =
            lista.length;

        if (!lista.length) {

            usersTableBody.innerHTML = `

                <tr>

                    <td
                        colspan="7"
                        style="
                            text-align:center;
                            padding:40px;
                            color:#667085;
                        "
                    >
                        No se encontraron usuarios.
                    </td>

                </tr>
            `;

            return;
        }

        const ordenados =
            [...lista]
                .sort(
                    (
                        a,
                        b
                    ) => {

                        const nombreA =
                            `${a.nombre || ""} ${a.apellido || ""}`;

                        const nombreB =
                            `${b.nombre || ""} ${b.apellido || ""}`;

                        return nombreA.localeCompare(
                            nombreB
                        );
                    }
                );

        usersTableBody.innerHTML =
            ordenados
                .map(
                    usuario => {

                        const activo =
                            usuario.activo !==
                            false;

                        return `

                            <tr>

                                <td>

                                    <div class="user-table-person">

                                        <div class="user-list-avatar">

                                            ${obtenerIniciales(
                                                usuario.nombre,
                                                usuario.apellido
                                            )}

                                        </div>

                                        <div>

                                            <strong>

                                                ${escapeHTML(
                                                    usuario.nombre
                                                )}

                                                ${escapeHTML(
                                                    usuario.apellido
                                                )}

                                            </strong>

                                            <span>

                                                US-${String(
                                                    usuario.idUsuario
                                                ).padStart(
                                                    6,
                                                    "0"
                                                )}

                                            </span>

                                        </div>

                                    </div>

                                </td>

                                <td>

                                    ${escapeHTML(
                                        usuario.correo
                                    )}

                                </td>

                                <td>

                                    ${
                                        usuario.telefono
                                            ? escapeHTML(
                                                usuario.telefono
                                            )
                                            : "—"
                                    }

                                </td>

                                <td>

                                    <span
                                        class="
                                            user-role-badge
                                            user-role-${String(
                                                usuario.rol
                                            ).toLowerCase()}
                                        "
                                    >

                                        ${formatearRol(
                                            usuario.rol
                                        )}

                                    </span>

                                </td>

                                <td>

                                    <span
                                        class="
                                            status-badge
                                            ${
                                                activo
                                                    ? "status-active"
                                                    : "status-inactive"
                                            }
                                        "
                                    >

                                        ${
                                            activo
                                                ? "Activo"
                                                : "Inactivo"
                                        }

                                    </span>

                                </td>

                                <td>

                                    ${
                                        usuario.primerIngreso
                                            ? `

                                                <span class="first-login-badge">
                                                    Pendiente
                                                </span>
                                            `
                                            : `

                                                <span class="completed-login-badge">
                                                    Completado
                                                </span>
                                            `
                                    }

                                </td>

                                <td>

                                    <button
                                        type="button"
                                        class="
                                            table-action
                                            user-detail-button
                                        "
                                        data-id="${usuario.idUsuario}"
                                    >
                                        Ver detalle
                                    </button>

                                </td>

                            </tr>
                        `;
                    }
                )
                .join("");

        registrarBotonesDetalle();
    }

    /* =====================================
       BOTONES DETALLE
    ====================================== */

    function registrarBotonesDetalle() {

        document
            .querySelectorAll(
                ".user-detail-button"
            )
            .forEach(
                button => {

                    button.addEventListener(
                        "click",
                        () => {

                            abrirDetalle(
                                Number(
                                    button.dataset.id
                                )
                            );
                        }
                    );
                }
            );
    }

    /* =====================================
       RESUMEN
    ====================================== */

    function actualizarResumen() {

        document.getElementById(
            "totalUsers"
        ).textContent =
            usuarios.length;

        document.getElementById(
            "activeUsers"
        ).textContent =
            usuarios.filter(
                usuario =>
                    usuario.activo !==
                    false
            ).length;

        document.getElementById(
            "adminUsers"
        ).textContent =
            usuarios.filter(
                usuario =>
                    usuario.rol ===
                    "ADMINISTRADOR"
            ).length;

        document.getElementById(
            "receptionUsers"
        ).textContent =
            usuarios.filter(
                usuario =>
                    usuario.rol ===
                    "RECEPCIONISTA"
            ).length;
    }

    /* =====================================
       FILTROS
    ====================================== */

    searchUser.addEventListener(
        "input",
        () => {

            renderizarUsuarios(
                aplicarFiltros()
            );
        }
    );

    filterUserRole.addEventListener(
        "change",
        () => {

            renderizarUsuarios(
                aplicarFiltros()
            );
        }
    );

    filterUserStatus.addEventListener(
        "change",
        () => {

            renderizarUsuarios(
                aplicarFiltros()
            );
        }
    );

    function aplicarFiltros() {

        const texto =
            searchUser
                .value
                .trim()
                .toLowerCase();

        const rol =
            filterUserRole.value;

        const estado =
            filterUserStatus.value;

        return usuarios.filter(
            usuario => {

                const contenido = `

                    ${usuario.idUsuario || ""}

                    ${usuario.nombre || ""}

                    ${usuario.apellido || ""}

                    ${usuario.correo || ""}

                    ${usuario.telefono || ""}

                    ${usuario.rol || ""}

                `.toLowerCase();

                const coincideTexto =
                    !texto
                    ||
                    contenido.includes(
                        texto
                    );

                const coincideRol =
                    !rol
                    ||
                    usuario.rol ===
                    rol;

                const activo =
                    usuario.activo !==
                    false;

                const coincideEstado =
                    !estado
                    ||
                    (
                        estado ===
                            "ACTIVO"
                        &&
                        activo
                    )
                    ||
                    (
                        estado ===
                            "INACTIVO"
                        &&
                        !activo
                    );

                return (
                    coincideTexto
                    &&
                    coincideRol
                    &&
                    coincideEstado
                );
            }
        );
    }

    /* =====================================
       NUEVO USUARIO
    ====================================== */

    document.getElementById(
        "newUserButton"
    ).addEventListener(
        "click",
        () => {

            userForm.reset();

            ocultarMensaje(
                userFormMessage
            );

            abrirModal(
                userModal
            );

            setTimeout(
                () => {

                    document
                        .getElementById(
                            "userFirstName"
                        )
                        .focus();

                },
                100
            );
        }
    );

    /* =====================================
       REGISTRAR USUARIO
    ====================================== */

    userForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            ocultarMensaje(
                userFormMessage
            );

            const datos = {

                nombre:
                    document
                        .getElementById(
                            "userFirstName"
                        )
                        .value
                        .trim(),

                apellido:
                    document
                        .getElementById(
                            "userLastName"
                        )
                        .value
                        .trim(),

                correo:
                    document
                        .getElementById(
                            "userEmail"
                        )
                        .value
                        .trim(),

                telefono:
                    document
                        .getElementById(
                            "userPhone"
                        )
                        .value
                        .trim(),

                rol:
                    document
                        .getElementById(
                            "userRoleSelect"
                        )
                        .value,

                password:
                    document
                        .getElementById(
                            "userPassword"
                        )
                        .value
            };

            if (
                !datos.nombre
                ||
                !datos.apellido
                ||
                !datos.correo
                ||
                !datos.rol
                ||
                !datos.password
            ) {

                mostrarMensaje(
                    userFormMessage,
                    "Completa todos los campos obligatorios.",
                    "danger"
                );

                return;
            }

            if (
                datos.password.length <
                6
            ) {

                mostrarMensaje(
                    userFormMessage,
                    "La contraseña debe tener al menos 6 caracteres.",
                    "danger"
                );

                return;
            }

            saveUserButton.disabled =
                true;

            saveUserButton.textContent =
                "Registrando...";

            try {

                await apiRequest(
                    "/usuarios",
                    {
                        method:
                            "POST",

                        body:
                            JSON.stringify(
                                datos
                            )
                    }
                );

                mostrarMensaje(
                    userFormMessage,
                    "Usuario registrado correctamente.",
                    "success"
                );

                await cargarUsuarios();

                setTimeout(
                    () => {

                        cerrarModal(
                            userModal
                        );

                    },
                    900
                );

            } catch (error) {

                mostrarMensaje(
                    userFormMessage,
                    error.message,
                    "danger"
                );

            } finally {

                saveUserButton.disabled =
                    false;

                saveUserButton.textContent =
                    "Registrar usuario";
            }
        }
    );

    /* =====================================
       DETALLE
    ====================================== */

    function abrirDetalle(
        idUsuario
    ) {

        usuarioSeleccionado =
            usuarios.find(
                usuario =>
                    usuario.idUsuario ===
                    idUsuario
            );

        if (!usuarioSeleccionado) {

            return;
        }

        ocultarMensaje(
            userDetailMessage
        );

        renderizarDetalle();

        actualizarBotonEstado();

        abrirModal(
            userDetailModal
        );
    }

    function renderizarDetalle() {

        if (!usuarioSeleccionado) {

            return;
        }

        document.getElementById(
            "userDetailTitle"
        ).textContent =
            `${usuarioSeleccionado.nombre} ${usuarioSeleccionado.apellido}`;

        document.getElementById(
            "userDetailContent"
        ).innerHTML = `

            <div class="user-detail-header-card">

                <div class="user-detail-avatar">

                    ${obtenerIniciales(
                        usuarioSeleccionado.nombre,
                        usuarioSeleccionado.apellido
                    )}

                </div>

                <div>

                    <span class="section-label">
                        USUARIO
                    </span>

                    <h4>

                        ${escapeHTML(
                            usuarioSeleccionado.nombre
                        )}

                        ${escapeHTML(
                            usuarioSeleccionado.apellido
                        )}

                    </h4>

                    <span>

                        US-${String(
                            usuarioSeleccionado.idUsuario
                        ).padStart(
                            6,
                            "0"
                        )}

                    </span>

                </div>

            </div>

            <div class="user-detail-grid">

                <div class="user-detail-item">

                    <span>
                        Correo electrónico
                    </span>

                    <strong>

                        ${escapeHTML(
                            usuarioSeleccionado.correo
                        )}

                    </strong>

                </div>

                <div class="user-detail-item">

                    <span>
                        Teléfono
                    </span>

                    <strong>

                        ${
                            usuarioSeleccionado.telefono
                                ? escapeHTML(
                                    usuarioSeleccionado.telefono
                                )
                                : "No registrado"
                        }

                    </strong>

                </div>

                <div class="user-detail-item">

                    <span>
                        Rol
                    </span>

                    <strong>

                        ${formatearRol(
                            usuarioSeleccionado.rol
                        )}

                    </strong>

                </div>

                <div class="user-detail-item">

                    <span>
                        Estado
                    </span>

                    <strong>

                        ${
                            usuarioSeleccionado.activo !==
                                false
                                ? "Activo"
                                : "Inactivo"
                        }

                    </strong>

                </div>

                <div class="user-detail-item full">

                    <span>
                        Primer ingreso
                    </span>

                    <strong>

                        ${
                            usuarioSeleccionado.primerIngreso
                                ? "Pendiente de cambio de contraseña"
                                : "Cambio de contraseña completado"
                        }

                    </strong>

                </div>

            </div>
        `;
    }

    /* =====================================
       ACTIVAR / DESACTIVAR
    ====================================== */

    function actualizarBotonEstado() {

        if (!usuarioSeleccionado) {

            return;
        }

        const activo =
            usuarioSeleccionado.activo !==
            false;

        if (activo) {

            toggleUserStatusButton.textContent =
                "Desactivar usuario";

            toggleUserStatusButton.className =
                "danger-button";

        } else {

            toggleUserStatusButton.textContent =
                "Activar usuario";

            toggleUserStatusButton.className =
                "primary-button";
        }
    }

    toggleUserStatusButton.addEventListener(
        "click",
        async () => {

            if (!usuarioSeleccionado) {

                return;
            }

            const activoActual =
                usuarioSeleccionado.activo !==
                false;

            const nuevoEstado =
                !activoActual;

            const accion =
                nuevoEstado
                    ? "activar"
                    : "desactivar";

            const confirmar =
                window.confirm(

                    `¿Deseas ${accion} a `
                    +
                    `"${usuarioSeleccionado.nombre} ${usuarioSeleccionado.apellido}"?`
                );

            if (!confirmar) {

                return;
            }

            toggleUserStatusButton.disabled =
                true;

            try {

                const actualizado =
                    await apiRequest(
                        `/usuarios/${usuarioSeleccionado.idUsuario}/estado?activo=${nuevoEstado}`,
                        {
                            method:
                                "PUT"
                        }
                    );

                usuarioSeleccionado =
                    actualizado;

                sincronizarUsuario();

                renderizarDetalle();

                actualizarBotonEstado();

                renderizarUsuarios(
                    aplicarFiltros()
                );

                actualizarResumen();

                mostrarMensaje(
                    userDetailMessage,
                    nuevoEstado
                        ? "Usuario activado correctamente."
                        : "Usuario desactivado correctamente.",
                    "success"
                );

            } catch (error) {

                mostrarMensaje(
                    userDetailMessage,
                    error.message,
                    "danger"
                );

            } finally {

                toggleUserStatusButton.disabled =
                    false;
            }
        }
    );

    /* =====================================
       ELIMINAR
    ====================================== */

    deleteUserButton.addEventListener(
        "click",
        async () => {

            if (!usuarioSeleccionado) {

                return;
            }

            const esMismoUsuario =
                usuarioSeleccionado.idUsuario ===
                usuarioSesion.idUsuario;

            if (esMismoUsuario) {

                mostrarMensaje(
                    userDetailMessage,
                    "No puedes eliminar la cuenta con la que tienes la sesión iniciada.",
                    "danger"
                );

                return;
            }

            const confirmar =
                window.confirm(

                    `¿Eliminar definitivamente a `
                    +
                    `"${usuarioSeleccionado.nombre} ${usuarioSeleccionado.apellido}"?\n\n`
                    +
                    "Si la cuenta tiene información relacionada, "
                    +
                    "el sistema impedirá la eliminación y podrás desactivarla.\n\n"
                    +
                    "Esta acción no se puede deshacer."
                );

            if (!confirmar) {

                return;
            }

            deleteUserButton.disabled =
                true;

            deleteUserButton.textContent =
                "Eliminando...";

            try {

                await apiRequest(
                    `/usuarios/${usuarioSeleccionado.idUsuario}`,
                    {
                        method:
                            "DELETE"
                    }
                );

                usuarioSeleccionado =
                    null;

                cerrarModal(
                    userDetailModal
                );

                await cargarUsuarios();

            } catch (error) {

                mostrarMensaje(
                    userDetailMessage,
                    error.message,
                    "danger"
                );

            } finally {

                deleteUserButton.disabled =
                    false;

                deleteUserButton.textContent =
                    "Eliminar definitivamente";
            }
        }
    );

    /* =====================================
       SINCRONIZAR
    ====================================== */

    function sincronizarUsuario() {

        if (!usuarioSeleccionado) {

            return;
        }

        const indice =
            usuarios.findIndex(
                usuario =>
                    usuario.idUsuario ===
                    usuarioSeleccionado.idUsuario
            );

        if (indice !== -1) {

            usuarios[indice] =
                usuarioSeleccionado;
        }
    }

    /* =====================================
       CERRAR MODAL NUEVO
    ====================================== */

    registrarCierreModal(
        userModal,
        "closeUserModal",
        "cancelUserButton"
    );

    /* =====================================
       CERRAR MODAL DETALLE
    ====================================== */

    registrarCierreModal(
        userDetailModal,
        "closeUserDetailModal",
        "closeUserDetailButton"
    );

    function registrarCierreModal(
        modal,
        closeId,
        secondaryId
    ) {

        document
            .getElementById(
                closeId
            )
            .addEventListener(
                "click",
                () => {

                    cerrarModal(
                        modal
                    );
                }
            );

        document
            .getElementById(
                secondaryId
            )
            .addEventListener(
                "click",
                () => {

                    cerrarModal(
                        modal
                    );
                }
            );

        modal
            .querySelector(
                ".custom-modal-overlay"
            )
            .addEventListener(
                "click",
                () => {

                    cerrarModal(
                        modal
                    );
                }
            );
    }

    /* =====================================
       ESC
    ====================================== */

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key !==
                "Escape"
            ) {

                return;
            }

            const abiertos =
                document.querySelectorAll(
                    ".custom-modal.show"
                );

            if (!abiertos.length) {

                return;
            }

            cerrarModal(
                abiertos[
                    abiertos.length - 1
                ]
            );
        }
    );

    /* =====================================
       MODALES
    ====================================== */

    function abrirModal(
        modal
    ) {

        modal.classList.add(
            "show"
        );

        modal.setAttribute(
            "aria-hidden",
            "false"
        );

        document.body.classList.add(
            "modal-open"
        );
    }

    function cerrarModal(
        modal
    ) {

        if (!modal) {

            return;
        }

        modal.classList.remove(
            "show"
        );

        modal.setAttribute(
            "aria-hidden",
            "true"
        );

        if (
            !document.querySelector(
                ".custom-modal.show"
            )
        ) {

            document.body.classList.remove(
                "modal-open"
            );
        }
    }

    /* =====================================
       MENSAJES
    ====================================== */

    function mostrarMensaje(
        elemento,
        mensaje,
        tipo
    ) {

        elemento.textContent =
            mensaje;

        elemento.className =
            `alert alert-${tipo}`;
    }

    function ocultarMensaje(
        elemento
    ) {

        elemento.textContent =
            "";

        elemento.className =
            "alert d-none";
    }

    /* =====================================
       UTILIDADES
    ====================================== */

    function obtenerIniciales(
        nombre,
        apellido
    ) {

        return (
            (nombre?.charAt(0) || "")
            +
            (apellido?.charAt(0) || "")
        ).toUpperCase();
    }

    function formatearRol(
        rol
    ) {

        const roles = {

            ADMINISTRADOR:
                "Administrador",

            RECEPCIONISTA:
                "Recepcionista",

            MEDICO:
                "Médico",

            PACIENTE:
                "Paciente"
        };

        return roles[rol] ||
            rol;
    }

    function escapeHTML(
        texto
    ) {

        if (
            texto === null
            ||
            texto === undefined
        ) {

            return "";
        }

        return String(
            texto
        )
            .replaceAll(
                "&",
                "&amp;"
            )
            .replaceAll(
                "<",
                "&lt;"
            )
            .replaceAll(
                ">",
                "&gt;"
            )
            .replaceAll(
                '"',
                "&quot;"
            )
            .replaceAll(
                "'",
                "&#039;"
            );
    }

    /* =====================================
       ARRANQUE
    ====================================== */

    cargarUsuarios();
}