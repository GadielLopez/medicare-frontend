const usuarioGuardado =
    sessionStorage.getItem(
        "usuario"
    );

if (!usuarioGuardado) {

    window.location.href =
        "index.html";

} else {

    iniciarModuloCitas();
}

/* ============================================
   MÓDULO DE CITAS
============================================ */

function iniciarModuloCitas() {

    const usuario =
        JSON.parse(
            usuarioGuardado
        );

    const puedeAdministrarCitas =
        usuario.rol === "ADMINISTRADOR"
        ||
        usuario.rol === "RECEPCIONISTA";

    const esMedico =
        usuario.rol === "MEDICO";

    const esPaciente =
        usuario.rol === "PACIENTE";

    /*
     * Duración oficial de una cita.
     */
    const DURACION_CITA_MINUTOS =
        60;

    let citas = [];
    let pacientes = [];
    let medicos = [];
    let citaSeleccionada = null;

    /* =========================================
       ELEMENTOS
    ========================================= */

    const appointmentModal =
        document.getElementById(
            "appointmentModal"
        );

    const detailModal =
        document.getElementById(
            "appointmentDetailModal"
        );

    const form =
        document.getElementById(
            "appointmentForm"
        );

    const tbody =
        document.getElementById(
            "appointmentsTableBody"
        );

    const patientSelect =
        document.getElementById(
            "appointmentPatient"
        );

    const doctorSelect =
        document.getElementById(
            "appointmentDoctor"
        );

    const clinicSelect =
        document.getElementById(
            "appointmentClinic"
        );

    const dateInput =
        document.getElementById(
            "appointmentDate"
        );

    const timeInput =
        document.getElementById(
            "appointmentTime"
        );

    const availabilityBox =
        document.getElementById(
            "availabilityBox"
        );

    const formMessage =
        document.getElementById(
            "appointmentFormMessage"
        );

    const newAppointmentButton =
        document.getElementById(
            "newAppointmentButton"
        );

    const deleteAppointmentButton =
        document.getElementById(
            "deleteAppointmentButton"
        );

    /* =========================================
       USUARIO
    ========================================= */

    const userName =
        document.getElementById(
            "userName"
        );

    const userRole =
        document.getElementById(
            "userRole"
        );

    const userAvatar =
        document.getElementById(
            "userAvatar"
        );

    if (userName) {

        userName.textContent =
            `${usuario.nombre} ${usuario.apellido}`;
    }

    if (userRole) {

        userRole.textContent =
            formatearRol(
                usuario.rol
            );
    }

    if (userAvatar) {

        userAvatar.textContent =
            obtenerIniciales(
                usuario.nombre,
                usuario.apellido
            );
    }

    /* =========================================
       PERSONALIZAR PANTALLA SEGÚN ROL
    ========================================= */

    personalizarInterfazPorRol();

    function personalizarInterfazPorRol() {

        const pageTitle =
            document.querySelector(
                ".page-title"
            );

        const pageDescription =
            document.querySelector(
                ".page-description"
            );

        if (esPaciente) {

            if (pageTitle) {

                pageTitle.textContent =
                    "Mis citas médicas";
            }

            if (pageDescription) {

                pageDescription.textContent =
                    "Consulta tus citas, médicos, clínicas y estados de atención.";
            }

        } else if (esMedico) {

            if (pageTitle) {

                pageTitle.textContent =
                    "Mi agenda médica";
            }

            if (pageDescription) {

                pageDescription.textContent =
                    "Consulta las citas asignadas a tu agenda médica.";
            }
        }

        /*
         * Médico y Paciente no crean citas.
         *
         * La creación corresponde a:
         * ADMINISTRADOR y RECEPCIONISTA.
         */

        if (
            newAppointmentButton
            &&
            !puedeAdministrarCitas
        ) {

            newAppointmentButton.style.display =
                "none";
        }

        /*
         * Eliminación administrativa.
         */

        if (
            deleteAppointmentButton
            &&
            !puedeAdministrarCitas
        ) {

            deleteAppointmentButton.style.display =
                "none";
        }
    }

    /* =========================================
       LOGOUT
    ========================================= */

    const logoutButton =
        document.getElementById(
            "logoutButton"
        );

    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            () => {

                sessionStorage.clear();

                window.location.href =
                    "index.html";
            }
        );
    }

    /* =========================================
       CARGAR DATOS
    ========================================= */

    async function cargarTodo() {

        try {

            if (puedeAdministrarCitas) {

                /*
                 * Administración y recepción
                 * necesitan la agenda completa,
                 * pacientes y médicos.
                 */

                [
                    citas,
                    pacientes,
                    medicos
                ] =
                    await Promise.all([

                        apiRequest(
                            "/citas"
                        ),

                        apiRequest(
                            "/pacientes/activos"
                        ),

                        apiRequest(
                            "/medicos/activos"
                        )
                    ]);

                llenarPacientes();

                llenarMedicos();

            } else {

                /*
                 * Médico y paciente utilizan
                 * exclusivamente sus propias citas.
                 *
                 * Esto evita cargar catálogos
                 * administrativos innecesarios.
                 */

                citas =
                    await apiRequest(
                        "/citas/mis-citas"
                    );

                pacientes = [];
                medicos = [];
            }

            mostrarCitas(
                citas
            );

            actualizarResumen();

            if (puedeAdministrarCitas) {

                verificarDisponibilidad();
            }

        } catch (error) {

            tbody.innerHTML = `

                <tr>

                    <td colspan="8">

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

    /* =========================================
       SELECT PACIENTES
    ========================================= */

    function llenarPacientes() {

        if (!patientSelect) {

            return;
        }

        patientSelect.innerHTML = `

            <option value="">
                Seleccionar paciente
            </option>

            ${
                pacientes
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

    /* =========================================
       SELECT MÉDICOS
    ========================================= */

    function llenarMedicos() {

        if (!doctorSelect) {

            return;
        }

        doctorSelect.innerHTML = `

            <option value="">
                Seleccionar médico
            </option>

            ${
                medicos
                    .map(
                        medico => `

                            <option
                                value="${medico.idMedico}"
                            >

                                ${escapeHTML(
                                    medico.nombre
                                )}

                                ${escapeHTML(
                                    medico.apellido
                                )}

                                -

                                ${escapeHTML(
                                    medico.especialidad
                                )}

                            </option>
                        `
                    )
                    .join("")
            }
        `;
    }

    /* =========================================
       CLÍNICAS SEGÚN MÉDICO
    ========================================= */

    if (
        puedeAdministrarCitas
        &&
        doctorSelect
    ) {

        doctorSelect.addEventListener(
            "change",
            async () => {

                clinicSelect.disabled =
                    true;

                clinicSelect.innerHTML = `

                    <option value="">
                        Cargando clínicas...
                    </option>
                `;

                const idMedico =
                    doctorSelect.value;

                if (!idMedico) {

                    clinicSelect.innerHTML = `

                        <option value="">
                            Primero selecciona un médico
                        </option>
                    `;

                    verificarDisponibilidad();

                    return;
                }

                try {

                    const clinicas =
                        await apiRequest(
                            `/medicos/${idMedico}/clinicas`
                        );

                    const activas =
                        clinicas.filter(
                            clinica =>
                                clinica.activo !==
                                false
                        );

                    if (!activas.length) {

                        clinicSelect.innerHTML = `

                            <option value="">
                                El médico no tiene clínicas disponibles
                            </option>
                        `;

                        verificarDisponibilidad();

                        return;
                    }

                    clinicSelect.innerHTML = `

                        <option value="">
                            Seleccionar clínica
                        </option>

                        ${
                            activas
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

                    clinicSelect.disabled =
                        false;

                } catch (error) {

                    clinicSelect.innerHTML = `

                        <option value="">
                            Error al cargar clínicas
                        </option>
                    `;
                }

                verificarDisponibilidad();
            }
        );
    }

    /* =========================================
       VALIDACIONES DE FECHA Y HORA
    ========================================= */

    function configurarFechaHora() {

        if (
            !dateInput
            ||
            !timeInput
        ) {

            return;
        }

        dateInput.min =
            obtenerFechaActual();

        /*
         * Intervalos visuales de 15 minutos.
         *
         * No significa que cada cita dure
         * 15 minutos.
         *
         * Cada cita sigue durando 60 minutos.
         */
        timeInput.step =
            "900";

        actualizarHoraMinima();
    }

    function actualizarHoraMinima() {

        if (
            !dateInput
            ||
            !timeInput
        ) {

            return;
        }

        const hoy =
            obtenerFechaActual();

        if (
            dateInput.value ===
            hoy
        ) {

            timeInput.min =
                obtenerHoraMinimaActual();

        } else {

            timeInput.removeAttribute(
                "min"
            );
        }
    }

    function obtenerHoraMinimaActual() {

        const ahora =
            new Date();

        /*
         * Agregamos un minuto para impedir
         * seleccionar exactamente el instante
         * que ya está transcurriendo.
         */

        ahora.setMinutes(
            ahora.getMinutes() + 1
        );

        const horas =
            String(
                ahora.getHours()
            ).padStart(
                2,
                "0"
            );

        const minutos =
            String(
                ahora.getMinutes()
            ).padStart(
                2,
                "0"
            );

        return `${horas}:${minutos}`;
    }

    function validarFechaHoraSeleccionada() {

        const fecha =
            dateInput?.value;

        const hora =
            timeInput?.value;

        if (
            !fecha
            ||
            !hora
        ) {

            return {
                valida: false,
                incompleta: true,
                mensaje:
                    "Selecciona fecha y hora."
            };
        }

        const fechaHora =
            new Date(
                `${fecha}T${hora}:00`
            );

        const ahora =
            new Date();

        if (
            Number.isNaN(
                fechaHora.getTime()
            )
        ) {

            return {
                valida: false,
                mensaje:
                    "La fecha u hora seleccionada no es válida."
            };
        }

        if (
            fechaHora <=
            ahora
        ) {

            return {
                valida: false,
                mensaje:
                    "No puedes programar una cita en una fecha u hora que ya pasó."
            };
        }

        return {
            valida: true
        };
    }

    /* =========================================
       INTERVALOS DE 60 MINUTOS
    ========================================= */

    function horaAMinutos(
        hora
    ) {

        if (!hora) {

            return null;
        }

        const partes =
            String(
                hora
            )
                .substring(
                    0,
                    5
                )
                .split(":");

        if (
            partes.length !==
            2
        ) {

            return null;
        }

        const horas =
            Number(
                partes[0]
            );

        const minutos =
            Number(
                partes[1]
            );

        if (
            Number.isNaN(horas)
            ||
            Number.isNaN(minutos)
        ) {

            return null;
        }

        return (
            horas * 60
            +
            minutos
        );
    }

    function minutosAHora(
        totalMinutos
    ) {

        const minutosDia =
            24 * 60;

        const normalizado =
            (
                totalMinutos
                %
                minutosDia
                +
                minutosDia
            )
            %
            minutosDia;

        const horas =
            Math.floor(
                normalizado /
                60
            );

        const minutos =
            normalizado %
            60;

        return `${String(
            horas
        ).padStart(
            2,
            "0"
        )}:${String(
            minutos
        ).padStart(
            2,
            "0"
        )}`;
    }

    function citaOcupaHorario(
        cita
    ) {

        return (
            cita.estado ===
                "PROGRAMADA"
            ||
            cita.estado ===
                "CONFIRMADA"
        );
    }

    function obtenerCitasOcupadas(
        idMedico,
        fecha
    ) {

        return citas
            .filter(
                cita =>
                    Number(
                        cita.idMedico
                    ) ===
                        Number(
                            idMedico
                        )
                    &&
                    cita.fecha ===
                        fecha
                    &&
                    citaOcupaHorario(
                        cita
                    )
            )
            .sort(
                (
                    a,
                    b
                ) =>
                    String(
                        a.hora
                    ).localeCompare(
                        String(
                            b.hora
                        )
                    )
            );
    }

    function existeCruceHorario(
        idMedico,
        fecha,
        hora
    ) {

        const inicioNueva =
            horaAMinutos(
                hora
            );

        if (
            inicioNueva ===
            null
        ) {

            return null;
        }

        const finNueva =
            inicioNueva
            +
            DURACION_CITA_MINUTOS;

        const citasOcupadas =
            obtenerCitasOcupadas(
                idMedico,
                fecha
            );

        return citasOcupadas.find(
            cita => {

                const inicioExistente =
                    horaAMinutos(
                        cita.hora
                    );

                if (
                    inicioExistente ===
                    null
                ) {

                    return false;
                }

                const finExistente =
                    inicioExistente
                    +
                    DURACION_CITA_MINUTOS;

                /*
                 * Existe choque cuando:
                 *
                 * inicio nueva < fin existente
                 * Y
                 * fin nueva > inicio existente
                 */

                return (
                    inicioNueva <
                        finExistente
                    &&
                    finNueva >
                        inicioExistente
                );
            }
        ) || null;
    }

    /* =========================================
       TEXTO DE HORARIOS OCUPADOS
    ========================================= */

    function obtenerTextoHorariosOcupados(
        idMedico,
        fecha
    ) {

        const ocupadas =
            obtenerCitasOcupadas(
                idMedico,
                fecha
            );

        if (!ocupadas.length) {

            return "";
        }

        return ocupadas
            .map(
                cita => {

                    const inicio =
                        horaAMinutos(
                            cita.hora
                        );

                    const fin =
                        inicio
                        +
                        DURACION_CITA_MINUTOS;

                    return (
                        `${minutosAHora(inicio)}`
                        +
                        " - "
                        +
                        `${minutosAHora(fin)}`
                    );
                }
            )
            .join(" · ");
    }

    /* =========================================
       DISPONIBILIDAD
    ========================================= */

    if (puedeAdministrarCitas) {

        doctorSelect?.addEventListener(
            "change",
            verificarDisponibilidad
        );

        dateInput?.addEventListener(
            "change",
            () => {

                actualizarHoraMinima();

                /*
                 * Si cambia la fecha, limpiamos
                 * una hora que ya no sea válida.
                 */

                if (
                    timeInput.value
                    &&
                    !validarFechaHoraSeleccionada()
                        .valida
                ) {

                    timeInput.value =
                        "";
                }

                verificarDisponibilidad();
            }
        );

        timeInput?.addEventListener(
            "change",
            verificarDisponibilidad
        );
    }

    function verificarDisponibilidad() {

        if (
            !puedeAdministrarCitas
            ||
            !availabilityBox
        ) {

            return true;
        }

        const idMedico =
            Number(
                doctorSelect.value
            );

        const fecha =
            dateInput.value;

        const hora =
            timeInput.value;

        /* =====================================
           AÚN FALTAN DATOS
        ====================================== */

        if (
            !idMedico
            ||
            !fecha
        ) {

            availabilityBox.className =
                "availability-box neutral";

            availabilityBox.textContent =
                "Selecciona médico, fecha y hora para verificar disponibilidad.";

            return false;
        }

        /* =====================================
           MOSTRAR HORARIOS OCUPADOS
           AUNQUE NO HAYA HORA SELECCIONADA
        ====================================== */

        const horariosOcupados =
            obtenerTextoHorariosOcupados(
                idMedico,
                fecha
            );

        if (!hora) {

            availabilityBox.className =
                "availability-box neutral";

            if (horariosOcupados) {

                availabilityBox.innerHTML = `

                    <strong>
                        Horarios ya ocupados:
                    </strong>

                    ${escapeHTML(
                        horariosOcupados
                    )}

                    <br>

                    Selecciona una hora para comprobar
                    un espacio de 60 minutos.
                `;

            } else {

                availabilityBox.textContent =
                    "El médico no tiene horarios ocupados en esta fecha. Selecciona una hora.";
            }

            return false;
        }

        /* =====================================
           FECHA / HORA PASADA
        ====================================== */

        const validacionFechaHora =
            validarFechaHoraSeleccionada();

        if (
            !validacionFechaHora.valida
        ) {

            availabilityBox.className =
                "availability-box unavailable";

            availabilityBox.textContent =
                validacionFechaHora.mensaje;

            return false;
        }

        /* =====================================
           CRUCE DE 60 MINUTOS
        ====================================== */

        const citaQueChoca =
            existeCruceHorario(
                idMedico,
                fecha,
                hora
            );

        if (citaQueChoca) {

            const inicioExistente =
                horaAMinutos(
                    citaQueChoca.hora
                );

            const finExistente =
                inicioExistente
                +
                DURACION_CITA_MINUTOS;

            availabilityBox.className =
                "availability-box unavailable";

            availabilityBox.innerHTML = `

                <strong>
                    Horario no disponible.
                </strong>

                El médico tiene reservado el intervalo

                <strong>
                    ${minutosAHora(
                        inicioExistente
                    )}
                    -
                    ${minutosAHora(
                        finExistente
                    )}
                </strong>.

                Cada cita ocupa 60 minutos completos.
            `;

            return false;
        }

        /* =====================================
           DISPONIBLE
        ====================================== */

        const inicioNueva =
            horaAMinutos(
                hora
            );

        const finNueva =
            inicioNueva
            +
            DURACION_CITA_MINUTOS;

        availabilityBox.className =
            "availability-box available";

        availabilityBox.innerHTML = `

            <strong>
                Horario disponible.
            </strong>

            Se reservará de

            <strong>
                ${minutosAHora(
                    inicioNueva
                )}
                a
                ${minutosAHora(
                    finNueva
                )}
            </strong>.

            ${
                horariosOcupados
                    ? `

                        <br>

                        Horarios ocupados del día:

                        ${escapeHTML(
                            horariosOcupados
                        )}
                    `
                    : ""
            }
        `;

        return true;
    }

    /* =========================================
       NUEVA CITA
    ========================================= */

    if (
        puedeAdministrarCitas
        &&
        newAppointmentButton
    ) {

        newAppointmentButton.addEventListener(
            "click",
            () => {

                form.reset();

                clinicSelect.disabled =
                    true;

                clinicSelect.innerHTML = `

                    <option value="">
                        Primero selecciona un médico
                    </option>
                `;

                formMessage.className =
                    "alert d-none";

                availabilityBox.className =
                    "availability-box neutral";

                availabilityBox.textContent =
                    "Selecciona médico, fecha y hora para verificar disponibilidad.";

                dateInput.min =
                    obtenerFechaActual();

                timeInput.removeAttribute(
                    "min"
                );

                abrirModal(
                    appointmentModal
                );
            }
        );
    }

    /* =========================================
       REGISTRAR CITA
    ========================================= */

    if (
        puedeAdministrarCitas
        &&
        form
    ) {

        form.addEventListener(
            "submit",
            async event => {

                event.preventDefault();

                const saveButton =
                    document.getElementById(
                        "saveAppointmentButton"
                    );

                /* =================================
                   CAMPOS OBLIGATORIOS
                ================================= */

                if (
                    !patientSelect.value
                    ||
                    !doctorSelect.value
                    ||
                    !clinicSelect.value
                    ||
                    !dateInput.value
                    ||
                    !timeInput.value
                ) {

                    mostrarMensaje(
                        formMessage,
                        "Completa paciente, médico, clínica, fecha y hora.",
                        "danger"
                    );

                    return;
                }

                /* =================================
                   PASADO
                ================================= */

                const validacionFechaHora =
                    validarFechaHoraSeleccionada();

                if (
                    !validacionFechaHora.valida
                ) {

                    mostrarMensaje(
                        formMessage,
                        validacionFechaHora.mensaje,
                        "danger"
                    );

                    verificarDisponibilidad();

                    return;
                }

                /* =================================
                   DISPONIBILIDAD DE 60 MINUTOS
                ================================= */

                const disponible =
                    verificarDisponibilidad();

                if (!disponible) {

                    mostrarMensaje(
                        formMessage,
                        "El horario seleccionado no está disponible.",
                        "danger"
                    );

                    return;
                }

                saveButton.disabled =
                    true;

                saveButton.textContent =
                    "Programando...";

                const datos = {

                    idPaciente:
                        Number(
                            patientSelect.value
                        ),

                    idMedico:
                        Number(
                            doctorSelect.value
                        ),

                    idClinica:
                        Number(
                            clinicSelect.value
                        ),

                    fecha:
                        dateInput.value,

                    hora:
                        `${timeInput.value}:00`,

                    motivo:
                        document
                            .getElementById(
                                "appointmentReason"
                            )
                            .value
                            .trim()
                };

                try {

                    await apiRequest(
                        "/citas",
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
                        formMessage,
                        "Cita programada correctamente.",
                        "success"
                    );

                    await cargarTodo();

                    setTimeout(
                        () => {

                            cerrarModal(
                                appointmentModal
                            );

                        },
                        900
                    );

                } catch (error) {

                    /*
                     * El backend vuelve a comprobar
                     * fecha, hora y disponibilidad.
                     *
                     * Si dos recepcionistas intentaran
                     * crear una cita al mismo tiempo,
                     * esta protección seguirá evitando
                     * registros inválidos.
                     */

                    mostrarMensaje(
                        formMessage,
                        error.message,
                        "danger"
                    );

                } finally {

                    saveButton.disabled =
                        false;

                    saveButton.textContent =
                        "Programar cita";
                }
            }
        );
    }

    /* =========================================
       MOSTRAR TABLA
    ========================================= */

    function mostrarCitas(
        lista
    ) {

        const appointmentCount =
            document.getElementById(
                "appointmentCount"
            );

        if (appointmentCount) {

            appointmentCount.textContent =
                lista.length;
        }

        if (!lista.length) {

            let mensaje =
                "No hay citas registradas.";

            if (esPaciente) {

                mensaje =
                    "No tienes citas registradas.";
            }

            if (esMedico) {

                mensaje =
                    "No tienes citas asignadas.";
            }

            tbody.innerHTML = `

                <tr>

                    <td
                        colspan="8"
                        style="
                            text-align:center;
                            padding:40px;
                            color:#667085;
                        "
                    >
                        ${mensaje}
                    </td>

                </tr>
            `;

            return;
        }

        const ordenadas =
            [...lista]
                .sort(
                    (
                        a,
                        b
                    ) =>
                        `${b.fecha} ${b.hora}`
                            .localeCompare(
                                `${a.fecha} ${a.hora}`
                            )
                );

        tbody.innerHTML =
            ordenadas
                .map(
                    cita => `

                        <tr>

                            <td>

                                <strong>

                                    ${escapeHTML(
                                        cita.codigoCita
                                    )}

                                </strong>

                            </td>

                            <td>

                                ${escapeHTML(
                                    cita.nombrePaciente
                                )}

                            </td>

                            <td>

                                ${escapeHTML(
                                    cita.nombreMedico
                                )}

                            </td>

                            <td>

                                ${
                                    cita.nombreClinica
                                        ? escapeHTML(
                                            cita.nombreClinica
                                        )
                                        : "—"
                                }

                            </td>

                            <td>

                                ${formatearFecha(
                                    cita.fecha
                                )}

                            </td>

                            <td>

                                ${formatearHora(
                                    cita.hora
                                )}

                            </td>

                            <td>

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

                            </td>

                            <td>

                                <button
                                    type="button"
                                    class="
                                        table-action
                                        appointment-detail-button
                                    "
                                    data-id="${cita.idCita}"
                                >
                                    Ver detalle
                                </button>

                            </td>

                        </tr>
                    `
                )
                .join("");

        document
            .querySelectorAll(
                ".appointment-detail-button"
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

    /* =========================================
       DETALLE
    ========================================= */

    function abrirDetalle(
        idCita
    ) {

        citaSeleccionada =
            citas.find(
                cita =>
                    cita.idCita ===
                    idCita
            );

        if (!citaSeleccionada) {

            return;
        }

        document.getElementById(
            "appointmentDetailTitle"
        ).textContent =
            citaSeleccionada.codigoCita;

        document.getElementById(
            "appointmentDetailContent"
        ).innerHTML = `

            <div class="appointment-detail-grid">

                <div class="appointment-detail-item">

                    <span>
                        Paciente
                    </span>

                    <strong>

                        ${escapeHTML(
                            citaSeleccionada.nombrePaciente
                        )}

                    </strong>

                    <small>

                        ${escapeHTML(
                            citaSeleccionada.codigoPaciente
                        )}

                    </small>

                </div>

                <div class="appointment-detail-item">

                    <span>
                        Médico
                    </span>

                    <strong>

                        ${escapeHTML(
                            citaSeleccionada.nombreMedico
                        )}

                    </strong>

                    <small>

                        ${escapeHTML(
                            citaSeleccionada.especialidad
                        )}

                    </small>

                </div>

                <div
                    class="
                        appointment-detail-item
                        full
                    "
                >

                    <span>
                        Clínica
                    </span>

                    <strong>

                        ${
                            citaSeleccionada.nombreClinica
                                ? escapeHTML(
                                    citaSeleccionada.nombreClinica
                                )
                                : "Sin clínica"
                        }

                    </strong>

                    <small>

                        ${
                            citaSeleccionada.direccionClinica
                                ? escapeHTML(
                                    citaSeleccionada.direccionClinica
                                )
                                : ""
                        }

                    </small>

                </div>

                <div class="appointment-detail-item">

                    <span>
                        Fecha
                    </span>

                    <strong>

                        ${formatearFecha(
                            citaSeleccionada.fecha
                        )}

                    </strong>

                </div>

                <div class="appointment-detail-item">

                    <span>
                        Hora
                    </span>

                    <strong>

                        ${formatearHora(
                            citaSeleccionada.hora
                        )}

                    </strong>

                </div>

                <div
                    class="
                        appointment-detail-item
                        full
                    "
                >

                    <span>
                        Duración reservada
                    </span>

                    <strong>

                        ${formatearHora(
                            citaSeleccionada.hora
                        )}

                        -

                        ${obtenerHoraFinalCita(
                            citaSeleccionada.hora
                        )}

                        (60 minutos)

                    </strong>

                </div>

                <div
                    class="
                        appointment-detail-item
                        full
                    "
                >

                    <span>
                        Motivo
                    </span>

                    <strong>

                        ${
                            citaSeleccionada.motivo
                                ? escapeHTML(
                                    citaSeleccionada.motivo
                                )
                                : "No especificado"
                        }

                    </strong>

                </div>

            </div>
        `;

        crearAcciones();

        document.getElementById(
            "appointmentDetailMessage"
        ).className =
            "alert d-none";

        abrirModal(
            detailModal
        );
    }

    function obtenerHoraFinalCita(
        hora
    ) {

        const inicio =
            horaAMinutos(
                hora
            );

        if (
            inicio ===
            null
        ) {

            return "—";
        }

        return minutosAHora(
            inicio
            +
            DURACION_CITA_MINUTOS
        );
    }

    /* =========================================
       ACCIONES SEGÚN ROL Y ESTADO
    ========================================= */

    function crearAcciones() {

        const container =
            document.getElementById(
                "appointmentActions"
            );

        if (!container) {

            return;
        }

        /*
         * Médico y paciente:
         * únicamente lectura.
         */

        if (!puedeAdministrarCitas) {

            container.innerHTML = `

                <div class="terminal-status-message">

                    <strong>
                        Consulta de cita
                    </strong>

                    <br>

                    Estado actual:
                    ${formatearEstado(
                        citaSeleccionada.estado
                    )}.

                </div>
            `;

            if (deleteAppointmentButton) {

                deleteAppointmentButton.style.display =
                    "none";
            }

            return;
        }

        if (deleteAppointmentButton) {

            deleteAppointmentButton.style.display =
                "";
        }

        const estado =
            citaSeleccionada.estado;

        if (
            estado ===
                "ATENDIDA"
            ||
            estado ===
                "CANCELADA"
            ||
            estado ===
                "NO_ASISTIO"
        ) {

            container.innerHTML = `

                <div class="terminal-status-message">

                    Esta cita se encuentra en estado

                    <strong>
                        ${formatearEstado(
                            estado
                        )}
                    </strong>.

                </div>
            `;

            return;
        }

        if (
            estado ===
            "PROGRAMADA"
        ) {

            container.innerHTML = `

                <span class="section-label">
                    GESTIÓN
                </span>

                <h4>
                    Acciones de la cita
                </h4>

                <div class="appointment-status-actions">

                    <button
                        type="button"
                        class="primary-button"
                        data-status="CONFIRMADA"
                    >
                        Confirmar cita
                    </button>

                    <button
                        type="button"
                        class="danger-button"
                        data-status="CANCELADA"
                    >
                        Cancelar cita
                    </button>

                </div>
            `;

        } else if (
            estado ===
            "CONFIRMADA"
        ) {

            container.innerHTML = `

                <span class="section-label">
                    GESTIÓN
                </span>

                <h4>
                    Acciones de la cita
                </h4>

                <div class="appointment-status-actions">

                    <button
                        type="button"
                        class="primary-button"
                        data-status="ATENDIDA"
                    >
                        Marcar atendida
                    </button>

                    <button
                        type="button"
                        class="secondary-button"
                        data-status="NO_ASISTIO"
                    >
                        No asistió
                    </button>

                    <button
                        type="button"
                        class="danger-button"
                        data-status="CANCELADA"
                    >
                        Cancelar cita
                    </button>

                </div>
            `;
        }

        container
            .querySelectorAll(
                "[data-status]"
            )
            .forEach(
                button => {

                    button.addEventListener(
                        "click",
                        () => {

                            cambiarEstado(
                                button.dataset.status
                            );
                        }
                    );
                }
            );
    }

    /* =========================================
       CAMBIAR ESTADO
    ========================================= */

    async function cambiarEstado(
        nuevoEstado
    ) {

        if (!puedeAdministrarCitas) {

            return;
        }

        let texto =
            `¿Deseas cambiar la cita a ${formatearEstado(
                nuevoEstado
            )}?`;

        if (
            nuevoEstado ===
            "CANCELADA"
        ) {

            texto =
                "¿Deseas cancelar esta cita? "
                +
                "El registro se conservará y el horario quedará disponible.";
        }

        const confirmar =
            window.confirm(
                texto
            );

        if (!confirmar) {

            return;
        }

        try {

            const actualizada =
                await apiRequest(
                    `/citas/${citaSeleccionada.idCita}/estado?estado=${nuevoEstado}`,
                    {
                        method:
                            "PUT"
                    }
                );

            citaSeleccionada =
                actualizada;

            await cargarTodo();

            mostrarMensaje(
                document.getElementById(
                    "appointmentDetailMessage"
                ),
                "Estado actualizado correctamente.",
                "success"
            );

            crearAcciones();

        } catch (error) {

            mostrarMensaje(
                document.getElementById(
                    "appointmentDetailMessage"
                ),
                error.message,
                "danger"
            );
        }
    }

    /* =========================================
       ELIMINAR DEFINITIVAMENTE
    ========================================= */

    if (
        deleteAppointmentButton
    ) {

        deleteAppointmentButton.addEventListener(
            "click",
            async () => {

                if (
                    !puedeAdministrarCitas
                    ||
                    !citaSeleccionada
                ) {

                    return;
                }

                if (
                    citaSeleccionada.estado !==
                        "PROGRAMADA"
                    &&
                    citaSeleccionada.estado !==
                        "CANCELADA"
                ) {

                    mostrarMensaje(
                        document.getElementById(
                            "appointmentDetailMessage"
                        ),
                        "Solo pueden eliminarse citas programadas o canceladas sin consulta médica.",
                        "danger"
                    );

                    return;
                }

                const confirmar =
                    window.confirm(
                        "¿Eliminar definitivamente esta cita?\n\n"
                        +
                        "Esta acción debe utilizarse únicamente "
                        +
                        "para registros creados por error y no se puede deshacer."
                    );

                if (!confirmar) {

                    return;
                }

                try {

                    await apiRequest(
                        `/citas/${citaSeleccionada.idCita}`,
                        {
                            method:
                                "DELETE"
                        }
                    );

                    cerrarModal(
                        detailModal
                    );

                    citaSeleccionada =
                        null;

                    await cargarTodo();

                } catch (error) {

                    mostrarMensaje(
                        document.getElementById(
                            "appointmentDetailMessage"
                        ),
                        error.message,
                        "danger"
                    );
                }
            }
        );
    }

    /* =========================================
       BUSCAR Y FILTRAR
    ========================================= */

    const searchAppointment =
        document.getElementById(
            "searchAppointment"
        );

    const statusFilter =
        document.getElementById(
            "statusFilter"
        );

    searchAppointment?.addEventListener(
        "input",
        filtrarCitas
    );

    statusFilter?.addEventListener(
        "change",
        filtrarCitas
    );

    function filtrarCitas() {

        const texto =
            searchAppointment
                ?.value
                ?.trim()
                ?.toLowerCase()
            ||
            "";

        const estado =
            statusFilter?.value
            ||
            "";

        const filtradas =
            citas.filter(
                cita => {

                    const contenido = `

                        ${cita.codigoCita || ""}

                        ${cita.nombrePaciente || ""}

                        ${cita.nombreMedico || ""}

                        ${cita.nombreClinica || ""}

                        ${cita.motivo || ""}

                    `.toLowerCase();

                    const coincideTexto =
                        contenido.includes(
                            texto
                        );

                    const coincideEstado =
                        !estado
                        ||
                        cita.estado ===
                            estado;

                    return (
                        coincideTexto
                        &&
                        coincideEstado
                    );
                }
            );

        mostrarCitas(
            filtradas
        );
    }

    /* =========================================
       RESUMEN
    ========================================= */

    function actualizarResumen() {

        const total =
            document.getElementById(
                "totalAppointments"
            );

        const programadas =
            document.getElementById(
                "scheduledAppointments"
            );

        const confirmadas =
            document.getElementById(
                "confirmedAppointments"
            );

        const atendidas =
            document.getElementById(
                "completedAppointments"
            );

        if (total) {

            total.textContent =
                citas.length;
        }

        if (programadas) {

            programadas.textContent =
                citas.filter(
                    cita =>
                        cita.estado ===
                        "PROGRAMADA"
                ).length;
        }

        if (confirmadas) {

            confirmadas.textContent =
                citas.filter(
                    cita =>
                        cita.estado ===
                        "CONFIRMADA"
                ).length;
        }

        if (atendidas) {

            atendidas.textContent =
                citas.filter(
                    cita =>
                        cita.estado ===
                        "ATENDIDA"
                ).length;
        }
    }

    /* =========================================
       CERRAR MODALES
    ========================================= */

    document.getElementById(
        "closeAppointmentModal"
    )?.addEventListener(
        "click",
        () => {

            cerrarModal(
                appointmentModal
            );
        }
    );

    document.getElementById(
        "cancelAppointmentButton"
    )?.addEventListener(
        "click",
        () => {

            cerrarModal(
                appointmentModal
            );
        }
    );

    document.getElementById(
        "closeAppointmentDetailModal"
    )?.addEventListener(
        "click",
        () => {

            cerrarModal(
                detailModal
            );
        }
    );

    document.getElementById(
        "closeAppointmentDetailButton"
    )?.addEventListener(
        "click",
        () => {

            cerrarModal(
                detailModal
            );
        }
    );

    appointmentModal
        ?.querySelector(
            ".custom-modal-overlay"
        )
        ?.addEventListener(
            "click",
            () => {

                cerrarModal(
                    appointmentModal
                );
            }
        );

    detailModal
        ?.querySelector(
            ".custom-modal-overlay"
        )
        ?.addEventListener(
            "click",
            () => {

                cerrarModal(
                    detailModal
                );
            }
        );

    /* =========================================
       ESCAPE
    ========================================= */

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

    /* =========================================
       MODALES
    ========================================= */

    function abrirModal(
        modal
    ) {

        if (!modal) {

            return;
        }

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

    /* =========================================
       MENSAJES
    ========================================= */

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

    /* =========================================
       UTILIDADES
    ========================================= */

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

    /* =========================================
       ARRANQUE
    ========================================= */

    configurarFechaHora();

    cargarTodo();
}