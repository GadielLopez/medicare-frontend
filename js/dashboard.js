console.log(
    "MediCare: Dashboard personalizado iniciado."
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

    iniciarDashboard();
}

/* =========================================
   INICIO
========================================= */

function iniciarDashboard() {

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

    /* =====================================
       ELEMENTOS
    ====================================== */

    const dashboardStats =
        document.getElementById(
            "dashboardStats"
        );

    const citasContainer =
        document.getElementById(
            "citasContainer"
        );

    const quickActions =
        document.getElementById(
            "dashboardQuickActions"
        );

    const extraCard =
        document.getElementById(
            "dashboardExtraCard"
        );

    const dashboardMessage =
        document.getElementById(
            "dashboardMessage"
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

    document.getElementById(
        "welcomeText"
    ).textContent =
        `Bienvenido, ${usuario.nombre}`;

    document.getElementById(
        "dashboardRoleBadge"
    ).textContent =
        formatearRol(
            usuario.rol
        );

    /* =====================================
       CONFIGURAR PANEL
    ====================================== */

    configurarInterfaz();

    cargarDashboard();

    /* =====================================
       CONFIGURACIÓN VISUAL POR ROL
    ====================================== */

    function configurarInterfaz() {

        const description =
            document.getElementById(
                "welcomeDescription"
            );

        const sectionLabel =
            document.getElementById(
                "dashboardSectionLabel"
            );

        const appointmentsTitle =
            document.getElementById(
                "appointmentsSectionTitle"
            );

        const appointmentsLabel =
            document.getElementById(
                "appointmentsSectionLabel"
            );

        const viewAppointments =
            document.getElementById(
                "viewAppointmentsButton"
            );

        /* =================================
           ADMINISTRADOR
        ================================= */

        if (esAdministrador) {

            sectionLabel.textContent =
                "PANEL ADMINISTRATIVO";

            description.textContent =
                "Supervisa la actividad general, usuarios, pacientes, médicos y agenda del sistema.";

            appointmentsLabel.textContent =
                "AGENDA GENERAL";

            appointmentsTitle.textContent =
                "Próximas citas";

            viewAppointments.textContent =
                "Ver agenda";

            crearAccesosRapidos([
                {
                    codigo: "PA",
                    titulo: "Pacientes",
                    descripcion: "Administrar pacientes",
                    href: "pacientes.html"
                },
                {
                    codigo: "CI",
                    titulo: "Citas",
                    descripcion: "Administrar agenda",
                    href: "citas.html"
                },
                {
                    codigo: "US",
                    titulo: "Usuarios",
                    descripcion: "Gestionar cuentas",
                    href: "usuarios.html"
                },
                {
                    codigo: "RE",
                    titulo: "Reportes",
                    descripcion: "Consultar reportes",
                    href: "reportes.html"
                }
            ]);

            return;
        }

        /* =================================
           RECEPCIONISTA
        ================================= */

        if (esRecepcionista) {

            sectionLabel.textContent =
                "OPERACIÓN DEL DÍA";

            description.textContent =
                "Gestiona pacientes, citas, médicos y reportes desde un solo lugar.";

            appointmentsLabel.textContent =
                "AGENDA";

            appointmentsTitle.textContent =
                "Próximas citas";

            viewAppointments.textContent =
                "Gestionar citas";

            crearAccesosRapidos([
                {
                    codigo: "PA",
                    titulo: "Pacientes",
                    descripcion: "Registrar paciente",
                    href: "pacientes.html"
                },
                {
                    codigo: "CI",
                    titulo: "Citas",
                    descripcion: "Programar cita",
                    href: "citas.html"
                },
                {
                    codigo: "HI",
                    titulo: "Historial",
                    descripcion: "Consultar expediente",
                    href: "historial.html"
                },
                {
                    codigo: "RE",
                    titulo: "Reportes",
                    descripcion: "Generar reportes",
                    href: "reportes.html"
                }
            ]);

            return;
        }

        /* =================================
           MÉDICO
        ================================= */

        if (esMedico) {

            sectionLabel.textContent =
                "PANEL MÉDICO";

            description.textContent =
                "Consulta tu agenda, pacientes atendidos y herramientas de atención médica.";

            appointmentsLabel.textContent =
                "MI AGENDA";

            appointmentsTitle.textContent =
                "Próximos pacientes";

            viewAppointments.textContent =
                "Ver mi agenda";

            crearAccesosRapidos([
                {
                    codigo: "CO",
                    titulo: "Consultas",
                    descripcion: "Atención médica",
                    href: "consultas.html"
                },
                {
                    codigo: "SE",
                    titulo: "Seguimientos",
                    descripcion: "Control de pacientes",
                    href: "seguimientos.html"
                },
                {
                    codigo: "HI",
                    titulo: "Historial",
                    descripcion: "Pacientes atendidos",
                    href: "historial.html"
                },
                {
                    codigo: "MD",
                    titulo: "Medicamentos",
                    descripcion: "Consultar inventario",
                    href: "medicamentos.html"
                }
            ]);

            return;
        }

        /* =================================
           PACIENTE
        ================================= */

        if (esPaciente) {

            sectionLabel.textContent =
                "PORTAL DEL PACIENTE";

            description.textContent =
                "Consulta tus próximas citas y la información de tu expediente médico.";

            appointmentsLabel.textContent =
                "MIS CITAS";

            appointmentsTitle.textContent =
                "Próximas citas médicas";

            viewAppointments.textContent =
                "Ver mis citas";

            crearAccesosRapidos([
                {
                    codigo: "CI",
                    titulo: "Mis citas",
                    descripcion: "Consultar agenda",
                    href: "citas.html"
                },
                {
                    codigo: "HI",
                    titulo: "Mi historial",
                    descripcion: "Ver expediente",
                    href: "historial.html"
                }
            ]);
        }
    }

    /* =====================================
       CARGAR DASHBOARD SEGÚN ROL
    ====================================== */

    async function cargarDashboard() {

        ocultarMensaje();

        if (esAdministrador) {

            await cargarDashboardAdministrador();

            return;
        }

        if (esRecepcionista) {

            await cargarDashboardRecepcionista();

            return;
        }

        if (esMedico) {

            await cargarDashboardMedico();

            return;
        }

        if (esPaciente) {

            await cargarDashboardPaciente();

            return;
        }

        mostrarError(
            "El rol del usuario no tiene un Dashboard configurado."
        );
    }

    /* =====================================
       ADMINISTRADOR
    ====================================== */

    async function cargarDashboardAdministrador() {

        const resultados =
            await Promise.allSettled([

                apiRequest(
                    "/pacientes"
                ),

                apiRequest(
                    "/medicos"
                ),

                apiRequest(
                    "/clinicas/activas"
                ),

                apiRequest(
                    "/citas"
                )
            ]);

        const pacientes =
            obtenerResultado(
                resultados[0]
            );

        const medicos =
            obtenerResultado(
                resultados[1]
            );

        const clinicas =
            obtenerResultado(
                resultados[2]
            );

        const citas =
            obtenerResultado(
                resultados[3]
            );

        renderizarEstadisticas([
            {
                codigo: "PA",
                etiqueta: "Pacientes",
                valor: pacientes.length
            },
            {
                codigo: "ME",
                etiqueta: "Médicos",
                valor: medicos.length
            },
            {
                codigo: "CL",
                etiqueta: "Clínicas activas",
                valor: clinicas.length
            },
            {
                codigo: "CI",
                etiqueta: "Citas registradas",
                valor: citas.length
            }
        ]);

        mostrarCitas(
            obtenerCitasProximas(
                citas
            ),
            "ADMINISTRADOR"
        );

        const citasHoy =
            citas.filter(
                cita =>
                    cita.fecha ===
                    obtenerFechaActual()
            );

        const pendientes =
            citas.filter(
                cita =>
                    cita.estado ===
                        "PROGRAMADA"
                    ||
                    cita.estado ===
                        "CONFIRMADA"
            );

        extraCard.innerHTML = `

            <div class="content-card-header">

                <div>

                    <span class="section-label">
                        RESUMEN
                    </span>

                    <h3>
                        Estado operativo
                    </h3>

                </div>

            </div>

            <div class="dashboard-mini-stats">

                <div>

                    <span>
                        Citas de hoy
                    </span>

                    <strong>
                        ${citasHoy.length}
                    </strong>

                </div>

                <div>

                    <span>
                        Citas pendientes
                    </span>

                    <strong>
                        ${pendientes.length}
                    </strong>

                </div>

                <div>

                    <span>
                        Usuarios clínicos
                    </span>

                    <strong>
                        ${pacientes.length + medicos.length}
                    </strong>

                </div>

            </div>
        `;
    }

    /* =====================================
       RECEPCIONISTA
    ====================================== */

    async function cargarDashboardRecepcionista() {

        const resultados =
            await Promise.allSettled([

                apiRequest(
                    "/pacientes"
                ),

                apiRequest(
                    "/medicos/activos"
                ),

                apiRequest(
                    "/citas"
                )
            ]);

        const pacientes =
            obtenerResultado(
                resultados[0]
            );

        const medicos =
            obtenerResultado(
                resultados[1]
            );

        const citas =
            obtenerResultado(
                resultados[2]
            );

        const hoy =
            obtenerFechaActual();

        const citasHoy =
            citas.filter(
                cita =>
                    cita.fecha ===
                    hoy
            );

        const pendientes =
            obtenerCitasProximas(
                citas
            );

        renderizarEstadisticas([
            {
                codigo: "CI",
                etiqueta: "Citas de hoy",
                valor: citasHoy.length
            },
            {
                codigo: "PR",
                etiqueta: "Próximas citas",
                valor: pendientes.length
            },
            {
                codigo: "PA",
                etiqueta: "Pacientes",
                valor: pacientes.length
            },
            {
                codigo: "ME",
                etiqueta: "Médicos activos",
                valor: medicos.length
            }
        ]);

        mostrarCitas(
            pendientes,
            "RECEPCIONISTA"
        );

        const programadas =
            citasHoy.filter(
                cita =>
                    cita.estado ===
                    "PROGRAMADA"
            ).length;

        const confirmadas =
            citasHoy.filter(
                cita =>
                    cita.estado ===
                    "CONFIRMADA"
            ).length;

        const atendidas =
            citasHoy.filter(
                cita =>
                    cita.estado ===
                    "ATENDIDA"
            ).length;

        extraCard.innerHTML = `

            <div class="content-card-header">

                <div>

                    <span class="section-label">
                        HOY
                    </span>

                    <h3>
                        Estado de agenda
                    </h3>

                </div>

            </div>

            <div class="dashboard-mini-stats">

                <div>

                    <span>
                        Programadas
                    </span>

                    <strong>
                        ${programadas}
                    </strong>

                </div>

                <div>

                    <span>
                        Confirmadas
                    </span>

                    <strong>
                        ${confirmadas}
                    </strong>

                </div>

                <div>

                    <span>
                        Atendidas
                    </span>

                    <strong>
                        ${atendidas}
                    </strong>

                </div>

            </div>
        `;
    }

    /* =====================================
       MÉDICO
    ====================================== */

    async function cargarDashboardMedico() {

        const resultados =
            await Promise.allSettled([

                apiRequest(
                    "/citas/mis-citas"
                ),

                apiRequest(
                    "/historial/mis-pacientes-atendidos"
                )
            ]);

        const citas =
            obtenerResultado(
                resultados[0]
            );

        const pacientesAtendidos =
            obtenerResultado(
                resultados[1]
            );

        const hoy =
            obtenerFechaActual();

        const citasHoy =
            citas.filter(
                cita =>
                    cita.fecha ===
                    hoy
            );

        const pendientes =
            citas.filter(
                cita =>
                    cita.estado ===
                        "PROGRAMADA"
                    ||
                    cita.estado ===
                        "CONFIRMADA"
            );

        const confirmadas =
            citas.filter(
                cita =>
                    cita.estado ===
                    "CONFIRMADA"
            );

        const atendidas =
            citas.filter(
                cita =>
                    cita.estado ===
                    "ATENDIDA"
            );

        renderizarEstadisticas([
            {
                codigo: "HO",
                etiqueta: "Citas de hoy",
                valor: citasHoy.length
            },
            {
                codigo: "PE",
                etiqueta: "Pendientes",
                valor: pendientes.length
            },
            {
                codigo: "AT",
                etiqueta: "Atendidas",
                valor: atendidas.length
            },
            {
                codigo: "PA",
                etiqueta: "Pacientes atendidos",
                valor: pacientesAtendidos.length
            }
        ]);

        mostrarCitas(
            obtenerCitasProximas(
                citas
            ),
            "MEDICO"
        );

        const proxima =
            obtenerCitasProximas(
                citas
            )[0];

        extraCard.innerHTML = `

            <div class="content-card-header">

                <div>

                    <span class="section-label">
                        ATENCIÓN
                    </span>

                    <h3>
                        Próxima atención
                    </h3>

                </div>

            </div>

            ${
                proxima
                    ? `

                        <div class="dashboard-next-appointment">

                            <span>
                                Paciente
                            </span>

                            <strong>

                                ${escapeHTML(
                                    proxima.nombrePaciente
                                )}

                            </strong>

                            <div>

                                ${formatearFecha(
                                    proxima.fecha
                                )}

                                ·

                                ${formatearHora(
                                    proxima.hora
                                )}

                            </div>

                            <small>

                                ${
                                    proxima.nombreClinica
                                        ? escapeHTML(
                                            proxima.nombreClinica
                                        )
                                        : "Sin clínica registrada"
                                }

                            </small>

                        </div>
                    `
                    : `

                        <div class="dashboard-empty-small">

                            No tienes próximas citas
                            programadas.

                        </div>
                    `
            }

            ${
                confirmadas.length
                    ? `

                        <div class="dashboard-info-note">

                            Tienes

                            <strong>
                                ${confirmadas.length}
                            </strong>

                            cita(s) confirmada(s)
                            pendientes de atención.

                        </div>
                    `
                    : ""
            }
        `;
    }

    /* =====================================
       PACIENTE
    ====================================== */

    async function cargarDashboardPaciente() {

        const resultados =
            await Promise.allSettled([

                apiRequest(
                    "/citas/mis-citas"
                ),

                apiRequest(
                    "/historial/mi-historial"
                )
            ]);

        const citas =
            obtenerResultado(
                resultados[0]
            );

        const historial =
            resultados[1].status ===
                "fulfilled"
                ? resultados[1].value
                : null;

        const proximas =
            obtenerCitasProximas(
                citas
            );

        const consultas =
            historial?.consultas ||
            [];

        const seguimientos =
            historial?.seguimientos ||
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

        renderizarEstadisticas([
            {
                codigo: "CI",
                etiqueta: "Próximas citas",
                valor: proximas.length
            },
            {
                codigo: "CO",
                etiqueta: "Consultas",
                valor: consultas.length
            },
            {
                codigo: "SE",
                etiqueta: "Seguimientos",
                valor: seguimientos.length
            },
            {
                codigo: "MD",
                etiqueta: "Medicamentos indicados",
                valor: medicamentos
            }
        ]);

        mostrarCitas(
            proximas,
            "PACIENTE"
        );

        renderizarResumenPaciente(
            historial
        );
    }

    /* =====================================
       RESUMEN PACIENTE
    ====================================== */

    function renderizarResumenPaciente(
        historial
    ) {

        if (
            !historial
            ||
            !historial.consultas
            ||
            !historial.consultas.length
        ) {

            extraCard.innerHTML = `

                <div class="content-card-header">

                    <div>

                        <span class="section-label">
                            MI SALUD
                        </span>

                        <h3>
                            Última atención
                        </h3>

                    </div>

                </div>

                <div class="dashboard-empty-small">

                    Todavía no tienes consultas
                    médicas registradas.

                </div>
            `;

            return;
        }

        const consultas =
            [...historial.consultas]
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

        const ultima =
            consultas[0];

        extraCard.innerHTML = `

            <div class="content-card-header">

                <div>

                    <span class="section-label">
                        MI SALUD
                    </span>

                    <h3>
                        Última atención
                    </h3>

                </div>

                <a
                    href="historial.html"
                    class="table-action"
                >
                    Ver historial
                </a>

            </div>

            <div class="dashboard-patient-summary">

                <div>

                    <span>
                        Fecha
                    </span>

                    <strong>

                        ${formatearFecha(
                            ultima.fechaCita
                        )}

                    </strong>

                </div>

                <div>

                    <span>
                        Médico
                    </span>

                    <strong>

                        ${escapeHTML(
                            ultima.medico ||
                            "No disponible"
                        )}

                    </strong>

                </div>

                <div>

                    <span>
                        Diagnóstico
                    </span>

                    <p>

                        ${
                            ultima.diagnostico
                                ? escapeHTML(
                                    ultima.diagnostico
                                )
                                : "Sin diagnóstico registrado."
                        }

                    </p>

                </div>

            </div>
        `;
    }

    /* =====================================
       ESTADÍSTICAS
    ====================================== */

    function renderizarEstadisticas(
        estadisticas
    ) {

        dashboardStats.innerHTML =
            estadisticas
                .map(
                    estadistica => `

                        <div class="dashboard-stat-card">

                            <div>

                                <span class="dashboard-stat-label">

                                    ${escapeHTML(
                                        estadistica.etiqueta
                                    )}

                                </span>

                                <strong>

                                    ${estadistica.valor}

                                </strong>

                            </div>

                            <div class="dashboard-stat-symbol">

                                ${escapeHTML(
                                    estadistica.codigo
                                )}

                            </div>

                        </div>
                    `
                )
                .join("");
    }

    /* =====================================
       ACCESOS RÁPIDOS
    ====================================== */

    function crearAccesosRapidos(
        acciones
    ) {

        quickActions.innerHTML =
            acciones
                .map(
                    accion => `

                        <a
                            href="${accion.href}"
                            class="dashboard-quick-action"
                        >

                            <div class="dashboard-quick-symbol">

                                ${escapeHTML(
                                    accion.codigo
                                )}

                            </div>

                            <div>

                                <strong>

                                    ${escapeHTML(
                                        accion.titulo
                                    )}

                                </strong>

                                <span>

                                    ${escapeHTML(
                                        accion.descripcion
                                    )}

                                </span>

                            </div>

                        </a>
                    `
                )
                .join("");
    }

    /* =====================================
       CITAS PRÓXIMAS
    ====================================== */

    function obtenerCitasProximas(
        citas
    ) {

        const ahora =
            new Date();

        return citas

            .filter(
                cita => {

                    if (
                        cita.estado !==
                            "PROGRAMADA"
                        &&
                        cita.estado !==
                            "CONFIRMADA"
                    ) {

                        return false;
                    }

                    const fechaHora =
                        convertirFechaHoraCita(
                            cita
                        );

                    if (!fechaHora) {

                        return false;
                    }

                    return fechaHora >=
                        ahora;
                }
            )

            .sort(
                (
                    a,
                    b
                ) => {

                    const fechaA =
                        convertirFechaHoraCita(
                            a
                        );

                    const fechaB =
                        convertirFechaHoraCita(
                            b
                        );

                    return fechaA -
                        fechaB;
                }
            );
    }

    /* =====================================
       MOSTRAR CITAS
    ====================================== */

    function mostrarCitas(
        citas,
        tipoRol
    ) {

        if (!citas.length) {

            let mensaje =
                "No hay próximas citas programadas.";

            if (
                tipoRol ===
                "MEDICO"
            ) {

                mensaje =
                    "No tienes próximas citas asignadas.";
            }

            if (
                tipoRol ===
                "PACIENTE"
            ) {

                mensaje =
                    "No tienes próximas citas médicas.";
            }

            citasContainer.innerHTML = `

                <div class="dashboard-empty-appointments">

                    <div class="dashboard-empty-symbol">
                        CI
                    </div>

                    <strong>
                        Sin citas próximas
                    </strong>

                    <span>
                        ${mensaje}
                    </span>

                </div>
            `;

            return;
        }

        citasContainer.innerHTML =
            citas
                .slice(
                    0,
                    6
                )
                .map(
                    cita => {

                        let principal =
                            cita.nombrePaciente;

                        let secundario =
                            `Médico: ${cita.nombreMedico}`;

                        /*
                         * Para paciente tiene más sentido
                         * destacar al médico.
                         */
                        if (
                            tipoRol ===
                            "PACIENTE"
                        ) {

                            principal =
                                cita.nombreMedico;

                            secundario =
                                cita.especialidad ||
                                "Atención médica";
                        }

                        return `

                            <a
                                href="citas.html"
                                class="dashboard-appointment-item"
                            >

                                <div class="dashboard-appointment-date">

                                    <strong>

                                        ${obtenerDia(
                                            cita.fecha
                                        )}

                                    </strong>

                                    <span>

                                        ${obtenerMesCorto(
                                            cita.fecha
                                        )}

                                    </span>

                                </div>

                                <div class="dashboard-appointment-main">

                                    <strong>

                                        ${escapeHTML(
                                            principal ||
                                            "Cita médica"
                                        )}

                                    </strong>

                                    <span>

                                        ${escapeHTML(
                                            secundario ||
                                            ""
                                        )}

                                    </span>

                                    <small>

                                        ${
                                            cita.nombreClinica
                                                ? escapeHTML(
                                                    cita.nombreClinica
                                                )
                                                : "Sin clínica registrada"
                                        }

                                        ·

                                        ${formatearHora(
                                            cita.hora
                                        )}

                                    </small>

                                </div>

                                <span
                                    class="
                                        appointment-status
                                        status-${String(
                                            cita.estado
                                        ).toLowerCase()}
                                    "
                                >

                                    ${formatearEstado(
                                        cita.estado
                                    )}

                                </span>

                            </a>
                        `;
                    }
                )
                .join("");
    }

    /* =====================================
       RESULTADOS DE PROMISE
    ====================================== */

    function obtenerResultado(
        resultado
    ) {

        if (
            resultado.status ===
            "fulfilled"
        ) {

            return Array.isArray(
                resultado.value
            )
                ? resultado.value
                : [];
        }

        return [];
    }

    /* =====================================
       MENSAJES
    ====================================== */

    function mostrarError(
        mensaje
    ) {

        dashboardMessage.textContent =
            mensaje;

        dashboardMessage.className =
            "alert alert-danger";
    }

    function ocultarMensaje() {

        dashboardMessage.textContent =
            "";

        dashboardMessage.className =
            "alert d-none";
    }

    /* =====================================
       FECHA / HORA
    ====================================== */

    function convertirFechaHoraCita(
        cita
    ) {

        if (
            !cita.fecha
            ||
            !cita.hora
        ) {

            return null;
        }

        const valor =
            new Date(
                `${cita.fecha}T${cita.hora}`
            );

        if (
            Number.isNaN(
                valor.getTime()
            )
        ) {

            return null;
        }

        return valor;
    }

    function obtenerFechaActual() {

        const hoy =
            new Date();

        const year =
            hoy.getFullYear();

        const month =
            String(
                hoy.getMonth() + 1
            ).padStart(
                2,
                "0"
            );

        const day =
            String(
                hoy.getDate()
            ).padStart(
                2,
                "0"
            );

        return `${year}-${month}-${day}`;
    }

    function obtenerDia(
        fecha
    ) {

        if (!fecha) {

            return "--";
        }

        const partes =
            fecha.split("-");

        return partes[2] ||
            "--";
    }

    function obtenerMesCorto(
        fecha
    ) {

        if (!fecha) {

            return "";
        }

        const meses = [
            "ENE",
            "FEB",
            "MAR",
            "ABR",
            "MAY",
            "JUN",
            "JUL",
            "AGO",
            "SEP",
            "OCT",
            "NOV",
            "DIC"
        ];

        const partes =
            fecha.split("-");

        const mes =
            Number(
                partes[1]
            );

        return meses[
            mes - 1
        ] || "";
    }

    function formatearFecha(
        fecha
    ) {

        if (!fecha) {

            return "—";
        }

        const partes =
            fecha.split("-");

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

    /* =====================================
       FORMATOS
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

    function formatearEstado(
        estado
    ) {

        const estados = {

            PROGRAMADA:
                "Programada",

            CONFIRMADA:
                "Confirmada",

            ATENDIDA:
                "Atendida",

            CANCELADA:
                "Cancelada",

            NO_ASISTIO:
                "No asistió"
        };

        return estados[estado] ||
            estado;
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
}