console.log(
    "MediCare: Medicamentos por rol iniciado."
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

    iniciarModuloMedicamentos();
}

/* =========================================
   INICIO
========================================= */

function iniciarModuloMedicamentos() {

    const usuario =
        JSON.parse(
            usuarioGuardado
        );

    const esAdministrador =
        usuario.rol ===
        "ADMINISTRADOR";

    const esMedico =
        usuario.rol ===
        "MEDICO";

    /*
     * Únicamente Administrador y Médico
     * pueden entrar a esta pantalla.
     */
    if (
        !esAdministrador &&
        !esMedico
    ) {

        window.location.href =
            "dashboard.html";

        return;
    }

    let medicamentos = [];

    let medicamentoSeleccionado =
        null;

    /* =====================================
       ELEMENTOS
    ====================================== */

    const medicationModal =
        document.getElementById(
            "medicationModal"
        );

    const medicationDetailModal =
        document.getElementById(
            "medicationDetailModal"
        );

    const medicationForm =
        document.getElementById(
            "medicationForm"
        );

    const medicationFormMessage =
        document.getElementById(
            "medicationFormMessage"
        );

    const medicationDetailMessage =
        document.getElementById(
            "medicationDetailMessage"
        );

    const medicationsTableBody =
        document.getElementById(
            "medicationsTableBody"
        );

    const medicationCount =
        document.getElementById(
            "medicationCount"
        );

    const searchMedication =
        document.getElementById(
            "searchMedication"
        );

    const saveMedicationButton =
        document.getElementById(
            "saveMedicationButton"
        );

    const newMedicationButton =
        document.getElementById(
            "newMedicationButton"
        );

    const toggleMedicationStatusButton =
        document.getElementById(
            "toggleMedicationStatusButton"
        );

    const deleteMedicationButton =
        document.getElementById(
            "deleteMedicationButton"
        );

    const medicationAdminActions =
        document.getElementById(
            "medicationAdminActions"
        );

    /* =====================================
       PERFIL
    ====================================== */

    document.getElementById(
        "userName"
    ).textContent =
        `${usuario.nombre} ${usuario.apellido}`;

    document.getElementById(
        "userRole"
    ).textContent =
        formatearRol(
            usuario.rol
        );

    document.getElementById(
        "userAvatar"
    ).textContent =
        obtenerIniciales(
            usuario.nombre,
            usuario.apellido
        );

    /* =====================================
       LOGOUT
    ====================================== */

    document.getElementById(
        "logoutButton"
    ).addEventListener(
        "click",
        () => {

            sessionStorage.clear();

            window.location.href =
                "index.html";
        }
    );

    /* =====================================
       INTERFAZ SEGÚN ROL
    ====================================== */

    configurarInterfazPorRol();

    function configurarInterfazPorRol() {

        const topbarTitle =
            document.getElementById(
                "medicationsTopbarTitle"
            );

        const sectionLabel =
            document.getElementById(
                "medicationsSectionLabel"
            );

        const pageTitle =
            document.getElementById(
                "medicationsPageTitle"
            );

        const pageDescription =
            document.getElementById(
                "medicationsPageDescription"
            );

        const totalLabel =
            document.getElementById(
                "totalMedicationsLabel"
            );

        const activeLabel =
            document.getElementById(
                "activeMedicationsLabel"
            );

        /* =================================
           ADMINISTRADOR
        ================================= */

        if (esAdministrador) {

            topbarTitle.textContent =
                "Medicamentos";

            sectionLabel.textContent =
                "CATÁLOGO MÉDICO";

            pageTitle.textContent =
                "Gestión de medicamentos";

            pageDescription.textContent =
                "Administra el catálogo, estado y existencia de los medicamentos disponibles.";

            totalLabel.textContent =
                "Total";

            activeLabel.textContent =
                "Activos";

            newMedicationButton
                .classList
                .remove(
                    "d-none"
                );

            medicationAdminActions
                .classList
                .remove(
                    "d-none"
                );

            return;
        }

        /* =================================
           MÉDICO
        ================================= */

        topbarTitle.textContent =
            "Medicamentos disponibles";

        sectionLabel.textContent =
            "CONSULTA FARMACOLÓGICA";

        pageTitle.textContent =
            "Consulta de medicamentos";

        pageDescription.textContent =
            "Consulta los medicamentos activos, unidades de medida y existencias disponibles para prescripción.";

        totalLabel.textContent =
            "Disponibles";

        activeLabel.textContent =
            "Activos";

        /*
         * Médico:
         * no muestra controles administrativos.
         */

        newMedicationButton
            .classList
            .add(
                "d-none"
            );

        medicationAdminActions
            .classList
            .add(
                "d-none"
            );
    }

    /* =====================================
       CARGAR MEDICAMENTOS
    ====================================== */

    async function cargarMedicamentos() {

        try {

            /*
             * ADMIN
             * → todos
             *
             * MÉDICO
             * → solamente activos
             */

            medicamentos =
                await apiRequest(

                    esAdministrador
                        ? "/medicamentos"
                        : "/medicamentos/activos"
                );

            mostrarMedicamentos(
                aplicarFiltroActual()
            );

            actualizarResumen();

        } catch (error) {

            medicationsTableBody.innerHTML = `

                <tr>

                    <td colspan="6">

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

    function mostrarMedicamentos(
        lista
    ) {

        medicationCount.textContent =
            lista.length;

        if (!lista.length) {

            medicationsTableBody.innerHTML = `

                <tr>

                    <td
                        colspan="6"
                        style="
                            text-align:center;
                            padding:40px;
                            color:#667085;
                        "
                    >

                        ${
                            esMedico
                                ? "No hay medicamentos activos disponibles."
                                : "No se encontraron medicamentos."
                        }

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
                    ) =>
                        String(
                            a.nombre || ""
                        )
                        .localeCompare(
                            String(
                                b.nombre || ""
                            )
                        )
                );

        medicationsTableBody.innerHTML =
            ordenados

                .map(
                    medicamento => {

                        const activo =
                            medicamento.activo !==
                            false;

                        const stock =
                            Number(
                                medicamento.existencia ||
                                0
                            );

                        return `

                            <tr>

                                <td>

                                    <strong>

                                        ${escapeHTML(
                                            medicamento.nombre
                                        )}

                                    </strong>

                                </td>

                                <td>

                                    <div class="medication-description-cell">

                                        ${
                                            medicamento.descripcion

                                                ? escapeHTML(
                                                    medicamento.descripcion
                                                )

                                                : "Sin descripción"
                                        }

                                    </div>

                                </td>

                                <td>

                                    <span class="medication-unit-badge">

                                        ${escapeHTML(
                                            medicamento.unidadMedida
                                        )}

                                    </span>

                                </td>

                                <td>

                                    ${crearStockHTML(
                                        stock
                                    )}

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

                                    <button
                                        type="button"
                                        class="
                                            table-action
                                            medication-detail-button
                                        "
                                        data-id="${medicamento.idMedicamento}"
                                    >
                                        Ver detalle
                                    </button>

                                </td>

                            </tr>
                        `;
                    }
                )

                .join("");

        document
            .querySelectorAll(
                ".medication-detail-button"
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
       STOCK
    ====================================== */

    function crearStockHTML(
        stock
    ) {

        if (
            stock <=
            0
        ) {

            return `

                <span class="stock-badge stock-empty">

                    0 · Sin existencia

                </span>
            `;
        }

        if (
            stock <=
            10
        ) {

            return `

                <span class="stock-badge stock-low">

                    ${stock} · Bajo

                </span>
            `;
        }

        return `

            <span class="stock-badge stock-normal">

                ${stock} disponibles

            </span>
        `;
    }

    /* =====================================
       RESUMEN
    ====================================== */

    function actualizarResumen() {

        document.getElementById(
            "totalMedications"
        ).textContent =
            medicamentos.length;

        document.getElementById(
            "activeMedications"
        ).textContent =
            medicamentos.filter(
                medicamento =>
                    medicamento.activo !==
                    false
            ).length;

        document.getElementById(
            "lowStockMedications"
        ).textContent =
            medicamentos.filter(
                medicamento => {

                    const stock =
                        Number(
                            medicamento.existencia ||
                            0
                        );

                    return (
                        stock >
                        0
                        &&
                        stock <=
                        10
                    );
                }
            ).length;

        document.getElementById(
            "outOfStockMedications"
        ).textContent =
            medicamentos.filter(
                medicamento =>
                    Number(
                        medicamento.existencia ||
                        0
                    ) <=
                    0
            ).length;
    }

    /* =====================================
       BUSCADOR
    ====================================== */

    searchMedication.addEventListener(
        "input",
        () => {

            mostrarMedicamentos(
                aplicarFiltroActual()
            );
        }
    );

    function aplicarFiltroActual() {

        const texto =
            searchMedication
                .value
                .trim()
                .toLowerCase();

        if (!texto) {

            return medicamentos;
        }

        return medicamentos.filter(
            medicamento => {

                const contenido = `

                    ${medicamento.nombre || ""}
                    ${medicamento.descripcion || ""}
                    ${medicamento.unidadMedida || ""}
                    ${medicamento.existencia ?? ""}

                    ${
                        medicamento.activo !== false
                            ? "activo"
                            : "inactivo"
                    }

                `.toLowerCase();

                return contenido.includes(
                    texto
                );
            }
        );
    }

    /* =====================================
       NUEVO MEDICAMENTO
       SOLO ADMINISTRADOR
    ====================================== */

    newMedicationButton.addEventListener(
        "click",
        () => {

            if (!esAdministrador) {

                return;
            }

            medicationForm.reset();

            document.getElementById(
                "medicationStock"
            ).value =
                0;

            ocultarMensaje(
                medicationFormMessage
            );

            abrirModal(
                medicationModal
            );

            setTimeout(
                () => {

                    document.getElementById(
                        "medicationName"
                    ).focus();

                },
                100
            );
        }
    );

    /* =====================================
       REGISTRAR MEDICAMENTO
       SOLO ADMIN
    ====================================== */

    medicationForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            if (!esAdministrador) {

                mostrarMensaje(
                    medicationFormMessage,
                    "No tienes permiso para registrar medicamentos.",
                    "danger"
                );

                return;
            }

            const nombre =
                document
                    .getElementById(
                        "medicationName"
                    )
                    .value
                    .trim();

            const descripcion =
                document
                    .getElementById(
                        "medicationDescription"
                    )
                    .value
                    .trim();

            const unidadMedida =
                document
                    .getElementById(
                        "medicationUnit"
                    )
                    .value;

            const existencia =
                Number(
                    document
                        .getElementById(
                            "medicationStock"
                        )
                        .value
                );

            /* =================================
               VALIDACIONES
            ================================= */

            if (
                !nombre
                ||
                !unidadMedida
            ) {

                mostrarMensaje(
                    medicationFormMessage,
                    "Completa el nombre y la unidad de medida.",
                    "danger"
                );

                return;
            }

            if (
                !Number.isInteger(
                    existencia
                )
                ||
                existencia <
                0
            ) {

                mostrarMensaje(
                    medicationFormMessage,
                    "La existencia debe ser un número entero igual o mayor a cero.",
                    "danger"
                );

                return;
            }

            saveMedicationButton.disabled =
                true;

            saveMedicationButton.textContent =
                "Registrando...";

            const datos = {

                nombre:
                    nombre,

                descripcion:
                    descripcion,

                unidadMedida:
                    unidadMedida,

                existencia:
                    existencia
            };

            try {

                await apiRequest(
                    "/medicamentos",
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
                    medicationFormMessage,
                    "Medicamento registrado correctamente.",
                    "success"
                );

                await cargarMedicamentos();

                setTimeout(
                    () => {

                        cerrarModal(
                            medicationModal
                        );

                    },
                    800
                );

            } catch (error) {

                mostrarMensaje(
                    medicationFormMessage,
                    error.message,
                    "danger"
                );

            } finally {

                saveMedicationButton.disabled =
                    false;

                saveMedicationButton.textContent =
                    "Registrar medicamento";
            }
        }
    );

    /* =====================================
       DETALLE
    ====================================== */

    function abrirDetalle(
        idMedicamento
    ) {

        medicamentoSeleccionado =
            medicamentos.find(
                medicamento =>
                    medicamento.idMedicamento ===
                    idMedicamento
            );

        if (
            !medicamentoSeleccionado
        ) {

            return;
        }

        ocultarMensaje(
            medicationDetailMessage
        );

        renderizarDetalle();

        /*
         * El Médico nunca debe ver botones
         * administrativos.
         */

        if (esAdministrador) {

            actualizarBotonEstado();

            medicationAdminActions
                .classList
                .remove(
                    "d-none"
                );

        } else {

            medicationAdminActions
                .classList
                .add(
                    "d-none"
                );
        }

        abrirModal(
            medicationDetailModal
        );
    }

    /* =====================================
       RENDER DETALLE
    ====================================== */

    function renderizarDetalle() {

        if (
            !medicamentoSeleccionado
        ) {

            return;
        }

        const stock =
            Number(
                medicamentoSeleccionado
                    .existencia ||
                0
            );

        const activo =
            medicamentoSeleccionado
                .activo !==
            false;

        document.getElementById(
            "medicationDetailTitle"
        ).textContent =
            medicamentoSeleccionado
                .nombre;

        document.getElementById(
            "medicationDetailContent"
        ).innerHTML = `

            <div class="medication-detail-grid">

                <div class="medication-detail-item">

                    <span>
                        Medicamento
                    </span>

                    <strong>

                        ${escapeHTML(
                            medicamentoSeleccionado.nombre
                        )}

                    </strong>

                </div>

                <div class="medication-detail-item">

                    <span>
                        Unidad de medida
                    </span>

                    <strong>

                        ${escapeHTML(
                            medicamentoSeleccionado.unidadMedida
                        )}

                    </strong>

                </div>

                <div class="medication-detail-item">

                    <span>
                        Existencia
                    </span>

                    <strong>
                        ${stock}
                    </strong>

                </div>

                <div class="medication-detail-item">

                    <span>
                        Estado
                    </span>

                    <strong>

                        ${
                            activo
                                ? "Activo"
                                : "Inactivo"
                        }

                    </strong>

                </div>

                <div
                    class="
                        medication-detail-item
                        full
                    "
                >

                    <span>
                        Descripción
                    </span>

                    <p>

                        ${
                            medicamentoSeleccionado.descripcion

                                ? escapeHTML(
                                    medicamentoSeleccionado.descripcion
                                )

                                : "Sin descripción registrada."
                        }

                    </p>

                </div>

            </div>
        `;

        actualizarMensajeStock(
            stock
        );
    }

    /* =====================================
       MENSAJE STOCK
    ====================================== */

    function actualizarMensajeStock(
        stock
    ) {

        const mensaje =
            document.getElementById(
                "medicationStockMessage"
            );

        if (
            stock <=
            0
        ) {

            mensaje.textContent =
                "Este medicamento se encuentra sin existencia disponible.";

            return;
        }

        if (
            stock <=
            10
        ) {

            mensaje.textContent =
                `Inventario bajo. Actualmente quedan ${stock} unidades disponibles.`;

            return;
        }

        mensaje.textContent =
            `Inventario disponible: ${stock} unidades.`;
    }

    /* =====================================
       BOTÓN ESTADO
       SOLO ADMIN
    ====================================== */

    function actualizarBotonEstado() {

        if (
            !esAdministrador
            ||
            !medicamentoSeleccionado
        ) {

            return;
        }

        const activo =
            medicamentoSeleccionado
                .activo !==
            false;

        if (activo) {

            toggleMedicationStatusButton
                .textContent =
                    "Desactivar medicamento";

            toggleMedicationStatusButton
                .className =
                    "danger-button";

        } else {

            toggleMedicationStatusButton
                .textContent =
                    "Activar medicamento";

            toggleMedicationStatusButton
                .className =
                    "table-action";
        }
    }

    /* =====================================
       ACTIVAR / DESACTIVAR
       SOLO ADMIN
    ====================================== */

    toggleMedicationStatusButton
        .addEventListener(
            "click",
            async () => {

                if (
                    !esAdministrador
                    ||
                    !medicamentoSeleccionado
                ) {

                    return;
                }

                const activoActual =
                    medicamentoSeleccionado
                        .activo !==
                    false;

                const nuevoEstado =
                    !activoActual;

                const accion =
                    activoActual
                        ? "desactivar"
                        : "activar";

                const confirmar =
                    window.confirm(

                        `¿Deseas ${accion} "${medicamentoSeleccionado.nombre}"?`
                    );

                if (!confirmar) {

                    return;
                }

                toggleMedicationStatusButton.disabled =
                    true;

                try {

                    const actualizado =
                        await apiRequest(

                            `/medicamentos/${medicamentoSeleccionado.idMedicamento}/estado?activo=${nuevoEstado}`,

                            {
                                method:
                                    "PUT"
                            }
                        );

                    medicamentoSeleccionado =
                        actualizado;

                    sincronizarSeleccionado();

                    renderizarDetalle();

                    actualizarBotonEstado();

                    mostrarMedicamentos(
                        aplicarFiltroActual()
                    );

                    actualizarResumen();

                    mostrarMensaje(
                        medicationDetailMessage,

                        nuevoEstado
                            ? "Medicamento activado correctamente."
                            : "Medicamento desactivado correctamente.",

                        "success"
                    );

                } catch (error) {

                    mostrarMensaje(
                        medicationDetailMessage,
                        error.message,
                        "danger"
                    );

                } finally {

                    toggleMedicationStatusButton.disabled =
                        false;
                }
            }
        );

    /* =====================================
       ELIMINAR DEFINITIVAMENTE
       SOLO ADMIN
    ====================================== */

    deleteMedicationButton
        .addEventListener(
            "click",
            async () => {

                if (
                    !esAdministrador
                    ||
                    !medicamentoSeleccionado
                ) {

                    return;
                }

                const confirmar =
                    window.confirm(

                        `¿Eliminar definitivamente "${medicamentoSeleccionado.nombre}"?\n\n`

                        +

                        "Si este medicamento aparece en recetas, "
                        +
                        "también se eliminarán esas líneas de medicamento.\n\n"

                        +

                        "Las recetas y consultas permanecerán registradas.\n\n"

                        +

                        "Esta acción NO se puede deshacer."
                    );

                if (!confirmar) {

                    return;
                }

                deleteMedicationButton.disabled =
                    true;

                deleteMedicationButton.textContent =
                    "Eliminando...";

                try {

                    await apiRequest(

                        `/medicamentos/${medicamentoSeleccionado.idMedicamento}`,

                        {
                            method:
                                "DELETE"
                        }
                    );

                    medicamentoSeleccionado =
                        null;

                    cerrarModal(
                        medicationDetailModal
                    );

                    await cargarMedicamentos();

                } catch (error) {

                    mostrarMensaje(
                        medicationDetailMessage,
                        error.message,
                        "danger"
                    );

                } finally {

                    deleteMedicationButton.disabled =
                        false;

                    deleteMedicationButton.textContent =
                        "Eliminar definitivamente";
                }
            }
        );

    /* =====================================
       SINCRONIZAR
    ====================================== */

    function sincronizarSeleccionado() {

        if (
            !medicamentoSeleccionado
        ) {

            return;
        }

        const indice =
            medicamentos.findIndex(
                medicamento =>
                    medicamento.idMedicamento ===
                    medicamentoSeleccionado
                        .idMedicamento
            );

        if (
            indice !==
            -1
        ) {

            /*
             * Si un ADMIN desactiva un medicamento,
             * permanece en la lista porque el admin
             * consulta todos.
             */

            medicamentos[indice] =
                medicamentoSeleccionado;
        }
    }

    /* =====================================
       CERRAR MODAL REGISTRO
    ====================================== */

    document.getElementById(
        "closeMedicationModal"
    ).addEventListener(
        "click",
        () => {

            cerrarModal(
                medicationModal
            );
        }
    );

    document.getElementById(
        "cancelMedicationButton"
    ).addEventListener(
        "click",
        () => {

            cerrarModal(
                medicationModal
            );
        }
    );

    medicationModal
        .querySelector(
            ".custom-modal-overlay"
        )
        .addEventListener(
            "click",
            () => {

                cerrarModal(
                    medicationModal
                );
            }
        );

    /* =====================================
       CERRAR DETALLE
    ====================================== */

    document.getElementById(
        "closeMedicationDetailModal"
    ).addEventListener(
        "click",
        () => {

            cerrarModal(
                medicationDetailModal
            );
        }
    );

    document.getElementById(
        "closeMedicationDetailButton"
    ).addEventListener(
        "click",
        () => {

            cerrarModal(
                medicationDetailModal
            );
        }
    );

    medicationDetailModal
        .querySelector(
            ".custom-modal-overlay"
        )
        .addEventListener(
            "click",
            () => {

                cerrarModal(
                    medicationDetailModal
                );
            }
        );

    /* =====================================
       ESCAPE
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

            if (
                !abiertos.length
            ) {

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

        if (!elemento) {

            return;
        }

        elemento.textContent =
            mensaje;

        elemento.className =
            `alert alert-${tipo}`;
    }

    function ocultarMensaje(
        elemento
    ) {

        if (!elemento) {

            return;
        }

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

    cargarMedicamentos();
}