console.log(
    "MediCare: módulo Médicos iniciado."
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

    iniciarModuloMedicos();
}

/* =========================================
   INICIAR MÓDULO
========================================= */

function iniciarModuloMedicos() {

    const usuario =
        JSON.parse(
            usuarioGuardado
        );

    let medicos = [];

    let clinicasActivas = [];

    let medicoSeleccionado =
        null;

    /* =====================================
       ELEMENTOS PRINCIPALES
    ====================================== */

    const newDoctorButton =
        document.getElementById(
            "newDoctorButton"
        );

    const doctorModal =
        document.getElementById(
            "doctorModal"
        );

    const doctorDetailModal =
        document.getElementById(
            "doctorDetailModal"
        );

    const doctorForm =
        document.getElementById(
            "doctorForm"
        );

    const doctorsTableBody =
        document.getElementById(
            "doctorsTableBody"
        );

    const doctorCount =
        document.getElementById(
            "doctorCount"
        );

    const searchDoctor =
        document.getElementById(
            "searchDoctor"
        );

    const doctorFormMessage =
        document.getElementById(
            "doctorFormMessage"
        );

    const saveDoctorButton =
        document.getElementById(
            "saveDoctorButton"
        );

    const doctorClinicsList =
        document.getElementById(
            "doctorClinicsList"
        );

    const clinicSelect =
        document.getElementById(
            "clinicSelect"
        );

    const clinicAssignmentMessage =
        document.getElementById(
            "clinicAssignmentMessage"
        );

    const assignClinicButton =
        document.getElementById(
            "assignClinicButton"
        );

    const toggleDoctorStatusButton =
        document.getElementById(
            "toggleDoctorStatusButton"
        );

    const deleteDoctorButton =
        document.getElementById(
            "deleteDoctorButton"
        );

    /* =====================================
       DATOS DEL USUARIO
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
       CERRAR SESIÓN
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
       ABRIR NUEVO MÉDICO
    ====================================== */

    newDoctorButton.addEventListener(
        "click",
        () => {

            limpiarFormulario();

            abrirModal(
                doctorModal
            );

            setTimeout(
                () => {

                    document.getElementById(
                        "doctorNombre"
                    ).focus();

                },
                100
            );
        }
    );

    /* =====================================
       CERRAR NUEVO MÉDICO
    ====================================== */

    document.getElementById(
        "closeDoctorModal"
    ).addEventListener(
        "click",
        () => {

            cerrarModal(
                doctorModal
            );
        }
    );

    document.getElementById(
        "cancelDoctorButton"
    ).addEventListener(
        "click",
        () => {

            cerrarModal(
                doctorModal
            );
        }
    );

    doctorModal
        .querySelector(
            ".custom-modal-overlay"
        )
        .addEventListener(
            "click",
            () => {

                cerrarModal(
                    doctorModal
                );
            }
        );

    /* =====================================
       REGISTRAR MÉDICO
    ====================================== */

    doctorForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            await registrarMedico();
        }
    );

    async function registrarMedico() {

        saveDoctorButton.disabled =
            true;

        saveDoctorButton.textContent =
            "Registrando...";

        ocultarMensaje(
            doctorFormMessage
        );

        const datos = {

            nombre:
                document.getElementById(
                    "doctorNombre"
                ).value.trim(),

            apellido:
                document.getElementById(
                    "doctorApellido"
                ).value.trim(),

            correo:
                document.getElementById(
                    "doctorCorreo"
                ).value.trim(),

            telefono:
                document.getElementById(
                    "doctorTelefono"
                ).value.trim(),

            especialidad:
                document.getElementById(
                    "especialidad"
                ).value.trim(),

            numeroColegiado:
                document.getElementById(
                    "numeroColegiado"
                ).value.trim()
        };

        try {

            await apiRequest(
                "/medicos",
                {
                    method: "POST",

                    body:
                        JSON.stringify(
                            datos
                        )
                }
            );

            mostrarMensaje(
                doctorFormMessage,
                "Médico registrado correctamente.",
                "success"
            );

            doctorForm.reset();

            await cargarMedicos();

            setTimeout(
                () => {

                    cerrarModal(
                        doctorModal
                    );

                },
                900
            );

        } catch (error) {

            console.error(
                "Error registrando médico:",
                error
            );

            mostrarMensaje(
                doctorFormMessage,
                error.message,
                "danger"
            );

        } finally {

            saveDoctorButton.disabled =
                false;

            saveDoctorButton.textContent =
                "Registrar médico";
        }
    }

    /* =====================================
       CARGAR MÉDICOS
    ====================================== */

    async function cargarMedicos() {

        try {

            /*
             * Primero cargamos los médicos.
             * Así aparecen incluso si existe
             * algún problema con las clínicas.
             */

            medicos =
                await apiRequest(
                    "/medicos"
                );

            console.log(
                "Médicos recibidos:",
                medicos
            );

            mostrarMedicos(
                aplicarFiltroActual()
            );

            /*
             * Cargamos clínicas activas.
             */

            await cargarClinicasActivas();

            /*
             * Obtenemos las clínicas
             * asignadas de cada médico.
             */

            await cargarClinicasDeMedicos();

            mostrarMedicos(
                aplicarFiltroActual()
            );

        } catch (error) {

            console.error(
                "Error cargando médicos:",
                error
            );

            doctorsTableBody.innerHTML = `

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
       CLÍNICAS ACTIVAS
    ====================================== */

    async function cargarClinicasActivas() {

        try {

            clinicasActivas =
                await apiRequest(
                    "/clinicas/activas"
                );

        } catch (error) {

            console.warn(
                "No se pudieron cargar las clínicas activas.",
                error
            );

            clinicasActivas =
                [];
        }
    }

    /* =====================================
       CLÍNICAS DE LOS MÉDICOS
    ====================================== */

    async function cargarClinicasDeMedicos() {

        await Promise.all(

            medicos.map(

                async medico => {

                    try {

                        medico.clinicas =
                            await apiRequest(
                                `/medicos/${medico.idMedico}/clinicas`
                            );

                    } catch (error) {

                        medico.clinicas =
                            [];
                    }
                }
            )
        );
    }

    /* =====================================
       MOSTRAR TABLA
    ====================================== */

    function mostrarMedicos(
        lista
    ) {

        doctorCount.textContent =
            lista.length;

        if (!lista.length) {

            doctorsTableBody.innerHTML = `

                <tr>

                    <td
                        colspan="7"
                        style="
                            text-align:center;
                            padding:40px;
                            color:#667085;
                        "
                    >
                        No se encontraron médicos.
                    </td>

                </tr>
            `;

            return;
        }

        doctorsTableBody.innerHTML =
            lista
                .map(
                    medico => {

                        const activo =
                            medico.activo !== false;

                        const cantidadClinicas =
                            medico.clinicas
                                ?.length || 0;

                        return `

                            <tr>

                                <td>

                                    <strong>

                                        ${escapeHTML(
                                            medico.nombre
                                        )}

                                        ${escapeHTML(
                                            medico.apellido
                                        )}

                                    </strong>

                                </td>

                                <td>

                                    ${escapeHTML(
                                        medico.especialidad
                                    )}

                                </td>

                                <td>

                                    ${escapeHTML(
                                        medico.correo
                                    )}

                                </td>

                                <td>

                                    ${
                                        medico.numeroColegiado
                                            ? escapeHTML(
                                                medico.numeroColegiado
                                            )
                                            : "—"
                                    }

                                </td>

                                <td>

                                    <span
                                        class="
                                            status-badge
                                            status-active
                                        "
                                    >

                                        ${cantidadClinicas}

                                        ${
                                            cantidadClinicas === 1
                                                ? "clínica"
                                                : "clínicas"
                                        }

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

                                    <button
                                        type="button"
                                        class="
                                            table-action
                                            doctor-detail-button
                                        "
                                        data-id="${medico.idMedico}"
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
                ".doctor-detail-button"
            )
            .forEach(
                button => {

                    button.addEventListener(
                        "click",
                        () => {

                            abrirDetalleMedico(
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
       BUSCADOR
    ====================================== */

    searchDoctor.addEventListener(
        "input",
        () => {

            mostrarMedicos(
                aplicarFiltroActual()
            );
        }
    );

    function aplicarFiltroActual() {

        const texto =
            searchDoctor.value
                .trim()
                .toLowerCase();

        if (!texto) {

            return medicos;
        }

        return medicos.filter(
            medico => {

                const contenido = `

                    ${medico.nombre || ""}
                    ${medico.apellido || ""}
                    ${medico.correo || ""}
                    ${medico.especialidad || ""}
                    ${medico.numeroColegiado || ""}

                `.toLowerCase();

                return contenido.includes(
                    texto
                );
            }
        );
    }

    /* =====================================
       ABRIR DETALLE
    ====================================== */

    async function abrirDetalleMedico(
        idMedico
    ) {

        medicoSeleccionado =
            medicos.find(
                medico =>
                    medico.idMedico ===
                    idMedico
            );

        if (!medicoSeleccionado) {

            return;
        }

        ocultarMensaje(
            clinicAssignmentMessage
        );

        await actualizarClinicasMedicoSeleccionado();

        renderizarDetalleMedico();

        actualizarBotonEstado();

        abrirModal(
            doctorDetailModal
        );
    }

    /* =====================================
       RENDERIZAR DETALLE
    ====================================== */

    function renderizarDetalleMedico() {

        if (!medicoSeleccionado) {
            return;
        }

        document.getElementById(
            "doctorDetailTitle"
        ).textContent =
            `${medicoSeleccionado.nombre} ${medicoSeleccionado.apellido}`;

        document.getElementById(
            "doctorDetailContent"
        ).innerHTML = `

            <div class="doctor-detail-grid">

                <div class="doctor-detail-item">

                    <span>
                        Nombre completo
                    </span>

                    <strong>

                        ${escapeHTML(
                            medicoSeleccionado.nombre
                        )}

                        ${escapeHTML(
                            medicoSeleccionado.apellido
                        )}

                    </strong>

                </div>

                <div class="doctor-detail-item">

                    <span>
                        Especialidad
                    </span>

                    <strong>

                        ${escapeHTML(
                            medicoSeleccionado.especialidad
                        )}

                    </strong>

                </div>

                <div class="doctor-detail-item">

                    <span>
                        Correo electrónico
                    </span>

                    <strong>

                        ${escapeHTML(
                            medicoSeleccionado.correo
                        )}

                    </strong>

                </div>

                <div class="doctor-detail-item">

                    <span>
                        Teléfono
                    </span>

                    <strong>

                        ${
                            medicoSeleccionado.telefono
                                ? escapeHTML(
                                    medicoSeleccionado.telefono
                                )
                                : "No registrado"
                        }

                    </strong>

                </div>

                <div class="doctor-detail-item">

                    <span>
                        Número de colegiado
                    </span>

                    <strong>

                        ${
                            medicoSeleccionado.numeroColegiado
                                ? escapeHTML(
                                    medicoSeleccionado.numeroColegiado
                                )
                                : "No registrado"
                        }

                    </strong>

                </div>

                <div class="doctor-detail-item">

                    <span>
                        Estado
                    </span>

                    <strong>

                        ${
                            medicoSeleccionado.activo !== false
                                ? "Activo"
                                : "Inactivo"
                        }

                    </strong>

                </div>

            </div>
        `;

        mostrarClinicasAsignadas();

        llenarSelectorClinicas();
    }

    /* =====================================
       ACTUALIZAR CLÍNICAS DEL SELECCIONADO
    ====================================== */

    async function actualizarClinicasMedicoSeleccionado() {

        if (!medicoSeleccionado) {
            return;
        }

        try {

            medicoSeleccionado.clinicas =
                await apiRequest(
                    `/medicos/${medicoSeleccionado.idMedico}/clinicas`
                );

        } catch (error) {

            medicoSeleccionado.clinicas =
                [];
        }

        sincronizarMedicoSeleccionado();
    }

    /* =====================================
       MOSTRAR CLÍNICAS ASIGNADAS
    ====================================== */

    function mostrarClinicasAsignadas() {

        const clinicas =
            medicoSeleccionado
                ?.clinicas || [];

        if (!clinicas.length) {

            doctorClinicsList.innerHTML = `

                <div class="doctor-clinics-empty">

                    Este médico todavía no tiene
                    clínicas asignadas.

                </div>
            `;

            return;
        }

        doctorClinicsList.innerHTML =
            clinicas
                .map(
                    clinica => `

                        <div class="doctor-clinic-row">

                            <div class="doctor-clinic-info">

                                <strong>

                                    ${escapeHTML(
                                        clinica.nombre
                                    )}

                                </strong>

                                <span>

                                    ${escapeHTML(
                                        clinica.direccion
                                    )}

                                </span>

                            </div>

                            <button
                                type="button"
                                class="remove-clinic-button"
                                data-id="${clinica.idClinica}"
                            >
                                Quitar
                            </button>

                        </div>
                    `
                )
                .join("");

        document
            .querySelectorAll(
                ".remove-clinic-button"
            )
            .forEach(
                button => {

                    button.addEventListener(
                        "click",
                        () => {

                            quitarClinica(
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
       SELECTOR CLÍNICAS
    ====================================== */

    function llenarSelectorClinicas() {

        const asignadas =
            new Set(

                (
                    medicoSeleccionado
                        ?.clinicas ||
                    []
                )
                .map(
                    clinica =>
                        clinica.idClinica
                )
            );

        const disponibles =
            clinicasActivas.filter(
                clinica =>
                    !asignadas.has(
                        clinica.idClinica
                    )
            );

        if (!disponibles.length) {

            clinicSelect.innerHTML = `

                <option value="">

                    No hay clínicas disponibles

                </option>
            `;

            assignClinicButton.disabled =
                true;

            return;
        }

        clinicSelect.innerHTML = `

            <option value="">

                Seleccionar clínica

            </option>

            ${
                disponibles
                    .map(
                        clinica => `

                            <option
                                value="${clinica.idClinica}"
                            >

                                ${escapeHTML(
                                    clinica.nombre
                                )}

                            </option>
                        `
                    )
                    .join("")
            }
        `;

        assignClinicButton.disabled =
            false;
    }

    /* =====================================
       ASIGNAR CLÍNICA
    ====================================== */

    assignClinicButton.addEventListener(
        "click",
        async () => {

            if (!medicoSeleccionado) {
                return;
            }

            const idClinica =
                clinicSelect.value;

            if (!idClinica) {

                mostrarMensaje(
                    clinicAssignmentMessage,
                    "Selecciona una clínica.",
                    "danger"
                );

                return;
            }

            assignClinicButton.disabled =
                true;

            assignClinicButton.textContent =
                "Asignando...";

            try {

                await apiRequest(
                    `/medicos/${medicoSeleccionado.idMedico}/clinicas/${idClinica}`,
                    {
                        method: "POST"
                    }
                );

                mostrarMensaje(
                    clinicAssignmentMessage,
                    "Clínica asignada correctamente.",
                    "success"
                );

                await actualizarClinicasMedicoSeleccionado();

                renderizarDetalleMedico();

                mostrarMedicos(
                    aplicarFiltroActual()
                );

            } catch (error) {

                mostrarMensaje(
                    clinicAssignmentMessage,
                    error.message,
                    "danger"
                );

            } finally {

                assignClinicButton.textContent =
                    "Asignar";

                llenarSelectorClinicas();
            }
        }
    );

    /* =====================================
       QUITAR CLÍNICA
    ====================================== */

    async function quitarClinica(
        idClinica
    ) {

        if (!medicoSeleccionado) {
            return;
        }

        const confirmar =
            window.confirm(
                "¿Deseas retirar esta clínica del médico?"
            );

        if (!confirmar) {
            return;
        }

        try {

            await apiRequest(
                `/medicos/${medicoSeleccionado.idMedico}/clinicas/${idClinica}`,
                {
                    method: "DELETE"
                }
            );

            mostrarMensaje(
                clinicAssignmentMessage,
                "Clínica retirada correctamente.",
                "success"
            );

            await actualizarClinicasMedicoSeleccionado();

            renderizarDetalleMedico();

            mostrarMedicos(
                aplicarFiltroActual()
            );

        } catch (error) {

            mostrarMensaje(
                clinicAssignmentMessage,
                error.message,
                "danger"
            );
        }
    }

    /* =====================================
       ACTIVAR / DESACTIVAR MÉDICO
    ====================================== */

    function actualizarBotonEstado() {

        if (!medicoSeleccionado) {
            return;
        }

        const activo =
            medicoSeleccionado.activo !== false;

        if (activo) {

            toggleDoctorStatusButton.textContent =
                "Desactivar médico";

            toggleDoctorStatusButton.className =
                "danger-button";

        } else {

            toggleDoctorStatusButton.textContent =
                "Activar médico";

            toggleDoctorStatusButton.className =
                "table-action";
        }
    }

    toggleDoctorStatusButton.addEventListener(
        "click",
        async () => {

            if (!medicoSeleccionado) {
                return;
            }

            const activoActual =
                medicoSeleccionado.activo !== false;

            const nuevoEstado =
                !activoActual;

            const accion =
                activoActual
                    ? "desactivar"
                    : "activar";

            const confirmar =
                window.confirm(
                    `¿Deseas ${accion} a ${medicoSeleccionado.nombre} ${medicoSeleccionado.apellido}?`
                );

            if (!confirmar) {
                return;
            }

            try {

                await apiRequest(
                    `/medicos/${medicoSeleccionado.idMedico}/estado?activo=${nuevoEstado}`,
                    {
                        method: "PUT"
                    }
                );

                medicoSeleccionado.activo =
                    nuevoEstado;

                sincronizarMedicoSeleccionado();

                renderizarDetalleMedico();

                actualizarBotonEstado();

                mostrarMedicos(
                    aplicarFiltroActual()
                );

                mostrarMensaje(
                    clinicAssignmentMessage,
                    nuevoEstado
                        ? "Médico activado correctamente."
                        : "Médico desactivado correctamente.",
                    "success"
                );

            } catch (error) {

                mostrarMensaje(
                    clinicAssignmentMessage,
                    error.message,
                    "danger"
                );
            }
        }
    );

    /* =====================================
       ELIMINAR DEFINITIVAMENTE
    ====================================== */

    deleteDoctorButton.addEventListener(
        "click",
        async () => {

            if (!medicoSeleccionado) {
                return;
            }

            const nombreCompleto =
                `${medicoSeleccionado.nombre} ${medicoSeleccionado.apellido}`;

            const confirmar =
                window.confirm(

                    `¿ELIMINAR DEFINITIVAMENTE a ${nombreCompleto}?\n\n`
                    +
                    "También se eliminarán sus relaciones con clínicas "
                    +
                    "y los registros relacionados que el backend permita eliminar.\n\n"
                    +
                    "Esta acción NO se puede deshacer."
                );

            if (!confirmar) {
                return;
            }

            deleteDoctorButton.disabled =
                true;

            deleteDoctorButton.textContent =
                "Eliminando...";

            try {

                await apiRequest(
                    `/medicos/${medicoSeleccionado.idMedico}`,
                    {
                        method: "DELETE"
                    }
                );

                const idEliminado =
                    medicoSeleccionado.idMedico;

                medicoSeleccionado =
                    null;

                medicos =
                    medicos.filter(
                        medico =>
                            medico.idMedico !==
                            idEliminado
                    );

                cerrarModal(
                    doctorDetailModal
                );

                await cargarMedicos();

            } catch (error) {

                mostrarMensaje(
                    clinicAssignmentMessage,
                    error.message,
                    "danger"
                );

            } finally {

                deleteDoctorButton.disabled =
                    false;

                deleteDoctorButton.textContent =
                    "Eliminar definitivamente";
            }
        }
    );

    /* =====================================
       SINCRONIZAR OBJETO EN LA LISTA
    ====================================== */

    function sincronizarMedicoSeleccionado() {

        if (!medicoSeleccionado) {
            return;
        }

        const indice =
            medicos.findIndex(
                medico =>
                    medico.idMedico ===
                    medicoSeleccionado.idMedico
            );

        if (indice !== -1) {

            medicos[indice] =
                medicoSeleccionado;
        }
    }

    /* =====================================
       CERRAR DETALLE
    ====================================== */

    document.getElementById(
        "closeDoctorDetailModal"
    ).addEventListener(
        "click",
        () => {

            cerrarModal(
                doctorDetailModal
            );
        }
    );

    document.getElementById(
        "closeDoctorDetailButton"
    ).addEventListener(
        "click",
        () => {

            cerrarModal(
                doctorDetailModal
            );
        }
    );

    doctorDetailModal
        .querySelector(
            ".custom-modal-overlay"
        )
        .addEventListener(
            "click",
            () => {

                cerrarModal(
                    doctorDetailModal
                );
            }
        );

    /* =====================================
       TECLA ESCAPE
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

            if (
                doctorModal
                    .classList
                    .contains("show")
            ) {

                cerrarModal(
                    doctorModal
                );
            }

            if (
                doctorDetailModal
                    .classList
                    .contains("show")
            ) {

                cerrarModal(
                    doctorDetailModal
                );
            }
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

        const existeOtroModal =
            document.querySelector(
                ".custom-modal.show"
            );

        if (!existeOtroModal) {

            document.body.classList.remove(
                "modal-open"
            );
        }
    }

    /* =====================================
       FORMULARIO
    ====================================== */

    function limpiarFormulario() {

        doctorForm.reset();

        ocultarMensaje(
            doctorFormMessage
        );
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

        return roles[rol] || rol;
    }

    function escapeHTML(
        texto
    ) {

        if (
            texto === null ||
            texto === undefined
        ) {

            return "";
        }

        return String(texto)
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
       INICIO
    ====================================== */

    cargarMedicos();
}