console.log(
    "MediCare: historial médico por roles iniciado."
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

    iniciarHistorial();
}

/* =========================================
   INICIO
========================================= */

function iniciarHistorial() {

    const usuario =
        JSON.parse(
            usuarioGuardado
        );

    const esAdministrador =
        usuario.rol ===
        "ADMINISTRADOR";

    const esRecepcionista =
        usuario.rol ===
        "RECEPCIONISTA";

    const esMedico =
        usuario.rol ===
        "MEDICO";

    const esPaciente =
        usuario.rol ===
        "PACIENTE";

    let pacientes = [];

    let historialActual =
        null;

    /* =====================================
       ELEMENTOS
    ====================================== */

    const selectorCard =
        document.getElementById(
            "historySelectorCard"
        );

    const selectorLabel =
        document.getElementById(
            "historySelectorLabel"
        );

    const selectorTitle =
        document.getElementById(
            "historySelectorTitle"
        );

    const selectorDescription =
        document.getElementById(
            "historySelectorDescription"
        );

    const patientLabel =
        document.getElementById(
            "historyPatientLabel"
        );

    const patientSelect =
        document.getElementById(
            "historyPatient"
        );

    const historyPageTitle =
        document.getElementById(
            "historyPageTitle"
        );

    const historyPageDescription =
        document.getElementById(
            "historyPageDescription"
        );

    const historyTopbarTitle =
        document.getElementById(
            "historyTopbarTitle"
        );

    const historyBreadcrumb =
        document.getElementById(
            "historyBreadcrumb"
        );

    const historyEmptyState =
        document.getElementById(
            "historyEmptyState"
        );

    const historyContent =
        document.getElementById(
            "historyContent"
        );

    const historyMessage =
        document.getElementById(
            "historyMessage"
        );

    const patientProfileCard =
        document.getElementById(
            "patientProfileCard"
        );

    const consultationsContainer =
        document.getElementById(
            "consultationsContainer"
        );

    const followupsContainer =
        document.getElementById(
            "followupsContainer"
        );

    /* =====================================
       USUARIO SUPERIOR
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
       CONFIGURAR INTERFAZ SEGÚN ROL
    ====================================== */

    configurarVistaPorRol();

    function configurarVistaPorRol() {

        /* =================================
           PACIENTE
        ================================= */

        if (esPaciente) {

            selectorCard.classList.add(
                "d-none"
            );

            historyTopbarTitle.textContent =
                "Mi historial médico";

            historyBreadcrumb.textContent =
                "MediCare / Mi historial";

            historyPageTitle.textContent =
                "Mi expediente clínico";

            historyPageDescription.textContent =
                "Consulta tus atenciones, diagnósticos, medicamentos y seguimientos médicos.";

            mostrarCarga(
                "Cargando tu expediente médico..."
            );

            return;
        }

        /* =================================
           MÉDICO
        ================================= */

        if (esMedico) {

            selectorCard.classList.remove(
                "d-none"
            );

            historyTopbarTitle.textContent =
                "Historial médico";

            historyPageTitle.textContent =
                "Expedientes de pacientes atendidos";

            historyPageDescription.textContent =
                "Consulta el historial de pacientes que ya han sido atendidos por ti.";

            selectorLabel.textContent =
                "PACIENTES ATENDIDOS";

            selectorTitle.textContent =
                "Selecciona un paciente";

            selectorDescription.textContent =
                "Solo aparecen pacientes con una consulta médica registrada contigo.";

            patientLabel.textContent =
                "Paciente atendido";

            mostrarEstadoInicial();

            return;
        }

        /* =================================
           ADMINISTRADOR / RECEPCIONISTA
        ================================= */

        selectorCard.classList.remove(
            "d-none"
        );

        historyTopbarTitle.textContent =
            "Historial médico";

        historyPageTitle.textContent =
            "Consulta de historial";

        historyPageDescription.textContent =
            "Consulta las atenciones, diagnósticos, medicamentos y seguimientos de cada paciente.";

        selectorLabel.textContent =
            "PACIENTE";

        selectorTitle.textContent =
            "Selecciona un paciente";

        selectorDescription.textContent =
            "El historial se cargará automáticamente.";

        patientLabel.textContent =
            "Paciente registrado";

        mostrarEstadoInicial();
    }

    /* =====================================
       ARRANQUE SEGÚN ROL
    ====================================== */

    async function cargarInicio() {

        ocultarMensaje();

        if (esPaciente) {

            await cargarMiHistorial();

            return;
        }

        if (esMedico) {

            await cargarPacientesAtendidos();

            return;
        }

        if (
            esAdministrador
            ||
            esRecepcionista
        ) {

            await cargarPacientesGenerales();

            return;
        }

        mostrarError(
            "Tu rol no tiene acceso al historial médico."
        );
    }

    /* =====================================
       PACIENTE — MI HISTORIAL
    ====================================== */

    async function cargarMiHistorial() {

        historialActual =
            null;

        historyContent.classList.add(
            "d-none"
        );

        mostrarCarga(
            "Cargando tu expediente médico..."
        );

        try {

            historialActual =
                await apiRequest(
                    "/historial/mi-historial"
                );

            renderizarHistorial();

        } catch (error) {

            historialActual =
                null;

            mostrarEstadoPacienteSinDatos();

            mostrarError(
                error.message
            );
        }
    }

    /* =====================================
       ADMIN / RECEPCIÓN
       TODOS LOS PACIENTES
    ====================================== */

    async function cargarPacientesGenerales() {

        patientSelect.disabled =
            true;

        patientSelect.innerHTML = `

            <option value="">
                Cargando pacientes...
            </option>
        `;

        try {

            pacientes =
                await apiRequest(
                    "/pacientes"
                );

            llenarSelectorPacientes();

        } catch (error) {

            pacientes = [];

            llenarSelectorPacientes();

            mostrarError(
                error.message
            );
        }
    }

    /* =====================================
       MÉDICO
       SOLO PACIENTES ATENDIDOS
    ====================================== */

    async function cargarPacientesAtendidos() {

        patientSelect.disabled =
            true;

        patientSelect.innerHTML = `

            <option value="">
                Cargando pacientes atendidos...
            </option>
        `;

        try {

            pacientes =
                await apiRequest(
                    "/historial/mis-pacientes-atendidos"
                );

            llenarSelectorPacientes();

        } catch (error) {

            pacientes = [];

            llenarSelectorPacientes();

            mostrarError(
                error.message
            );
        }
    }

    /* =====================================
       SELECTOR
    ====================================== */

    function llenarSelectorPacientes() {

        if (!pacientes.length) {

            patientSelect.innerHTML = `

                <option value="">

                    ${
                        esMedico
                            ? "No tienes pacientes atendidos"
                            : "No hay pacientes registrados"
                    }

                </option>
            `;

            patientSelect.disabled =
                true;

            if (esMedico) {

                mostrarEstadoSinPacientesMedico();
            }

            return;
        }

        const ordenados =
            [...pacientes]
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

        patientSelect.disabled =
            false;

        patientSelect.innerHTML = `

            <option value="">
                Seleccionar paciente
            </option>

            ${
                ordenados
                    .map(
                        paciente => `

                            <option
                                value="${paciente.idPaciente}"
                            >

                                ${escapeHTML(
                                    paciente.codigoPaciente
                                )}

                                -

                                ${escapeHTML(
                                    paciente.nombre
                                )}

                                ${escapeHTML(
                                    paciente.apellido
                                )}

                            </option>
                        `
                    )
                    .join("")
            }
        `;
    }

    /* =====================================
       CAMBIO DE PACIENTE
    ====================================== */

    patientSelect.addEventListener(
        "change",
        async () => {

            const idPaciente =
                Number(
                    patientSelect.value
                );

            ocultarMensaje();

            if (!idPaciente) {

                historialActual =
                    null;

                mostrarEstadoInicial();

                return;
            }

            await cargarHistorial(
                idPaciente
            );
        }
    );

    /* =====================================
       CARGAR HISTORIAL SELECCIONADO
    ====================================== */

    async function cargarHistorial(
        idPaciente
    ) {

        historialActual =
            null;

        historyContent.classList.add(
            "d-none"
        );

        mostrarCarga(
            "Cargando expediente médico..."
        );

        try {

            historialActual =
                await apiRequest(
                    `/historial/paciente/${idPaciente}`
                );

            renderizarHistorial();

        } catch (error) {

            historialActual =
                null;

            mostrarEstadoInicial();

            mostrarError(
                error.message
            );
        }
    }

    /* =====================================
       RENDER GENERAL
    ====================================== */

    function renderizarHistorial() {

        if (!historialActual) {

            return;
        }

        historyEmptyState.classList.add(
            "d-none"
        );

        historyContent.classList.remove(
            "d-none"
        );

        ocultarMensaje();

        renderizarPerfil();

        renderizarResumen();

        renderizarConsultas();

        renderizarSeguimientos();
    }

    /* =====================================
       PERFIL
    ====================================== */

    function renderizarPerfil() {

        patientProfileCard.innerHTML = `

            <div class="history-profile-header">

                <div class="history-profile-identity">

                    <div class="history-profile-avatar">

                        ${obtenerInicialesNombreCompleto(
                            historialActual.nombrePaciente
                        )}

                    </div>

                    <div>

                        <span class="section-label">

                            ${
                                esPaciente
                                    ? "MI EXPEDIENTE"
                                    : "PACIENTE"
                            }

                        </span>

                        <h2>

                            ${escapeHTML(
                                historialActual.nombrePaciente
                            )}

                        </h2>

                        <span class="history-patient-code">

                            ${escapeHTML(
                                historialActual.codigoPaciente
                            )}

                        </span>

                    </div>

                </div>

                <span class="status-badge status-active">
                    Expediente activo
                </span>

            </div>

            <div class="history-profile-information">

                <div class="history-profile-field">

                    <span>
                        Correo electrónico
                    </span>

                    <strong>

                        ${
                            historialActual.correo
                                ? escapeHTML(
                                    historialActual.correo
                                )
                                : "No registrado"
                        }

                    </strong>

                </div>

                <div class="history-profile-field">

                    <span>
                        Teléfono
                    </span>

                    <strong>

                        ${
                            historialActual.telefono
                                ? escapeHTML(
                                    historialActual.telefono
                                )
                                : "No registrado"
                        }

                    </strong>

                </div>

                <div class="history-profile-field">

                    <span>
                        Fecha de nacimiento
                    </span>

                    <strong>

                        ${formatearFecha(
                            historialActual.fechaNacimiento
                        )}

                    </strong>

                </div>

                <div class="history-profile-field">

                    <span>
                        Código de paciente
                    </span>

                    <strong>

                        ${escapeHTML(
                            historialActual.codigoPaciente
                        )}

                    </strong>

                </div>

            </div>
        `;
    }

    /* =====================================
       RESUMEN
    ====================================== */

    function renderizarResumen() {

        const consultas =
            historialActual.consultas ||
            [];

        const seguimientos =
            historialActual.seguimientos ||
            [];

        const medicamentos =
            consultas.reduce(
                (
                    total,
                    consulta
                ) => {

                    return (
                        total
                        +
                        (
                            consulta
                                .medicamentos
                                ?.length
                            ||
                            0
                        )
                    );
                },
                0
            );

        document.getElementById(
            "historyConsultationCount"
        ).textContent =
            consultas.length;

        document.getElementById(
            "historyFollowupCount"
        ).textContent =
            seguimientos.length;

        document.getElementById(
            "historyMedicationCount"
        ).textContent =
            medicamentos;
    }

    /* =====================================
       CONSULTAS
    ====================================== */

    function renderizarConsultas() {

        const consultas =
            historialActual.consultas ||
            [];

        if (!consultas.length) {

            consultationsContainer.innerHTML = `

                <div class="history-no-records">

                    ${
                        esPaciente
                            ? "Todavía no tienes consultas médicas registradas."
                            : "Este paciente todavía no tiene consultas médicas registradas."
                    }

                </div>
            `;

            return;
        }

        const ordenadas =
            [...consultas]
                .sort(
                    (
                        a,
                        b
                    ) => {

                        const fechaA =
                            `${a.fechaCita || ""} ${a.horaCita || ""}`;

                        const fechaB =
                            `${b.fechaCita || ""} ${b.horaCita || ""}`;

                        return fechaB.localeCompare(
                            fechaA
                        );
                    }
                );

        consultationsContainer.innerHTML =
            ordenadas
                .map(
                    consulta => {

                        const medicamentos =
                            consulta.medicamentos ||
                            [];

                        return `

                            <article class="history-consultation">

                                <div class="history-timeline-marker">

                                    <div class="history-marker-point">
                                    </div>

                                </div>

                                <div class="history-consultation-card">

                                    <div class="history-consultation-header">

                                        <div>

                                            <span class="history-date">

                                                ${formatearFecha(
                                                    consulta.fechaCita
                                                )}

                                                ·

                                                ${formatearHora(
                                                    consulta.horaCita
                                                )}

                                            </span>

                                            <h4>
                                                Consulta médica
                                            </h4>

                                            <span class="history-appointment-code">

                                                ${
                                                    consulta.codigoCita
                                                        ? escapeHTML(
                                                            consulta.codigoCita
                                                        )
                                                        : ""
                                                }

                                            </span>

                                        </div>

                                        <div class="history-medical-provider">

                                            <strong>

                                                ${escapeHTML(
                                                    consulta.medico ||
                                                    "Médico no disponible"
                                                )}

                                            </strong>

                                            <span>

                                                ${escapeHTML(
                                                    consulta.especialidad ||
                                                    ""
                                                )}

                                            </span>

                                        </div>

                                    </div>

                                    <div class="history-clinic-row">

                                        <div>

                                            <span>
                                                Clínica
                                            </span>

                                            <strong>

                                                ${
                                                    consulta.clinica
                                                        ? escapeHTML(
                                                            consulta.clinica
                                                        )
                                                        : "No registrada"
                                                }

                                            </strong>

                                            ${
                                                consulta.direccionClinica
                                                    ? `

                                                        <small>

                                                            ${escapeHTML(
                                                                consulta.direccionClinica
                                                            )}

                                                        </small>
                                                    `
                                                    : ""
                                            }

                                        </div>

                                    </div>

                                    <div class="history-clinical-grid">

                                        <div class="history-clinical-box">

                                            <span>
                                                Diagnóstico
                                            </span>

                                            <p>

                                                ${
                                                    consulta.diagnostico
                                                        ? escapeHTML(
                                                            consulta.diagnostico
                                                        )
                                                        : "Sin diagnóstico registrado."
                                                }

                                            </p>

                                        </div>

                                        <div class="history-clinical-box">

                                            <span>
                                                Observaciones
                                            </span>

                                            <p>

                                                ${
                                                    consulta.observaciones
                                                        ? escapeHTML(
                                                            consulta.observaciones
                                                        )
                                                        : "Sin observaciones registradas."
                                                }

                                            </p>

                                        </div>

                                    </div>

                                    <div class="history-medication-section">

                                        <span class="section-label">
                                            MEDICAMENTOS
                                        </span>

                                        ${
                                            medicamentos.length
                                                ? renderizarMedicamentos(
                                                    medicamentos
                                                )
                                                : `

                                                    <div class="history-no-medications">

                                                        No se indicaron
                                                        medicamentos en esta consulta.

                                                    </div>
                                                `
                                        }

                                    </div>

                                </div>

                            </article>
                        `;
                    }
                )
                .join("");
    }

    /* =====================================
       MEDICAMENTOS
    ====================================== */

    function renderizarMedicamentos(
        medicamentos
    ) {

        return `

            <div class="history-medications-table">

                <div class="history-medications-header">

                    <span>
                        Medicamento
                    </span>

                    <span>
                        Dosis
                    </span>

                    <span>
                        Frecuencia
                    </span>

                    <span>
                        Duración
                    </span>

                    <span>
                        Cantidad
                    </span>

                </div>

                ${
                    medicamentos
                        .map(
                            medicamento => `

                                <div class="history-medication-row">

                                    <div>

                                        <strong>

                                            ${escapeHTML(
                                                medicamento.nombre ||
                                                "Medicamento"
                                            )}

                                        </strong>

                                        <small>

                                            ${escapeHTML(
                                                medicamento.unidadMedida ||
                                                ""
                                            )}

                                        </small>

                                    </div>

                                    <span>

                                        ${escapeHTML(
                                            medicamento.dosis ||
                                            "—"
                                        )}

                                    </span>

                                    <span>

                                        ${escapeHTML(
                                            medicamento.frecuencia ||
                                            "—"
                                        )}

                                    </span>

                                    <span>

                                        ${escapeHTML(
                                            medicamento.duracion ||
                                            "—"
                                        )}

                                    </span>

                                    <span>

                                        ${
                                            medicamento.cantidad ??
                                            "—"
                                        }

                                    </span>

                                </div>
                            `
                        )
                        .join("")
                }

            </div>
        `;
    }

    /* =====================================
       SEGUIMIENTOS
    ====================================== */

    function renderizarSeguimientos() {

        const seguimientos =
            historialActual.seguimientos ||
            [];

        if (!seguimientos.length) {

            followupsContainer.innerHTML = `

                <div
                    class="history-no-records"
                    style="grid-column:1/-1;"
                >

                    ${
                        esPaciente
                            ? "Todavía no tienes seguimientos médicos registrados."
                            : "Este paciente todavía no tiene seguimientos registrados."
                    }

                </div>
            `;

            return;
        }

        const ordenados =
            [...seguimientos]
                .sort(
                    (
                        a,
                        b
                    ) => {

                        return `${b.fecha || ""} ${b.hora || ""}`
                            .localeCompare(
                                `${a.fecha || ""} ${a.hora || ""}`
                            );
                    }
                );

        followupsContainer.innerHTML =
            ordenados
                .map(
                    seguimiento => `

                        <article class="followup-card">

                            <div class="followup-card-header">

                                <span
                                    class="
                                        followup-status
                                        followup-${String(
                                            seguimiento.estado ||
                                            ""
                                        ).toLowerCase()}
                                    "
                                >

                                    ${formatearEstadoSeguimiento(
                                        seguimiento.estado
                                    )}

                                </span>

                                <span class="followup-date">

                                    ${formatearFecha(
                                        seguimiento.fecha
                                    )}

                                </span>

                            </div>

                            <h4>

                                ${escapeHTML(
                                    seguimiento.medico ||
                                    "Médico"
                                )}

                            </h4>

                            <span class="followup-time">

                                Hora:

                                ${formatearHora(
                                    seguimiento.hora
                                )}

                            </span>

                            <div class="followup-observation">

                                <span>
                                    Observaciones
                                </span>

                                <p>

                                    ${
                                        seguimiento.observaciones
                                            ? escapeHTML(
                                                seguimiento.observaciones
                                            )
                                            : "Sin observaciones registradas."
                                    }

                                </p>

                            </div>

                        </article>
                    `
                )
                .join("");
    }

    /* =====================================
       CARGA
    ====================================== */

    function mostrarCarga(
        mensaje
    ) {

        historyContent.classList.add(
            "d-none"
        );

        historyEmptyState.classList.remove(
            "d-none"
        );

        historyEmptyState.innerHTML = `

            <div class="history-loading">

                ${escapeHTML(
                    mensaje
                )}

            </div>
        `;
    }

    /* =====================================
       ESTADO INICIAL
    ====================================== */

    function mostrarEstadoInicial() {

        historyContent.classList.add(
            "d-none"
        );

        historyEmptyState.classList.remove(
            "d-none"
        );

        let titulo =
            "Selecciona un paciente";

        let descripcion =
            "Aquí aparecerá su expediente clínico completo.";

        if (esMedico) {

            titulo =
                "Selecciona un paciente atendido";

            descripcion =
                "Aquí aparecerá el expediente clínico del paciente seleccionado.";
        }

        historyEmptyState.innerHTML = `

            <div class="history-empty-symbol">
                HI
            </div>

            <h3>

                ${escapeHTML(
                    titulo
                )}

            </h3>

            <p>

                ${escapeHTML(
                    descripcion
                )}

            </p>
        `;
    }

    /* =====================================
       MÉDICO SIN PACIENTES
    ====================================== */

    function mostrarEstadoSinPacientesMedico() {

        historyContent.classList.add(
            "d-none"
        );

        historyEmptyState.classList.remove(
            "d-none"
        );

        historyEmptyState.innerHTML = `

            <div class="history-empty-symbol">
                HI
            </div>

            <h3>
                Sin pacientes atendidos
            </h3>

            <p>
                Cuando registres consultas médicas,
                los pacientes atendidos aparecerán aquí.
            </p>
        `;
    }

    /* =====================================
       PACIENTE SIN HISTORIAL
    ====================================== */

    function mostrarEstadoPacienteSinDatos() {

        historyContent.classList.add(
            "d-none"
        );

        historyEmptyState.classList.remove(
            "d-none"
        );

        historyEmptyState.innerHTML = `

            <div class="history-empty-symbol">
                HI
            </div>

            <h3>
                No fue posible cargar tu expediente
            </h3>

            <p>
                Intenta nuevamente o comunícate
                con la administración del sistema.
            </p>
        `;
    }

    /* =====================================
       MENSAJES
    ====================================== */

    function mostrarError(
        mensaje
    ) {

        historyMessage.textContent =
            mensaje;

        historyMessage.className =
            "alert alert-danger";
    }

    function ocultarMensaje() {

        historyMessage.textContent =
            "";

        historyMessage.className =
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

    function obtenerInicialesNombreCompleto(
        nombreCompleto
    ) {

        if (!nombreCompleto) {

            return "PA";
        }

        const partes =
            nombreCompleto
                .trim()
                .split(/\s+/);

        if (
            partes.length ===
            1
        ) {

            return partes[0]
                .substring(
                    0,
                    2
                )
                .toUpperCase();
        }

        return (
            partes[0].charAt(0)
            +
            partes[
                partes.length - 1
            ].charAt(0)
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

    function formatearFecha(
        fecha
    ) {

        if (!fecha) {

            return "No registrada";
        }

        const partes =
            String(
                fecha
            ).split("-");

        if (
            partes.length !==
            3
        ) {

            return fecha;
        }

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    function formatearHora(
        hora
    ) {

        if (!hora) {

            return "—";
        }

        return String(
            hora
        ).substring(
            0,
            5
        );
    }

    function formatearEstadoSeguimiento(
        estado
    ) {

        const estados = {

            PROGRAMADO:
                "Programado",

            PENDIENTE:
                "Pendiente",

            COMPLETADO:
                "Completado",

            CANCELADO:
                "Cancelado"
        };

        return estados[estado]
            ||
            estado
            ||
            "Sin estado";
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
       INICIAR
    ====================================== */

    cargarInicio();
}