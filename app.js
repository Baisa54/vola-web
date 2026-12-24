(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Datos del sitio
     ------------------------------------------------------------------------ */
  const ROLE_META = {
    visitor: {
      key: "visitor",
      label: "Visitante",
      shortLabel: "Visitante",
      userName: "Sin sesión",
      userEmail: "",
      rank: 0
    },
    usuario: {
      key: "usuario",
      label: "Usuario",
      shortLabel: "Usuario",
      userName: "Camila Ruiz",
      userEmail: "camila.ruiz@correo.com",
      userPhone: "+54 9 11 5555-0102",
      rank: 1
    },
    socio: {
      key: "socio",
      label: "Alumno / Socio",
      shortLabel: "Socio",
      userName: "Lucas Fernández",
      userEmail: "lucas.fernandez@correo.com",
      userPhone: "+54 9 11 5555-0199",
      rank: 2
    },
    instructor: {
      key: "instructor",
      label: "Instructor / Colaborador",
      shortLabel: "Instructor",
      userName: "Martín Gómez",
      userEmail: "martin.gomez@correo.com",
      userPhone: "+54 9 11 5555-0140",
      rank: 3
    },
    admin: {
      key: "admin",
      label: "Administrador",
      shortLabel: "Admin",
      userName: "Pely",
      userEmail: "admin@vola-adma.com.ar",
      userPhone: "+54 9 11 6515-3131",
      rank: 4
    }
  };

  const WEATHER_CONFIG = {
    lat: -34.668241,
    lon: -59.027699,
    locationLabel: "Despegue VOLÁ · Aeródromo Gral. Rodríguez (ICAO GEZ)",
    timezone: "America/Argentina/Buenos_Aires",
    refreshIntervalMs: 60 * 60 * 1000,   // Actualización automática cada 1 hora
    staleWarnMs: 65 * 60 * 1000,         // Aviso de caché pasado 65 min
    maxCacheAgeMs: 3 * 60 * 60 * 1000,   // Corte de seguridad a las 3 horas
    providerTimeoutMs: 5000,             // Timeout por proveedor: 5 s
    circuitCooldownMs: 10 * 60 * 1000,   // Circuit breaker: 10 min tras 2 fallos
    autoRetryBackoffMs: 5 * 60 * 1000,   // Espera mínima entre reintentos automáticos
    manualRefreshCooldownMs: 15 * 1000,  // Anti-spam botón manual: 15 s
    cacheKey: "vola_weather_cache_v1",
    proxyUrl: ""                         // Opcional: Cloudflare Worker / Edge Function
  };

  const state = {
    role: "visitor",
    loggedInUser: null,
    autoSwitchFromMap: true,
    showStore: true,
    activeContentId: null,
    openFaqIndex: 0,
    newsOffset: 0,
    manualFilter: { query: "", category: "all" },
    userFilter: { query: "", role: "all", status: "all" },
    userInquiryFilter: { query: "", status: "all" },
    activeReplyInquiryId: null,
    editingRoleUserId: null,
    metricsPeriod: "30d",
    metricsTab: "overview",
    pendingManualFile: null,
    siteParams: {
      predio: "Aeródromo General Rodríguez — Ruta 6 y Arroyo La Choza, Hangar 6 (Oeste)",
      ciudad: "General Rodríguez, Provincia de Buenos Aires (CP B1748 · ICAO GEZ)",
      whatsapp: "+54 9 11 6877-1979",
      telefonoSecundario: "011 15-3124-7711 / Tel. 11 4462-1633",
      email: "volaparamotor@gmail.com",
      facebook: "https://www.facebook.com/PARAMOTORVOLA",
      instagram: "",
      youtube: "",
      footerNote: "A.D.M.A. Asociación Deporte Motor Argentina · Escuela Argentina de Paramotor VOLÁ — Aeródromo Gral. Rodríguez"
    },
    fieldOpen: {
      isOpen: true,
      note: "Predio disponible para actividad.",
      updatedAt: "22/12/2026 08:15 hs"
    },
    mapView: {
      showCajon: true,
      zoom: 14,
      centerLat: -34.6660,
      centerLon: -59.0315,
      selectedLabel: "Despegue / Aterrizaje: -34.668241°, -59.027699°"
    },
    weather: {
      status: "idle", // idle | loading | live | stale_cache | expired_offline | error
      isRefreshing: false,
      data: null,
      fetchedAt: null,
      source: "",
      lastError: "",
      lastManualRefreshAt: 0,
      windyLayer: "wind",
      mapHourIdx: 0,
      mapPlaying: false,
      radarFrame: null,
      radarFetchedAt: 0,
      health: {
        attempts: 0,
        fallbacks: 0,
        lastAttemptAt: null,
        lastSuccessAt: null,
        providers: {
          proxy: { label: "Proxy propio", fails: 0, skipUntil: 0 },
          openMeteo: { label: "Open-Meteo (Best)", fails: 0, skipUntil: 0 },
          openMeteoGfs: { label: "Open-Meteo (GFS)", fails: 0, skipUntil: 0 },
          metNorway: { label: "MET Norway", fails: 0, skipUntil: 0 }
        }
      }
    },
    news: [
      {
        id: 1,
        date: "18/12/2026",
        title: "Cierre de temporada 2026 y encuentro de pilotos",
        summary: "Compartimos una jornada de vuelos matinales, repaso de seguridad y reunión de la sub-comisión en el predio."
      },
      {
        id: 2,
        date: "05/12/2026",
        title: "Nueva tanda de vuelos bautismo para enero",
        summary: "Abrimos reservas de consulta por WhatsApp para los fines de semana de enero según ventana meteorológica."
      },
      {
        id: 3,
        date: "21/11/2026",
        title: "Actualización del protocolo de uso del cajón de vuelo",
        summary: "Ya está disponible en el sector privado la versión revisada del circuito de tránsito y prioridades de despegue."
      },
      {
        id: 4,
        date: "12/11/2026",
        title: "Jornada de chequeo de equipos y mangas de viento",
        summary: "Este domingo revisamos mangas de viento, señalización de pista y recomendaciones pre-vuelo junto a los socios."
      },
      {
        id: 5,
        date: "02/11/2026",
        title: "Inscripciones abiertas para el Curso Inicial de verano",
        summary: "Sumamos cupos para aspirantes sin experiencia previa con equipo de escuela durante las primeras prácticas."
      }
    ],
    faqs: [
      {
        q: "¿Qué es el paramotor y por qué es seguro?",
        a: "Es la forma más sencilla de aviación ligera: un parapente (planeador de tela) combinado con un pequeño motor y hélice en la espalda o en un carrito (paratrike). El motor permite subir y mantener altura; si se apaga, el equipo sigue volando en un descenso suave y preciso hasta aterrizar."
      },
      {
        q: "¿Qué velocidad y autonomía tiene un vuelo en paramotor?",
        a: "Vuela entre 24 y 60 km/h según el parapente utilizado. En condiciones de viento en calma y con unas 2 horas de autonomía, se pueden recorrer hasta 100 km."
      },
      {
        q: "¿Dónde y hasta qué altura se puede volar?",
        a: "Siempre en espacio aéreo no controlado, fuera de zonas restringidas y lejos de aglomeraciones. El Reglamento de Circulación Aérea marca una altura máxima de 300 m; en el cajón de vuelo de VOLÁ (dentro del ATZ - GEZ) el techo máximo es de 350 pies."
      },
      {
        q: "¿Se pueden llevar pasajeros en vuelos bautismo?",
        a: "Sí, con un parapente y motor o paratrike específicos para dos personas y junto a un piloto/instructor con el entrenamiento y habilitación adecuados."
      },
      {
        q: "¿Cuánto dura el curso para aprender a volar en paramotor?",
        a: "Se estiman unas 60 horas de entrenamiento. Cursando los fines de semana unas 3 horas diarias, lleva alrededor de 20 días de práctica (unos 3 a 4 meses considerando los días cancelados por meteorología)."
      },
      {
        q: "¿Cuánto pesa un paramotor y cuánto se tarda en prepararlo?",
        a: "Un equipo completo pesa entre 25 y 40 kg (con combustible) y entra en el baúl de un auto; en unos 10 a 15 minutos está listo para volar. En paratrike no hace falta cargar el motor sobre la espalda en el despegue."
      },
      {
        q: "¿Qué pasa si el viento o el clima no acompañan?",
        a: "La seguridad es prioridad. Revisá siempre el clima con la menor anticipación posible; si el viento excesivo impide volar, la salida se reprograma sin costo para la próxima fecha apta."
      },
      {
        q: "¿Cómo consigo acceso al Sector Socios y Alumnos?",
        a: "Podés registrarte desde «Registrarse» para crear tu cuenta con rol Usuario. Una vez asociado o inscripto en el curso, Administración cambia tu rol a Alumno / Socio para habilitar el material interno."
      }
    ],
    products: [
      { id: 1, name: "Equipos de vuelo", category: "Equipos", price: "Consultar", note: "Asesoramiento para compra de equipos nuevos y usados revisados" },
      { id: 2, name: "Souvenirs VOLÁ / ADMA", category: "Souvenirs", price: "Consultar", note: "Indumentaria y artículos del club a pedido" },
      { id: 3, name: "Fotografía aérea y de jornadas", category: "Fotografía", price: "Consultar", note: "Cobertura de vuelos bautismo y encuentros" },
      { id: 4, name: "Video de vuelos bautismo", category: "Video", price: "Consultar", note: "Registro en video de tu experiencia en vuelo" }
    ],
    announcements: [
      {
        id: 1,
        date: "20/12/2026",
        tag: "Reunión",
        title: "Reunión mensual de la Sub-Comisión — Sábado 27/12",
        body: "Nos juntamos 10:00 hs en el quincho del predio para revisar el calendario de enero, mantenimiento de mangas de viento y estado de la pista."
      },
      {
        id: 2,
        date: "14/12/2026",
        tag: "Operación",
        title: "Recordatorio de canal radial y reporte de tráfico",
        body: "Todos los pilotos en el aire deben mantener escucha en la frecuencia acordada y respetar la zona de despegue de alumnos."
      },
      {
        id: 3,
        date: "01/12/2026",
        tag: "Cuotas",
        title: "Actualización de cuota social primer trimestre 2027",
        body: "Los socios recibirán el detalle administrativo por los canales internos; ante dudas escribir a Secretaría o desde el formulario."
      }
    ],
    manuals: [
      { id: 1, title: "Manual del Aspirante Inicial — Módulo 1 (Teoría)", category: "PDF / Manual", updated: "12/11/2026", size: "4.2 MB" },
      { id: 2, title: "Instructivo de inflado invertido con viento medio", category: "Instructivo", updated: "03/12/2026", size: "1.8 MB" },
      { id: 3, title: "Checklist pre-vuelo motor 2T y arnés", category: "Instructivo", updated: "19/10/2026", size: "620 KB" },
      { id: 4, title: "Video oculto: Procedimiento de aproximación estándar", category: "Video oculto YouTube", updated: "08/12/2026", size: "08:14 min" },
      { id: 5, title: "Guía básica de meteorología aplicada al paramotor", category: "PDF / Manual", updated: "25/09/2026", size: "5.7 MB" },
      { id: 6, title: "Video oculto: Armado seguro y chequeo de hélice", category: "Video oculto YouTube", updated: "15/11/2026", size: "06:40 min" }
    ],
    regulations: [
      { id: 1, code: "REG-01", title: "Reglamento interno de convivencia y seguridad en pista", updated: "10/2026", format: "PDF (1.1 MB)" },
      { id: 2, code: "REG-02", title: "Delimitación oficial del cajón de vuelo y zonas restringidas", updated: "11/2026", format: "PDF (2.4 MB)" },
      { id: 3, code: "FRM-01", title: "Planilla de solicitud de ingreso / renovación de socio", updated: "08/2026", format: "PDF (340 KB)" },
      { id: 4, code: "FRM-02", title: "Autorización de vuelo bautismo para menores de edad", updated: "08/2026", format: "PDF (290 KB)" }
    ],
    users: [
      { id: 1, name: "Pely", email: "admin@vola-adma.com.ar", role: "admin", requestedRole: null, status: "Activo", joined: "01/03/2024" },
      { id: 2, name: "Martín Gómez", email: "martin.gomez@correo.com", role: "instructor", requestedRole: null, status: "Activo", joined: "15/04/2024" },
      { id: 3, name: "Lucas Fernández", email: "lucas.fernandez@correo.com", role: "socio", requestedRole: null, status: "Activo", joined: "20/08/2025" },
      { id: 4, name: "Sofía Morales", email: "sofia.morales@correo.com", role: "usuario", requestedRole: "socio", status: "Activo", joined: "19/12/2026" },
      { id: 5, name: "Diego Herrera", email: "diego.herrera@correo.com", role: "socio", requestedRole: null, status: "Activo", joined: "09/01/2025" },
      { id: 6, name: "Camila Ruiz", email: "camila.ruiz@correo.com", role: "usuario", requestedRole: null, status: "Activo", joined: "21/12/2026" },
      { id: 7, name: "Raúl Paredes", email: "raul.paredes@correo.com", role: "socio", requestedRole: null, status: "Suspendido", joined: "12/06/2023" }
    ],
    contentBlocks: [
      { id: "inicio", section: "Inicio", title: "Cartelera de novedades, presentación, quiénes somos y ubicación", updated: "22/12/2026", status: "Publicado", body: "Página principal unificada con cartelera de novedades arriba, historia, autoridades, instructores y ubicación del predio." },
      { id: "cursos", section: "Vuelos y Cursos", title: "Requisitos y temarios de piloto", updated: "05/12/2026", status: "Publicado", body: "Detalle de vuelos bautismo, curso inicial, adaptación y pasos para asociarse." },
      { id: "faq", section: "FAQ y Contacto", title: "Preguntas frecuentes", updated: "01/12/2026", status: "Publicado", body: "Respuestas sobre edad, peso, indumentaria, reprogramación y pagos externos." },
      { id: "tienda", section: "Tienda", title: "Catálogo opcional de equipamiento", updated: "15/11/2026", status: "Opcional", body: "Muestra productos sin carrito ni tarjeta; deriva a WhatsApp o link externo." }
    ],
    userInquiries: [
      {
        id: 101,
        date: "22/12/2026 09:30 hs",
        userName: "Camila Ruiz",
        userEmail: "camila.ruiz@correo.com",
        userRole: "usuario",
        subject: "Solicitud de rol Alumno / Socio",
        message: "Hola, ya me registré y me gustaría iniciar el alta como alumna para acceder a los manuales.",
        status: "Pendiente",
        reply: "",
        repliedAt: ""
      },
      {
        id: 102,
        date: "20/12/2026 18:45 hs",
        userName: "Camila Ruiz",
        userEmail: "camila.ruiz@correo.com",
        userRole: "usuario",
        subject: "Curso de piloto inicial",
        message: "¿Qué días suelen dictar las charlas informativas en el predio?",
        status: "Respondida",
        reply: "Hola Camila, los sábados a las 9:00 hs hacemos charlas informativas en el predio. Te esperamos.",
        repliedAt: "21/12/2026 15:10 hs"
      },
      {
        id: 103,
        date: "21/12/2026 12:15 hs",
        userName: "Lucas Fernández",
        userEmail: "lucas.fernandez@correo.com",
        userRole: "socio",
        subject: "Cuotas / Administración",
        message: "Quería confirmar si se registró la transferencia de la cuota de diciembre.",
        status: "Pendiente",
        reply: "",
        repliedAt: ""
      }
    ],
    clubSheet: {
      nombreFantasia: "Escuela Argentina de Paramotor VOLÁ",
      entidad: "A.D.M.A. Asociación Deporte Motor Argentina",
      presidente: "Oscar Báez (Pely)",
      telefono: "11 4462-1633",
      whatsapp: "+54 9 11 6877-1979",
      web: "",
      email: "volaparamotor@gmail.com",
      facebook: "https://www.facebook.com/PARAMOTORVOLA",
      direccion: "Calle Camino Real a Navarro y Ruta Provincial N° 6",
      ciudad: "General Rodríguez",
      provincia: "Buenos Aires",
      coordenadas: "-34.670105°, -59.028756°",
      mapsCampo: "https://goo.gl/maps/Pd5VwjbmNK22",
      mapsSede: "https://goo.gl/maps/a9wn4VZVRo52",
      otrosUbicacion: "Aeródromo Ildefonso Durana, hangar 6-oeste.",
      tipoAgrupacion: "Asociación",
      tipoAgrupacionOtros: "",
      federadaFAVL: true,
      tipoPista: "Césped — 20.000 m²",
      coordDespegue: "-34.668241°, -59.027699°",
      coordAterrizaje: "-34.668241°, -59.027699°",
      techoMaximo: "350 pies (dentro del ATZ - GEZ)",
      coordCajon: "-34.653735°, -59.037010°\n-34.652843°, -59.027516°\n-34.671291°, -59.033834°\n-34.667772°, -59.024168°",
      actividadesPrincipales: {
        parapente: false,
        paramotor: true,
        paratrike: true,
        alaDelta: false,
        trike: true,
        ultralivianos: true
      },
      otrasActividades: "Paseos en vehículos 4x4.",
      actividadesComerciales: {
        vueloPilotos: true,
        escuelaInstruccion: true,
        vuelosBautismo: true,
        deportivoCompetencias: true,
        ocio: true,
        torneadaLlano: false,
        vueloMontana: false
      },
      otrasComerciales: "",
      actividadesNoRelacionadas: "",
      accesoPredio: {
        soloAsociados: false,
        todosPilotosAlumnos: true,
        publicoGeneral: true
      },
      accesoOtros: "",
      serviciosVuelo: {
        equipoRescate: true,
        hangaraje: true,
        transreceptor: true,
        combustibleAceite: false,
        tallerReparacion: true,
        matafuegos: true
      },
      distanciaEstacionKm: "5",
      suspendePorBarro: "No",
      telEmergencias: "107",
      distanciaSaludKm: "11,2",
      centroSalud: "Hospital Vicente López y Planes (Gral. Rodríguez)",
      telPolicia: "911",
      telBomberos: "111",
      serviciosPredio: {
        zonaCarpas: true,
        zonaMotorHome: true,
        buffetRestaurant: true,
        mesasSillas: true,
        sectorAsados: true,
        banos: true,
        duchas: true,
        iluminacion220v: true,
        sombraQuincho: true,
        aptoNinos: true,
        juegosNinos: true,
        estacionamientoSeguro: true,
        piscina: false,
        aguaPotable: true,
        wifi: false,
        mascotas: true
      },
      senalCelular: {
        movistar: true,
        personal: true,
        claro: false,
        nextel: true
      },
      contactoTurismo: "",
      alojamientoPropio: "No",
      alojamientoPublicidad: "",
      alojamientoCercanoKm: "15",
      alojamientoRecomendado: "",
      prohibicionesPilotos: "",
      obligatoriedad: {
        casco: true,
        paracaidasEmergencia: true,
        licenciaPiloto: true,
        radioVhf: true
      },
      obligatoriedadOtros: "",
      descripcionBreve: "Se acerca el fin de semana y la Escuela Argentina de Paramotor VOLÁ sigue sumando nuevos pilotos. Llamanos y vení a aprender — Vuelos de bautismo, paramotor y paratrike.",
      updatedAt: "23/12/2026"
    },
    metrics: {
      visitsMonth: 1240,
      visitsPrevMonth: 980,
      dbUsedMb: 42,
      dbLimitMb: 500,
      storageUsedMb: 185,
      storageLimitMb: 1024,
      bandwidthUsedGb: 0.9,
      bandwidthLimitGb: 5,
      lastHeartbeat: "Hace 2 horas (sin riesgo de pausa por inactividad de 7 días)",
      periods: {
        "7d": {
          label: "Últimos 7 días",
          visits: 342,
          prevVisits: 295,
          uniqueVisitors: 268,
          newSignups: 4,
          activeUsersRatio: 71,
          logins: 64,
          whatsappClicks: 19,
          whatsappBreakdown: [
            { label: "Vuelos bautismo", count: 10 },
            { label: "Curso de piloto inicial", count: 5 },
            { label: "Cómo asociarse", count: 2 },
            { label: "Contacto general", count: 2 }
          ],
          fichaDownloads: 9,
          avgResponseHours: "3.2 hs",
          funnel: [
            { step: "Visitantes únicos", value: 268 },
            { step: "Visitaron Vuelos / Cursos", value: 112 },
            { step: "Clic en WhatsApp o Consulta", value: 27 },
            { step: "Registrados en la web", value: 4 }
          ],
          topPages: [
            { page: "Inicio (Cartelera + Estado del campo)", path: "#/inicio", views: 198, share: 34, avgTime: "1:45" },
            { page: "Clima y Windy en vivo", path: "#/clima", views: 146, share: 25, avgTime: "3:10" },
            { page: "Vuelos bautismo", path: "#/vuelos/bautismo", views: 94, share: 16, avgTime: "2:22" },
            { page: "Curso de piloto", path: "#/vuelos/cursos", views: 68, share: 12, avgTime: "2:40" },
            { page: "FAQ y Contacto", path: "#/contacto", views: 44, share: 8, avgTime: "1:50" },
            { page: "Ficha general del club", path: "#/ficha", views: 29, share: 5, avgTime: "1:20" }
          ],
          sources: [
            { label: "Instagram", pct: 41, cls: "dark" },
            { label: "Google / Orgánico", pct: 29, cls: "mid" },
            { label: "WhatsApp / Directo", pct: 22, cls: "light" },
            { label: "Facebook", pct: 8, cls: "pale" }
          ],
          devices: [
            { label: "Celular", pct: 74, cls: "dark" },
            { label: "Computadora", pct: 23, cls: "mid" },
            { label: "Tablet", pct: 3, cls: "light" }
          ],
          peakHours: "Sáb y Dom · 07:30 a 10:30 hs (chequeo de clima y estado del campo)"
        },
        "30d": {
          label: "Últimos 30 días",
          visits: 1240,
          prevVisits: 980,
          uniqueVisitors: 892,
          newSignups: 14,
          activeUsersRatio: 68,
          logins: 238,
          whatsappClicks: 74,
          whatsappBreakdown: [
            { label: "Vuelos bautismo", count: 38 },
            { label: "Curso de piloto inicial", count: 21 },
            { label: "Cómo asociarse", count: 9 },
            { label: "Contacto general", count: 6 }
          ],
          fichaDownloads: 34,
          avgResponseHours: "4.5 hs",
          funnel: [
            { step: "Visitantes únicos", value: 892 },
            { step: "Visitaron Vuelos / Cursos", value: 406 },
            { step: "Clic en WhatsApp o Consulta", value: 98 },
            { step: "Registrados en la web", value: 14 }
          ],
          topPages: [
            { page: "Inicio (Cartelera + Estado del campo)", path: "#/inicio", views: 718, share: 33, avgTime: "1:52" },
            { page: "Clima y Windy en vivo", path: "#/clima", views: 540, share: 25, avgTime: "3:24" },
            { page: "Vuelos bautismo", path: "#/vuelos/bautismo", views: 368, share: 17, avgTime: "2:35" },
            { page: "Curso de piloto", path: "#/vuelos/cursos", views: 252, share: 12, avgTime: "2:58" },
            { page: "FAQ y Contacto", path: "#/contacto", views: 168, share: 8, avgTime: "1:48" },
            { page: "Ficha general del club", path: "#/ficha", views: 109, share: 5, avgTime: "1:31" }
          ],
          sources: [
            { label: "Instagram", pct: 39, cls: "dark" },
            { label: "Google / Orgánico", pct: 31, cls: "mid" },
            { label: "WhatsApp / Directo", pct: 21, cls: "light" },
            { label: "Facebook", pct: 9, cls: "pale" }
          ],
          devices: [
            { label: "Celular", pct: 72, cls: "dark" },
            { label: "Computadora", pct: 24, cls: "mid" },
            { label: "Tablet", pct: 4, cls: "light" }
          ],
          peakHours: "Vie 19:00 hs y Sáb–Dom 07:30 a 10:30 hs"
        },
        "90d": {
          label: "Últimos 90 días",
          visits: 3180,
          prevVisits: 2460,
          uniqueVisitors: 2210,
          newSignups: 38,
          activeUsersRatio: 64,
          logins: 645,
          whatsappClicks: 206,
          whatsappBreakdown: [
            { label: "Vuelos bautismo", count: 104 },
            { label: "Curso de piloto inicial", count: 59 },
            { label: "Cómo asociarse", count: 26 },
            { label: "Contacto general", count: 17 }
          ],
          fichaDownloads: 96,
          avgResponseHours: "5.1 hs",
          funnel: [
            { step: "Visitantes únicos", value: 2210 },
            { step: "Visitaron Vuelos / Cursos", value: 1018 },
            { step: "Clic en WhatsApp o Consulta", value: 248 },
            { step: "Registrados en la web", value: 38 }
          ],
          topPages: [
            { page: "Inicio (Cartelera + Estado del campo)", path: "#/inicio", views: 1840, share: 32, avgTime: "1:49" },
            { page: "Clima y Windy en vivo", path: "#/clima", views: 1412, share: 25, avgTime: "3:18" },
            { page: "Vuelos bautismo", path: "#/vuelos/bautismo", views: 980, share: 17, avgTime: "2:28" },
            { page: "Curso de piloto", path: "#/vuelos/cursos", views: 675, share: 12, avgTime: "2:50" },
            { page: "FAQ y Contacto", path: "#/contacto", views: 472, share: 8, avgTime: "1:42" },
            { page: "Ficha general del club", path: "#/ficha", views: 312, share: 6, avgTime: "1:26" }
          ],
          sources: [
            { label: "Google / Orgánico", pct: 35, cls: "dark" },
            { label: "Instagram", pct: 34, cls: "mid" },
            { label: "WhatsApp / Directo", pct: 22, cls: "light" },
            { label: "Facebook", pct: 9, cls: "pale" }
          ],
          devices: [
            { label: "Celular", pct: 70, cls: "dark" },
            { label: "Computadora", pct: 26, cls: "mid" },
            { label: "Tablet", pct: 4, cls: "light" }
          ],
          peakHours: "Jue–Vie tarde (planificación finde) y Sáb–Dom mañana"
        }
      },
      monthlyTrend: [
        { month: "Jul", visits: 620 },
        { month: "Ago", visits: 710 },
        { month: "Sep", visits: 830 },
        { month: "Oct", visits: 920 },
        { month: "Nov", visits: 980 },
        { month: "Dic", visits: 1240 }
      ],
      topManuals: [
        { title: "Manual del Aspirante Inicial — Módulo 1 (Teoría)", category: "PDF / Manual", views: 48 },
        { title: "Checklist pre-vuelo motor 2T y arnés", category: "Instructivo", views: 39 },
        { title: "Reglamento interno y cajón de vuelo (REG-01/02)", category: "Reglamento", views: 31 },
        { title: "Video oculto: Procedimiento de aproximación estándar", category: "Video YouTube", views: 27 }
      ]
    }
  };

  const CLUB_SHEET_LABELS = {
    tiposAgrupacion: [
      "Asociación",
      "Club",
      "Amigos pilotos reunidos en un predio",
      "Zona turística apta para vuelo",
      "Zona de vuelo casual",
      "Otros"
    ],
    actividadesPrincipales: [
      { key: "parapente", label: "Parapente" },
      { key: "paramotor", label: "Paramotor" },
      { key: "paratrike", label: "Paratrike" },
      { key: "alaDelta", label: "Ala delta" },
      { key: "trike", label: "Trike" },
      { key: "ultralivianos", label: "Ultralivianos" }
    ],
    actividadesComerciales: [
      { key: "vueloPilotos", label: "Vuelo de pilotos" },
      { key: "escuelaInstruccion", label: "Escuela / Instrucción / Adaptación" },
      { key: "vuelosBautismo", label: "Vuelos bautismo" },
      { key: "deportivoCompetencias", label: "Deportivo / Competencias" },
      { key: "ocio", label: "Ocio" },
      { key: "torneadaLlano", label: "Torneada en llano (parapente)" },
      { key: "vueloMontana", label: "Vuelo de montaña" }
    ],
    accesoPredio: [
      { key: "soloAsociados", label: "Sólo pilotos asociados" },
      { key: "todosPilotosAlumnos", label: "Todos los pilotos / alumnos" },
      { key: "publicoGeneral", label: "Público en general" }
    ],
    serviciosVuelo: [
      { key: "equipoRescate", label: "Posee equipo de rescate" },
      { key: "hangaraje", label: "Posee lugar para hangaraje de equipos" },
      { key: "transreceptor", label: "Posee transreceptor de largo alcance" },
      { key: "combustibleAceite", label: "Provee combustible / aceite" },
      { key: "tallerReparacion", label: "Posee taller de reparación ocasional" },
      { key: "matafuegos", label: "Posee matafuegos en el campo de vuelo" }
    ],
    serviciosPredio: [
      { key: "zonaCarpas", label: "Zona para carpas" },
      { key: "zonaMotorHome", label: "Zona para motor home" },
      { key: "buffetRestaurant", label: "Buffet, proveeduría o restaurant" },
      { key: "mesasSillas", label: "Mesas y sillas (camping o símil)" },
      { key: "sectorAsados", label: "Sectores aptos para hacer asados" },
      { key: "banos", label: "Baños" },
      { key: "duchas", label: "Duchas" },
      { key: "iluminacion220v", label: "Iluminación nocturna / 220 Vac" },
      { key: "sombraQuincho", label: "Sectores de sombra y/o quincho" },
      { key: "aptoNinos", label: "Apto para niños controlados" },
      { key: "juegosNinos", label: "Juegos o actividades para niños" },
      { key: "estacionamientoSeguro", label: "Estacionamiento libre de riesgos" },
      { key: "piscina", label: "Piscina" },
      { key: "aguaPotable", label: "Agua potable en el predio" },
      { key: "wifi", label: "Wi-Fi" },
      { key: "mascotas", label: "Permite ingreso de mascotas" }
    ],
    senalCelular: [
      { key: "movistar", label: "Movistar" },
      { key: "personal", label: "Personal" },
      { key: "claro", label: "Claro" },
      { key: "nextel", label: "Nextel" }
    ],
    obligatoriedad: [
      { key: "casco", label: "Casco" },
      { key: "paracaidasEmergencia", label: "Paracaídas de emergencia" },
      { key: "licenciaPiloto", label: "Licencia de piloto" },
      { key: "radioVhf", label: "Radio VHF" }
    ]
  };

  /* ------------------------------------------------------------------------
     Sub-navigation Definitions
     ------------------------------------------------------------------------ */
  const SUBNAVS = {
    usuario: [
      { route: "#/cuenta", label: "Mi cuenta" },
      { route: "#/cuenta/consultas", label: "Mis consultas" }
    ],
    socios: [
      { route: "#/socios/comunicados", label: "Comunicados internos" },
      { route: "#/socios/manuales", label: "Manuales e instructivos" },
      { route: "#/socios/reglamentos", label: "Reglamentos y documentos" }
    ],
    instructor: [
      { route: "#/instructor/novedades", label: "Cargar novedades" },
      { route: "#/instructor/clima", label: "Actualizar clima y campo" },
      { route: "#/instructor/manuales", label: "Subir manuales y avisos" }
    ],
    admin: [
      { route: "#/admin/usuarios", label: "Usuarios y roles" },
      { route: "#/admin/contenido", label: "Gestión de contenido" },
      { route: "#/admin/consultas", label: "Consultas" },
      { route: "#/admin/metricas", label: "Métricas y uso del hosting" },
      { route: "#/admin/ficha", label: "Ficha del club" },
      { route: "#/admin/parametros", label: "Parámetros generales" }
    ]
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function roleHasAccess(requiredRole) {
    if (!requiredRole || requiredRole === "visitor") return true;
    return ROLE_META[state.role].rank >= ROLE_META[requiredRole].rank;
  }

  function roleBadge(level) {
    if (level === "usuario") {
      return '<span class="badge badge--usuario">Usuario</span>';
    }
    if (level === "socio") {
      return '<span class="badge badge--socio">Socios y Alumnos</span>';
    }
    if (level === "instructor") {
      return '<span class="badge badge--instructor">Instructor</span>';
    }
    if (level === "admin") {
      return '<span class="badge badge--admin">Administraci&oacute;n</span>';
    }
    return '<span class="badge badge--public">Acceso p&uacute;blico</span>';
  }

  function getActiveUser() {
    const meta = ROLE_META[state.role] || ROLE_META.visitor;
    if (state.loggedInUser && state.loggedInUser.role === state.role) {
      return {
        name: state.loggedInUser.name,
        email: state.loggedInUser.email,
        phone: state.loggedInUser.phone || meta.userPhone || ""
      };
    }
    return {
      name: meta.userName,
      email: meta.userEmail,
      phone: meta.userPhone || ""
    };
  }

  function getActiveUserRecord() {
    const activeEmail = getActiveUser().email;
    if (!activeEmail) return null;
    return state.users.find(function (u) { return u.email.toLowerCase() === activeEmail.toLowerCase(); }) || null;
  }

  function isCurrentAdminUser(user) {
    if (!user || !user.email) return false;
    const activeEmail = getActiveUser().email;
    return Boolean(activeEmail && user.email.toLowerCase() === activeEmail.toLowerCase());
  }

  function roleDisplayName(roleKey) {
    return ROLE_META[roleKey] ? ROLE_META[roleKey].label : roleKey;
  }

  function showToast(message) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    container.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  function formatNow() {
    const d = new Date();
    const pad = function (n) { return String(n).padStart(2, "0"); };
    return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear() + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + " hs";
  }

  function formatFileSize(bytes) {
    if (!bytes || bytes < 1024) return (bytes || 0) + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function renderManualDropzoneBody() {
    const pf = state.pendingManualFile;
    if (pf) {
      return (
        '<div class="dropzone__file">' +
          '<div class="dropzone__file-meta">' +
            '<span class="dropzone__file-name">' + escapeHtml(pf.name) + "</span>" +
            '<span class="xs mono muted">' + escapeHtml(pf.sizeLabel) + "</span>" +
          "</div>" +
          '<button type="button" class="btn btn--sm" id="manual-file-clear">Quitar</button>' +
        "</div>" +
        '<span class="xs muted">Hac&eacute; clic o arrastr&aacute; otro archivo para reemplazarlo</span>'
      );
    }
    return (
      '<span class="dropzone__icon" aria-hidden="true">' +
        '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>' +
          '<polyline points="17 8 12 3 7 8"></polyline>' +
          '<line x1="12" y1="3" x2="12" y2="15"></line>' +
        "</svg>" +
      "</span>" +
      '<strong class="small">Arrastr&aacute; tu archivo ac&aacute; o hac&eacute; clic para elegir</strong>' +
      '<span class="xs muted">PDF, Word, presentaciones o im&aacute;genes</span>'
    );
  }

  function applyManualFile(file) {
    if (!file) return;
    const url = window.URL && window.URL.createObjectURL ? window.URL.createObjectURL(file) : "";
    const sizeLabel = formatFileSize(file.size);
    state.pendingManualFile = {
      name: file.name,
      sizeBytes: file.size,
      sizeLabel: sizeLabel,
      url: url
    };
    const dropzoneBody = document.getElementById("manual-dropzone-body");
    if (dropzoneBody) {
      dropzoneBody.innerHTML = renderManualDropzoneBody();
    }
    const titleInput = document.getElementById("mn-title");
    if (titleInput && !titleInput.value.trim()) {
      titleInput.value = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
    }
    const sizeInput = document.getElementById("mn-size");
    if (sizeInput) {
      sizeInput.value = sizeLabel;
    }
    showToast("Archivo seleccionado: " + file.name);
  }

  function getActiveLabels(mapObj, catalog) {
    const list = catalog.filter(function (item) {
      return Boolean(mapObj && mapObj[item.key]);
    }).map(function (item) {
      return item.label;
    });
    return list.length ? list.join(", ") : "Ninguno especificado";
  }

  function ynBadge(val) {
    return val
      ? '<span class="yn-badge yn-badge--yes">S&iacute;</span>'
      : '<span class="yn-badge yn-badge--no">No</span>';
  }

  function renderCheckGroup(groupName, mapObj, catalog) {
    return (
      '<div class="check-grid">' +
        catalog.map(function (item) {
          const checked = Boolean(mapObj && mapObj[item.key]) ? " checked" : "";
          return (
            '<label class="check-option">' +
              '<input type="checkbox" name="' + escapeHtml(groupName + "__" + item.key) + '"' + checked + ">" +
              "<span>" + escapeHtml(item.label) + "</span>" +
            "</label>"
          );
        }).join("") +
      "</div>"
    );
  }

  /* ------------------------------------------------------------------------
     Generador PDF 1.4 puro (sin dependencias externas, escala de grises A4)
     ------------------------------------------------------------------------ */
  function stringToLatin1Bytes(str) {
    const out = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) {
      out[i] = str.charCodeAt(i) & 0xff;
    }
    return out;
  }

  function textToWinAnsiBytes(input) {
    const map = {
      0x2013: 0x96, // –
      0x2014: 0x97, // —
      0x2018: 0x27, // ‘
      0x2019: 0x27, // ’
      0x201C: 0x22, // “
      0x201D: 0x22, // ”
      0x2022: 0x95, // •
      0x2026: 0x85, // …
      0x00B0: 0xB0, // °
      0x00B2: 0xB2, // ²
      0x00B7: 0xB7, // ·
      0x00AB: 0xAB, // «
      0x00BB: 0xBB  // »
    };
    const str = String(input == null ? "" : input);
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (map[code] !== undefined) {
        bytes.push(map[code]);
      } else if (code >= 0x20 && code <= 0xFF) {
        bytes.push(code);
      } else if (code === 0x0A || code === 0x0D) {
        bytes.push(code);
      } else {
        bytes.push(0x3F); // ?
      }
    }
    return bytes;
  }

  function escapePdfLiteral(input) {
    const bytes = textToWinAnsiBytes(input);
    let out = "";
    for (let i = 0; i < bytes.length; i++) {
      const b = bytes[i];
      if (b === 0x28 || b === 0x29 || b === 0x5C) {
        out += "\\" + String.fromCharCode(b);
      } else {
        out += String.fromCharCode(b);
      }
    }
    return out;
  }

  function wrapPdfText(text, maxChars) {
    const raw = String(text == null ? "" : text).replace(/\r\n/g, "\n").trim();
    if (!raw) return ["-"];
    const paragraphs = raw.split("\n");
    const lines = [];
    paragraphs.forEach(function (para) {
      const trimmed = para.trim();
      if (!trimmed) {
        lines.push("");
        return;
      }
      const words = trimmed.split(/\s+/);
      let current = "";
      words.forEach(function (word) {
        if (word.length > maxChars) {
          if (current) {
            lines.push(current);
            current = "";
          }
          let rest = word;
          while (rest.length > maxChars) {
            lines.push(rest.slice(0, maxChars));
            rest = rest.slice(maxChars);
          }
          current = rest;
        } else if (!current) {
          current = word;
        } else if ((current.length + 1 + word.length) <= maxChars) {
          current += " " + word;
        } else {
          lines.push(current);
          current = word;
        }
      });
      if (current) lines.push(current);
    });
    return lines.length ? lines : ["-"];
  }

  function concatUint8Arrays(arrays) {
    let total = 0;
    for (let i = 0; i < arrays.length; i++) total += arrays[i].length;
    const out = new Uint8Array(total);
    let offset = 0;
    for (let i = 0; i < arrays.length; i++) {
      out.set(arrays[i], offset);
      offset += arrays[i].length;
    }
    return out;
  }

  function buildClubSheetPdfBytes(sheet) {
    const PAGE_W = 595;
    const PAGE_H = 842;
    const M_LEFT = 42;
    const M_RIGHT = 42;
    const CONTENT_W = PAGE_W - M_LEFT - M_RIGHT;
    const LABEL_W = 198;
    const VALUE_X = M_LEFT + LABEL_W + 10;
    const BOTTOM_Y = 52;
    const TOP_START_Y = PAGE_H - 42;

    const pages = [];
    let cmds = [];
    let y = TOP_START_Y;

    function pushPage() {
      if (cmds.length) pages.push(cmds);
      cmds = [];
      y = TOP_START_Y;
    }

    function ensureSpace(h) {
      if (y - h < BOTTOM_Y) {
        pushPage();
      }
    }

    function drawText(fontKey, size, x, yy, text, gray) {
      const g = gray === undefined ? 0.1 : gray;
      cmds.push(g.toFixed(2) + " g");
      cmds.push("BT /" + fontKey + " " + size + " Tf " + x.toFixed(1) + " " + yy.toFixed(1) + " Td (" + escapePdfLiteral(text) + ") Tj ET");
    }

    function drawRect(x, yy, w, h, fillGray, strokeGray) {
      if (fillGray !== null && fillGray !== undefined) {
        cmds.push(fillGray.toFixed(2) + " g");
        cmds.push(x.toFixed(1) + " " + yy.toFixed(1) + " " + w.toFixed(1) + " " + h.toFixed(1) + " re f");
      }
      if (strokeGray !== null && strokeGray !== undefined) {
        cmds.push(strokeGray.toFixed(2) + " G 0.6 w");
        cmds.push(x.toFixed(1) + " " + yy.toFixed(1) + " " + w.toFixed(1) + " " + h.toFixed(1) + " re S");
      }
    }

    function drawLine(x1, y1, x2, y2, gray, width) {
      cmds.push((gray === undefined ? 0.75 : gray).toFixed(2) + " G " + (width === undefined ? 0.5 : width) + " w");
      cmds.push(x1.toFixed(1) + " " + y1.toFixed(1) + " m " + x2.toFixed(1) + " " + y2.toFixed(1) + " l S");
    }

    function drawDocHeader() {
      const h = 62;
      drawRect(M_LEFT, y - h, CONTENT_W, h, 0.13, null);
      drawText("F2", 15, M_LEFT + 14, y - 24, "FICHA GENERAL DEL CLUB", 1.0);
      drawText("F1", 10, M_LEFT + 14, y - 40, sheet.nombreFantasia + "  -  " + sheet.entidad, 0.90);
      drawText("F1", 8, M_LEFT + 14, y - 53, "Actualizada: " + (sheet.updatedAt || "-"), 0.78);
      y -= (h + 14);
    }

    function drawSectionHeader(title) {
      ensureSpace(46);
      const h = 20;
      y -= 6;
      drawRect(M_LEFT, y - h, CONTENT_W, h, 0.90, 0.30);
      drawText("F2", 9, M_LEFT + 8, y - 13.5, String(title).toUpperCase(), 0.08);
      y -= (h + 2);
    }

    function drawRow(label, value) {
      const valText = (value === undefined || value === null || String(value).trim() === "") ? "-" : String(value);
      const labelLines = wrapPdfText(label, 38);
      const valLines = wrapPdfText(valText, 58);
      const lineCount = Math.max(labelLines.length, valLines.length);
      const lineH = 11.5;
      const padV = 4.5;
      const rowH = (lineCount * lineH) + (padV * 2);

      ensureSpace(rowH + 4);
      const topY = y;
      const startTextY = topY - padV - 8;

      for (let i = 0; i < labelLines.length; i++) {
        drawText("F2", 8.5, M_LEFT + 6, startTextY - (i * lineH), labelLines[i], 0.18);
      }
      for (let j = 0; j < valLines.length; j++) {
        drawText("F1", 8.5, VALUE_X, startTextY - (j * lineH), valLines[j], 0.10);
      }
      y -= rowH;
      drawLine(M_LEFT, y, M_LEFT + CONTENT_W, y, 0.82, 0.4);
    }

    function yn(b) {
      return b ? "Sí" : "No";
    }

    drawDocHeader();

    drawSectionHeader("1. Datos del lugar de vuelo y contactos");
    drawRow("Nombre fantasía", sheet.nombreFantasia);
    drawRow("Denominación de la entidad", sheet.entidad);
    drawRow("Presidente / Responsable / Contacto", sheet.presidente);
    drawRow("Teléfono de contacto", sheet.telefono);
    drawRow("WhatsApp de contacto", sheet.whatsapp);
    drawRow("Sitio web", sheet.web);
    drawRow("Correo electrónico", sheet.email);
    drawRow("Facebook / Red principal", sheet.facebook);

    drawSectionHeader("2. Datos de ubicación");
    drawRow("Dirección", sheet.direccion);
    drawRow("Ciudad / Provincia", sheet.ciudad + ", " + sheet.provincia);
    drawRow("Coordenadas", sheet.coordenadas);
    drawRow("Google Maps (Campo)", sheet.mapsCampo);
    drawRow("Google Maps (Sede)", sheet.mapsSede);
    drawRow("Otros datos de ubicación", sheet.otrosUbicacion);

    drawSectionHeader("3. Sobre el lugar de vuelo");
    const agrupText = sheet.tipoAgrupacion === "Otros" && sheet.tipoAgrupacionOtros
      ? "Otros (" + sheet.tipoAgrupacionOtros + ")"
      : sheet.tipoAgrupacion;
    drawRow("Tipo de agrupación", agrupText);
    drawRow("Entidad federada a la FAVL", yn(sheet.federadaFAVL));
    drawRow("Tipo de pista", sheet.tipoPista);
    drawRow("Coordenadas de despegue", sheet.coordDespegue);
    drawRow("Coordenadas de aterrizaje", sheet.coordAterrizaje);
    drawRow("Techo máximo de vuelo", sheet.techoMaximo);
    drawRow("Coordenadas cajón de vuelo", sheet.coordCajon);

    drawSectionHeader("4. Actividades y acceso al predio");
    drawRow("Actividades principales", getActiveLabels(sheet.actividadesPrincipales, CLUB_SHEET_LABELS.actividadesPrincipales));
    drawRow("Otras actividades", sheet.otrasActividades);
    drawRow("Actividades comerciales relacionadas", getActiveLabels(sheet.actividadesComerciales, CLUB_SHEET_LABELS.actividadesComerciales));
    drawRow("Otras actividades comerciales", sheet.otrasComerciales);
    drawRow("Actividades comerciales no relacionadas", sheet.actividadesNoRelacionadas);
    drawRow("Acceso al predio", getActiveLabels(sheet.accesoPredio, CLUB_SHEET_LABELS.accesoPredio));
    drawRow("Otros accesos", sheet.accesoOtros);

    drawSectionHeader("5. Servicios específicos de vuelo");
    CLUB_SHEET_LABELS.serviciosVuelo.forEach(function (item) {
      drawRow(item.label, yn(sheet.serviciosVuelo[item.key]));
    });
    drawRow("Distancia estación de combustible", sheet.distanciaEstacionKm ? sheet.distanciaEstacionKm + " km" : "-");
    drawRow("Se suspende por barro en el ingreso", sheet.suspendePorBarro);

    drawSectionHeader("6. Emergencias");
    drawRow("Emergencias médicas locales", sheet.telEmergencias);
    drawRow("Distancia centro de salud pública", sheet.distanciaSaludKm ? sheet.distanciaSaludKm + " km" : "-");
    drawRow("Centro de salud más cercano", sheet.centroSalud);
    drawRow("Policía local", sheet.telPolicia);
    drawRow("Bomberos local", sheet.telBomberos);

    drawSectionHeader("7. Servicios del predio, señal y alojamiento");
    CLUB_SHEET_LABELS.serviciosPredio.forEach(function (item) {
      drawRow(item.label, yn(sheet.serviciosPredio[item.key]));
    });
    drawRow("Señal de datos celulares", getActiveLabels(sheet.senalCelular, CLUB_SHEET_LABELS.senalCelular));
    drawRow("Contacto de turismo local", sheet.contactoTurismo);
    drawRow("Alojamiento propio para pernoctar", sheet.alojamientoPropio);
    drawRow("Detalle alojamiento propio", sheet.alojamientoPublicidad);
    drawRow("Alojamiento más cercano", sheet.alojamientoCercanoKm ? sheet.alojamientoCercanoKm + " km" : "-");
    drawRow("Alojamiento recomendado", sheet.alojamientoRecomendado);

    drawSectionHeader("8. Reglas, normativas internas y descripción");
    drawRow("Prohibiciones para pilotos", sheet.prohibicionesPilotos);
    CLUB_SHEET_LABELS.obligatoriedad.forEach(function (item) {
      drawRow("Uso obligatorio: " + item.label, yn(sheet.obligatoriedad[item.key]));
    });
    drawRow("Otras obligatoriedades", sheet.obligatoriedadOtros);
    drawRow("Descripción breve del lugar de vuelo", sheet.descripcionBreve);

    ensureSpace(34);
    y -= 10;
    const noteLines = wrapPdfText("Nota: Los datos contenidos en la presente ficha fueron cargados por el responsable del lugar de vuelo.", 92);
    noteLines.forEach(function (nl, i) {
      drawText("F1", 7.8, M_LEFT, y - (i * 10), nl, 0.35);
    });

    pushPage();

    // Add footer with page X of N on every page
    const totalPages = pages.length;
    for (let p = 0; p < totalPages; p++) {
      const pageCmds = pages[p];
      pageCmds.push("0.75 G 0.5 w");
      pageCmds.push(M_LEFT + " 38 m " + (PAGE_W - M_RIGHT) + " 38 l S");
      pageCmds.push("0.40 g BT /F1 7.5 Tf " + M_LEFT + " 26 Td (" + escapePdfLiteral("VOLÁ / A.D.M.A. - Ficha General del Club") + ") Tj ET");
      const rightTxt = "Página " + (p + 1) + " de " + totalPages;
      pageCmds.push("0.40 g BT /F1 7.5 Tf " + (PAGE_W - M_RIGHT - 56) + " 26 Td (" + escapePdfLiteral(rightTxt) + ") Tj ET");
    }

    // Build PDF objects with exact single-byte offsets
    const objects = [];
    // 1: Catalog, 2: Pages, 3: Helvetica, 4: Helvetica-Bold
    objects.push("<< /Type /Catalog /Pages 2 0 R >>");
    const pageObjNums = [];
    for (let p = 0; p < totalPages; p++) {
      pageObjNums.push(5 + (p * 2));
    }
    objects.push("<< /Type /Pages /Kids [" + pageObjNums.map(function (n) { return n + " 0 R"; }).join(" ") + "] /Count " + totalPages + " >>");
    objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");

    for (let p = 0; p < totalPages; p++) {
      const contentObjNum = 6 + (p * 2);
      const streamBody = pages[p].join("\n");
      const streamBytes = stringToLatin1Bytes(streamBody);
      objects.push(
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + PAGE_W + " " + PAGE_H + "] " +
        "/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents " + contentObjNum + " 0 R >>"
      );
      objects.push(
        "<< /Length " + streamBytes.length + " >>\nstream\n" + streamBody + "\nendstream"
      );
    }

    const chunks = [];
    let bytePos = 0;
    function pushAscii(str) {
      const b = stringToLatin1Bytes(str);
      chunks.push(b);
      bytePos += b.length;
    }

    pushAscii("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    const offsets = [0];
    for (let i = 0; i < objects.length; i++) {
      offsets.push(bytePos);
      pushAscii((i + 1) + " 0 obj\n" + objects[i] + "\nendobj\n");
    }

    const xrefPos = bytePos;
    pushAscii("xref\n0 " + (objects.length + 1) + "\n");
    pushAscii("0000000000 65535 f \n");
    for (let i = 1; i < offsets.length; i++) {
      pushAscii(String(offsets[i]).padStart(10, "0") + " 00000 n \n");
    }
    pushAscii(
      "trailer\n<< /Size " + (objects.length + 1) + " /Root 1 0 R >>\n" +
      "startxref\n" + xrefPos + "\n%%EOF\n"
    );

    return concatUint8Arrays(chunks);
  }

  function downloadClubSheetPdf() {
    try {
      const bytes = buildClubSheetPdfBytes(state.clubSheet);
      const blob = new Blob([bytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Ficha_General_VOLA_ADMA.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast("Descargando Ficha_General_VOLA_ADMA.pdf");
    } catch (err) {
      showToast("No se pudo generar el PDF.");
    }
  }

  /* ------------------------------------------------------------------------
     Motor de Clima Robusto (Multi-API + Caché + Recomendaciones en tiempo real)
     ------------------------------------------------------------------------ */
  function degreesToCardinal(deg) {
    if (!Number.isFinite(deg)) return "—";
    const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"];
    const norm = ((deg % 360) + 360) % 360;
    return dirs[Math.round(norm / 22.5) % 16];
  }

  function renderWindArrowSvg(deg) {
    if (!Number.isFinite(deg)) return "";
    // Flecha apunta hacia donde se dirige el viento (origen + 180°)
    const rot = Math.round(((deg + 180) % 360));
    return (
      '<span class="wind-arrow" title="Dirección de flujo del viento" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" width="14" height="14" style="transform:rotate(' + rot + 'deg);">' +
          '<path d="M12 2L19 21L12 17L5 21L12 2Z" fill="#222222"></path>' +
        "</svg>" +
      "</span>"
    );
  }

  function wmoCodeToText(code) {
    const c = Number(code);
    if (!Number.isFinite(c)) return "Sin dato";
    const map = {
      0: "Despejado",
      1: "Mayormente despejado",
      2: "Parcialmente nublado",
      3: "Nublado",
      45: "Niebla",
      48: "Niebla con escarcha",
      51: "Llovizna débil",
      53: "Llovizna moderada",
      55: "Llovizna intensa",
      56: "Llovizna helada",
      57: "Llovizna helada fuerte",
      61: "Lluvia débil",
      63: "Lluvia moderada",
      65: "Lluvia fuerte",
      66: "Lluvia helada",
      67: "Lluvia helada fuerte",
      71: "Nieve débil",
      73: "Nieve moderada",
      75: "Nieve fuerte",
      77: "Granizo fino",
      80: "Chaparrones débiles",
      81: "Chaparrones moderados",
      82: "Chaparrones fuertes",
      85: "Chaparrones de nieve",
      86: "Nieve intensa",
      95: "Tormenta eléctrica",
      96: "Tormenta con granizo",
      99: "Tormenta fuerte con granizo"
    };
    return map[c] || "Variable";
  }

  function metSymbolToWmo(sym) {
    const s = String(sym || "").toLowerCase();
    if (!s) return { code: 2, text: "Variable" };
    if (s.includes("thunder")) return { code: 95, text: "Tormenta eléctrica" };
    if (s.includes("heavyrain")) return { code: 65, text: "Lluvia fuerte" };
    if (s.includes("rainshowers")) return { code: 80, text: "Chaparrones" };
    if (s.includes("rain")) return { code: 61, text: "Lluvia" };
    if (s.includes("drizzle")) return { code: 51, text: "Llovizna" };
    if (s.includes("fog")) return { code: 45, text: "Niebla" };
    if (s.includes("clearsky")) return { code: 0, text: "Despejado" };
    if (s.includes("fair")) return { code: 1, text: "Mayormente despejado" };
    if (s.includes("partlycloudy")) return { code: 2, text: "Parcialmente nublado" };
    if (s.includes("cloudy")) return { code: 3, text: "Nublado" };
    return { code: 2, text: "Variable" };
  }

  function formatDateTimeArg(epochMs) {
    if (!epochMs) return "—";
    try {
      const d = new Date(epochMs);
      const pad = function (n) { return String(n).padStart(2, "0"); };
      return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear() + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + " hs";
    } catch (e) {
      return "—";
    }
  }

  function formatRelativeAge(epochMs) {
    if (!epochMs) return "";
    const diffMin = Math.max(0, Math.floor((Date.now() - epochMs) / 60000));
    if (diffMin < 1) return "hace menos de 1 min";
    if (diffMin < 60) return "hace " + diffMin + " min";
    const hrs = Math.floor(diffMin / 60);
    const rem = diffMin % 60;
    return "hace " + hrs + " h" + (rem > 0 ? " " + rem + " min" : "");
  }

  function formatTimeFromIso(iso) {
    if (!iso) return "—";
    const m = String(iso).match(/T(\d{2}:\d{2})/);
    return m ? m[1] + " hs" : String(iso);
  }

  function formatDayLabel(isoDate, idx) {
    if (!isoDate) return "—";
    const parts = String(isoDate).slice(0, 10).split("-");
    if (parts.length !== 3) return isoDate;
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0);
    const days = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    const base = days[d.getDay()] + " " + parts[2] + "/" + parts[1];
    return idx === 0 ? "Hoy · " + base : (idx === 1 ? "Mañana · " + base : base);
  }

  function fmtNum(val, decimals, suffix) {
    if (!Number.isFinite(val)) return "—";
    const fixed = decimals > 0 ? val.toFixed(decimals) : String(Math.round(val));
    return fixed.replace(".", ",") + (suffix || "");
  }

  function safeNum(v) {
    if (v === null || v === undefined || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  function evaluateFlightRating(p) {
    const w = safeNum(p.wind10m);
    const g = safeNum(p.gusts10m);
    const w80 = safeNum(p.wind80m);
    const rain = safeNum(p.rain) || 0;
    const prob = safeNum(p.precipProb);
    const code = safeNum(p.weatherCode) || 0;
    const cape = safeNum(p.cape);
    const vis = safeNum(p.visibilityKm);

    if (w === null) return "Precaución";
    if (rain >= 0.3 || code >= 95 || w >= 25 || (g !== null && g >= 34) || (vis !== null && vis < 3)) {
      return "No apto";
    }
    if (w >= 18 || (g !== null && g >= 26) || (g !== null && (g - w) >= 12) || (w80 !== null && w80 >= 28) || (prob !== null && prob >= 45) || (cape !== null && cape >= 800) || (vis !== null && vis < 5)) {
      return "Precaución";
    }
    if (w <= 12 && (g === null || g <= 18) && rain === 0 && (prob === null || prob < 20) && (cape === null || cape < 300)) {
      return "Óptimo";
    }
    return "Apto";
  }

  function ratingBadgeHtml(rating) {
    if (rating === "No apto") return '<span class="badge badge--admin">No apto</span>';
    if (rating === "Precaución") return '<span class="badge badge--instructor">Precauci&oacute;n</span>';
    if (rating === "Óptimo") return '<span class="badge badge--public">&Oacute;ptimo</span>';
    return '<span class="badge badge--socio">Apto</span>';
  }

  function validateNormalizedWeather(data) {
    if (!data || !data.current || !Array.isArray(data.hourly) || !Array.isArray(data.daily)) {
      throw new Error("Estructura de datos meteorológicos incompleta");
    }
    const c = data.current;
    if (!Number.isFinite(c.temp) || c.temp < -25 || c.temp > 60) {
      throw new Error("Temperatura fuera de rango válido");
    }
    if (!Number.isFinite(c.windSpeed10m) || c.windSpeed10m < 0 || c.windSpeed10m > 220) {
      throw new Error("Viento fuera de rango válido");
    }
    if (data.hourly.length < 6 || data.daily.length < 1) {
      throw new Error("Series horarias o diarias insuficientes");
    }
    return data;
  }

  async function fetchWithTimeout(url, options, timeoutMs) {
    const opts = Object.assign({}, options || {});
    let timer = null;
    if (typeof AbortController !== "undefined") {
      const controller = new AbortController();
      opts.signal = controller.signal;
      timer = window.setTimeout(function () { controller.abort(); }, timeoutMs);
    }
    try {
      const res = await fetch(url, opts);
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } finally {
      if (timer !== null) window.clearTimeout(timer);
    }
  }

  function normalizeOpenMeteo(json, sourceName) {
    if (!json || !json.current || !json.hourly || !json.daily) {
      throw new Error("Respuesta inválida de " + sourceName);
    }
    const c = json.current;
    const h = json.hourly;
    const d = json.daily;
    const hTimes = h.time || [];

    // Encontrar índice horario más cercano al tiempo actual reportado por la API
    const curHourPrefix = String(c.time || "").slice(0, 13);
    let startIdx = hTimes.findIndex(function (t) { return String(t).slice(0, 13) === curHourPrefix; });
    if (startIdx < 0) startIdx = 0;

    const curVisRaw = h.visibility ? safeNum(h.visibility[startIdx]) : null;
    const current = {
      temp: safeNum(c.temperature_2m),
      apparentTemp: safeNum(c.apparent_temperature),
      humidity: safeNum(c.relative_humidity_2m),
      dewPoint: safeNum(c.dew_point_2m),
      pressureHpa: safeNum(c.surface_pressure),
      windSpeed10m: safeNum(c.wind_speed_10m),
      windGusts10m: safeNum(c.wind_gusts_10m),
      windDir10m: safeNum(c.wind_direction_10m),
      windSpeed80m: h.wind_speed_80m ? safeNum(h.wind_speed_80m[startIdx]) : null,
      windDir80m: h.wind_direction_80m ? safeNum(h.wind_direction_80m[startIdx]) : null,
      windSpeed120m: h.wind_speed_120m ? safeNum(h.wind_speed_120m[startIdx]) : null,
      windSpeed925hPa: h.wind_speed_925hPa ? safeNum(h.wind_speed_925hPa[startIdx]) : null,
      windDir925hPa: h.wind_direction_925hPa ? safeNum(h.wind_direction_925hPa[startIdx]) : null,
      cloudCover: safeNum(c.cloud_cover),
      cloudCoverLow: h.cloud_cover_low ? safeNum(h.cloud_cover_low[startIdx]) : null,
      visibilityKm: curVisRaw !== null ? Math.round((curVisRaw / 1000) * 10) / 10 : null,
      precipitation: safeNum(c.precipitation) || 0,
      precipProb: h.precipitation_probability ? safeNum(h.precipitation_probability[startIdx]) : null,
      weatherCode: safeNum(c.weather_code) || 0,
      weatherText: wmoCodeToText(c.weather_code),
      cape: h.cape ? safeNum(h.cape[startIdx]) : null,
      isDay: Number(c.is_day) === 1,
      sunrise: d.sunrise && d.sunrise[0] ? formatTimeFromIso(d.sunrise[0]) : "—",
      sunset: d.sunset && d.sunset[0] ? formatTimeFromIso(d.sunset[0]) : "—"
    };

    const hourly = [];
    for (let i = startIdx; i < Math.min(hTimes.length, startIdx + 24); i++) {
      const visRaw = h.visibility ? safeNum(h.visibility[i]) : null;
      const visKm = visRaw !== null ? Math.round((visRaw / 1000) * 10) / 10 : null;
      const iso = hTimes[i];
      const w10 = safeNum(h.wind_speed_10m && h.wind_speed_10m[i]);
      const g10 = safeNum(h.wind_gusts_10m && h.wind_gusts_10m[i]);
      const w80 = h.wind_speed_80m ? safeNum(h.wind_speed_80m[i]) : null;
      const w925 = h.wind_speed_925hPa ? safeNum(h.wind_speed_925hPa[i]) : null;
      const rain = h.precipitation ? (safeNum(h.precipitation[i]) || 0) : 0;
      const prob = h.precipitation_probability ? safeNum(h.precipitation_probability[i]) : null;
      const wCode = h.weather_code ? (safeNum(h.weather_code[i]) || 0) : 0;
      const cape = h.cape ? safeNum(h.cape[i]) : null;
      const hm = String(iso).match(/T(\d{2}:\d{2})/);
      const dd = String(iso).slice(8, 10) + "/" + String(iso).slice(5, 7);
      hourly.push({
        isoTime: iso,
        timeLabel: (hm ? hm[1] : iso) + (i > startIdx && hm && hm[1] === "00:00" ? " (" + dd + ")" : ""),
        dayKey: String(iso).slice(0, 10),
        temp: safeNum(h.temperature_2m && h.temperature_2m[i]),
        windSpeed10m: w10,
        windGusts10m: g10,
        windDir10m: safeNum(h.wind_direction_10m && h.wind_direction_10m[i]),
        windSpeed80m: w80,
        windDir80m: h.wind_direction_80m ? safeNum(h.wind_direction_80m[i]) : null,
        windSpeed925hPa: w925,
        windDir925hPa: h.wind_direction_925hPa ? safeNum(h.wind_direction_925hPa[i]) : null,
        cloudCover: h.cloud_cover ? safeNum(h.cloud_cover[i]) : null,
        cloudCoverLow: h.cloud_cover_low ? safeNum(h.cloud_cover_low[i]) : null,
        precipitation: rain,
        precipProb: prob,
        cape: cape,
        visibilityKm: visKm,
        weatherCode: wCode,
        weatherText: wmoCodeToText(wCode),
        rating: evaluateFlightRating({
          wind10m: w10, gusts10m: g10, wind80m: w80,
          rain: rain, precipProb: prob, weatherCode: wCode,
          cape: cape, visibilityKm: visKm
        })
      });
    }

    const daily = [];
    const dTimes = d.time || [];
    for (let j = 0; j < Math.min(dTimes.length, 5); j++) {
      const wMax = d.wind_speed_10m_max ? safeNum(d.wind_speed_10m_max[j]) : null;
      const gMax = d.wind_gusts_10m_max ? safeNum(d.wind_gusts_10m_max[j]) : null;
      const pSum = d.precipitation_sum ? (safeNum(d.precipitation_sum[j]) || 0) : 0;
      const pProb = d.precipitation_probability_max ? safeNum(d.precipitation_probability_max[j]) : null;
      const dCode = d.weather_code ? (safeNum(d.weather_code[j]) || 0) : 0;
      daily.push({
        date: dTimes[j],
        dateLabel: formatDayLabel(dTimes[j], j),
        weatherCode: dCode,
        weatherText: wmoCodeToText(dCode),
        tempMin: d.temperature_2m_min ? safeNum(d.temperature_2m_min[j]) : null,
        tempMax: d.temperature_2m_max ? safeNum(d.temperature_2m_max[j]) : null,
        windMax: wMax,
        gustsMax: gMax,
        windDirDom: d.wind_direction_10m_dominant ? safeNum(d.wind_direction_10m_dominant[j]) : null,
        precipSum: pSum,
        precipProbMax: pProb,
        sunrise: d.sunrise && d.sunrise[j] ? formatTimeFromIso(d.sunrise[j]) : "—",
        sunset: d.sunset && d.sunset[j] ? formatTimeFromIso(d.sunset[j]) : "—",
        rating: evaluateFlightRating({
          wind10m: wMax, gusts10m: gMax, rain: pSum,
          precipProb: pProb, weatherCode: dCode
        })
      });
    }

    return validateNormalizedWeather({
      source: sourceName,
      fetchedAt: Date.now(),
      observedAt: c.time || "",
      current: current,
      hourly: hourly,
      daily: daily
    });
  }

  async function fetchOpenMeteoForecast() {
    const q = "latitude=" + WEATHER_CONFIG.lat +
      "&longitude=" + WEATHER_CONFIG.lon +
      "&timezone=" + encodeURIComponent(WEATHER_CONFIG.timezone) +
      "&forecast_days=5" +
      "&current=temperature_2m,apparent_temperature,relative_humidity_2m,dew_point_2m,surface_pressure,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day" +
      "&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,surface_pressure,precipitation,precipitation_probability,weather_code,cloud_cover,cloud_cover_low,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m,wind_speed_80m,wind_direction_80m,wind_speed_120m,wind_speed_925hPa,wind_direction_925hPa,cape" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant";
    const json = await fetchWithTimeout("https://api.open-meteo.com/v1/forecast?" + q, {}, WEATHER_CONFIG.providerTimeoutMs);
    return normalizeOpenMeteo(json, "Open-Meteo (Best)");
  }

  async function fetchOpenMeteoGfs() {
    const q = "latitude=" + WEATHER_CONFIG.lat +
      "&longitude=" + WEATHER_CONFIG.lon +
      "&timezone=" + encodeURIComponent(WEATHER_CONFIG.timezone) +
      "&forecast_days=5" +
      "&current=temperature_2m,apparent_temperature,relative_humidity_2m,dew_point_2m,surface_pressure,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day" +
      "&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,surface_pressure,precipitation,precipitation_probability,weather_code,cloud_cover,cloud_cover_low,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m,wind_speed_80m,wind_direction_80m,wind_speed_925hPa,wind_direction_925hPa,cape" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant";
    const json = await fetchWithTimeout("https://api.open-meteo.com/v1/gfs?" + q, {}, WEATHER_CONFIG.providerTimeoutMs);
    return normalizeOpenMeteo(json, "Open-Meteo (GFS)");
  }

  async function fetchMetNorway() {
    const url = "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=" + WEATHER_CONFIG.lat.toFixed(4) + "&lon=" + WEATHER_CONFIG.lon.toFixed(4);
    const json = await fetchWithTimeout(url, {}, WEATHER_CONFIG.providerTimeoutMs);
    const series = json && json.properties && json.properties.timeseries;
    if (!Array.isArray(series) || series.length < 6) {
      throw new Error("Respuesta inválida de MET Norway");
    }
    const msToKmh = function (v) { return v === null || v === undefined ? null : Math.round(Number(v) * 3.6 * 10) / 10; };

    function parseEntry(item) {
      const det = item.data.instant.details || {};
      const n1 = item.data.next_1_hours || item.data.next_6_hours || {};
      const sym = n1.summary ? n1.summary.symbol_code : "";
      const wmo = metSymbolToWmo(sym);
      const rain = n1.details && n1.details.precipitation_amount !== undefined ? Number(n1.details.precipitation_amount) : 0;
      return {
        iso: item.time,
        temp: safeNum(det.air_temperature),
        humidity: safeNum(det.relative_humidity),
        pressureHpa: safeNum(det.air_pressure_at_sea_level),
        windSpeed10m: msToKmh(det.wind_speed),
        windGusts10m: msToKmh(det.wind_speed_of_gust),
        windDir10m: safeNum(det.wind_from_direction),
        cloudCover: safeNum(det.cloud_area_fraction),
        precipitation: rain,
        weatherCode: wmo.code,
        weatherText: wmo.text
      };
    }

    const first = parseEntry(series[0]);
    const current = {
      temp: first.temp,
      apparentTemp: first.temp,
      humidity: first.humidity,
      dewPoint: null,
      pressureHpa: first.pressureHpa,
      windSpeed10m: first.windSpeed10m,
      windGusts10m: first.windGusts10m,
      windDir10m: first.windDir10m,
      windSpeed80m: null,
      windDir80m: null,
      windSpeed120m: null,
      windSpeed925hPa: null,
      windDir925hPa: null,
      cloudCover: first.cloudCover,
      cloudCoverLow: null,
      visibilityKm: null,
      precipitation: first.precipitation,
      precipProb: null,
      weatherCode: first.weatherCode,
      weatherText: first.weatherText,
      cape: null,
      isDay: true,
      sunrise: "—",
      sunset: "—"
    };

    const hourly = series.slice(0, 24).map(function (item) {
      const e = parseEntry(item);
      const localDate = new Date(item.time);
      const pad = function (n) { return String(n).padStart(2, "0"); };
      const hhmm = pad(localDate.getHours()) + ":00";
      const dayKey = localDate.getFullYear() + "-" + pad(localDate.getMonth() + 1) + "-" + pad(localDate.getDate());
      return {
        isoTime: item.time,
        timeLabel: hhmm,
        dayKey: dayKey,
        temp: e.temp,
        windSpeed10m: e.windSpeed10m,
        windGusts10m: e.windGusts10m,
        windDir10m: e.windDir10m,
        windSpeed80m: null,
        windSpeed925hPa: null,
        cloudCoverLow: null,
        precipitation: e.precipitation,
        precipProb: null,
        cape: null,
        visibilityKm: null,
        weatherCode: e.weatherCode,
        weatherText: e.weatherText,
        rating: evaluateFlightRating({
          wind10m: e.windSpeed10m, gusts10m: e.windGusts10m,
          rain: e.precipitation, weatherCode: e.weatherCode
        })
      };
    });

    const dayBuckets = {};
    series.forEach(function (item) {
      const e = parseEntry(item);
      const localDate = new Date(item.time);
      const pad = function (n) { return String(n).padStart(2, "0"); };
      const key = localDate.getFullYear() + "-" + pad(localDate.getMonth() + 1) + "-" + pad(localDate.getDate());
      if (!dayBuckets[key]) {
        dayBuckets[key] = { date: key, temps: [], winds: [], gusts: [], rain: 0, code: e.weatherCode, text: e.weatherText, dir: e.windDir10m };
      }
      const b = dayBuckets[key];
      if (e.temp !== null) b.temps.push(e.temp);
      if (e.windSpeed10m !== null) b.winds.push(e.windSpeed10m);
      if (e.windGusts10m !== null) b.gusts.push(e.windGusts10m);
      b.rain += e.precipitation || 0;
    });

    const daily = Object.keys(dayBuckets).sort().slice(0, 5).map(function (k, idx) {
      const b = dayBuckets[k];
      const wMax = b.winds.length ? Math.max.apply(null, b.winds) : null;
      const gMax = b.gusts.length ? Math.max.apply(null, b.gusts) : null;
      return {
        date: k,
        dateLabel: formatDayLabel(k, idx),
        weatherCode: b.code,
        weatherText: b.text,
        tempMin: b.temps.length ? Math.min.apply(null, b.temps) : null,
        tempMax: b.temps.length ? Math.max.apply(null, b.temps) : null,
        windMax: wMax,
        gustsMax: gMax,
        windDirDom: b.dir,
        precipSum: Math.round(b.rain * 10) / 10,
        precipProbMax: null,
        sunrise: "—",
        sunset: "—",
        rating: evaluateFlightRating({ wind10m: wMax, gusts10m: gMax, rain: b.rain, weatherCode: b.code })
      };
    });

    return validateNormalizedWeather({
      source: "MET Norway (Respaldo)",
      fetchedAt: Date.now(),
      observedAt: first.iso,
      current: current,
      hourly: hourly,
      daily: daily
    });
  }

  function readWeatherCache() {
    try {
      if (typeof localStorage === "undefined") return null;
      const raw = localStorage.getItem(WEATHER_CONFIG.cacheKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return validateNormalizedWeather(parsed);
    } catch (e) {
      return null;
    }
  }

  function writeWeatherCache(data) {
    try {
      if (typeof localStorage === "undefined") return;
      localStorage.setItem(WEATHER_CONFIG.cacheKey, JSON.stringify(data));
    } catch (e) {
      // Sin almacenamiento disponible
    }
  }

  function hydrateWeatherCache() {
    const cached = readWeatherCache();
    if (!cached) return;
    const age = Date.now() - (cached.fetchedAt || 0);
    if (age <= WEATHER_CONFIG.maxCacheAgeMs) {
      state.weather.data = cached;
      state.weather.fetchedAt = cached.fetchedAt;
      state.weather.source = cached.source;
      state.weather.status = age <= WEATHER_CONFIG.staleWarnMs ? "live" : "stale_cache";
    } else {
      state.weather.status = "expired_offline";
    }
  }

  function rerenderWeatherViewIfVisible() {
    const r = getCurrentRoute();
    if (r === "#/clima" || r === "#/admin/metricas") {
      renderCurrentRoute(false);
    } else if (r === "#/inicio") {
      updateAeroMapWindBadge();
    }
  }

  async function loadWeather(force) {
    if (force && !roleHasAccess("socio")) {
      showToast("Solo socios, instructores o administradores pueden actualizar manualmente el clima.");
      return;
    }
    if (state.weather.isRefreshing) return;
    const now = Date.now();
    if (force && (now - state.weather.lastManualRefreshAt) < WEATHER_CONFIG.manualRefreshCooldownMs) {
      showToast("Esperá unos segundos antes de volver a actualizar.");
      return;
    }
    if (force) state.weather.lastManualRefreshAt = now;

    state.weather.isRefreshing = true;
    state.weather.health.attempts += 1;
    state.weather.health.lastAttemptAt = now;
    if (!state.weather.data) state.weather.status = "loading";
    rerenderWeatherViewIfVisible();

    const chain = [];
    if (WEATHER_CONFIG.proxyUrl) {
      chain.push({
        key: "proxy",
        fn: async function () {
          const json = await fetchWithTimeout(WEATHER_CONFIG.proxyUrl, {}, WEATHER_CONFIG.providerTimeoutMs);
          return validateNormalizedWeather(json);
        }
      });
    }
    chain.push({ key: "openMeteo", fn: fetchOpenMeteoForecast });
    chain.push({ key: "openMeteoGfs", fn: fetchOpenMeteoGfs });
    chain.push({ key: "metNorway", fn: fetchMetNorway });

    // Respetar circuit breaker salvo que todos estén en enfriamiento
    let activeChain = chain.filter(function (p) {
      const ph = state.weather.health.providers[p.key];
      return !ph || ph.skipUntil <= Date.now();
    });
    if (activeChain.length === 0) activeChain = chain;

    let successData = null;
    let lastErrMsg = "";
    let attemptsInRun = 0;

    for (let i = 0; i < activeChain.length; i++) {
      const provider = activeChain[i];
      const ph = state.weather.health.providers[provider.key];
      attemptsInRun++;
      try {
        const result = await provider.fn();
        successData = result;
        if (ph) {
          ph.fails = 0;
          ph.skipUntil = 0;
        }
        if (attemptsInRun > 1) {
          state.weather.health.fallbacks += 1;
        }
        break;
      } catch (err) {
        lastErrMsg = (ph ? ph.label : provider.key) + ": " + (err && err.message ? err.message : "error");
        if (ph) {
          ph.fails += 1;
          if (ph.fails >= 2) {
            ph.skipUntil = Date.now() + WEATHER_CONFIG.circuitCooldownMs;
          }
        }
      }
    }

    state.weather.isRefreshing = false;

    if (successData) {
      state.weather.data = successData;
      state.weather.fetchedAt = successData.fetchedAt;
      state.weather.source = successData.source;
      state.weather.status = "live";
      state.weather.lastError = "";
      state.weather.health.lastSuccessAt = successData.fetchedAt;
      writeWeatherCache(successData);
      if (force) showToast("Clima actualizado desde " + successData.source + ".");
    } else {
      state.weather.lastError = lastErrMsg || "No se pudo conectar con los proveedores meteorológicos.";
      const cached = state.weather.data || readWeatherCache();
      const age = cached ? (Date.now() - (cached.fetchedAt || 0)) : Infinity;
      if (cached && age <= WEATHER_CONFIG.maxCacheAgeMs) {
        state.weather.data = cached;
        state.weather.fetchedAt = cached.fetchedAt;
        state.weather.source = cached.source;
        state.weather.status = "stale_cache";
        if (force) showToast("Sin conexión a APIs. Mostrando último dato en caché.");
      } else {
        state.weather.data = null;
        state.weather.status = "expired_offline";
        if (force) showToast("Proveedores no disponibles. Usá los enlaces a Windy / SMN.");
      }
    }

    rerenderWeatherViewIfVisible();
  }

  function ensureWeatherFresh() {
    if (state.weather.isRefreshing) return;
    const now = Date.now();
    if (state.weather.health.lastAttemptAt && (now - state.weather.health.lastAttemptAt) < WEATHER_CONFIG.autoRetryBackoffMs) {
      return;
    }
    const age = state.weather.fetchedAt ? (now - state.weather.fetchedAt) : Infinity;
    if (!state.weather.data || age >= WEATHER_CONFIG.refreshIntervalMs) {
      loadWeather(false);
    }
  }

  function findBestFlightWindow(weather) {
    if (!weather || !Array.isArray(weather.hourly) || weather.hourly.length === 0) return null;
    let best = null;
    let currentRun = null;

    function closeRun() {
      if (currentRun && (!best || currentRun.score > best.score || (currentRun.score === best.score && currentRun.hours > best.hours))) {
        best = currentRun;
      }
      currentRun = null;
    }

    weather.hourly.forEach(function (h) {
      const m = String(h.isoTime).match(/T(\d{2}):/);
      const hourNum = m ? parseInt(m[1], 10) : new Date(h.isoTime).getHours();
      const isLightHour = hourNum >= 6 && hourNum <= 20;
      const isFlyable = isLightHour && (h.rating === "Óptimo" || h.rating === "Apto");
      if (isFlyable) {
        const pts = h.rating === "Óptimo" ? 2 : 1;
        if (!currentRun) {
          currentRun = { start: h.timeLabel, end: h.timeLabel, hours: 1, score: pts, minWind: h.windSpeed10m, maxWind: h.windSpeed10m, rating: h.rating };
        } else {
          currentRun.end = h.timeLabel;
          currentRun.hours += 1;
          currentRun.score += pts;
          if (h.windSpeed10m !== null && h.windSpeed10m < currentRun.minWind) currentRun.minWind = h.windSpeed10m;
          if (h.windSpeed10m !== null && h.windSpeed10m > currentRun.maxWind) currentRun.maxWind = h.windSpeed10m;
          if (h.rating === "Óptimo") currentRun.rating = "Óptimo";
        }
      } else {
        closeRun();
      }
    });
    closeRun();
    return best;
  }

  function buildFlightRecommendations(weather, fieldOpen) {
    const recs = [];
    if (!fieldOpen.isOpen) {
      recs.push({
        level: "ALTA",
        title: "Predio marcado como CERRADO por Administración",
        detail: fieldOpen.note || "No hay actividad habilitada hasta nuevo aviso oficial del club."
      });
    }
    if (!weather || !weather.current) {
      recs.push({
        level: "ALTA",
        title: "Sin datos meteorológicos recientes",
        detail: "No se recomienda decidir un vuelo sin verificar viento actual en Windy, SMN y directamente en la manga de viento del predio."
      });
      return recs;
    }

    const c = weather.current;
    const w = safeNum(c.windSpeed10m) || 0;
    const g = safeNum(c.windGusts10m);
    const spread = g !== null ? Math.round((g - w) * 10) / 10 : null;
    const w80 = safeNum(c.windSpeed80m);
    const w925 = safeNum(c.windSpeed925hPa);
    const rain = safeNum(c.precipitation) || 0;
    const prob = safeNum(c.precipProb);
    const cape = safeNum(c.cape);
    const vis = safeNum(c.visibilityKm);
    const lowCloud = safeNum(c.cloudCoverLow);
    const dewSpread = (safeNum(c.temp) !== null && safeNum(c.dewPoint) !== null) ? (c.temp - c.dewPoint) : null;

    // 1. Viento en superficie
    if (w >= 25) {
      recs.push({
        level: "ALTA",
        title: "Viento en superficie excesivo (" + fmtNum(w, 1, " km/h") + ")",
        detail: "No despegar en paramotor ni paratrike. Alto riesgo de arrastre en tierra, colapso o deriva fuera del cajón."
      });
    } else if (w >= 19) {
      recs.push({
        level: "ALTA",
        title: "Viento fuerte en superficie (" + fmtNum(w, 1, " km/h") + ")",
        detail: "Postergar vuelos bautismo y prácticas de alumnos. Solo evaluar con instructor en pista y vela adecuada."
      });
    } else if (w >= 13) {
      recs.push({
        level: "MEDIA",
        title: "Viento moderado (" + fmtNum(w, 1, " km/h") + " " + degreesToCardinal(c.windDir10m) + ")",
        detail: "Condición técnica para inflado invertido y pilotos con experiencia. Alumnos siempre supervisados por instructor."
      });
    } else {
      recs.push({
        level: "INFO",
        title: "Viento suave en superficie (" + fmtNum(w, 1, " km/h") + " " + degreesToCardinal(c.windDir10m) + ")",
        detail: "Rango favorable para despegues, vuelos bautismo y prácticas de inflado en el predio."
      });
    }

    // 2. Ráfagas y turbulencia
    if ((g !== null && g >= 28) || (spread !== null && spread >= 12)) {
      recs.push({
        level: "ALTA",
        title: "Ráfagas y turbulencia mecánica significativas",
        detail: "Se registran picos de " + fmtNum(g, 1, " km/h") + (spread !== null ? " (diferencia de +" + fmtNum(spread, 1, " km/h") + " sobre el viento medio)" : "") + ". Evitar despegues hasta que la brecha se reduzca."
      });
    } else if (spread !== null && spread >= 7) {
      recs.push({
        level: "MEDIA",
        title: "Ráfagas moderadas (+" + fmtNum(spread, 1, " km/h") + ")",
        detail: "Mantener margen de velocidad, altura segura sobre obstáculos y máxima atención en la aproximación final."
      });
    }

    // 3. Viento en altura y cizalladura
    if (w80 !== null && (w80 >= 25 || (w80 - w) >= 12)) {
      recs.push({
        level: w80 >= 30 ? "ALTA" : "MEDIA",
        title: "Viento acelerado a 330 ft / 100 m (" + fmtNum(w80, 1, " km/h") + ")",
        detail: "Posible cizalladura al trepar hacia el techo del cajón (350 pies). Prever mayor velocidad en viento de cola y deriva."
      });
    }
    if (w925 !== null && w925 >= 35) {
      recs.push({
        level: "MEDIA",
        title: "Viento fuerte a 2000 ft / 600 m (" + fmtNum(w925, 1, " km/h") + ")",
        detail: "Aunque en superficie sea más calmo, puede bajar mezcla turbulenta durante las horas de mayor calor."
      });
    }

    // 4. Lluvia y tormenta
    if (rain >= 0.3 || c.weatherCode >= 95) {
      recs.push({
        level: "ALTA",
        title: c.weatherCode >= 95 ? "Alerta de tormenta eléctrica" : "Precipitaciones activas (" + fmtNum(rain, 1, " mm") + ")",
        detail: "No volar. Riesgo eléctrico, frentes de ráfaga y pérdida de sustentación si la vela absorbe agua."
      });
    } else if (prob !== null && prob >= 45) {
      recs.push({
        level: "MEDIA",
        title: "Probabilidad elevada de lluvia (" + Math.round(prob) + "%)",
        detail: "Monitorear radar / Windy antes de armar equipo y prever repliegue rápido al hangar."
      });
    }

    // 5. Inestabilidad convectiva (CAPE)
    if (cape !== null && cape >= 800) {
      recs.push({
        level: "ALTA",
        title: "Inestabilidad convectiva alta (CAPE " + Math.round(cape) + " J/kg)",
        detail: "Ambiente propicio para desarrollo de tormentas y térmicas fuertes. Preferir únicamente primeras horas de la mañana o atardecer."
      });
    } else if (cape !== null && cape >= 300) {
      recs.push({
        level: "MEDIA",
        title: "Actividad térmica moderada (CAPE " + Math.round(cape) + " J/kg)",
        detail: "Posibles turbulencias térmicas al mediodía y la tarde. Ideal volar en ventanas suaves."
      });
    }

    // 6. Visibilidad, nubosidad baja y niebla
    if ((vis !== null && vis < 5) || (dewSpread !== null && dewSpread <= 2)) {
      recs.push({
        level: "ALTA",
        title: "Riesgo de niebla o visibilidad reducida",
        detail: (vis !== null ? "Visibilidad estimada: " + fmtNum(vis, 1, " km") + ". " : "") +
          (dewSpread !== null && dewSpread <= 2 ? "Temperatura muy cercana al punto de rocío (Δ " + fmtNum(dewSpread, 1, " °C") + "). " : "") +
          "Respetar mínimos de vuelo visual (VFR) dentro del ATZ - GEZ."
      });
    } else if (lowCloud !== null && lowCloud >= 75) {
      recs.push({
        level: "MEDIA",
        title: "Nubosidad baja densa (" + Math.round(lowCloud) + "%)",
        detail: "Verificar visualmente el techo de nubes respecto de los 350 pies permitidos en el cajón."
      });
    }

    // 7. Luz diurna
    if (c.isDay === false) {
      recs.push({
        level: "INFO",
        title: "Horario nocturno (solo VFR diurno)",
        detail: "Usá el pronóstico horario y la mejor ventana estimada para planificar el próximo despegue (" +
          (c.sunrise && c.sunrise !== "—" ? "amanecer: " + c.sunrise : "desde el amanecer") + ")."
      });
    }

    // 8. Resumen final positivo si no hubo alertas altas
    const hasHigh = recs.some(function (r) { return r.level === "ALTA"; });
    if (!hasHigh && recs.length > 0) {
      recs.push({
        level: "INFO",
        title: "Chequeo final en pista obligatorio",
        detail: "Confirmar dirección real en la manga de viento, escucha de radio VHF dentro del ATZ - GEZ y estado de equipos (casco, paracaídas de emergencia y licencia)."
      });
    }

    return recs;
  }

  /* ------------------------------------------------------------------------
     Mapa Aeronáutico Interactivo (Web Mercator + Cajón de Vuelo SVG)
     ------------------------------------------------------------------------ */
  const MAP_DEFAULT = { zoom: 14, centerLat: -34.6660, centerLon: -59.0315 };
  let mapDragCleanup = null;
  let weatherMapCleanup = null;

  function parseLatLon(str) {
    if (!str) return null;
    const nums = String(str).match(/-?\d+(?:\.\d+)?/g);
    if (!nums || nums.length < 2) return null;
    const lat = parseFloat(nums[0]);
    const lon = parseFloat(nums[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    return { lat: lat, lon: lon };
  }

  function parseCajonVertices(text) {
    const lines = String(text || "").split(/\r?\n/);
    const pts = [];
    lines.forEach(function (line) {
      const p = parseLatLon(line);
      if (p) pts.push(p);
    });
    if (pts.length < 3) return [];
    let sumLat = 0, sumLon = 0;
    pts.forEach(function (p) { sumLat += p.lat; sumLon += p.lon; });
    const cLat = sumLat / pts.length;
    const cLon = sumLon / pts.length;
    // Ordenar en sentido horario alrededor del centroide para evitar cruces
    pts.sort(function (a, b) {
      return Math.atan2(a.lat - cLat, a.lon - cLon) - Math.atan2(b.lat - cLat, b.lon - cLon);
    });
    pts.reverse();
    return pts.map(function (p, i) {
      const ns = p.lat >= cLat ? "N" : "S";
      const eo = p.lon >= cLon ? "E" : "O";
      return {
        id: "V" + (i + 1),
        quad: ns + eo,
        lat: p.lat,
        lon: p.lon
      };
    });
  }

  function lonLatToWorldPx(lat, lon, zoom) {
    const scale = 256 * Math.pow(2, zoom);
    const x = ((lon + 180) / 360) * scale;
    const clampedLat = Math.max(-85.0511, Math.min(85.0511, lat));
    const rad = clampedLat * Math.PI / 180;
    const y = (1 - Math.log(Math.tan(rad) + (1 / Math.cos(rad))) / Math.PI) / 2 * scale;
    return { x: x, y: y };
  }

  function worldPxToLonLat(wx, wy, zoom) {
    const scale = 256 * Math.pow(2, zoom);
    const lon = (wx / scale) * 360 - 180;
    const n = Math.PI - (2 * Math.PI * wy) / scale;
    const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
    return { lat: lat, lon: lon };
  }

  function computeScaleBar(lat, zoom) {
    const mPerPx = 156543.03392 * Math.cos(lat * Math.PI / 180) / Math.pow(2, zoom);
    const candidates = [100, 200, 500, 1000, 2000, 5000];
    let chosen = 500;
    for (let i = 0; i < candidates.length; i++) {
      const px = candidates[i] / mPerPx;
      if (px >= 55 && px <= 135) {
        chosen = candidates[i];
        break;
      }
      if (px < 55) chosen = candidates[i];
    }
    const widthPx = Math.round(chosen / mPerPx);
    const label = chosen >= 1000 ? (chosen / 1000) + " km" : chosen + " m";
    return { widthPx: widthPx, label: label };
  }

  function computeCajonStats(verts) {
    if (verts.length < 3) return null;
    const lat0 = verts[0].lat;
    const mPerDegLat = 111320;
    const mPerDegLon = 111320 * Math.cos(lat0 * Math.PI / 180);
    const xy = verts.map(function (v) {
      return { x: (v.lon - verts[0].lon) * mPerDegLon, y: (v.lat - verts[0].lat) * mPerDegLat };
    });
    let area = 0;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < xy.length; i++) {
      const j = (i + 1) % xy.length;
      area += xy[i].x * xy[j].y - xy[j].x * xy[i].y;
      if (xy[i].x < minX) minX = xy[i].x;
      if (xy[i].x > maxX) maxX = xy[i].x;
      if (xy[i].y < minY) minY = xy[i].y;
      if (xy[i].y > maxY) maxY = xy[i].y;
    }
    const ha = Math.round(Math.abs(area) / 2 / 10000);
    const widthKm = ((maxX - minX) / 1000).toFixed(1).replace(".", ",");
    const heightKm = ((maxY - minY) / 1000).toFixed(1).replace(".", ",");
    return { ha: ha, widthKm: widthKm, heightKm: heightKm };
  }

  function renderAeroMapShell() {
    const mv = state.mapView;
    const verts = parseCajonVertices(state.clubSheet.coordCajon);
    const stats = computeCajonStats(verts);
    const statsTxt = stats
      ? "Cajón ~" + stats.widthKm + " × " + stats.heightKm + " km (~" + stats.ha + " ha) · Techo 350 pies (ATZ - GEZ)"
      : "Techo 350 pies (ATZ - GEZ)";

    return (
      '<section class="panel">' +
        '<div class="panel__header">' +
          '<h3>Mapa del predio y caj&oacute;n de vuelo</h3>' +
          '<span class="xs mono muted">' + escapeHtml(statsTxt) + "</span>" +
        "</div>" +
        '<div class="aero-map">' +
          '<div class="aero-map__viewport" id="aero-map-viewport" role="region" aria-label="Mapa interactivo del predio y cajón de vuelo">' +
            '<div class="aero-map__tiles" id="aero-map-tiles"></div>' +
            '<svg class="aero-map__svg" id="aero-map-svg" xmlns="http://www.w3.org/2000/svg"></svg>' +

            '<div class="aero-map__toolbar">' +
              '<button type="button" class="aero-map__btn aero-map__btn--standalone' + (mv.showCajon ? " is-active" : "") + '" data-map-toggle-cajon>Caj&oacute;n: ' + (mv.showCajon ? "ON" : "OFF") + "</button>" +
            "</div>" +

            '<div class="aero-map__top-right">' +
              '<div class="aero-map__zoom" role="group" aria-label="Controles de zoom">' +
                '<button type="button" data-map-zoom="in" title="Acercar" aria-label="Acercar">+</button>' +
                '<button type="button" data-map-zoom="out" title="Alejar" aria-label="Alejar">&minus;</button>' +
                '<button type="button" data-map-zoom="reset" title="Centrar en el cajón" aria-label="Centrar">&#8982;</button>' +
              "</div>" +
              '<div class="aero-map__compass" id="aero-map-compass"></div>' +
            "</div>" +
          "</div>" +

          '<div class="aero-map__hud">' +
            '<span id="aero-map-coords">' + escapeHtml(mv.selectedLabel) + "</span>" +
            '<span class="aero-map__scale" id="aero-map-scale"></span>' +
          "</div>" +

          '<div class="aero-map__legend">' +
            '<div class="aero-map__legend-items">' +
              '<span class="aero-map__legend-item"><span class="aero-swatch aero-swatch--cajon"></span> Caj&oacute;n de vuelo</span>' +
              '<span class="aero-map__legend-item"><span class="aero-swatch aero-swatch--vertex"></span> V&eacute;rtices V1&ndash;V4</span>' +
              '<span class="aero-map__legend-item"><span class="aero-swatch aero-swatch--pista"></span> Despegue / Pista (20.000 m&sup2;)</span>' +
              '<span class="aero-map__legend-item"><span class="aero-swatch aero-swatch--sede"></span> Sede ADMA (Hangar 6)</span>' +
            "</div>" +
            '<span class="xs mono">z' + mv.zoom + " &middot; Esri Imagery</span>" +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function updateAeroMapWindBadge() {
    const el = document.getElementById("aero-map-compass");
    if (!el) return;
    const wd = state.weather && state.weather.data && state.weather.data.current;
    const compassSvg = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,2 16,13 12,11 8,13" fill="#ffffff"></polygon><text x="12" y="22" text-anchor="middle" font-size="8" font-family="sans-serif" font-weight="bold" fill="#d9d9d9">N</text></svg>';
    if (wd && Number.isFinite(wd.windSpeed10m)) {
      el.innerHTML = compassSvg + "<span>" + renderWindArrowSvg(wd.windDir10m) + " " + escapeHtml(fmtNum(wd.windSpeed10m, 0, " km/h")) + " " + escapeHtml(degreesToCardinal(wd.windDir10m)) + "</span>";
    } else {
      el.innerHTML = compassSvg + "<span>N &middot; ATZ-GEZ</span>";
    }
  }

  function mountAeroMap() {
    const viewport = document.getElementById("aero-map-viewport");
    const tilesEl = document.getElementById("aero-map-tiles");
    const svgEl = document.getElementById("aero-map-svg");
    const scaleEl = document.getElementById("aero-map-scale");
    const coordsEl = document.getElementById("aero-map-coords");
    if (!viewport || !tilesEl || !svgEl) return;

    if (mapDragCleanup) {
      mapDragCleanup();
      mapDragCleanup = null;
    }

    const mv = state.mapView;
    const W = viewport.clientWidth || 720;
    const H = viewport.clientHeight || 440;
    const z = mv.zoom;
    const maxTile = Math.pow(2, z);
    const centerPx = lonLatToWorldPx(mv.centerLat, mv.centerLon, z);

    function toScreen(lat, lon) {
      const wp = lonLatToWorldPx(lat, lon, z);
      return {
        x: wp.x - centerPx.x + W / 2,
        y: wp.y - centerPx.y + H / 2
      };
    }

    // 1. Render Web Mercator tiles
    const topLeftWx = centerPx.x - W / 2;
    const topLeftWy = centerPx.y - H / 2;
    const txMin = Math.floor(topLeftWx / 256);
    const txMax = Math.floor((topLeftWx + W) / 256);
    const tyMin = Math.max(0, Math.floor(topLeftWy / 256));
    const tyMax = Math.min(maxTile - 1, Math.floor((topLeftWy + H) / 256));

    let tilesHtml = "";
    for (let ty = tyMin; ty <= tyMax; ty++) {
      for (let tx = txMin; tx <= txMax; tx++) {
        const wrappedX = ((tx % maxTile) + maxTile) % maxTile;
        const left = Math.round(tx * 256 - topLeftWx);
        const top = Math.round(ty * 256 - topLeftWy);
        const src = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/" + z + "/" + ty + "/" + wrappedX;
        tilesHtml += '<img src="' + src + '" alt="" draggable="false" style="left:' + left + "px;top:" + top + 'px;" onerror="this.style.display=\'none\'">';
      }
    }
    tilesEl.className = "aero-map__tiles";
    tilesEl.innerHTML = tilesHtml;

    // 2. Render geo-projected SVG overlay
    const verts = parseCajonVertices(state.clubSheet.coordCajon);
    const takeoff = parseLatLon(state.clubSheet.coordDespegue) || { lat: -34.668241, lon: -59.027699 };
    const campo = parseLatLon(state.clubSheet.coordenadas) || { lat: -34.670105, lon: -59.028756 };
    const sede = { lat: -34.679070, lon: -59.035010 };

    let svg = '<defs>' +
      '<pattern id="cajon-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
        '<line x1="0" y1="0" x2="0" y2="10" stroke="#ffffff" stroke-width="1.6" stroke-opacity="0.30"></line>' +
      "</pattern>" +
    "</defs>";

    // Retícula sutil de respaldo (visible si fallan los tiles offline)
    for (let gx = 64; gx < W; gx += 64) {
      svg += '<line x1="' + gx + '" y1="0" x2="' + gx + '" y2="' + H + '" stroke="#999999" stroke-opacity="0.18" stroke-width="1"></line>';
    }
    for (let gy = 64; gy < H; gy += 64) {
      svg += '<line x1="0" y1="' + gy + '" x2="' + W + '" y2="' + gy + '" stroke="#999999" stroke-opacity="0.18" stroke-width="1"></line>';
    }

    // Cajón de vuelo
    if (mv.showCajon && verts.length >= 3) {
      const sVerts = verts.map(function (v) { return Object.assign({}, v, toScreen(v.lat, v.lon)); });
      const pointsStr = sVerts.map(function (p) { return p.x.toFixed(1) + "," + p.y.toFixed(1); }).join(" ");
      let sumX = 0, sumY = 0;
      sVerts.forEach(function (p) { sumX += p.x; sumY += p.y; });
      const cx = sumX / sVerts.length;
      const cy = sumY / sVerts.length;

      svg += '<polygon points="' + pointsStr + '" fill="rgba(17,17,17,0.18)" pointer-events="none"></polygon>';
      svg += '<polygon points="' + pointsStr + '" fill="url(#cajon-hatch)" pointer-events="none"></polygon>';
      svg += '<polygon points="' + pointsStr + '" fill="none" stroke="#111111" stroke-width="3.6" stroke-linejoin="round" pointer-events="none"></polygon>';
      svg += '<polygon points="' + pointsStr + '" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-dasharray="7 5" stroke-linejoin="round" pointer-events="none"></polygon>';

      // Etiqueta central del cajón
      svg += '<g pointer-events="none">' +
        '<rect x="' + (cx - 88).toFixed(1) + '" y="' + (cy - 18).toFixed(1) + '" width="176" height="32" rx="4" fill="rgba(17,17,17,0.86)" stroke="#ffffff" stroke-width="1"></rect>' +
        '<text x="' + cx.toFixed(1) + '" y="' + (cy - 4).toFixed(1) + '" text-anchor="middle" fill="#ffffff" font-family="ui-monospace, monospace" font-size="9.5" font-weight="bold">CAJÓN DE VUELO VOLÁ</text>' +
        '<text x="' + cx.toFixed(1) + '" y="' + (cy + 8).toFixed(1) + '" text-anchor="middle" fill="#e6e6e6" font-family="ui-monospace, monospace" font-size="8">TECHO 350 ft · ATZ-GEZ</text>' +
      "</g>";

      // Vértices V1..V4
      sVerts.forEach(function (v) {
        const isNorth = v.quad.startsWith("N");
        const isWest = v.quad.endsWith("O");
        const lx = isWest ? v.x - 44 : v.x + 12;
        const ly = isNorth ? v.y - 22 : v.y + 10;
        const info = v.id + " (" + v.quad + "): " + v.lat.toFixed(6) + "°, " + v.lon.toFixed(6) + "°";
        svg += '<g class="aero-map__marker" data-map-point="' + escapeHtml(info) + '">' +
          '<circle cx="' + v.x.toFixed(1) + '" cy="' + v.y.toFixed(1) + '" r="6" fill="#ffffff" stroke="#111111" stroke-width="2"></circle>' +
          '<circle cx="' + v.x.toFixed(1) + '" cy="' + v.y.toFixed(1) + '" r="2" fill="#111111"></circle>' +
          '<rect x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" width="32" height="14" rx="2" fill="rgba(255,255,255,0.92)" stroke="#111111" stroke-width="1"></rect>' +
          '<text x="' + (lx + 16).toFixed(1) + '" y="' + (ly + 10.5).toFixed(1) + '" text-anchor="middle" fill="#000000" font-family="ui-monospace, monospace" font-size="8.5" font-weight="bold">' + v.id + "</text>" +
        "</g>";
      });
    }

    // Zona de Despegue / Pista (20.000 m² ~ 141 m x 141 m)
    const mPerPx = 156543.03392 * Math.cos(takeoff.lat * Math.PI / 180) / Math.pow(2, z);
    const pistaSide = Math.max(14, 141 / mPerPx);
    const sTakeoff = toScreen(takeoff.lat, takeoff.lon);
    const takeoffInfo = "Despegue / Pista (20.000 m²): " + takeoff.lat.toFixed(6) + "°, " + takeoff.lon.toFixed(6) + "°";
    svg += '<g class="aero-map__marker" data-map-point="' + escapeHtml(takeoffInfo) + '">' +
      '<rect x="' + (sTakeoff.x - pistaSide / 2).toFixed(1) + '" y="' + (sTakeoff.y - pistaSide / 2).toFixed(1) + '" width="' + pistaSide.toFixed(1) + '" height="' + pistaSide.toFixed(1) + '" transform="rotate(-27 ' + sTakeoff.x.toFixed(1) + " " + sTakeoff.y.toFixed(1) + ')" fill="rgba(255,255,255,0.35)" stroke="#111111" stroke-width="2"></rect>' +
      '<circle cx="' + sTakeoff.x.toFixed(1) + '" cy="' + sTakeoff.y.toFixed(1) + '" r="4.5" fill="#111111" stroke="#ffffff" stroke-width="1.5"></circle>' +
      '<rect x="' + (sTakeoff.x + 12).toFixed(1) + '" y="' + (sTakeoff.y - 9).toFixed(1) + '" width="88" height="16" rx="3" fill="rgba(255,255,255,0.95)" stroke="#111111" stroke-width="1"></rect>' +
      '<text x="' + (sTakeoff.x + 56).toFixed(1) + '" y="' + (sTakeoff.y + 2.5).toFixed(1) + '" text-anchor="middle" fill="#000000" font-family="ui-monospace, monospace" font-size="8" font-weight="bold">Despegue / Pista</text>' +
    "</g>";

    // Marcador Campo VOLÁ
    const sCampo = toScreen(campo.lat, campo.lon);
    const campoInfo = "Campo VOLÁ: " + campo.lat.toFixed(6) + "°, " + campo.lon.toFixed(6) + "°";
    svg += '<g class="aero-map__marker" data-map-point="' + escapeHtml(campoInfo) + '">' +
      '<circle cx="' + sCampo.x.toFixed(1) + '" cy="' + sCampo.y.toFixed(1) + '" r="3.5" fill="#ffffff" stroke="#111111" stroke-width="1.5"></circle>' +
    "</g>";

    // Marcador Sede ADMA · Hangar 6
    const sSede = toScreen(sede.lat, sede.lon);
    const sedeInfo = "Sede ADMA (Hangar 6 Oeste): -34.679070°, -59.035010°";
    svg += '<g class="aero-map__marker" data-map-point="' + escapeHtml(sedeInfo) + '">' +
      '<rect x="' + (sSede.x - 8).toFixed(1) + '" y="' + (sSede.y - 8).toFixed(1) + '" width="16" height="16" rx="3" fill="#111111" stroke="#ffffff" stroke-width="1.8"></rect>' +
      '<path d="M' + (sSede.x - 4.5).toFixed(1) + " " + (sSede.y + 1).toFixed(1) + " L" + sSede.x.toFixed(1) + " " + (sSede.y - 4).toFixed(1) + " L" + (sSede.x + 4.5).toFixed(1) + " " + (sSede.y + 1).toFixed(1) + " V" + (sSede.y + 4.5).toFixed(1) + " H" + (sSede.x - 4.5).toFixed(1) + ' Z" fill="#ffffff"></path>' +
      '<rect x="' + (sSede.x - 126).toFixed(1) + '" y="' + (sSede.y - 9).toFixed(1) + '" width="114" height="17" rx="3" fill="rgba(17,17,17,0.92)" stroke="#ffffff" stroke-width="1"></rect>' +
      '<text x="' + (sSede.x - 69).toFixed(1) + '" y="' + (sSede.y + 2.5).toFixed(1) + '" text-anchor="middle" fill="#ffffff" font-family="ui-monospace, monospace" font-size="8" font-weight="bold">Sede ADMA · Hangar 6</text>' +
    "</g>";

    svgEl.setAttribute("viewBox", "0 0 " + W + " " + H);
    svgEl.innerHTML = svg;

    // 3. Scale bar & compass wind badge
    if (scaleEl) {
      const sc = computeScaleBar(mv.centerLat, z);
      scaleEl.innerHTML = '<span>' + escapeHtml(sc.label) + '</span><span class="aero-map__scale-bar" style="width:' + sc.widthPx + 'px;"></span>';
    }
    updateAeroMapWindBadge();

    // 4. Drag-to-pan + live cursor coordinate readout
    if (typeof viewport.addEventListener === "function") {
      let dragging = false;
      let startX = 0, startY = 0, startCenterPx = null;

      function onDown(ev) {
        if (ev.target && ev.target.closest && (ev.target.closest(".aero-map__marker") || ev.target.closest(".aero-map__toolbar") || ev.target.closest(".aero-map__top-right"))) return;
        dragging = true;
        startX = ev.clientX;
        startY = ev.clientY;
        startCenterPx = lonLatToWorldPx(mv.centerLat, mv.centerLon, mv.zoom);
        viewport.classList.add("is-dragging");
      }
      function onMove(ev) {
        const rect = viewport.getBoundingClientRect ? viewport.getBoundingClientRect() : { left: 0, top: 0 };
        if (dragging && startCenterPx) {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          const next = worldPxToLonLat(startCenterPx.x - dx, startCenterPx.y - dy, mv.zoom);
          mv.centerLat = next.lat;
          mv.centerLon = next.lon;
          startX = ev.clientX;
          startY = ev.clientY;
          startCenterPx = lonLatToWorldPx(mv.centerLat, mv.centerLon, mv.zoom);
          mountAeroMap();
          return;
        }
        if (coordsEl) {
          const mx = ev.clientX - rect.left;
          const my = ev.clientY - rect.top;
          const cur = worldPxToLonLat(centerPx.x - W / 2 + mx, centerPx.y - H / 2 + my, z);
          coordsEl.textContent = "Cursor: " + cur.lat.toFixed(6) + "°, " + cur.lon.toFixed(6) + "°";
        }
      }
      function onUp() {
        dragging = false;
        viewport.classList.remove("is-dragging");
      }
      function onLeave() {
        onUp();
        if (coordsEl) coordsEl.textContent = mv.selectedLabel;
      }

      viewport.addEventListener("pointerdown", onDown);
      viewport.addEventListener("pointermove", onMove);
      viewport.addEventListener("pointerup", onUp);
      viewport.addEventListener("pointerleave", onLeave);

      mapDragCleanup = function () {
        viewport.removeEventListener("pointerdown", onDown);
        viewport.removeEventListener("pointermove", onMove);
        viewport.removeEventListener("pointerup", onUp);
        viewport.removeEventListener("pointerleave", onLeave);
      };
    }
  }

  function setRole(newRole, silent) {
    if (!ROLE_META[newRole]) return;
    state.role = newRole;
    updateChrome();
    if (!silent) {
      showToast("Vista cambiada a: " + ROLE_META[newRole].label);
    }
  }

  /* ------------------------------------------------------------------------
     Shared Page Fragments
     ------------------------------------------------------------------------ */
  function renderPageHeader(opts) {
    const crumbs = opts.crumbs || [];
    const crumbHtml = crumbs.map(function (c, i) {
      const sep = i > 0 ? '<span aria-hidden="true">/</span>' : "";
      if (c.href && i < crumbs.length - 1) {
        return sep + '<a href="' + c.href + '">' + escapeHtml(c.label) + "</a>";
      }
      return sep + "<span>" + escapeHtml(c.label) + "</span>";
    }).join(" ");

    const levelClass = opts.level && opts.level !== "public" ? " page-header--" + opts.level : "";
    const badgeHtml = opts.level && opts.level !== "public" ? roleBadge(opts.level) : "";
    const subnavHtml = opts.subnavKey ? renderSubnav(opts.subnavKey, opts.route) : "";

    return (
      '<section class="page-header' + levelClass + '">' +
        '<div class="page-header__top">' +
          '<nav class="breadcrumbs" aria-label="Ruta de navegación">' + crumbHtml + "</nav>" +
          badgeHtml +
        "</div>" +
        "<h1>" + escapeHtml(opts.title) + "</h1>" +
      "</section>" +
      subnavHtml
    );
  }

  function renderSubnav(key, activeRoute) {
    const items = SUBNAVS[key] || [];
    return (
      '<nav class="subnav" aria-label="Secciones relacionadas">' +
        items.map(function (item) {
          const active = item.route === activeRoute ? " is-active" : "";
          return '<a class="subnav__link' + active + '" href="' + item.route + '">' + escapeHtml(item.label) + "</a>";
        }).join("") +
      "</nav>"
    );
  }

  function renderFieldOpenWidget() {
    const fo = state.fieldOpen;
    const isAdmin = roleHasAccess("admin");
    return (
      '<div class="field-open-wrap">' +
        '<aside class="field-open-card' + (fo.isOpen ? "" : " field-open-card--closed") + '" aria-label="Estado del campo">' +
          '<div class="field-open-card__top">' +
            '<span class="small"><strong>Estado del campo</strong></span>' +
            '<span class="field-open-pill ' + (fo.isOpen ? "field-open-pill--open" : "field-open-pill--closed") + '">' +
              (fo.isOpen ? "ABIERTO" : "CERRADO") +
            "</span>" +
          "</div>" +
          (fo.note ? '<p class="xs muted" style="margin:0;">' + escapeHtml(fo.note) + "</p>" : "") +
          '<div class="xs mono muted">Actualizado: ' + escapeHtml(fo.updatedAt) + "</div>" +
          (isAdmin
            ? '<div class="field-open-card__admin">' +
                '<button type="button" class="btn btn--sm" data-toggle-field-open>' +
                  (fo.isOpen ? "Cerrar campo" : "Abrir campo") +
                "</button>" +
                '<a href="#/admin/parametros" class="xs muted">Editar en Administraci&oacute;n</a>' +
              "</div>"
            : ""
          ) +
        "</aside>" +
      "</div>"
    );
  }

  function renderFieldStatusBanner(includeLink) {
    const fo = state.fieldOpen;
    const mod = fo.isOpen ? "status-banner--habilitado" : "status-banner--suspendido";
    const statusText = fo.isOpen ? "ABIERTO" : "CERRADO";

    return (
      '<div class="status-banner ' + mod + '">' +
        '<div>' +
          '<span class="status-banner__pill">CAMPO: ' + statusText + "</span>" +
          (fo.note ? '<div class="small muted" style="margin-top:0.35rem;">' + escapeHtml(fo.note) + "</div>" : "") +
          '<div class="xs mono muted" style="margin-top:0.2rem;">Actualizado: ' + escapeHtml(fo.updatedAt) + "</div>" +
        "</div>" +
        (includeLink ? '<a class="btn btn--sm" href="#/clima">Ver clima</a>' : "") +
      "</div>"
    );
  }

  function renderAccessGate(requiredRole, title, route) {
    const meta = ROLE_META[requiredRole];
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: title }],
          level: requiredRole,
          title: title,
          desc: "Esta sección requiere iniciar sesión con un perfil habilitado.",
          route: route
        }) +
        '<div class="access-gate">' +
          '<div class="access-gate__icon" aria-hidden="true">' +
            '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
              '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>' +
              '<path d="M7 11V7a5 5 0 0 1 10 0v4"></path>' +
            '</svg>' +
          '</div>' +
          '<h2>Acceso restringido</h2>' +
          '<p class="muted">Esta secci&oacute;n es exclusiva para usuarios habilitados (<strong>' + escapeHtml(meta.label) + '</strong>). Inici&aacute; sesi&oacute;n con tu cuenta para continuar.</p>' +
          '<div class="btn-row" style="justify-content:center;margin-top:1rem;">' +
            '<a href="#/login" class="btn btn--primary">Ingresar</a>' +
            '<a href="#/inicio" class="btn">Volver al inicio</a>' +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  /* ------------------------------------------------------------------------
     Page Renderers (All 21 routes from sitemap_vola.png + #/mapa)
     ------------------------------------------------------------------------ */
  function getNewsPerView() {
    if (window.innerWidth <= 640) return 1;
    if (window.innerWidth <= 960) return 2;
    return 3;
  }

  function pageInicio() {
    const perView = getNewsPerView();
    const totalNews = state.news.length;
    const maxOffset = Math.max(0, totalNews - perView);
    if (state.newsOffset > maxOffset) state.newsOffset = maxOffset;
    if (state.newsOffset < 0) state.newsOffset = 0;
    const visibleNews = state.news.slice(state.newsOffset, state.newsOffset + perView);
    const rangeStart = totalNews === 0 ? 0 : state.newsOffset + 1;
    const rangeEnd = Math.min(totalNews, state.newsOffset + perView);
    const counterText = perView === 1
      ? rangeStart + " / " + totalNews
      : rangeStart + "&ndash;" + rangeEnd + " de " + totalNews;

    return (
      '<div class="container">' +
        '<section class="noticeboard" id="novedades" aria-label="Cartelera de novedades">' +
          '<div class="noticeboard__header">' +
            '<h2 class="noticeboard__title">Cartelera de novedades (' + totalNews + ")</h2>" +
            '<div class="noticeboard__controls">' +
              (totalNews > 0
                ? '<div class="noticeboard__pager">' +
                    '<span class="noticeboard__counter">' + counterText + "</span>" +
                    '<div class="noticeboard__nav" role="group" aria-label="Desplazar novedades">' +
                      '<button type="button" class="noticeboard__arrow" data-news-prev aria-label="Novedad anterior"' + (state.newsOffset <= 0 ? " disabled" : "") + '>&#8249;</button>' +
                      '<button type="button" class="noticeboard__arrow" data-news-next aria-label="Siguiente novedad"' + (state.newsOffset >= maxOffset ? " disabled" : "") + '>&#8250;</button>' +
                    "</div>" +
                  "</div>"
                : ""
              ) +
              '<div class="noticeboard__links">' +
                '<a href="#/novedades" class="noticeboard__link">Ver todo</a>' +
                (roleHasAccess("instructor") ? '<a href="#/instructor/novedades" class="noticeboard__link">+ Cargar</a>' : "") +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div class="noticeboard__grid">' +
            (totalNews === 0
              ? '<div class="noticeboard__card"><p class="small muted">Sin novedades publicadas por el momento.</p></div>'
              : visibleNews.map(function (n) {
                  return (
                    '<article class="noticeboard__card">' +
                      '<div class="noticeboard__date">' + escapeHtml(n.date) + "</div>" +
                      '<h3>' + escapeHtml(n.title) + "</h3>" +
                      '<p class="small muted">' + escapeHtml(n.summary) + "</p>" +
                    "</article>"
                  );
                }).join("")
            ) +
          "</div>" +
        "</section>" +

        '<section class="hero">' +
          '<div>' +
            '<div class="hero__eyebrow">Escuela Argentina de Paramotor &middot; Sub-Comisi&oacute;n A.D.M.A.</div>' +
            '<h1>VOL&Aacute; / ADMA</h1>' +
            '<p>Escuela Argentina de Paramotor y Sub-Comisi&oacute;n de Paramotor &amp; Paratrike de A.D.M.A. Vuelos bautismo, cursos de piloto, estado del campo y sector privado para socios y alumnos.</p>' +
            renderFieldOpenWidget() +
          "</div>" +
          '<div class="wire-media wire-media--hero">' +
            '<span class="wire-media__label">Foto destacada &mdash; Vuelo en paramotor sobre el predio</span>' +
          "</div>" +
        "</section>" +

        '<section id="quienes-somos" style="margin-top:1.75rem;">' +
          '<div class="section-title"><h2>Qui&eacute;nes somos / El club</h2></div>' +

          '<div class="grid grid--sidebar">' +
            '<div class="panel">' +
              '<h3>Historia de VOL&Aacute; / Sub-Comisi&oacute;n ADMA</h3>' +
              '<p>VOL&Aacute; es la primera Escuela de Paramotor en Buenos Aires, ubicada dentro del Aer&oacute;dromo de General Rodr&iacute;guez (a 70 km del centro de la Ciudad de Buenos Aires), junto a la Sub-Comisi&oacute;n de Paramotor &amp; Paratrike de A.D.M.A.</p>' +
              '<p class="muted small">&ldquo;En el aire quien vuela es el parapente. Dependemos del conocimiento de la t&eacute;cnica, del medio y de la aplicaci&oacute;n que sepamos hacer de la t&aacute;ctica de vuelo. Ser piloto significa, sobre todo, anticiparse a los problemas.&rdquo;</p>' +
              '<div class="wire-media wire-media--card" style="margin-top:0.75rem;">' +
                '<span class="wire-media__label">Foto grupal &mdash; Pilotos y alumnos en el predio</span>' +
              "</div>" +
            "</div>" +
            '<aside class="panel panel--muted">' +
              '<h3>Ficha general</h3>' +
              '<ul class="small ficha-summary-list">' +
                '<li><strong>Entidad:</strong> ' + escapeHtml(state.clubSheet.entidad) + "</li>" +
                '<li><strong>Escuela:</strong> ' + escapeHtml(state.clubSheet.nombreFantasia) + "</li>" +
                '<li><strong>Responsable:</strong> ' + escapeHtml(state.clubSheet.presidente) + "</li>" +
                '<li><strong>Ubicaci&oacute;n:</strong> ' + escapeHtml(state.clubSheet.ciudad + ", " + state.clubSheet.provincia) + "</li>" +
                '<li><strong>Pista:</strong> ' + escapeHtml(state.clubSheet.tipoPista) + "</li>" +
                '<li><strong>Techo m&aacute;ximo:</strong> ' + escapeHtml(state.clubSheet.techoMaximo) + "</li>" +
                '<li><strong>Actividades:</strong> ' + escapeHtml(getActiveLabels(state.clubSheet.actividadesPrincipales, CLUB_SHEET_LABELS.actividadesPrincipales)) + "</li>" +
                '<li><strong>Emergencias:</strong> ' + escapeHtml(state.clubSheet.telEmergencias + " — " + state.clubSheet.centroSalud) + "</li>" +
              "</ul>" +
              '<div class="btn-row">' +
                '<button type="button" class="btn btn--sm btn--primary" data-download-club-pdf>Descargar ficha (PDF)</button>' +
                '<a href="#/ficha" class="btn btn--sm">Ver ficha completa</a>' +
              "</div>" +
            "</aside>" +
          "</div>" +

          '<section class="panel">' +
            '<div class="panel__header"><h3>Comisi&oacute;n Directiva / Autoridades</h3></div>' +
            '<div class="grid grid--4">' +
              [
                { role: "Presidente Sub-Comisión", name: "Sub-Comisión ADMA" },
                { role: "Secretaría", name: "Titular a confirmar" },
                { role: "Tesorería", name: "Titular a confirmar" },
                { role: "Vocal / Seguridad", name: "Titular a confirmar" }
              ].map(function (a) {
                return (
                  '<div class="card card--alt">' +
                    '<div class="wire-media" style="min-height:92px;"><span class="xs">Foto</span></div>' +
                    '<strong>' + escapeHtml(a.name) + "</strong>" +
                    '<span class="xs muted">' + escapeHtml(a.role) + "</span>" +
                  "</div>"
                );
              }).join("") +
            "</div>" +
          "</section>" +

          '<section class="panel">' +
            '<div class="panel__header"><h3>Equipo de Instructores</h3></div>' +
            '<div class="grid grid--3">' +
              [
                { name: "Oscar \"Pely\" Báez", bio: "Instructor Federado y creador de la Escuela Argentina de Paramotor VOLÁ en General Rodríguez." },
                { name: "Instructores colaboradores", bio: "Acompañamiento en prácticas de inflado en tierra, curso inicial y adaptación de pilotos." },
                { name: "Coordinación de campo", bio: "Organización de despegues, manga de viento y plan de contingencia en el predio." }
              ].map(function (i) {
                return (
                  '<div class="card">' +
                    '<strong>' + escapeHtml(i.name) + "</strong>" +
                    '<p class="small muted">' + escapeHtml(i.bio) + "</p>" +
                  "</div>"
                );
              }).join("") +
            "</div>" +
          "</section>" +
        "</section>" +

        '<section id="ubicacion" style="margin-top:1.75rem;">' +
          '<div class="section-title"><h2>Ubicaci&oacute;n y caj&oacute;n de vuelo</h2></div>' +

          '<div class="grid grid--sidebar">' +
            renderAeroMapShell() +

            '<aside class="panel panel--muted">' +
              '<h3>C&oacute;mo llegar</h3>' +
              '<p class="small"><strong>Sede:</strong> ' + escapeHtml(state.siteParams.predio) + "</p>" +
              '<p class="small"><strong>Ubicaci&oacute;n:</strong> ' + escapeHtml(state.siteParams.ciudad) + "</p>" +
              '<p class="small"><strong>Acceso:</strong> ' + escapeHtml(state.clubSheet.direccion) + "</p>" +
              '<p class="small"><strong>Coord. Sede:</strong> <span class="mono">-34.679070&deg;, -59.035010&deg;</span></p>' +
              '<p class="small"><strong>Coord. Campo:</strong> <span class="mono">' + escapeHtml(state.clubSheet.coordenadas) + "</span></p>" +
              '<p class="small"><strong>Despegue / Aterrizaje:</strong> <span class="mono">' + escapeHtml(state.clubSheet.coordDespegue) + "</span></p>" +
              '<div class="btn-row" style="margin-top:0.75rem;">' +
                '<a href="' + escapeHtml(state.clubSheet.mapsCampo) + '" target="_blank" rel="noopener noreferrer" class="btn btn--sm btn--primary">Maps Campo</a>' +
                '<a href="' + escapeHtml(state.clubSheet.mapsSede) + '" target="_blank" rel="noopener noreferrer" class="btn btn--sm">Maps Sede</a>' +
                '<a href="#/clima" class="btn btn--sm">Estado del campo</a>' +
              "</div>" +
            "</aside>" +
          "</div>" +

          '<section class="panel">' +
            '<h3>Lineamientos del caj&oacute;n de vuelo y seguridad</h3>' +
            '<div class="grid grid--3">' +
              '<div class="card card--alt"><strong>Techo m&aacute;ximo</strong><p class="small muted">' + escapeHtml(state.clubSheet.techoMaximo) + '. Pista: ' + escapeHtml(state.clubSheet.tipoPista) + '.</p></div>' +
              '<div class="card card--alt"><strong>V&eacute;rtices del caj&oacute;n</strong><p class="xs mono muted" style="white-space:pre-line;">' + escapeHtml(state.clubSheet.coordCajon) + "</p></div>" +
              '<div class="card card--alt"><strong>Plan de contingencia</strong><p class="small muted">Emergencias: ' + escapeHtml(state.clubSheet.telEmergencias) + " &middot; " + escapeHtml(state.clubSheet.centroSalud) + " (" + escapeHtml(state.clubSheet.distanciaSaludKm) + " km).</p></div>" +
            "</div>" +
          "</section>" +
        "</section>" +
      "</div>"
    );
  }

  function pageFichaClub() {
    const cs = state.clubSheet;
    const agrupText = cs.tipoAgrupacion === "Otros" && cs.tipoAgrupacionOtros
      ? "Otros (" + cs.tipoAgrupacionOtros + ")"
      : cs.tipoAgrupacion;

    function kvRow(label, valHtml) {
      return "<tr><th>" + escapeHtml(label) + "</th><td>" + valHtml + "</td></tr>";
    }

    function kvText(label, val) {
      const txt = (val === undefined || val === null || String(val).trim() === "") ? "—" : String(val);
      return kvRow(label, escapeHtml(txt));
    }

    return (
      '<div class="container">' +
        '<div class="no-print">' +
          renderPageHeader({
            crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Ficha general del club" }],
            level: "public",
            title: "Ficha general del club",
            desc: "Datos institucionales, ubicación, cajón de vuelo, servicios, emergencias y normativas del predio.",
            route: "#/ficha"
          }) +
          '<div class="btn-row" style="margin-bottom:1.25rem;">' +
            '<button type="button" class="btn btn--primary" data-download-club-pdf>Descargar planilla (PDF)</button>' +
            '<button type="button" class="btn" data-print-page>Imprimir</button>' +
            (roleHasAccess("admin") ? '<a href="#/admin/ficha" class="btn btn--dashed">Editar en Administraci&oacute;n</a>' : "") +
          "</div>" +
        "</div>" +

        '<div class="ficha-sheet-header">' +
          '<h2>FICHA GENERAL DEL CLUB &mdash; ' + escapeHtml(cs.nombreFantasia) + "</h2>" +
          "<p>" + escapeHtml(cs.entidad) + " &middot; Actualizada: " + escapeHtml(cs.updatedAt || "—") + "</p>" +
        "</div>" +

        '<div class="sheet-grid">' +
          '<section class="panel" style="margin-bottom:0;">' +
            '<h3>1. Datos del lugar de vuelo y contactos</h3>' +
            '<div class="table-wrap"><table class="sheet-kv"><tbody>' +
              kvText("Nombre fantasía", cs.nombreFantasia) +
              kvText("Denominación de la entidad", cs.entidad) +
              kvText("Presidente / Responsable / Contacto", cs.presidente) +
              kvText("Teléfono de contacto", cs.telefono) +
              kvText("WhatsApp de contacto", cs.whatsapp) +
              kvText("Sitio web", cs.web) +
              kvText("Correo electrónico", cs.email) +
              kvText("Facebook / Red principal", cs.facebook) +
            "</tbody></table></div>" +
          "</section>" +

          '<section class="panel" style="margin-bottom:0;">' +
            '<h3>2. Datos de ubicaci&oacute;n</h3>' +
            '<div class="table-wrap"><table class="sheet-kv"><tbody>' +
              kvText("Dirección", cs.direccion) +
              kvText("Ciudad", cs.ciudad) +
              kvText("Provincia", cs.provincia) +
              kvText("Coordenadas", cs.coordenadas) +
              kvText("Google Maps (Campo)", cs.mapsCampo) +
              kvText("Google Maps (Sede)", cs.mapsSede) +
              kvText("Otros datos de ubicación", cs.otrosUbicacion) +
            "</tbody></table></div>" +
          "</section>" +

          '<section class="panel" style="margin-bottom:0;">' +
            '<h3>3. Sobre el lugar de vuelo</h3>' +
            '<div class="table-wrap"><table class="sheet-kv"><tbody>' +
              kvText("Tipo de agrupación", agrupText) +
              kvRow("Entidad federada a la FAVL", ynBadge(cs.federadaFAVL)) +
              kvText("Tipo de pista", cs.tipoPista) +
              kvText("Coordenadas de despegue", cs.coordDespegue) +
              kvText("Coordenadas de aterrizaje", cs.coordAterrizaje) +
              kvText("Techo máximo de vuelo", cs.techoMaximo) +
              kvText("Coordenadas cajón de vuelo", cs.coordCajon) +
            "</tbody></table></div>" +
          "</section>" +

          '<section class="panel" style="margin-bottom:0;">' +
            '<h3>4. Actividades y acceso al predio</h3>' +
            '<div class="table-wrap"><table class="sheet-kv"><tbody>' +
              kvText("Actividades principales", getActiveLabels(cs.actividadesPrincipales, CLUB_SHEET_LABELS.actividadesPrincipales)) +
              kvText("Otras actividades", cs.otrasActividades) +
              kvText("Actividades comerciales relacionadas", getActiveLabels(cs.actividadesComerciales, CLUB_SHEET_LABELS.actividadesComerciales)) +
              kvText("Otras actividades comerciales", cs.otrasComerciales) +
              kvText("Actividades comerciales no relacionadas", cs.actividadesNoRelacionadas) +
              kvText("Acceso al predio", getActiveLabels(cs.accesoPredio, CLUB_SHEET_LABELS.accesoPredio)) +
              kvText("Otros accesos", cs.accesoOtros) +
            "</tbody></table></div>" +
          "</section>" +

          '<section class="panel" style="margin-bottom:0;">' +
            '<h3>5. Servicios espec&iacute;ficos de vuelo</h3>' +
            '<div class="table-wrap"><table class="sheet-kv"><tbody>' +
              CLUB_SHEET_LABELS.serviciosVuelo.map(function (item) {
                return kvRow(item.label, ynBadge(cs.serviciosVuelo[item.key]));
              }).join("") +
              kvText("Distancia estación de combustible", cs.distanciaEstacionKm ? cs.distanciaEstacionKm + " km" : "") +
              kvText("¿Se suspende por barro en el ingreso?", cs.suspendePorBarro) +
            "</tbody></table></div>" +
          "</section>" +

          '<section class="panel" style="margin-bottom:0;">' +
            '<h3>6. Emergencias</h3>' +
            '<div class="table-wrap"><table class="sheet-kv"><tbody>' +
              kvText("Teléfono de emergencias médicas locales", cs.telEmergencias) +
              kvText("Distancia al centro de salud pública", cs.distanciaSaludKm ? cs.distanciaSaludKm + " km" : "") +
              kvText("Centro de salud pública más cercano", cs.centroSalud) +
              kvText("Policía local", cs.telPolicia) +
              kvText("Bomberos local", cs.telBomberos) +
            "</tbody></table></div>" +
          "</section>" +

          '<section class="panel" style="margin-bottom:0;">' +
            '<h3>7. Servicios del predio, se&ntilde;al celular y alojamiento</h3>' +
            '<div class="table-wrap"><table class="sheet-kv"><tbody>' +
              CLUB_SHEET_LABELS.serviciosPredio.map(function (item) {
                return kvRow(item.label, ynBadge(cs.serviciosPredio[item.key]));
              }).join("") +
              kvText("Señal de datos celulares", getActiveLabels(cs.senalCelular, CLUB_SHEET_LABELS.senalCelular)) +
              kvText("Contacto de turismo local", cs.contactoTurismo) +
              kvText("¿Posee alojamiento propio para pernoctar?", cs.alojamientoPropio) +
              kvText("Detalle de alojamiento propio", cs.alojamientoPublicidad) +
              kvText("Alojamiento más cercano", cs.alojamientoCercanoKm ? cs.alojamientoCercanoKm + " km" : "") +
              kvText("Alojamiento recomendado", cs.alojamientoRecomendado) +
            "</tbody></table></div>" +
          "</section>" +

          '<section class="panel" style="margin-bottom:0;">' +
            '<h3>8. Reglas, normativas internas y descripci&oacute;n</h3>' +
            '<div class="table-wrap"><table class="sheet-kv"><tbody>' +
              kvText("Prohibiciones para pilotos", cs.prohibicionesPilotos) +
              CLUB_SHEET_LABELS.obligatoriedad.map(function (item) {
                return kvRow("Uso obligatorio: " + item.label, ynBadge(cs.obligatoriedad[item.key]));
              }).join("") +
              kvText("Otras obligatoriedades", cs.obligatoriedadOtros) +
              kvText("Descripción breve del lugar de vuelo", cs.descripcionBreve) +
            "</tbody></table></div>" +
          "</section>" +

          '<p class="xs muted" style="margin:0.25rem 0 0 0;">Nota: Los datos contenidos en la presente ficha fueron cargados por el responsable del lugar de vuelo.</p>' +
        "</div>" +
      "</div>"
    );
  }

  function pageNovedades() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Novedades" }],
          level: "public",
          title: "Novedades",
          desc: "Todas las novedades y avisos publicados en la cartelera del club.",
          route: "#/novedades"
        }) +

        '<div class="btn-row" style="justify-content:space-between;margin-bottom:1rem;">' +
          '<a href="#/inicio" class="btn btn--sm">&larr; Volver a Inicio</a>' +
          (roleHasAccess("instructor") ? '<a href="#/instructor/novedades" class="btn btn--sm btn--primary">+ Cargar novedad</a>' : "") +
        "</div>" +

        (state.news.length === 0
          ? '<div class="panel panel--dashed"><p class="small muted">Sin novedades publicadas por el momento.</p></div>'
          : '<div class="item-list">' +
              state.news.map(function (n) {
                return (
                  '<article class="panel" style="margin-bottom:0;">' +
                    '<div class="noticeboard__date" style="margin-bottom:0.35rem;">' + escapeHtml(n.date) + "</div>" +
                    '<h2>' + escapeHtml(n.title) + "</h2>" +
                    '<p class="small muted">' + escapeHtml(n.summary) + "</p>" +
                  "</article>"
                );
              }).join("") +
            "</div>"
        ) +
      "</div>"
    );
  }

  function pageVuelosBautismo() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Vuelos y Cursos" }, { label: "Vuelos bautismo" }],
          level: "public",
          title: "Vuelos bautismo",
          desc: "Experiencia de vuelo en tándem junto a un instructor habilitado. Sin experiencia previa.",
          route: "#/vuelos/bautismo"
        }) +

        renderFieldStatusBanner(true) +

        '<div class="grid grid--sidebar">' +
          '<section class="panel">' +
            '<div class="wire-media wire-media--card" style="margin-bottom:1rem;">' +
              '<span class="wire-media__label">Foto &mdash; Vuelo bautismo en paratrike</span>' +
            "</div>" +
            '<h2>¿En qu&eacute; consiste?</h2>' +
            '<p>El paramotor combina la sustentaci&oacute;n de un parapente con el empuje de un motor auxiliar. No es motordependiente: incluso con el motor apagado, el equipo sigue planeando en un descenso suave y preciso hasta aterrizar. Pod&eacute;s vivir la experiencia en <strong>paramotor</strong> o <strong>paratrike</strong> junto a un instructor habilitado.</p>' +
            '<h3>Incluye</h3>' +
            '<ul class="small" style="margin-bottom:1rem;">' +
              '<li>Briefing previo de seguridad e introducci&oacute;n al equipo</li>' +
              '<li>Equipamiento completo homologado (casco, arn&eacute;s, paraca&iacute;das de emergencia y radio)</li>' +
              '<li>Coordinaci&oacute;n de fecha y horario seg&uacute;n ventana meteorol&oacute;gica</li>' +
            "</ul>" +
            '<h3>Recomendaciones</h3>' +
            '<ul class="small">' +
              '<li>Revisar el estado del clima con la menor anticipaci&oacute;n posible</li>' +
              '<li>Calzado cerrado, pantal&oacute;n largo c&oacute;modo y abrigo cortaviento</li>' +
              '<li>Consultar condiciones particulares por WhatsApp antes de asistir al predio</li>' +
            "</ul>" +
          "</section>" +

          '<aside class="panel panel--muted">' +
            '<h3>Coordinaci&oacute;n y valor</h3>' +
            '<p style="font-size:1.25rem;font-weight:800;margin:0.25rem 0;">Consultar valor vigente</p>' +
            '<p class="xs muted">WhatsApp: ' + escapeHtml(state.siteParams.whatsapp) + '<br>Alt.: ' + escapeHtml(state.siteParams.telefonoSecundario) + "</p>" +
            '<p class="xs muted">El pago se coordina por WhatsApp o mediante link oficial de Mercado Pago.</p>' +
            '<hr style="border:0;border-top:1px solid var(--border);margin:0.85rem 0;">' +
            '<div class="btn-row" style="flex-direction:column;align-items:stretch;">' +
              '<button type="button" class="btn btn--primary" data-toast="Abriendo WhatsApp: ' + escapeHtml(state.siteParams.whatsapp) + '">Consultar por WhatsApp</button>' +
              '<button type="button" class="btn" data-toast="Redirigiendo al link oficial de Mercado Pago.">Pagar con Mercado Pago</button>' +
              '<a href="#/contacto" class="btn btn--dashed">Preguntas frecuentes</a>' +
            "</div>" +
          "</aside>" +
        "</div>" +
      "</div>"
    );
  }

  function pageVuelosCursos() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Vuelos y Cursos" }, { label: "Curso de piloto (inicial / adaptación)" }],
          level: "public",
          title: "Curso de piloto (inicial / adaptación)",
          desc: "Formación teórica y práctica para nuevos pilotos y adaptación desde otras disciplinas de vuelo.",
          route: "#/vuelos/cursos"
        }) +

        '<div class="grid grid--2">' +
          '<article class="card card--highlight">' +
            '<span class="badge badge--solid" style="align-self:flex-start;">Modalidad 1</span>' +
            '<h2>Aspirante Inicial</h2>' +
            '<p class="small muted">Pensado para quienes empiezan desde cero, sin experiencia previa en vuelo libre ni aviaci&oacute;n.</p>' +
            '<h4>Temario orientativo</h4>' +
            '<ul class="small">' +
              '<li>Aerodin&aacute;mica b&aacute;sica y meteorolog&iacute;a aplicada</li>' +
              '<li>Control en tierra (inflado frontal e invertido)</li>' +
              '<li>Seguridad, motores 2T, h&eacute;lices y chequeo pre-vuelo</li>' +
              '<li>Primeros vuelos solo guiados por radio</li>' +
              '<li>Tr&aacute;nsito, aterrizajes de precisi&oacute;n y normativa</li>' +
            "</ul>" +
            '<p class="small"><strong>Duraci&oacute;n estimada:</strong> ~60 horas de entrenamiento (aprox. 20 d&iacute;as / 3 a 4 meses cursando fines de semana ~3 hs diarias, sujeto a clima).</p>' +
            '<p class="small"><strong>Equipo:</strong> la escuela provee equipo de instrucci&oacute;n en las primeras etapas; armado y chequeo previo en 10&ndash;15 min.</p>' +
            '<div class="card__footer">' +
              '<a href="#/contacto" class="btn btn--sm btn--primary">Consultar inscripci&oacute;n</a>' +
              '<span class="xs muted">Licencia Piloto Federado (FAVL)</span>' +
            "</div>" +
          "</article>" +

          '<article class="card">' +
            '<span class="badge badge--outline" style="align-self:flex-start;">Modalidad 2</span>' +
            '<h2>Piloto en Adaptaci&oacute;n</h2>' +
            '<p class="small muted">Para pilotos con experiencia en parapente libre, aviaci&oacute;n u otra disciplina que buscan pasar a paramotor o paratrike.</p>' +
            '<h4>Temario orientativo</h4>' +
            '<ul class="small">' +
              '<li>Evaluaci&oacute;n inicial de nivel de inflado y control</li>' +
              '<li>Operaci&oacute;n, seguridad y empuje del paramotor / paratrike</li>' +
              '<li>Ajuste de suspentes, par&aacute;metros de vela reflex y trimmers</li>' +
              '<li>Procedimientos de emergencia con motor y fallo de planta</li>' +
              '<li>Vuelos de chequeo en el caj&oacute;n de vuelo ADMA</li>' +
            "</ul>" +
            '<p class="small"><strong>Duraci&oacute;n estimada:</strong> m&oacute;dulo intensivo personalizado seg&uacute;n experiencia.</p>' +
            '<p class="small"><strong>Equipo:</strong> puede realizarse con equipo propio verificado o de escuela.</p>' +
            '<div class="card__footer">' +
              '<a href="#/contacto" class="btn btn--sm">Pedir entrevista</a>' +
              '<span class="xs muted">M&oacute;dulo personalizado</span>' +
            "</div>" +
          "</article>" +
        "</div>" +
      "</div>"
    );
  }

  function pageVuelosAsociarse() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Vuelos y Cursos" }, { label: "Cómo asociarse" }],
          level: "public",
          title: "Cómo asociarse",
          desc: "Pasos simples para integrarse a la sub-comisión y obtener cuenta personal al sector privado.",
          route: "#/vuelos/asociarse"
        }) +

        '<ol class="steps" style="margin-bottom:1.25rem;">' +
          '<li class="step-item">' +
            '<span class="step-num">1</span>' +
            '<div><h3>Visita al predio y Ficha del club</h3><p class="small muted">Acercate a compartir un d&iacute;a de vuelo y conocer las instalaciones. Pod&eacute;s consultar o descargar la <a href="#/ficha">Ficha general del club (PDF)</a>.</p></div>' +
          "</li>" +
          '<li class="step-item">' +
            '<span class="step-num">2</span>' +
            '<div><h3>Caso A &mdash; Te interesa la actividad (Adherente)</h3><p class="small muted">Complet&aacute; la planilla <em>Datos Asociados Adherente</em>, agreg&aacute; una foto 4&times;4 y entreg&aacute; el original firmado. La Comisi&oacute;n informa valor de cuota, forma de pago y pautas de convivencia.</p></div>' +
          "</li>" +
          '<li class="step-item">' +
            '<span class="step-num">3</span>' +
            '<div><h3>Caso B &mdash; Quer&eacute;s comenzar el curso de piloto</h3><p class="small muted">Adem&aacute;s de la planilla de socio, entreg&aacute; <em>Acuerdo de liberaci&oacute;n piloto</em>, <em>Datos M&eacute;dicos / Apto F&iacute;sico</em> y le&eacute; el <em>Reglamento FAVL</em> junto al <em>Anexo Paramotor</em> para acceder a la licencia federada.</p></div>' +
          "</li>" +
          '<li class="step-item">' +
            '<span class="step-num">4</span>' +
            '<div><h3>Caso C &mdash; Ya sos piloto y quer&eacute;s volar en el predio</h3><p class="small muted">Present&aacute; la planilla de socio, fotocopia de credencial de piloto vigente, certificado psicof&iacute;sico (&lt; 1 a&ntilde;o) y acuerdo de liberaci&oacute;n. Luego Administraci&oacute;n activa tu rol <strong>Alumno / Socio</strong>.</p></div>' +
          "</li>" +
        "</ol>" +

        '<div class="grid grid--2">' +
          '<section class="panel">' +
            '<h3>Beneficios incluidos</h3>' +
            '<ul class="small">' +
              '<li>Uso del predio y caj&oacute;n de vuelo seg&uacute;n reglamento</li>' +
              '<li>Acceso a comunicados internos, manuales y videos ocultos</li>' +
              '<li>Participaci&oacute;n en encuentros y charlas de seguridad</li>' +
              '<li>Aviso directo de estado de campo y novedades</li>' +
            "</ul>" +
          "</section>" +
          '<section class="panel panel--muted">' +
            '<h3>¿Quer&eacute;s iniciar el tr&aacute;mite?</h3>' +
            (state.role === "usuario"
              ? (function () {
                  const rec = getActiveUserRecord();
                  if (rec && rec.requestedRole) {
                    return (
                      '<div class="notice small">Solicitud enviada: pediste pasar a rol <strong>' + escapeHtml(roleDisplayName(rec.requestedRole)) + '</strong> (pendiente de aprobaci&oacute;n por Administraci&oacute;n).</div>' +
                      '<div class="btn-row">' +
                        '<a href="#/cuenta/consultas" class="btn btn--primary">Mis consultas</a>' +
                        '<a href="#/contacto" class="btn">Enviar consulta</a>' +
                      "</div>"
                    );
                  }
                  return (
                    '<p class="small muted">Ya ten&eacute;s cuenta de <strong>Usuario</strong>. Pod&eacute;s solicitar pasar a <strong>Alumno / Socio</strong> para que Administraci&oacute;n apruebe tu alta.</p>' +
                    '<div class="btn-row">' +
                      '<button type="button" class="btn btn--primary" data-request-role="socio">Solicitar ser Alumno / Socio</button>' +
                      '<a href="#/contacto" class="btn">Enviar consulta</a>' +
                    "</div>"
                  );
                })()
              : '<p class="small muted">Escrib&iacute;nos desde la secci&oacute;n de contacto o cre&aacute; tu cuenta para ir avanzando con el alta.</p>' +
                '<div class="btn-row">' +
                  '<a href="#/registro" class="btn btn--primary">Registrarse</a>' +
                  '<a href="#/contacto" class="btn">Enviar consulta</a>' +
                  '<a href="#/login" class="btn">Ya tengo cuenta</a>' +
                "</div>"
            ) +
          "</section>" +
        "</div>" +
      "</div>"
    );
  }

  const WINDY_LAYERS = [
    { key: "wind", label: "Viento superficie", overlay: "wind", level: "surface", zoom: 11 },
    { key: "gust", label: "Ráfagas", overlay: "gust", level: "surface", zoom: 11 },
    { key: "wind100m", label: "100 m / 330 ft", overlay: "wind", level: "100m", zoom: 11 },
    { key: "wind950h", label: "600 m / 2000 ft", overlay: "wind", level: "950h", zoom: 10 },
    { key: "rain", label: "Precipitaciones", overlay: "rain", level: "surface", zoom: 9 },
    { key: "lclouds", label: "Nubosidad baja", overlay: "lclouds", level: "surface", zoom: 10 }
  ];

  function getWindyLayer(key) {
    return WINDY_LAYERS.find(function (l) { return l.key === key; }) || WINDY_LAYERS[0];
  }

  function buildWindyExternalUrl(layer) {
    return (
      "https://www.windy.com/-34.668/-59.028?" +
      encodeURIComponent(layer.overlay) +
      ",-34.668,-59.028," +
      layer.zoom
    );
  }

  let radarFetchPromise = null;
  async function fetchRainViewerFrame() {
    const now = Date.now();
    if (state.weather.radarFrame && (now - state.weather.radarFetchedAt) < 10 * 60 * 1000) {
      return state.weather.radarFrame;
    }
    if (radarFetchPromise) return radarFetchPromise;
    radarFetchPromise = (async function () {
      try {
        const json = await fetchWithTimeout("https://api.rainviewer.com/public/weather-maps.json", {}, 5000);
        const past = json && json.radar && Array.isArray(json.radar.past) ? json.radar.past : [];
        if (past.length > 0 && json.host) {
          const latest = past[past.length - 1];
          state.weather.radarFrame = {
            host: String(json.host),
            path: String(latest.path),
            time: latest.time
          };
          state.weather.radarFetchedAt = Date.now();
          if (getCurrentRoute() === "#/clima" && state.weather.windyLayer === "rain") {
            mountWeatherMap();
          }
          return state.weather.radarFrame;
        }
      } catch (e) {
        // Sin radar disponible: se muestran anillos de distancia + datos Open-Meteo
      } finally {
        radarFetchPromise = null;
      }
      return null;
    })();
    return radarFetchPromise;
  }

  function getWeatherMapSnapshot(hourIdx) {
    const data = state.weather && state.weather.data;
    if (!data) {
      return {
        label: "Cargando...",
        totalHours: 1,
        idx: 0,
        snap: null
      };
    }
    const hourly = Array.isArray(data.hourly) ? data.hourly : [];
    const cur = data.current || {};
    const maxIdx = Math.max(0, hourly.length - 1);
    const idx = Math.max(0, Math.min(maxIdx, Number(hourIdx) || 0));
    if (idx > 0 && hourly[idx]) {
      const h = hourly[idx];
      return {
        label: "+" + idx + " h · " + h.timeLabel,
        totalHours: hourly.length,
        idx: idx,
        snap: {
          windSpeed10m: h.windSpeed10m !== null && h.windSpeed10m !== undefined ? h.windSpeed10m : cur.windSpeed10m,
          windGusts10m: h.windGusts10m !== null && h.windGusts10m !== undefined ? h.windGusts10m : cur.windGusts10m,
          windDir10m: h.windDir10m !== null && h.windDir10m !== undefined ? h.windDir10m : cur.windDir10m,
          windSpeed80m: h.windSpeed80m !== null && h.windSpeed80m !== undefined ? h.windSpeed80m : cur.windSpeed80m,
          windDir80m: h.windDir80m !== null && h.windDir80m !== undefined ? h.windDir80m : (h.windDir10m !== null && h.windDir10m !== undefined ? h.windDir10m : cur.windDir80m),
          windSpeed925hPa: h.windSpeed925hPa !== null && h.windSpeed925hPa !== undefined ? h.windSpeed925hPa : cur.windSpeed925hPa,
          windDir925hPa: h.windDir925hPa !== null && h.windDir925hPa !== undefined ? h.windDir925hPa : (h.windDir10m !== null && h.windDir10m !== undefined ? h.windDir10m : cur.windDir925hPa),
          precipitation: h.precipitation !== null && h.precipitation !== undefined ? h.precipitation : 0,
          precipProb: h.precipProb !== null && h.precipProb !== undefined ? h.precipProb : cur.precipProb,
          cloudCoverLow: h.cloudCoverLow !== null && h.cloudCoverLow !== undefined ? h.cloudCoverLow : (h.cloudCover !== null && h.cloudCover !== undefined ? h.cloudCover : cur.cloudCoverLow),
          cloudCover: h.cloudCover !== null && h.cloudCover !== undefined ? h.cloudCover : cur.cloudCover
        }
      };
    }
    return {
      label: "Ahora" + (hourly[0] && hourly[0].timeLabel ? " · " + hourly[0].timeLabel : ""),
      totalHours: Math.max(1, hourly.length),
      idx: 0,
      snap: cur
    };
  }

  function formatWeatherMapLayerReadout(layer, snap) {
    if (!snap) {
      return {
        primary: layer.label + " · Esperando datos...",
        scaleLabel: "Intensidad",
        scaleStops: ["0", "25%", "50%", "75%", "100%"],
        speedKmh: 6,
        dirDeg: 90,
        intensity: 0.25,
        rainMm: 0,
        precipProb: 0,
        cloudPct: 30
      };
    }
    const dir10 = Number.isFinite(snap.windDir10m) ? snap.windDir10m : 90;
    const w10 = Number.isFinite(snap.windSpeed10m) ? snap.windSpeed10m : 0;
    const gust = Number.isFinite(snap.windGusts10m) ? snap.windGusts10m : w10;
    const w80 = Number.isFinite(snap.windSpeed80m) ? snap.windSpeed80m : w10 * 1.15;
    const d80 = Number.isFinite(snap.windDir80m) ? snap.windDir80m : dir10;
    const w925 = Number.isFinite(snap.windSpeed925hPa) ? snap.windSpeed925hPa : w10 * 1.35;
    const d925 = Number.isFinite(snap.windDir925hPa) ? snap.windDir925hPa : dir10;
    const rain = Number.isFinite(snap.precipitation) ? snap.precipitation : 0;
    const pProb = Number.isFinite(snap.precipProb) ? snap.precipProb : 0;
    const cLow = Number.isFinite(snap.cloudCoverLow) ? snap.cloudCoverLow : (Number.isFinite(snap.cloudCover) ? snap.cloudCover : 0);

    if (layer.key === "gust") {
      return {
        primary: "Ráfagas: " + fmtNum(gust, 0, " km/h") + " " + degreesToCardinal(dir10) + " (base " + fmtNum(w10, 0, "") + ")",
        scaleLabel: "Ráfagas (km/h)",
        scaleStops: ["0", "15", "30", "45", "60+"],
        speedKmh: gust,
        dirDeg: dir10,
        intensity: Math.min(1, gust / 60),
        rainMm: rain,
        precipProb: pProb,
        cloudPct: cLow
      };
    }
    if (layer.key === "wind100m") {
      return {
        primary: "100 m: " + fmtNum(w80, 0, " km/h") + " · " + degreesToCardinal(d80) + " (" + Math.round(d80) + "°)",
        scaleLabel: "Viento 100 m (km/h)",
        scaleStops: ["0", "10", "20", "35", "50+"],
        speedKmh: w80,
        dirDeg: d80,
        intensity: Math.min(1, w80 / 50),
        rainMm: rain,
        precipProb: pProb,
        cloudPct: cLow
      };
    }
    if (layer.key === "wind950h") {
      return {
        primary: "600 m: " + fmtNum(w925, 0, " km/h") + " · " + degreesToCardinal(d925) + " (" + Math.round(d925) + "°)",
        scaleLabel: "Viento 600 m (km/h)",
        scaleStops: ["0", "15", "30", "45", "65+"],
        speedKmh: w925,
        dirDeg: d925,
        intensity: Math.min(1, w925 / 65),
        rainMm: rain,
        precipProb: pProb,
        cloudPct: cLow
      };
    }
    if (layer.key === "rain") {
      return {
        primary: "Lluvia: " + fmtNum(rain, 1, " mm") + " · Prob. " + fmtNum(pProb, 0, "%"),
        scaleLabel: "Radar / Lluvia (mm/h)",
        scaleStops: ["0", "0.5", "2", "5", "10+"],
        speedKmh: w10,
        dirDeg: dir10,
        intensity: Math.min(1, Math.max(rain / 10, pProb / 100)),
        rainMm: rain,
        precipProb: pProb,
        cloudPct: cLow
      };
    }
    if (layer.key === "lclouds") {
      return {
        primary: "Nubosidad baja: " + fmtNum(cLow, 0, "%") + " · Viento " + fmtNum(w10, 0, " km/h"),
        scaleLabel: "Cobertura baja (%)",
        scaleStops: ["0%", "25%", "50%", "75%", "100%"],
        speedKmh: w10,
        dirDeg: dir10,
        intensity: Math.min(1, cLow / 100),
        rainMm: rain,
        precipProb: pProb,
        cloudPct: cLow
      };
    }
    return {
      primary: "Superficie: " + fmtNum(w10, 0, " km/h") + " · " + degreesToCardinal(dir10) + " (" + Math.round(dir10) + "°)",
      scaleLabel: "Viento sup. (km/h)",
      scaleStops: ["0", "10", "20", "30", "45+"],
      speedKmh: w10,
      dirDeg: dir10,
      intensity: Math.min(1, w10 / 45),
      rainMm: rain,
      precipProb: pProb,
      cloudPct: cLow
    };
  }

  function mountWeatherMap() {
    if (weatherMapCleanup) {
      weatherMapCleanup();
      weatherMapCleanup = null;
    }

    const viewport = document.getElementById("weather-map-viewport");
    const tilesEl = document.getElementById("weather-map-tiles");
    const radarEl = document.getElementById("weather-map-radar");
    const canvas = document.getElementById("weather-map-canvas");
    const pillEl = document.getElementById("weather-map-pill");
    const compassEl = document.getElementById("weather-map-compass");
    const timeEl = document.getElementById("weather-map-time");
    const scaleEl = document.getElementById("weather-map-scale");
    const sliderEl = document.getElementById("weather-map-hour");
    const playBtn = document.getElementById("weather-map-play");
    const hudLayerEl = document.getElementById("windy-hud-layer");
    const hudMetaEl = document.getElementById("windy-hud-meta");
    if (!viewport || !canvas || !tilesEl) return;

    const layer = getWindyLayer(state.weather.windyLayer);
    const W = Math.max(240, viewport.clientWidth || 320);
    const H = Math.max(200, viewport.clientHeight || 300);
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const z = layer.zoom;

    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    const ctx = canvas.getContext && canvas.getContext("2d");

    const takeoff = parseLatLon(state.clubSheet.coordDespegue) || { lat: -34.668241, lon: -59.027699 };
    const maxTile = Math.pow(2, z);
    const centerPx = lonLatToWorldPx(takeoff.lat, takeoff.lon, z);
    const topLeftWx = centerPx.x - W / 2;
    const topLeftWy = centerPx.y - H / 2;
    const txMin = Math.floor(topLeftWx / 256);
    const txMax = Math.floor((topLeftWx + W) / 256);
    const tyMin = Math.max(0, Math.floor(topLeftWy / 256));
    const tyMax = Math.min(maxTile - 1, Math.floor((topLeftWy + H) / 256));

    function toScreen(lat, lon) {
      const wp = lonLatToWorldPx(lat, lon, z);
      return {
        x: wp.x - centerPx.x + W / 2,
        y: wp.y - centerPx.y + H / 2
      };
    }

    // 1. Web Mercator Esri World Topo base tiles (grayscale, zero-iframe, watermark-free)
    let tilesHtml = "";
    for (let ty = tyMin; ty <= tyMax; ty++) {
      for (let tx = txMin; tx <= txMax; tx++) {
        const wrappedX = ((tx % maxTile) + maxTile) % maxTile;
        const left = Math.round(tx * 256 - topLeftWx);
        const top = Math.round(ty * 256 - topLeftWy);
        const src = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/" + z + "/" + ty + "/" + wrappedX;
        tilesHtml += '<img src="' + src + '" alt="" draggable="false" style="left:' + left + "px;top:" + top + 'px;" onerror="this.style.display=\'none\'">';
      }
    }
    tilesEl.innerHTML = tilesHtml;

    // 2. Live RainViewer Doppler radar tiles when Precipitaciones is active (capped at z=7, watermark-free)
    if (radarEl) {
      if (layer.key === "rain") {
        const rf = state.weather.radarFrame;
        if (rf && rf.host && rf.path) {
          const radarZ = Math.min(7, z);
          const rScale = Math.pow(2, z - radarZ);
          const rTilePx = 256 * rScale;
          const rMaxTile = Math.pow(2, radarZ);
          const rTopLeftWx = topLeftWx / rScale;
          const rTopLeftWy = topLeftWy / rScale;
          const rTxMin = Math.floor(rTopLeftWx / 256);
          const rTxMax = Math.floor((rTopLeftWx + W / rScale) / 256);
          const rTyMin = Math.max(0, Math.floor(rTopLeftWy / 256));
          const rTyMax = Math.min(rMaxTile - 1, Math.floor((rTopLeftWy + H / rScale) / 256));
          let radarHtml = "";
          for (let rty = rTyMin; rty <= rTyMax; rty++) {
            for (let rtx = rTxMin; rtx <= rTxMax; rtx++) {
              const rWrappedX = ((rtx % rMaxTile) + rMaxTile) % rMaxTile;
              const left = Math.round(rtx * rTilePx - topLeftWx);
              const top = Math.round(rty * rTilePx - topLeftWy);
              const rSrc = rf.host + rf.path + "/256/" + radarZ + "/" + rWrappedX + "/" + rty + "/1/1_1.png";
              radarHtml += '<img src="' + rSrc + '" alt="" draggable="false" style="left:' + left + "px;top:" + top + "px;width:" + rTilePx + "px;height:" + rTilePx + 'px;" onerror="this.style.display=\'none\'">';
            }
          }
          radarEl.innerHTML = radarHtml;
        } else {
          radarEl.innerHTML = "";
          fetchRainViewerFrame();
        }
      } else {
        radarEl.innerHTML = "";
      }
    }

    // 3. Projection data for Cajón de vuelo polygon & distance rings
    const verts = parseCajonVertices(state.clubSheet.coordCajon);
    const sVerts = verts.map(function (v) { return toScreen(v.lat, v.lon); });
    let polySpan = 0;
    if (sVerts.length >= 3) {
      const xs = sVerts.map(function (p) { return p.x; });
      const ys = sVerts.map(function (p) { return p.y; });
      polySpan = Math.max(Math.max.apply(null, xs) - Math.min.apply(null, xs), Math.max.apply(null, ys) - Math.min.apply(null, ys));
    }
    const mPerPx = 156543.03392 * Math.cos(takeoff.lat * Math.PI / 180) / Math.pow(2, z);
    const sTakeoff = toScreen(takeoff.lat, takeoff.lon);

    let readout = null;
    function syncUiToHour() {
      const info = getWeatherMapSnapshot(state.weather.mapHourIdx);
      state.weather.mapHourIdx = info.idx;
      readout = formatWeatherMapLayerReadout(layer, info.snap);

      if (pillEl) pillEl.textContent = readout.primary;
      if (compassEl) compassEl.textContent = "N ↑ · z" + z;
      if (timeEl) timeEl.textContent = info.label;
      if (sliderEl) {
        sliderEl.max = String(Math.max(0, info.totalHours - 1));
        sliderEl.value = String(info.idx);
        sliderEl.disabled = info.totalHours <= 1;
      }
      if (playBtn) {
        playBtn.innerHTML = state.weather.mapPlaying ? "&#10074;&#10074;" : "&#9654;";
        playBtn.setAttribute("aria-label", state.weather.mapPlaying ? "Pausar pronóstico" : "Reproducir pronóstico por hora");
      }
      if (scaleEl) {
        const stopsHtml = readout.scaleStops.map(function (s) { return "<span>" + escapeHtml(s) + "</span>"; }).join("");
        scaleEl.innerHTML =
          '<span class="weather-map__scale-label">' + escapeHtml(readout.scaleLabel) + "</span>" +
          '<span class="weather-map__scale-bar" aria-hidden="true"></span>' +
          '<span class="weather-map__scale-stops">' + stopsHtml + "</span>";
      }
      if (hudLayerEl) hudLayerEl.textContent = "Capa activa: " + layer.label;
      if (hudMetaEl) {
        const radarTxt = layer.key === "rain" && state.weather.radarFrame ? " + RainViewer" : "";
        hudMetaEl.textContent = "Sector fijo GEZ · Open-Meteo / Esri" + radarTxt;
      }
    }

    syncUiToHour();

    // 4. High-DPI animated weather canvas
    let rafId = null;
    let playTimer = null;
    let destroyed = false;

    const particleCount = Math.min(95, Math.max(55, Math.round((W * H) / 2200)));
    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        life: Math.random() * 60,
        maxLife: 45 + Math.random() * 45,
        phase: Math.random() * Math.PI * 2
      });
    }

    const clouds = [];
    for (let c = 0; c < 18; c++) {
      clouds.push({
        x: Math.random() * W,
        y: Math.random() * H,
        rx: 38 + Math.random() * 62,
        ry: 24 + Math.random() * 38,
        speedScale: 0.4 + Math.random() * 0.6
      });
    }

    function drawArrow(x, y, toRad, size, doubleChevron, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(toRad);
      ctx.strokeStyle = "rgba(17, 17, 17, " + alpha.toFixed(3) + ")";
      ctx.lineWidth = doubleChevron ? 1.35 : 1.15;
      ctx.beginPath();
      ctx.moveTo(0, size * 0.6);
      ctx.lineTo(0, -size * 0.6);
      ctx.moveTo(-size * 0.36, -size * 0.2);
      ctx.lineTo(0, -size * 0.6);
      ctx.lineTo(size * 0.36, -size * 0.2);
      if (doubleChevron) {
        ctx.moveTo(-size * 0.32, size * 0.14);
        ctx.lineTo(0, -size * 0.22);
        ctx.lineTo(size * 0.32, size * 0.14);
      }
      ctx.stroke();
      ctx.restore();
    }

    function drawFrame(ts) {
      if (destroyed || !ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Subtle backup grid
      ctx.strokeStyle = "rgba(0, 0, 0, 0.05)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = 48; gx < W; gx += 48) { ctx.moveTo(gx, 0); ctx.lineTo(gx, H); }
      for (let gy = 48; gy < H; gy += 48) { ctx.moveTo(0, gy); ctx.lineTo(W, gy); }
      ctx.stroke();

      const fromDeg = readout ? readout.dirDeg : 90;
      const toRad = ((fromDeg + 180) % 360) * Math.PI / 180;
      const vx = Math.sin(toRad);
      const vy = -Math.cos(toRad);
      const spdKmh = readout ? readout.speedKmh : 6;
      const baseSpeed = Math.max(0.45, Math.min(4.2, spdKmh / 10));
      const gustPulse = layer.key === "gust" ? (0.85 + 0.45 * Math.sin(ts * 0.0045)) : 1;

      // Layer-specific background visuals
      if (layer.key === "lclouds") {
        const activeClouds = Math.max(2, Math.round((readout.cloudPct / 100) * clouds.length));
        const cloudAlpha = 0.08 + (readout.cloudPct / 100) * 0.22;
        for (let ci = 0; ci < activeClouds; ci++) {
          const cl = clouds[ci];
          cl.x += vx * baseSpeed * 0.35 * cl.speedScale;
          cl.y += vy * baseSpeed * 0.35 * cl.speedScale;
          if (cl.x < -cl.rx * 1.5) cl.x = W + cl.rx * 1.2;
          if (cl.x > W + cl.rx * 1.5) cl.x = -cl.rx * 1.2;
          if (cl.y < -cl.ry * 1.5) cl.y = H + cl.ry * 1.2;
          if (cl.y > H + cl.ry * 1.5) cl.y = -cl.ry * 1.2;

          ctx.save();
          ctx.translate(cl.x, cl.y);
          ctx.scale(1, cl.ry / cl.rx);
          const grad = ctx.createRadialGradient(0, 0, cl.rx * 0.1, 0, 0, cl.rx);
          grad.addColorStop(0, "rgba(40, 40, 40, " + cloudAlpha.toFixed(3) + ")");
          grad.addColorStop(0.65, "rgba(85, 85, 85, " + (cloudAlpha * 0.48).toFixed(3) + ")");
          grad.addColorStop(1, "rgba(120, 120, 120, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, cl.rx, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (layer.key === "rain") {
        // 10 km and 20 km dashed distance rings around GEZ
        [10000, 20000].forEach(function (meters, rIdx) {
          const rPx = meters / mPerPx;
          if (rPx < 16 || rPx > Math.max(W, H) * 1.2) return;
          ctx.save();
          ctx.setLineDash([5, 5]);
          ctx.strokeStyle = "rgba(17, 17, 17, 0.36)";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(sTakeoff.x, sTakeoff.y, rPx, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "rgba(17, 17, 17, 0.72)";
          ctx.font = "bold 9px ui-monospace, monospace";
          ctx.textAlign = "left";
          ctx.fillText((rIdx === 0 ? "10 km" : "20 km"), sTakeoff.x + rPx * 0.707 + 4, sTakeoff.y - rPx * 0.707);
          ctx.restore();
        });

        // Subtle precipitation streaks when rain or high probability
        if (readout.rainMm > 0 || readout.precipProb >= 30) {
          const streakCount = Math.min(particleCount, Math.max(18, Math.round(readout.intensity * particleCount)));
          ctx.strokeStyle = "rgba(17, 17, 17, 0.38)";
          ctx.lineWidth = 1.25;
          for (let ri = 0; ri < streakCount; ri++) {
            const p = particles[ri];
            p.x += vx * 1.1 + 0.5;
            p.y += 3.2 + readout.intensity * 2.4;
            if (p.x > W + 10) p.x -= W + 20;
            if (p.x < -10) p.x += W + 20;
            if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; }
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - 2.5, p.y - 9 - readout.intensity * 7);
            ctx.stroke();
          }
        }
      } else {
        // Wind layers: sparse directional arrow grid + animated streamlines
        const stepX = layer.key === "wind950h" ? 76 : 62;
        const stepY = layer.key === "wind950h" ? 70 : 58;
        const arrowSize = layer.key === "wind950h" ? 17 : (layer.key === "gust" ? 16 : 14);
        for (let gy = stepY * 0.75; gy < H - 14; gy += stepY) {
          for (let gx = stepX * 0.6; gx < W - 14; gx += stepX) {
            if (Math.hypot(gx - sTakeoff.x, gy - sTakeoff.y) < 34) continue;
            drawArrow(gx, gy, toRad, arrowSize, layer.key === "wind100m", layer.key === "gust" ? 0.28 : 0.22);
          }
        }

        // Animated Windy-style streamlines
        const isGust = layer.key === "gust";
        const trailLen = (isGust ? 22 : 16) + baseSpeed * (isGust ? 5.5 : 4.2);
        const alphaBase = isGust ? 0.80 * Math.min(1, gustPulse) : 0.68;
        ctx.lineCap = "round";
        for (let i = 0; i < particleCount; i++) {
          const p = particles[i];
          const curl = Math.sin(ts * 0.0012 + p.phase + p.y * 0.015) * (isGust ? 0.22 : 0.12);
          const stepVx = vx * baseSpeed * gustPulse - vy * curl;
          const stepVy = vy * baseSpeed * gustPulse + vx * curl;
          const oldX = p.x;
          const oldY = p.y;
          p.x += stepVx;
          p.y += stepVy;
          p.life += 1;

          const mag = Math.hypot(stepVx, stepVy) || 1;
          const tx = oldX - (stepVx / mag) * trailLen;
          const ty = oldY - (stepVy / mag) * trailLen;
          const lifeFade = Math.sin((p.life / p.maxLife) * Math.PI);
          const alpha = Math.max(0.05, alphaBase * lifeFade);

          const grad = ctx.createLinearGradient(tx, ty, p.x, p.y);
          grad.addColorStop(0, "rgba(17, 17, 17, 0)");
          grad.addColorStop(1, "rgba(17, 17, 17, " + alpha.toFixed(3) + ")");
          ctx.strokeStyle = grad;
          ctx.lineWidth = isGust ? 2.2 : (layer.key === "wind100m" || layer.key === "wind950h" ? 1.9 : 1.75);
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();

          if (p.life >= p.maxLife || p.x < -30 || p.x > W + 30 || p.y < -30 || p.y > H + 30) {
            p.x = Math.random() * W;
            p.y = Math.random() * H;
            p.life = 0;
            p.maxLife = 45 + Math.random() * 45;
          }
        }
      }

      // Geo-projected Cajón de vuelo VOLÁ polygon
      if (sVerts.length >= 3 && polySpan >= 6) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(sVerts[0].x, sVerts[0].y);
        for (let k = 1; k < sVerts.length; k++) ctx.lineTo(sVerts[k].x, sVerts[k].y);
        ctx.closePath();
        ctx.fillStyle = "rgba(17, 17, 17, 0.12)";
        ctx.fill();
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.restore();
      }

      // Center Despegue VOLÁ crosshair + wind barb vector
      ctx.save();
      const barbLen = 22 + Math.min(28, spdKmh * 0.7);
      if (layer.key !== "rain" || spdKmh > 0) {
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(sTakeoff.x, sTakeoff.y);
        ctx.lineTo(sTakeoff.x + vx * barbLen, sTakeoff.y + vy * barbLen);
        ctx.stroke();
        drawArrow(sTakeoff.x + vx * barbLen, sTakeoff.y + vy * barbLen, toRad, 9, false, 0.95);
      }

      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sTakeoff.x, sTakeoff.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.arc(sTakeoff.x, sTakeoff.y, 3.8, 0, Math.PI * 2);
      ctx.fill();

      const tagText = "GEZ · Despegue";
      ctx.font = "bold 9.5px ui-monospace, monospace";
      const tw = ctx.measureText(tagText).width;
      const txBox = sTakeoff.x - (tw + 12) / 2;
      const tyBox = sTakeoff.y + 15;
      ctx.fillStyle = "rgba(17, 17, 17, 0.88)";
      ctx.fillRect(txBox, tyBox, tw + 12, 16);
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText(tagText, sTakeoff.x, tyBox + 11.2);
      ctx.restore();

      rafId = window.requestAnimationFrame(drawFrame);
    }

    if (ctx && typeof window.requestAnimationFrame === "function") {
      rafId = window.requestAnimationFrame(drawFrame);
    }

    function stopPlayback() {
      if (playTimer !== null) {
        window.clearInterval(playTimer);
        playTimer = null;
      }
    }

    function startPlaybackIfNeeded() {
      stopPlayback();
      if (!state.weather.mapPlaying) return;
      playTimer = window.setInterval(function () {
        const info = getWeatherMapSnapshot(state.weather.mapHourIdx);
        if (info.totalHours <= 1) {
          state.weather.mapPlaying = false;
          stopPlayback();
          syncUiToHour();
          return;
        }
        state.weather.mapHourIdx = (state.weather.mapHourIdx + 1) % info.totalHours;
        syncUiToHour();
      }, 1400);
    }

    startPlaybackIfNeeded();

    const cleanupFn = function () {
      destroyed = true;
      if (rafId !== null && typeof window.cancelAnimationFrame === "function") {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      stopPlayback();
    };
    cleanupFn.syncHour = function () {
      syncUiToHour();
      startPlaybackIfNeeded();
    };
    weatherMapCleanup = cleanupFn;
  }

  function pageClima() {
    ensureWeatherFresh();
    const wState = state.weather;
    const data = wState.data;
    const lastUpd = wState.fetchedAt ? formatDateTimeArg(wState.fetchedAt) : "Pendiente";
    const relAge = wState.fetchedAt ? formatRelativeAge(wState.fetchedAt) : "";
    const statusLabel = wState.isRefreshing
      ? "Actualizando..."
      : (wState.status === "live"
          ? "En línea"
          : (wState.status === "stale_cache"
              ? "Caché (sin conexión)"
              : (wState.status === "expired_offline" ? "No disponible" : "Cargando")));
    const statusBadgeClass = wState.status === "live"
      ? "badge--public"
      : (wState.status === "stale_cache" ? "badge--instructor" : (wState.status === "expired_offline" ? "badge--admin" : "badge--subtle"));

    let bodyHtml = "";

    if (!data && wState.status === "expired_offline") {
      bodyHtml =
        '<div class="notice notice--dark">' +
          '<strong>Datos meteorol&oacute;gicos no disponibles moment&aacute;neamente.</strong> ' +
          'Por seguridad no mostramos pron&oacute;sticos con m&aacute;s de 3 horas de antig&uuml;edad. ' +
          'Consult&aacute; directamente Windy, SMN o al responsable en pista antes de volar.' +
        "</div>";
    } else if (!data) {
      bodyHtml =
        '<section class="panel">' +
          '<p class="small muted">Consultando proveedores meteorol&oacute;gicos (Open-Meteo &rarr; GFS &rarr; MET Norway) para <strong>-34.668241, -59.027699</strong>...</p>' +
        "</section>";
    } else {
      const c = data.current;
      const spread = (c.windGusts10m !== null && c.windSpeed10m !== null)
        ? Math.round((c.windGusts10m - c.windSpeed10m) * 10) / 10
        : null;
      const curRating = evaluateFlightRating({
        wind10m: c.windSpeed10m,
        gusts10m: c.windGusts10m,
        wind80m: c.windSpeed80m,
        rain: c.precipitation,
        precipProb: c.precipProb,
        weatherCode: c.weatherCode,
        cape: c.cape,
        visibilityKm: c.visibilityKm
      });
      const bestWindow = findBestFlightWindow(data);
      const recs = buildFlightRecommendations(data, state.fieldOpen);

      bodyHtml =
        (wState.status === "stale_cache"
          ? '<div class="notice"><strong>Mostrando &uacute;ltimo dato en cach&eacute; (' + escapeHtml(relAge) + ').</strong> No se pudo contactar a las APIs en este momento; verific&aacute; tambi&eacute;n en Windy o con el instructor.</div>'
          : ""
        ) +

        '<section class="panel">' +
          '<div class="panel__header">' +
            '<h2>Condiciones actuales en el despegue</h2>' +
            ratingBadgeHtml(curRating) +
          "</div>" +
          '<div class="weather-kpi-grid">' +
            '<div class="weather-kpi">' +
              '<span class="weather-kpi__label">Viento superficie (10 m)</span>' +
              '<span class="weather-kpi__value">' + renderWindArrowSvg(c.windDir10m) + " " + escapeHtml(fmtNum(c.windSpeed10m, 1, " km/h")) + "</span>" +
              '<span class="weather-kpi__sub">Direcci&oacute;n: ' + escapeHtml(degreesToCardinal(c.windDir10m)) + (c.windDir10m !== null ? " (" + Math.round(c.windDir10m) + "&deg;)" : "") + "</span>" +
            "</div>" +
            '<div class="weather-kpi">' +
              '<span class="weather-kpi__label">R&aacute;fagas en superficie</span>' +
              '<span class="weather-kpi__value">' + escapeHtml(fmtNum(c.windGusts10m, 1, " km/h")) + "</span>" +
              '<span class="weather-kpi__sub">' + (spread !== null ? "Diferencia: +" + escapeHtml(fmtNum(spread, 1, " km/h")) : "Sin dato de r&aacute;faga") + "</span>" +
            "</div>" +
            '<div class="weather-kpi">' +
              '<span class="weather-kpi__label">Viento a 330 ft (80&ndash;120 m)</span>' +
              '<span class="weather-kpi__value">' + renderWindArrowSvg(c.windDir80m) + " " + escapeHtml(fmtNum(c.windSpeed80m, 1, " km/h")) + "</span>" +
              '<span class="weather-kpi__sub">' + (c.windSpeed120m !== null ? "120 m: " + escapeHtml(fmtNum(c.windSpeed120m, 1, " km/h")) : "Cerca del techo de 350 pies") + "</span>" +
            "</div>" +
            '<div class="weather-kpi">' +
              '<span class="weather-kpi__label">Viento a 2000 ft (925 hPa)</span>' +
              '<span class="weather-kpi__value">' + renderWindArrowSvg(c.windDir925hPa) + " " + escapeHtml(fmtNum(c.windSpeed925hPa, 1, " km/h")) + "</span>" +
              '<span class="weather-kpi__sub">' + (c.windDir925hPa !== null ? "Origen: " + escapeHtml(degreesToCardinal(c.windDir925hPa)) : "Tendencia en altura (~600 m)") + "</span>" +
            "</div>" +
            '<div class="weather-kpi">' +
              '<span class="weather-kpi__label">Temperatura / Roc&iacute;o</span>' +
              '<span class="weather-kpi__value">' + escapeHtml(fmtNum(c.temp, 1, " °C")) + "</span>" +
              '<span class="weather-kpi__sub">ST: ' + escapeHtml(fmtNum(c.apparentTemp, 1, " °C")) + " &middot; Roc&iacute;o: " + escapeHtml(fmtNum(c.dewPoint, 1, " °C")) + "</span>" +
            "</div>" +
            '<div class="weather-kpi">' +
              '<span class="weather-kpi__label">Cielo / Nubosidad baja</span>' +
              '<span class="weather-kpi__value" style="font-size:1.05rem;">' + escapeHtml(c.weatherText) + "</span>" +
              '<span class="weather-kpi__sub">Nubes bajas: ' + escapeHtml(fmtNum(c.cloudCoverLow, 0, "%")) + " &middot; Visib.: " + escapeHtml(fmtNum(c.visibilityKm, 1, " km")) + "</span>" +
            "</div>" +
            '<div class="weather-kpi">' +
              '<span class="weather-kpi__label">Presi&oacute;n QNH / Humedad</span>' +
              '<span class="weather-kpi__value">' + escapeHtml(fmtNum(c.pressureHpa, 0, " hPa")) + "</span>" +
              '<span class="weather-kpi__sub">Humedad relativa: ' + escapeHtml(fmtNum(c.humidity, 0, "%")) + "</span>" +
            "</div>" +
            '<div class="weather-kpi">' +
              '<span class="weather-kpi__label">Lluvia / CAPE / Sol</span>' +
              '<span class="weather-kpi__value">' + escapeHtml(fmtNum(c.precipitation, 1, " mm")) + "</span>" +
              '<span class="weather-kpi__sub">CAPE: ' + escapeHtml(fmtNum(c.cape, 0, " J/kg")) + " &middot; " + escapeHtml(c.sunrise) + "&ndash;" + escapeHtml(c.sunset) + "</span>" +
            "</div>" +
          "</div>" +
        "</section>" +

        (bestWindow
          ? '<div class="weather-window-banner">' +
              '<div>' +
                '<div class="xs mono muted">MEJOR VENTANA DIURNA ESTIMADA (PR&Oacute;XIMAS 24 HS)</div>' +
                '<strong>' + escapeHtml(bestWindow.start) + " a " + escapeHtml(bestWindow.end) + " (" + bestWindow.hours + (bestWindow.hours === 1 ? " hora" : " horas") + ")</strong>" +
                '<div class="small muted">Viento estimado entre ' + escapeHtml(fmtNum(bestWindow.minWind, 0, " km/h")) + " y " + escapeHtml(fmtNum(bestWindow.maxWind, 0, " km/h")) + ".</div>" +
              "</div>" +
              ratingBadgeHtml(bestWindow.rating) +
            "</div>"
          : '<div class="notice"><strong>Sin ventana diurna claramente favorable en las pr&oacute;ximas 24 hs.</strong> Revis&aacute; el detalle hora por hora y las recomendaciones al final de la p&aacute;gina.</div>'
        ) +

        '<section class="panel">' +
          '<div class="panel__header"><h2>Pron&oacute;stico hora por hora (pr&oacute;ximas 24 hs)</h2><span class="xs mono muted">Desliz&aacute; para ver todas las horas</span></div>' +
          '<div class="table-wrap hourly-scroll">' +
            '<table>' +
              '<thead><tr><th>Hora</th><th>Viento 10m</th><th>R&aacute;fagas</th><th>330 ft</th><th>2000 ft</th><th>Nubes bajas</th><th>Lluvia</th><th>CAPE</th><th>Temp.</th><th>Estado</th></tr></thead>' +
              "<tbody>" +
                data.hourly.map(function (h) {
                  return (
                    "<tr>" +
                      '<td class="mono"><strong>' + escapeHtml(h.timeLabel) + "</strong></td>" +
                      '<td class="mono">' + renderWindArrowSvg(h.windDir10m) + " " + escapeHtml(fmtNum(h.windSpeed10m, 0, " km/h")) + ' <span class="xs muted">' + escapeHtml(degreesToCardinal(h.windDir10m)) + "</span></td>" +
                      '<td class="mono">' + escapeHtml(fmtNum(h.windGusts10m, 0, " km/h")) + "</td>" +
                      '<td class="mono">' + escapeHtml(fmtNum(h.windSpeed80m, 0, " km/h")) + "</td>" +
                      '<td class="mono">' + escapeHtml(fmtNum(h.windSpeed925hPa, 0, " km/h")) + "</td>" +
                      '<td class="mono">' + escapeHtml(fmtNum(h.cloudCoverLow, 0, "%")) + "</td>" +
                      '<td class="mono">' + escapeHtml(fmtNum(h.precipitation, 1, " mm")) + (h.precipProb !== null ? ' <span class="xs muted">(' + Math.round(h.precipProb) + "%)</span>" : "") + "</td>" +
                      '<td class="mono">' + escapeHtml(fmtNum(h.cape, 0, "")) + "</td>" +
                      '<td class="mono">' + escapeHtml(fmtNum(h.temp, 0, "°")) + "</td>" +
                      "<td>" + ratingBadgeHtml(h.rating) + "</td>" +
                    "</tr>"
                  );
                }).join("") +
              "</tbody>" +
            "</table>" +
          "</div>" +
        "</section>" +

        '<section class="panel">' +
          '<div class="panel__header"><h2>Pron&oacute;stico extendido (5 d&iacute;as)</h2></div>' +
          '<div class="table-wrap">' +
            '<table>' +
              '<thead><tr><th>D&iacute;a</th><th>Condici&oacute;n</th><th>Temp. M&iacute;n / M&aacute;x</th><th>Viento m&aacute;x.</th><th>R&aacute;fagas m&aacute;x.</th><th>Lluvia</th><th>Sol</th><th>Evaluaci&oacute;n</th></tr></thead>' +
              "<tbody>" +
                data.daily.map(function (d) {
                  return (
                    "<tr>" +
                      '<td><strong>' + escapeHtml(d.dateLabel) + "</strong></td>" +
                      "<td>" + escapeHtml(d.weatherText) + "</td>" +
                      '<td class="mono">' + escapeHtml(fmtNum(d.tempMin, 0, "°")) + " / " + escapeHtml(fmtNum(d.tempMax, 0, "°")) + "</td>" +
                      '<td class="mono">' + renderWindArrowSvg(d.windDirDom) + " " + escapeHtml(fmtNum(d.windMax, 0, " km/h")) + "</td>" +
                      '<td class="mono">' + escapeHtml(fmtNum(d.gustsMax, 0, " km/h")) + "</td>" +
                      '<td class="mono">' + escapeHtml(fmtNum(d.precipSum, 1, " mm")) + (d.precipProbMax !== null ? ' <span class="xs muted">(' + Math.round(d.precipProbMax) + "%)</span>" : "") + "</td>" +
                      '<td class="xs mono muted">' + escapeHtml(d.sunrise) + "&ndash;" + escapeHtml(d.sunset) + "</td>" +
                      "<td>" + ratingBadgeHtml(d.rating) + "</td>" +
                    "</tr>"
                  );
                }).join("") +
              "</tbody>" +
            "</table>" +
          "</div>" +
        "</section>" +

        '<section class="panel">' +
          '<div class="panel__header"><h2>Recomendaciones en base a los datos en tiempo real</h2><span class="xs mono muted">Actualizadas autom&aacute;ticamente</span></div>' +
          '<div class="rec-list">' +
            recs.map(function (rec) {
              const cls = rec.level === "ALTA" ? "rec-card--high" : (rec.level === "MEDIA" ? "rec-card--med" : "rec-card--info");
              const badgeCls = rec.level === "ALTA" ? "badge--admin" : (rec.level === "MEDIA" ? "badge--instructor" : "badge--public");
              const lbl = rec.level === "ALTA" ? "Prioridad alta" : (rec.level === "MEDIA" ? "Precaución" : "Favorable / Info");
              return (
                '<article class="rec-card ' + cls + '">' +
                  '<div class="rec-card__head">' +
                    '<span class="badge ' + badgeCls + '">' + lbl + "</span>" +
                    '<strong>' + escapeHtml(rec.title) + "</strong>" +
                  "</div>" +
                  '<p class="small muted" style="margin:0;">' + escapeHtml(rec.detail) + "</p>" +
                "</article>"
              );
            }).join("") +
          "</div>" +
          '<p class="xs muted" style="margin:0.9rem 0 0 0;">Aviso de seguridad: esta informaci&oacute;n es orientativa y se basa en modelos meteorol&oacute;gicos autom&aacute;ticos. La decisi&oacute;n final de vuelo depende siempre del instructor y de la lectura real en la manga de viento del predio.</p>' +
        "</section>";
    }

    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Clima y estado del campo" }],
          level: "public",
          title: "Clima y estado del campo",
          desc: "Datos meteorológicos en vivo con respaldo automático entre múltiples proveedores para el despegue de VOLÁ.",
          route: "#/clima"
        }) +

        renderFieldStatusBanner(false) +

        '<div class="weather-meta-bar">' +
          '<div class="weather-meta-bar__info">' +
            '<span class="badge ' + statusBadgeClass + '">' + escapeHtml(statusLabel) + "</span>" +
            '<span><strong>&Uacute;ltima hora de actualizaci&oacute;n:</strong> <span class="mono">' + escapeHtml(lastUpd) + "</span>" + (relAge ? ' <span class="muted">(' + escapeHtml(relAge) + ")</span>" : "") + "</span>" +
            (wState.source ? '<span class="xs muted">Fuente: <strong>' + escapeHtml(wState.source) + "</strong></span>" : "") +
            '<span class="xs mono muted">Actualizaci&oacute;n autom&aacute;tica cada 1 h</span>' +
          "</div>" +
          (roleHasAccess("socio")
            ? '<button type="button" class="btn btn--sm btn--primary" data-refresh-weather' + (wState.isRefreshing ? " disabled" : "") + ">" +
                (wState.isRefreshing ? "Actualizando..." : "Actualizar ahora") +
              "</button>"
            : ""
          ) +
        "</div>" +

        bodyHtml +

        (function () {
          const activeLayer = getWindyLayer(state.weather.windyLayer);
          return (
            '<section class="panel">' +
              '<div class="panel__header"><h2>Mapa meteorol&oacute;gico en tiempo real (sector del campo)</h2><span class="xs mono muted">-34.668241, -59.027699 &middot; ICAO GEZ</span></div>' +
              '<div class="btn-row windy-layers">' +
                WINDY_LAYERS.map(function (l) {
                  const activeCls = l.key === activeLayer.key ? " btn--primary" : "";
                  return '<button type="button" class="btn btn--sm' + activeCls + '" data-windy-layer="' + escapeHtml(l.key) + '">' + escapeHtml(l.label) + "</button>";
                }).join("") +
                '<a id="windy-external-link" href="' + escapeHtml(buildWindyExternalUrl(activeLayer)) + '" target="_blank" rel="noopener noreferrer" class="btn btn--sm btn--dashed">Abrir en Windy</a>' +
                '<a href="https://www.smn.gob.ar/" target="_blank" rel="noopener noreferrer" class="btn btn--sm btn--dashed">SMN Argentina</a>' +
              "</div>" +
              '<div class="windy-frame">' +
                '<div class="windy-frame__viewport" id="weather-map-viewport">' +
                  '<div class="weather-map__tiles" id="weather-map-tiles"></div>' +
                  '<div class="weather-map__radar" id="weather-map-radar"></div>' +
                  '<canvas class="weather-map__canvas" id="weather-map-canvas" aria-label="Mapa meteorológico del sector de despegue VOLÁ"></canvas>' +
                  '<div class="weather-map__pill" id="weather-map-pill">Cargando capa...</div>' +
                  '<div class="weather-map__compass" id="weather-map-compass">N &uarr;</div>' +
                "</div>" +
                '<div class="weather-map__controls">' +
                  '<button type="button" class="weather-map__play" id="weather-map-play" data-weather-map-play aria-label="Reproducir pronóstico por hora">&#9654;</button>' +
                  '<input type="range" class="weather-map__slider" id="weather-map-hour" min="0" max="23" step="1" value="' + escapeHtml(String(state.weather.mapHourIdx || 0)) + '" aria-label="Hora del pronóstico">' +
                  '<span class="weather-map__time" id="weather-map-time">Ahora</span>' +
                "</div>" +
                '<div class="weather-map__scale" id="weather-map-scale"></div>' +
                '<div class="windy-frame__hud">' +
                  '<span id="windy-hud-layer">Capa activa: ' + escapeHtml(activeLayer.label) + "</span>" +
                  '<span id="windy-hud-meta">Sector fijo GEZ &middot; Open-Meteo / Esri</span>' +
                "</div>" +
              "</div>" +
            "</section>"
          );
        })() +
      "</div>"
    );
  }

  function pageContacto() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Preguntas frecuentes y Contacto" }],
          level: "public",
          title: "Preguntas frecuentes y Contacto",
          desc: "Respuestas a las dudas más frecuentes y canales directos de contacto.",
          route: "#/contacto"
        }) +

        '<div class="grid grid--sidebar">' +
          '<div>' +
            '<section class="panel">' +
              '<h2>Preguntas frecuentes (FAQ)</h2>' +
              '<div class="accordion">' +
                state.faqs.map(function (faq, idx) {
                  const open = state.openFaqIndex === idx;
                  return (
                    '<div class="accordion-item">' +
                      '<button type="button" class="accordion-trigger" data-faq-index="' + idx + '" aria-expanded="' + (open ? "true" : "false") + '">' +
                        '<span>' + escapeHtml(faq.q) + "</span>" +
                        '<span class="mono" aria-hidden="true">' + (open ? "−" : "+") + "</span>" +
                      "</button>" +
                      (open ? '<div class="accordion-panel">' + escapeHtml(faq.a) + "</div>" : "") +
                    "</div>"
                  );
                }).join("") +
              "</div>" +
            "</section>" +

            '<section class="panel">' +
              '<h2>Enviar una consulta</h2>' +
              (!roleHasAccess("usuario")
                ? '<div class="notice small">Para enviar una consulta desde la web ten&eacute;s que iniciar sesi&oacute;n con tu cuenta. Tus datos se completan autom&aacute;ticamente y vas a poder seguir las respuestas en <strong>Mis consultas</strong>.</div>' +
                  '<div class="btn-row">' +
                    '<a href="#/login" class="btn btn--primary">Ingresar</a>' +
                    '<a href="#/registro" class="btn">Registrarse</a>' +
                  "</div>"
                : (function () {
                    const active = getActiveUser();
                    const contactVal = active.email + (active.phone ? " · " + active.phone : "");
                    return (
                      '<div class="notice small">Tus datos se completan autom&aacute;ticamente desde tu cuenta. Pod&eacute;s seguir las respuestas en <a href="#/cuenta/consultas">Mis consultas</a>.</div>' +
                      '<form id="contact-form" class="form-grid">' +
                        '<div class="form-row">' +
                          '<div class="field">' +
                            '<label for="cf-name">Nombre y apellido</label>' +
                            '<input id="cf-name" name="name" type="text" readonly value="' + escapeHtml(active.name) + '" style="background:var(--surface-alt);">' +
                          "</div>" +
                          '<div class="field">' +
                            '<label for="cf-contact">Email / tel&eacute;fono</label>' +
                            '<input id="cf-contact" name="contact" type="text" readonly value="' + escapeHtml(contactVal) + '" style="background:var(--surface-alt);">' +
                          "</div>" +
                        "</div>" +
                        '<div class="field">' +
                          '<label for="cf-subject">Asunto</label>' +
                          '<select id="cf-subject" name="subject">' +
                            '<option value="Vuelo bautismo">Vuelo bautismo</option>' +
                            '<option value="Curso de piloto inicial">Curso de piloto inicial</option>' +
                            '<option value="Adaptación de piloto">Adaptaci&oacute;n de piloto</option>' +
                            '<option value="Cómo asociarse">C&oacute;mo asociarse</option>' +
                            '<option value="Otra consulta">Otra consulta</option>' +
                          "</select>" +
                        "</div>" +
                        '<div class="field">' +
                          '<label for="cf-message">Mensaje</label>' +
                          '<textarea id="cf-message" name="message" required placeholder="Contanos tu duda o disponibilidad..."></textarea>' +
                        "</div>" +
                        '<div class="btn-row">' +
                          '<button type="submit" class="btn btn--primary">Enviar consulta</button>' +
                        "</div>" +
                      "</form>"
                    );
                  })()
              ) +
            "</section>" +
          "</div>" +

          '<aside>' +
            '<section class="panel panel--muted">' +
              '<h3>WhatsApp directo</h3>' +
              '<p class="small muted">Canal principal recomendado para consultas r&aacute;pidas, coordinaci&oacute;n de turnos y transferencias.</p>' +
              '<p class="mono"><strong>' + escapeHtml(state.siteParams.whatsapp) + "</strong></p>" +
              '<button type="button" class="btn btn--primary" style="width:100%;" data-toast="Abriendo chat de WhatsApp.">Escribir por WhatsApp</button>' +
            "</section>" +
            '<section class="panel">' +
              '<h3>Otros canales</h3>' +
              '<p class="small"><strong>Presidente:</strong> ' + escapeHtml(state.clubSheet.presidente) + "</p>" +
              '<p class="small"><strong>Tel. alternativos:</strong> ' + escapeHtml(state.siteParams.telefonoSecundario) + "</p>" +
              '<p class="small"><strong>Correo:</strong> ' + escapeHtml(state.siteParams.email) + "</p>" +
              (state.siteParams.facebook ? '<p class="small"><strong>Facebook:</strong> <a href="' + escapeHtml(state.siteParams.facebook) + '" target="_blank" rel="noopener noreferrer">PARAMOTORVOLA</a></p>' : "") +
              (state.siteParams.instagram ? '<p class="small"><strong>Instagram:</strong> ' + escapeHtml(state.siteParams.instagram) + "</p>" : "") +
              (state.siteParams.youtube ? '<p class="small"><strong>YouTube:</strong> ' + escapeHtml(state.siteParams.youtube) + "</p>" : "") +
            "</section>" +
          "</aside>" +
        "</div>" +
      "</div>"
    );
  }

  function pageTienda() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Tienda / Equipamiento" }],
          level: "public",
          title: "Tienda / Equipamiento",
          desc: "Indumentaria y equipamiento del club.",
          route: "#/tienda"
        }) +

        (!state.showStore
          ? '<div class="panel panel--dashed"><p><strong>Tienda oculta temporalmente.</strong> Pod&eacute;s volver a habilitarla desde Administraci&oacute;n &rarr; Gesti&oacute;n de contenido.</p></div>'
          : '<section class="panel panel--dashed" style="max-width:560px;margin:1.5rem auto;text-align:center;padding:2.25rem 1.5rem;">' +
              '<span class="badge badge--subtle" style="margin-bottom:0.75rem;">En construcci&oacute;n</span>' +
              '<h2>Secci&oacute;n en construcci&oacute;n</h2>' +
              '<p class="small muted">Estamos preparando el cat&aacute;logo de indumentaria y equipamiento del club. Pr&oacute;ximamente vas a poder ver las novedades en esta secci&oacute;n.</p>' +
            "</section>"
        ) +
      "</div>"
    );
  }

  function pageLogin() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Ingresar" }],
          level: "public",
          title: "Ingresar",
          desc: "Acceso a tu cuenta de Usuario, Alumno / Socio, Instructor o Administración.",
          route: "#/login"
        }) +

        '<section class="panel" style="max-width:480px;margin:0 auto;">' +
          '<h2>Iniciar sesi&oacute;n</h2>' +
          '<div class="notice small">' +
            'Las cuentas nuevas comienzan con rol <strong>Usuario</strong>. Administraci&oacute;n asigna los roles de Alumno / Socio, Instructor o Administrador seg&uacute;n corresponda.' +
          "</div>" +
          '<form id="login-form" class="form-grid">' +
            '<div class="field">' +
              '<label for="lg-email">Correo electr&oacute;nico</label>' +
              '<input id="lg-email" name="email" type="email" required placeholder="usuario@correo.com">' +
            "</div>" +
            '<div class="field">' +
              '<label for="lg-pass">Contrase&ntilde;a</label>' +
              '<input id="lg-pass" name="password" type="password" required placeholder="••••••••">' +
            "</div>" +
            '<button type="submit" class="btn btn--primary">Ingresar</button>' +
          "</form>" +
          '<p class="small muted" style="margin-top:1rem;text-align:center;">' +
            '&iquest;Todav&iacute;a no ten&eacute;s cuenta? <a href="#/registro">Crear cuenta</a>' +
          "</p>" +
        "</section>" +
      "</div>"
    );
  }

  function pageRegistro() {
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Registrarse" }],
          level: "public",
          title: "Crear cuenta",
          desc: "Registrate para tener tu cuenta personal en VOLÁ / ADMA.",
          route: "#/registro"
        }) +

        '<section class="panel" style="max-width:500px;margin:0 auto;">' +
          '<h2>Registro de usuario</h2>' +
          '<div class="notice small">' +
            'Al registrarte obten&eacute;s una cuenta con rol <strong>Usuario</strong>. Si sos alumno o socio del club, Administraci&oacute;n puede cambiar tu rol a <strong>Alumno / Socio</strong> para habilitar el sector privado.' +
          "</div>" +
          '<form id="register-form" class="form-grid">' +
            '<div class="field">' +
              '<label for="rg-name">Nombre y apellido</label>' +
              '<input id="rg-name" name="name" type="text" required placeholder="Ej: Juan Pérez">' +
            "</div>" +
            '<div class="field">' +
              '<label for="rg-email">Correo electr&oacute;nico</label>' +
              '<input id="rg-email" name="email" type="email" required placeholder="usuario@correo.com">' +
            "</div>" +
            '<div class="field">' +
              '<label for="rg-phone">Tel&eacute;fono / WhatsApp</label>' +
              '<input id="rg-phone" name="phone" type="text" placeholder="Ej: +54 9 11 5555-0000">' +
            "</div>" +
            '<div class="form-row">' +
              '<div class="field">' +
                '<label for="rg-pass">Contrase&ntilde;a</label>' +
                '<input id="rg-pass" name="password" type="password" required minlength="6" placeholder="Mínimo 6 caracteres">' +
              "</div>" +
              '<div class="field">' +
                '<label for="rg-pass2">Repetir contrase&ntilde;a</label>' +
                '<input id="rg-pass2" name="passwordConfirm" type="password" required minlength="6" placeholder="Repetí tu clave">' +
              "</div>" +
            "</div>" +
            '<button type="submit" class="btn btn--primary">Crear cuenta</button>' +
          "</form>" +
          '<p class="small muted" style="margin-top:1rem;text-align:center;">' +
            '&iquest;Ya ten&eacute;s cuenta? <a href="#/login">Ingresar</a>' +
          "</p>" +
        "</section>" +
      "</div>"
    );
  }

  function pageUsuarioCuenta() {
    if (!roleHasAccess("usuario")) return renderAccessGate("usuario", "Mi cuenta", "#/cuenta");
    const active = getActiveUser();
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Mi cuenta" }],
          level: state.role,
          title: "Mi cuenta",
          desc: "Datos básicos de tu perfil, estado de tu rol y cambio de contraseña.",
          route: "#/cuenta"
        }) +

        (state.role === "usuario"
          ? (function () {
              const rec = getActiveUserRecord();
              const reqRole = rec ? rec.requestedRole : null;
              return (
                '<section class="panel panel--dashed">' +
                  '<div class="panel__header"><h3>Tu rol actual: Usuario</h3>' + roleBadge("usuario") + "</div>" +
                  '<p class="small muted">Con tu cuenta registrada pod&eacute;s enviar consultas a Administraci&oacute;n y gestionar tus datos personales. Si sos alumno o socio del club, pod&eacute;s solicitar pasar a <strong>Alumno / Socio</strong> para habilitar manuales, comunicados internos y reglamentos.</p>' +
                  (reqRole
                    ? '<div class="notice small">Solicitud enviada: pediste pasar a rol <strong>' + escapeHtml(roleDisplayName(reqRole)) + '</strong> (pendiente de aprobaci&oacute;n por Administraci&oacute;n).</div>'
                    : ""
                  ) +
                  '<div class="btn-row">' +
                    (reqRole
                      ? ""
                      : '<button type="button" class="btn btn--sm btn--primary" data-request-role="socio">Solicitar ser Alumno / Socio</button>'
                    ) +
                    '<a href="#/cuenta/consultas" class="btn btn--sm">Mis consultas</a>' +
                    '<a href="#/vuelos/asociarse" class="btn btn--sm">Ver c&oacute;mo asociarse</a>' +
                  "</div>" +
                "</section>"
              );
            })()
          : ""
        ) +

        '<div class="grid grid--2">' +
          '<section class="panel">' +
            '<div class="panel__header"><h2>Datos personales</h2>' + roleBadge(state.role) + "</div>" +
            '<form id="account-form" class="form-grid">' +
              '<div class="field"><label for="ac-name">Nombre</label><input id="ac-name" type="text" value="' + escapeHtml(active.name) + '"></div>' +
              '<div class="field"><label for="ac-email">Correo</label><input id="ac-email" type="email" value="' + escapeHtml(active.email) + '"></div>' +
              '<div class="field"><label for="ac-phone">Tel&eacute;fono / WhatsApp</label><input id="ac-phone" type="text" value="' + escapeHtml(active.phone || "") + '"></div>' +
              '<button type="submit" class="btn btn--primary">Guardar datos</button>' +
            "</form>" +
          "</section>" +

          '<section class="panel panel--muted">' +
            '<h2>Cambiar contrase&ntilde;a</h2>' +
            '<form id="password-form" class="form-grid">' +
              '<div class="field"><label for="pw-cur">Contrase&ntilde;a actual</label><input id="pw-cur" type="password" required></div>' +
              '<div class="field"><label for="pw-new">Nueva contrase&ntilde;a</label><input id="pw-new" type="password" required></div>' +
              '<div class="field"><label for="pw-rep">Repetir nueva contrase&ntilde;a</label><input id="pw-rep" type="password" required></div>' +
              '<button type="submit" class="btn">Actualizar contrase&ntilde;a</button>' +
            "</form>" +
          "</section>" +
        "</div>" +
      "</div>"
    );
  }

  function pageUsuarioConsultas() {
    if (!roleHasAccess("usuario")) return renderAccessGate("usuario", "Mis consultas", "#/cuenta/consultas");
    const active = getActiveUser();
    const myInquiries = state.userInquiries.filter(function (iq) {
      return iq.userEmail.toLowerCase() === active.email.toLowerCase();
    });

    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Mi cuenta", href: "#/cuenta" }, { label: "Mis consultas" }],
          level: state.role,
          title: "Mis consultas",
          desc: "Enviá consultas directamente a Administración y seguí las respuestas.",
          route: "#/cuenta/consultas"
        }) +

        '<div class="grid grid--2">' +
          '<section class="panel">' +
            '<h2>Nueva consulta</h2>' +
            '<p class="xs muted">Enviando como <strong>' + escapeHtml(active.name) + '</strong> (<span class="mono">' + escapeHtml(active.email) + "</span>)</p>" +
            '<form id="user-inquiry-form" class="form-grid">' +
              '<div class="field">' +
                '<label for="ui-subject">Asunto</label>' +
                '<select id="ui-subject" name="subject">' +
                  '<option value="Vuelo bautismo">Vuelo bautismo</option>' +
                  '<option value="Curso de piloto inicial">Curso de piloto inicial</option>' +
                  '<option value="Adaptación de piloto">Adaptaci&oacute;n de piloto</option>' +
                  '<option value="Solicitud de rol Alumno / Socio">Solicitud de rol Alumno / Socio</option>' +
                  '<option value="Cuotas / Administración">Cuotas / Administraci&oacute;n</option>' +
                  '<option value="Otra consulta">Otra consulta</option>' +
                "</select>" +
              "</div>" +
              '<div class="field">' +
                '<label for="ui-message">Mensaje</label>' +
                '<textarea id="ui-message" name="message" required placeholder="Escribí tu consulta para Administración..."></textarea>' +
              "</div>" +
              '<button type="submit" class="btn btn--primary">Enviar consulta</button>' +
            "</form>" +
          "</section>" +

          '<section class="panel panel--muted">' +
            '<h2>Historial de consultas (' + myInquiries.length + ")</h2>" +
            (myInquiries.length === 0
              ? '<div class="notice small">Todav&iacute;a no enviaste consultas con esta cuenta.</div>'
              : '<div class="item-list">' +
                  myInquiries.map(function (iq) {
                    return (
                      '<article class="item-row" style="flex-direction:column;align-items:stretch;">' +
                        '<div class="page-header__top" style="margin-bottom:0.25rem;">' +
                          '<span class="item-row__meta" style="margin:0;">' + escapeHtml(iq.date) + " &middot; " + escapeHtml(iq.subject) + "</span>" +
                          '<span class="badge ' + (iq.status === "Respondida" ? "badge--public" : "badge--instructor") + '">' + escapeHtml(iq.status) + "</span>" +
                        "</div>" +
                        '<p class="small" style="margin:0;">' + escapeHtml(iq.message) + "</p>" +
                        (iq.reply
                          ? '<div class="notice small" style="margin:0.5rem 0 0 0;">' +
                              '<strong>Respuesta de Administraci&oacute;n' + (iq.repliedAt ? ' (' + escapeHtml(iq.repliedAt) + ')' : "") + ':</strong><br>' +
                              escapeHtml(iq.reply) +
                            "</div>"
                          : ""
                        ) +
                      "</article>"
                    );
                  }).join("") +
                "</div>"
            ) +
          "</section>" +
        "</div>" +
      "</div>"
    );
  }

  function pageSociosComunicados() {
    if (!roleHasAccess("socio")) return renderAccessGate("socio", "Sector Socios y Alumnos · Comunicados internos", "#/socios/comunicados");
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Sector Socios y Alumnos" }, { label: "Comunicados internos" }],
          level: "socio",
          subnavKey: "socios",
          title: "Comunicados internos",
          desc: "Avisos exclusivos para socios y alumnos: reuniones, novedades operativas y decisiones de la sub-comisión.",
          route: "#/socios/comunicados"
        }) +

        '<div class="item-list">' +
          state.announcements.map(function (a) {
            return (
              '<article class="panel" style="margin-bottom:0;">' +
                '<div class="page-header__top">' +
                  '<span class="xs mono muted">' + escapeHtml(a.date) + "</span>" +
                  '<span class="badge badge--socio">' + escapeHtml(a.tag) + "</span>" +
                "</div>" +
                '<h3>' + escapeHtml(a.title) + "</h3>" +
                '<p class="small muted">' + escapeHtml(a.body) + "</p>" +
              "</article>"
            );
          }).join("") +
        "</div>" +
      "</div>"
    );
  }

  function pageSociosManuales() {
    if (!roleHasAccess("socio")) return renderAccessGate("socio", "Sector Socios y Alumnos · Manuales e instructivos", "#/socios/manuales");
    const q = state.manualFilter.query.trim().toLowerCase();
    const cat = state.manualFilter.category;
    const filtered = state.manuals.filter(function (m) {
      const okCat = cat === "all" || m.category === cat;
      const okQ = !q || m.title.toLowerCase().includes(q) || m.category.toLowerCase().includes(q);
      return okCat && okQ;
    });

    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Sector Socios y Alumnos" }, { label: "Manuales e instructivos" }],
          level: "socio",
          subnavKey: "socios",
          title: "Manuales e instructivos",
          desc: "Biblioteca privada de PDFs, guías técnicas y videos ocultos en YouTube organizados por categoría.",
          route: "#/socios/manuales"
        }) +

        '<div class="panel">' +
          '<div class="toolbar">' +
            '<input type="search" id="manual-search" placeholder="Buscar manual o instructivo..." value="' + escapeHtml(state.manualFilter.query) + '">' +
            '<select id="manual-category" aria-label="Filtrar por tipo">' +
              '<option value="all"' + (cat === "all" ? " selected" : "") + '>Todos los tipos</option>' +
              '<option value="PDF / Manual"' + (cat === "PDF / Manual" ? " selected" : "") + '>PDF / Manual</option>' +
              '<option value="Instructivo"' + (cat === "Instructivo" ? " selected" : "") + '>Instructivo</option>' +
              '<option value="Video oculto YouTube"' + (cat === "Video oculto YouTube" ? " selected" : "") + '>Video oculto YouTube</option>' +
            "</select>" +
          "</div>" +

          '<div class="item-list">' +
            (filtered.length === 0
              ? '<div class="notice">No se encontraron documentos para ese filtro.</div>'
              : filtered.map(function (m) {
                  return (
                    '<div class="item-row">' +
                      '<div>' +
                        '<div class="item-row__meta">' + escapeHtml(m.category) + " · Actualizado: " + escapeHtml(m.updated) + " · " + escapeHtml(m.size) + "</div>" +
                        '<strong>' + escapeHtml(m.title) + "</strong>" +
                      "</div>" +
                      (m.fileUrl
                        ? '<a href="' + escapeHtml(m.fileUrl) + '" target="_blank" rel="noopener noreferrer" download="' + escapeHtml(m.fileName || m.title) + '" class="btn btn--sm">Abrir / Descargar</a>'
                        : '<button type="button" class="btn btn--sm" data-toast="Abriendo «' + escapeHtml(m.title) + '»">Abrir / Descargar</button>'
                      ) +
                    "</div>"
                  );
                }).join("")
            ) +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function pageSociosReglamentos() {
    if (!roleHasAccess("socio")) return renderAccessGate("socio", "Sector Socios y Alumnos · Reglamentos y documentos", "#/socios/reglamentos");
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Sector Socios y Alumnos" }, { label: "Reglamentos y documentos" }],
          level: "socio",
          subnavKey: "socios",
          title: "Reglamentos y documentos",
          desc: "Normativas internas, seguridad en pista y formularios oficiales para socios y alumnos.",
          route: "#/socios/reglamentos"
        }) +

        '<div class="table-wrap">' +
          '<table>' +
            '<thead><tr><th>C&oacute;digo</th><th>Documento</th><th>Revisi&oacute;n</th><th>Formato</th><th>Acci&oacute;n</th></tr></thead>' +
            "<tbody>" +
              state.regulations.map(function (r) {
                return (
                  "<tr>" +
                    '<td class="mono"><strong>' + escapeHtml(r.code) + "</strong></td>" +
                    "<td>" + escapeHtml(r.title) + "</td>" +
                    '<td class="mono">' + escapeHtml(r.updated) + "</td>" +
                    "<td>" + escapeHtml(r.format) + "</td>" +
                    '<td><button type="button" class="btn btn--sm" data-toast="Descargando ' + escapeHtml(r.code) + '">Descargar PDF</button></td>' +
                  "</tr>"
                );
              }).join("") +
            "</tbody>" +
          "</table>" +
        "</div>" +
      "</div>"
    );
  }

  function pageSociosCuenta() {
    if (!roleHasAccess("socio")) return renderAccessGate("socio", "Sector Socios y Alumnos · Mi cuenta", "#/socios/cuenta");
    const active = getActiveUser();
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Sector Socios y Alumnos" }, { label: "Mi cuenta" }],
          level: "socio",
          subnavKey: "socios",
          title: "Mi cuenta",
          desc: "Datos básicos de contacto y cambio de contraseña personal.",
          route: "#/socios/cuenta"
        }) +

        '<section class="panel panel--muted">' +
          '<div class="panel__header"><h3>Mis consultas a Administraci&oacute;n</h3><a href="#/cuenta/consultas" class="btn btn--sm">Ir a Mis consultas</a></div>' +
          '<p class="small muted">Desde <strong>Mis consultas</strong> pod&eacute;s enviar mensajes directos a Administraci&oacute;n y ver las respuestas recibidas.</p>' +
        "</section>" +

        '<div class="grid grid--2">' +
          '<section class="panel">' +
            '<div class="panel__header"><h2>Datos personales</h2>' + roleBadge(state.role === "visitor" ? "public" : state.role) + "</div>" +
            '<form id="account-form" class="form-grid">' +
              '<div class="field"><label for="ac-name">Nombre</label><input id="ac-name" type="text" value="' + escapeHtml(active.name) + '"></div>' +
              '<div class="field"><label for="ac-email">Correo</label><input id="ac-email" type="email" value="' + escapeHtml(active.email) + '"></div>' +
              '<div class="field"><label for="ac-phone">Tel&eacute;fono / WhatsApp</label><input id="ac-phone" type="text" value="' + escapeHtml(active.phone || "") + '"></div>' +
              '<button type="submit" class="btn btn--primary">Guardar datos</button>' +
            "</form>" +
          "</section>" +

          '<section class="panel panel--muted">' +
            '<h2>Cambiar contrase&ntilde;a</h2>' +
            '<form id="password-form" class="form-grid">' +
              '<div class="field"><label for="pw-cur">Contrase&ntilde;a actual</label><input id="pw-cur" type="password" required></div>' +
              '<div class="field"><label for="pw-new">Nueva contrase&ntilde;a</label><input id="pw-new" type="password" required></div>' +
              '<div class="field"><label for="pw-rep">Repetir nueva contrase&ntilde;a</label><input id="pw-rep" type="password" required></div>' +
              '<button type="submit" class="btn">Actualizar contrase&ntilde;a</button>' +
            "</form>" +
          "</section>" +
        "</div>" +
      "</div>"
    );
  }

  function pageInstructorNovedades() {
    if (!roleHasAccess("instructor")) return renderAccessGate("instructor", "Panel de Instructor · Cargar novedades", "#/instructor/novedades");
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Panel de Instructor" }, { label: "Cargar novedades" }],
          level: "instructor",
          subnavKey: "instructor",
          title: "Cargar novedades",
          desc: "Publica avisos y noticias directamente en la cartelera superior de Inicio sin acceder a usuarios ni configuración.",
          route: "#/instructor/novedades"
        }) +

        '<div class="grid grid--2">' +
          '<section class="panel">' +
            '<h2>Publicar novedad</h2>' +
            '<form id="news-form" class="form-grid">' +
              '<div class="field"><label for="nf-title">T&iacute;tulo</label><input id="nf-title" name="title" type="text" required placeholder="Ej: Jornada de práctica este sábado"></div>' +
              '<div class="field"><label for="nf-summary">Resumen</label><textarea id="nf-summary" name="summary" required placeholder="Detalle corto de la noticia..."></textarea></div>' +
              '<button type="submit" class="btn btn--primary">Publicar en cartelera</button>' +
            "</form>" +
          "</section>" +

          '<section class="panel panel--muted">' +
            '<h2>Publicadas en cartelera (' + state.news.length + ")</h2>" +
            '<div class="item-list">' +
              (state.news.length === 0
                ? '<div class="notice small">No hay novedades publicadas.</div>'
                : state.news.map(function (n) {
                    return (
                      '<div class="item-row">' +
                        '<div>' +
                          '<div class="item-row__meta">' + escapeHtml(n.date) + "</div>" +
                          '<strong>' + escapeHtml(n.title) + "</strong>" +
                          '<p class="xs muted" style="margin:0.2rem 0 0 0;">' + escapeHtml(n.summary) + "</p>" +
                        "</div>" +
                        '<button type="button" class="btn btn--sm" data-delete-news="' + n.id + '">Quitar</button>' +
                      "</div>"
                    );
                  }).join("")
              ) +
            "</div>" +
          "</section>" +
        "</div>" +
      "</div>"
    );
  }

  function pageInstructorClima() {
    if (!roleHasAccess("instructor")) return renderAccessGate("instructor", "Panel de Instructor · Actualizar clima y campo", "#/instructor/clima");
    const fo = state.fieldOpen;
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Panel de Instructor" }, { label: "Actualizar clima y campo" }],
          level: "instructor",
          subnavKey: "instructor",
          title: "Actualizar clima y campo",
          desc: "Modifica el estado oficial del campo (Abierto / Cerrado) que se muestra en todo el sitio.",
          route: "#/instructor/clima"
        }) +

        renderFieldStatusBanner(true) +

        '<section class="panel">' +
          '<h2>Estado del campo</h2>' +
          '<form id="field-status-form" class="form-grid">' +
            '<div class="form-row">' +
              '<div class="field">' +
                '<label for="fs-status">Estado</label>' +
                '<select id="fs-status" name="isOpen">' +
                  '<option value="open"' + (fo.isOpen ? " selected" : "") + '>Abierto</option>' +
                  '<option value="closed"' + (!fo.isOpen ? " selected" : "") + '>Cerrado</option>' +
                "</select>" +
              "</div>" +
              '<div class="field">' +
                '<label for="fs-note">Nota breve (opcional)</label>' +
                '<input id="fs-note" name="note" type="text" value="' + escapeHtml(fo.note) + '" placeholder="Ej: Predio disponible para actividad.">' +
              "</div>" +
            "</div>" +
            '<div class="btn-row">' +
              '<button type="submit" class="btn btn--primary">Guardar estado</button>' +
              '<a href="#/clima" class="btn">Ver vista Clima</a>' +
            "</div>" +
          "</form>" +
        "</section>" +
      "</div>"
    );
  }

  function pageInstructorManuales() {
    if (!roleHasAccess("instructor")) return renderAccessGate("instructor", "Panel de Instructor · Subir manuales y avisos", "#/instructor/manuales");
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Panel de Instructor" }, { label: "Subir manuales y avisos" }],
          level: "instructor",
          subnavKey: "instructor",
          title: "Subir manuales y avisos",
          desc: "Publica comunicados internos o nuevo material de estudio directo en el Sector Socios y Alumnos.",
          route: "#/instructor/manuales"
        }) +

        '<div class="grid grid--2">' +
          '<section class="panel">' +
            '<h2>Nuevo comunicado interno</h2>' +
            '<form id="announcement-form" class="form-grid">' +
              '<div class="field"><label for="an-tag">Etiqueta</label><select id="an-tag" name="tag"><option>Reunión</option><option>Operación</option><option>Seguridad</option><option>Aviso</option></select></div>' +
              '<div class="field"><label for="an-title">T&iacute;tulo</label><input id="an-title" name="title" type="text" required placeholder="Ej: Cambio de horario de práctica"></div>' +
              '<div class="field"><label for="an-body">Detalle</label><textarea id="an-body" name="body" required placeholder="Texto visible solo para socios y alumnos..."></textarea></div>' +
              '<button type="submit" class="btn btn--primary">Publicar comunicado</button>' +
            "</form>" +
          "</section>" +

          '<section class="panel">' +
            '<h2>Subir manual / instructivo</h2>' +
            '<form id="manual-form" class="form-grid">' +
              '<div class="field">' +
                '<label for="mn-file">Archivo del material (arrastr&aacute; y solt&aacute;)</label>' +
                '<div class="dropzone" id="manual-dropzone" role="button" tabindex="0" aria-label="Arrastrá tu archivo acá o hacé clic para elegir">' +
                  '<div id="manual-dropzone-body" style="width:100%;display:flex;flex-direction:column;align-items:center;gap:0.4rem;">' +
                    renderManualDropzoneBody() +
                  "</div>" +
                  '<input id="mn-file" name="file" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.txt" hidden>' +
                "</div>" +
              "</div>" +
              '<div class="field"><label for="mn-title">T&iacute;tulo del material</label><input id="mn-title" name="title" type="text" required placeholder="Ej: Guía rápida de frenos"></div>' +
              '<div class="field"><label for="mn-cat">Tipo</label><select id="mn-cat" name="category"><option value="PDF / Manual">PDF / Manual</option><option value="Instructivo">Instructivo</option><option value="Video oculto YouTube">Video oculto YouTube</option></select></div>' +
              '<div class="field"><label for="mn-size">Tama&ntilde;o / duraci&oacute;n</label><input id="mn-size" name="size" type="text" value="' + (state.pendingManualFile ? escapeHtml(state.pendingManualFile.sizeLabel) : "") + '" placeholder="Ej: 1.5 MB o 04:20 min"></div>' +
              '<button type="submit" class="btn btn--primary">Agregar al sector socios</button>' +
            "</form>" +
          "</section>" +
        "</div>" +
      "</div>"
    );
  }

  function pageAdminUsuarios() {
    if (!roleHasAccess("admin")) return renderAccessGate("admin", "Administración · Usuarios y roles", "#/admin/usuarios");
    const q = state.userFilter.query.trim().toLowerCase();
    const roleF = state.userFilter.role;
    const statusF = state.userFilter.status;
    const filtered = state.users.filter(function (u) {
      const okQ = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const okRole = roleF === "all" || u.role === roleF;
      const okStatus = statusF === "all"
        ? true
        : (statusF === "requested" ? Boolean(u.requestedRole) : u.status === statusF);
      return okQ && okRole && okStatus;
    });
    const editingUser = state.users.find(function (u) { return u.id === state.editingRoleUserId; }) || null;

    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Administración" }, { label: "Usuarios y roles" }],
          level: "admin",
          subnavKey: "admin",
          title: "Usuarios y roles",
          desc: "Gestión de cuentas registradas: aprobación de solicitudes de rol, cambio de rol y suspensión individual.",
          route: "#/admin/usuarios"
        }) +

        '<section class="panel">' +
          '<div class="toolbar">' +
            '<input type="search" id="user-search" placeholder="Buscar por nombre o email..." value="' + escapeHtml(state.userFilter.query) + '">' +
            '<select id="user-role-filter" aria-label="Filtrar por rol">' +
              '<option value="all"' + (roleF === "all" ? " selected" : "") + '>Todos los roles</option>' +
              '<option value="usuario"' + (roleF === "usuario" ? " selected" : "") + '>Usuario</option>' +
              '<option value="socio"' + (roleF === "socio" ? " selected" : "") + '>Alumno / Socio</option>' +
              '<option value="instructor"' + (roleF === "instructor" ? " selected" : "") + '>Instructor</option>' +
              '<option value="admin"' + (roleF === "admin" ? " selected" : "") + '>Administrador</option>' +
            "</select>" +
            '<select id="user-status-filter" aria-label="Filtrar por estado">' +
              '<option value="all"' + (statusF === "all" ? " selected" : "") + '>Todos los estados</option>' +
              '<option value="Activo"' + (statusF === "Activo" ? " selected" : "") + '>Activo</option>' +
              '<option value="Suspendido"' + (statusF === "Suspendido" ? " selected" : "") + '>Suspendido</option>' +
              '<option value="requested"' + (statusF === "requested" ? " selected" : "") + '>Con rol pedido</option>' +
            "</select>" +
          "</div>" +

          '<div class="table-wrap">' +
            '<table>' +
              '<thead><tr><th>Usuario</th><th>Rol actual</th><th>Rol pedido</th><th>Estado</th><th>Alta</th><th>Acciones</th></tr></thead>' +
              "<tbody>" +
                filtered.map(function (u) {
                  const statusBadge = u.status === "Activo" ? "badge--public" : "badge--admin";
                  return (
                    "<tr>" +
                      '<td><strong>' + escapeHtml(u.name) + '</strong><div class="xs mono muted">' + escapeHtml(u.email) + "</div></td>" +
                      '<td>' + roleBadge(u.role) + "</td>" +
                      '<td>' + (u.requestedRole ? roleBadge(u.requestedRole) : '<span class="xs muted">&mdash;</span>') + "</td>" +
                      '<td><span class="badge ' + statusBadge + '">' + escapeHtml(u.status) + "</span></td>" +
                      '<td class="mono xs">' + escapeHtml(u.joined) + "</td>" +
                      '<td><div class="btn-row">' +
                        (isCurrentAdminUser(u)
                          ? '<span class="xs muted">Tu cuenta (protegida)</span>'
                          : (u.requestedRole ? '<button type="button" class="btn btn--sm btn--primary" data-approve-role-request="' + u.id + '">Aprobar</button>' : "") +
                            '<button type="button" class="btn btn--sm' + (u.requestedRole ? "" : " btn--primary") + '" data-edit-user-role="' + u.id + '">Modificar rol</button>' +
                            (u.status === "Activo" ? '<button type="button" class="btn btn--sm" data-user-status-id="' + u.id + '" data-next-status="Suspendido">Suspender</button>' : "") +
                            (u.status === "Suspendido" ? '<button type="button" class="btn btn--sm" data-user-status-id="' + u.id + '" data-next-status="Activo">Reactivar</button>' : "")
                        ) +
                      "</div></td>" +
                    "</tr>"
                  );
                }).join("") +
              "</tbody>" +
            "</table>" +
          "</div>" +
        "</section>" +

        (editingUser
          ? '<section class="panel panel--muted">' +
              '<div class="panel__header">' +
                '<h2>Modificar rol: ' + escapeHtml(editingUser.name) + "</h2>" +
                '<button type="button" class="btn btn--sm" id="close-role-editor">Cerrar</button>' +
              "</div>" +
              '<p class="small muted"><strong>Correo:</strong> <span class="mono">' + escapeHtml(editingUser.email) + '</span> &middot; Rol actual: ' + roleBadge(editingUser.role) + "</p>" +
              '<form id="edit-user-role-form" class="form-grid">' +
                '<div class="field" style="max-width:340px;">' +
                  '<label for="eur-role">Nuevo rol</label>' +
                  '<select id="eur-role" name="role">' +
                    '<option value="usuario"' + (editingUser.role === "usuario" ? " selected" : "") + '>Usuario</option>' +
                    '<option value="socio"' + (editingUser.role === "socio" ? " selected" : "") + '>Alumno / Socio</option>' +
                    '<option value="instructor"' + (editingUser.role === "instructor" ? " selected" : "") + '>Instructor / Colaborador</option>' +
                    '<option value="admin"' + (editingUser.role === "admin" ? " selected" : "") + '>Administrador</option>' +
                  "</select>" +
                "</div>" +
                '<div class="btn-row">' +
                  '<button type="submit" class="btn btn--primary">Guardar rol</button>' +
                  '<button type="button" class="btn" id="close-role-editor-cancel">Cancelar</button>' +
                "</div>" +
              "</form>" +
            "</section>"
          : ""
        ) +
      "</div>"
    );
  }

  function pageAdminContenido() {
    if (!roleHasAccess("admin")) return renderAccessGate("admin", "Administración · Gestión de contenido", "#/admin/contenido");
    const editing = state.contentBlocks.find(function (b) { return b.id === state.activeContentId; }) || null;
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Administración" }, { label: "Gestión de contenido" }],
          level: "admin",
          subnavKey: "admin",
          title: "Gestión de contenido",
          desc: "Edición de secciones principales, FAQs, cursos y activación de la sección opcional Tienda sin tocar código.",
          route: "#/admin/contenido"
        }) +

        '<section class="panel">' +
          '<div class="panel__header">' +
            '<h2>Visibilidad de m&oacute;dulos opcionales</h2>' +
            '<button type="button" class="btn btn--sm ' + (state.showStore ? "btn--primary" : "") + '" id="toggle-store-btn">' +
              (state.showStore ? "Tienda: Visible" : "Tienda: Oculta") +
            "</button>" +
          "</div>" +
          '<p class="small muted">Si hoy no hay stock o movimiento, se puede ocultar la Tienda de la navegaci&oacute;n p&uacute;blica en un clic.</p>' +
        "</section>" +

        '<section class="panel">' +
          '<h2>Bloques editables</h2>' +
          '<div class="table-wrap">' +
            '<table>' +
              '<thead><tr><th>Secci&oacute;n</th><th>Bloque</th><th>Estado</th><th>Actualizado</th><th>Acci&oacute;n</th></tr></thead>' +
              "<tbody>" +
                state.contentBlocks.map(function (b) {
                  return (
                    "<tr>" +
                      '<td><strong>' + escapeHtml(b.section) + "</strong></td>" +
                      "<td>" + escapeHtml(b.title) + "</td>" +
                      '<td><span class="badge badge--subtle">' + escapeHtml(b.status) + "</span></td>" +
                      '<td class="mono xs">' + escapeHtml(b.updated) + "</td>" +
                      '<td><button type="button" class="btn btn--sm" data-edit-content="' + escapeHtml(b.id) + '">Editar</button></td>' +
                    "</tr>"
                  );
                }).join("") +
              "</tbody>" +
            "</table>" +
          "</div>" +
        "</section>" +

        (editing
          ? '<section class="panel panel--muted">' +
              '<div class="panel__header"><h3>Editando: ' + escapeHtml(editing.section) + "</h3><button type=\"button\" class=\"btn btn--sm\" id=\"close-content-editor\">Cerrar</button></div>" +
              '<form id="content-edit-form" class="form-grid">' +
                '<div class="field"><label for="ce-title">T&iacute;tulo del bloque</label><input id="ce-title" name="title" type="text" value="' + escapeHtml(editing.title) + '" required></div>' +
                '<div class="field"><label for="ce-body">Contenido</label><textarea id="ce-body" name="body" required>' + escapeHtml(editing.body) + "</textarea></div>" +
                '<button type="submit" class="btn btn--primary">Guardar cambios</button>' +
              "</form>" +
            "</section>"
          : ""
        ) +
      "</div>"
    );
  }

  function pageAdminConsultas() {
    if (!roleHasAccess("admin")) return renderAccessGate("admin", "Administración · Consultas", "#/admin/consultas");
    const q = state.userInquiryFilter.query.trim().toLowerCase();
    const statusF = state.userInquiryFilter.status;
    const filtered = state.userInquiries.filter(function (iq) {
      const okStatus = statusF === "all" || iq.status === statusF;
      const okQ = !q ||
        iq.userName.toLowerCase().includes(q) ||
        iq.userEmail.toLowerCase().includes(q) ||
        iq.subject.toLowerCase().includes(q) ||
        iq.message.toLowerCase().includes(q);
      return okStatus && okQ;
    });
    const replying = state.userInquiries.find(function (iq) { return iq.id === state.activeReplyInquiryId; }) || null;

    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Administración" }, { label: "Consultas" }],
          level: "admin",
          subnavKey: "admin",
          title: "Consultas",
          desc: "Bandeja unificada de consultas enviadas desde Contacto y Mis consultas, con seguimiento y respuesta directa.",
          route: "#/admin/consultas"
        }) +

        '<section class="panel">' +
          '<div class="toolbar">' +
            '<input type="search" id="user-inquiry-search" placeholder="Buscar por usuario, correo, asunto o mensaje..." value="' + escapeHtml(state.userInquiryFilter.query) + '">' +
            '<select id="user-inquiry-status-filter" aria-label="Filtrar por estado">' +
              '<option value="all"' + (statusF === "all" ? " selected" : "") + '>Todos los estados</option>' +
              '<option value="Pendiente"' + (statusF === "Pendiente" ? " selected" : "") + '>Pendiente</option>' +
              '<option value="Respondida"' + (statusF === "Respondida" ? " selected" : "") + '>Respondida</option>' +
            "</select>" +
          "</div>" +

          '<div class="table-wrap">' +
            '<table>' +
              '<thead><tr><th>Fecha</th><th>Usuario</th><th>Asunto</th><th>Mensaje y respuesta</th><th>Estado</th><th>Acci&oacute;n</th></tr></thead>' +
              "<tbody>" +
                (filtered.length === 0
                  ? '<tr><td colspan="6" class="muted small">No se encontraron consultas para ese filtro.</td></tr>'
                  : filtered.map(function (iq) {
                      return (
                        "<tr>" +
                          '<td class="mono xs">' + escapeHtml(iq.date) + "</td>" +
                          '<td><strong>' + escapeHtml(iq.userName) + '</strong><div class="xs mono muted">' + escapeHtml(iq.userEmail) + '</div><div style="margin-top:0.25rem;">' + roleBadge(iq.userRole) + "</div></td>" +
                          "<td>" + escapeHtml(iq.subject) + "</td>" +
                          '<td class="small">' +
                            escapeHtml(iq.message) +
                            (iq.reply
                              ? '<div class="notice small" style="margin:0.45rem 0 0 0;padding:0.45rem 0.65rem;"><strong>Respuesta' + (iq.repliedAt ? ' (' + escapeHtml(iq.repliedAt) + ')' : "") + ':</strong> ' + escapeHtml(iq.reply) + "</div>"
                              : ""
                            ) +
                          "</td>" +
                          '<td><span class="badge ' + (iq.status === "Respondida" ? "badge--public" : "badge--instructor") + '">' + escapeHtml(iq.status) + "</span></td>" +
                          '<td><button type="button" class="btn btn--sm' + (iq.reply ? "" : " btn--primary") + '" data-reply-user-inquiry="' + iq.id + '">' + (iq.reply ? "Editar respuesta" : "Responder") + "</button></td>" +
                        "</tr>"
                      );
                    }).join("")
                ) +
              "</tbody>" +
            "</table>" +
          "</div>" +
        "</section>" +

        (replying
          ? '<section class="panel panel--muted">' +
              '<div class="panel__header">' +
                '<h3>Responder a ' + escapeHtml(replying.userName) + " &mdash; " + escapeHtml(replying.subject) + "</h3>" +
                '<button type="button" class="btn btn--sm" id="close-reply-editor">Cerrar</button>' +
              "</div>" +
              '<p class="small muted"><strong>Correo:</strong> <span class="mono">' + escapeHtml(replying.userEmail) + "</span><br><strong>Consulta:</strong> " + escapeHtml(replying.message) + "</p>" +
              '<form id="reply-user-inquiry-form" class="form-grid">' +
                '<div class="field">' +
                  '<label for="rui-text">Respuesta de Administraci&oacute;n</label>' +
                  '<textarea id="rui-text" name="reply" required placeholder="Escribí la respuesta que verá el usuario en Mis consultas...">' + escapeHtml(replying.reply || "") + "</textarea>" +
                "</div>" +
                '<div class="btn-row">' +
                  '<button type="submit" class="btn btn--primary">Enviar respuesta</button>' +
                  '<button type="button" class="btn" id="close-reply-editor-cancel">Cancelar</button>' +
                "</div>" +
              "</form>" +
            "</section>"
          : ""
        ) +
      "</div>"
    );
  }

  function pageAdminMetricas() {
    if (!roleHasAccess("admin")) return renderAccessGate("admin", "Administración · Métricas y uso del hosting", "#/admin/metricas");
    const m = state.metrics;
    const periodKey = m.periods[state.metricsPeriod] ? state.metricsPeriod : "30d";
    const tabKey = state.metricsTab === "infra" ? "infra" : "overview";
    const p = m.periods[periodKey];
    const visitsDelta = p.prevVisits > 0 ? Math.round(((p.visits - p.prevVisits) / p.prevVisits) * 100) : 0;

    // Live figures from app state
    const totalUsers = state.users.length;
    const activeUsers = state.users.filter(function (u) { return u.status === "Activo"; }).length;
    const pendingRoleRequests = state.users.filter(function (u) { return Boolean(u.requestedRole); }).length;

    const roleCounts = {
      socio: state.users.filter(function (u) { return u.role === "socio"; }).length,
      usuario: state.users.filter(function (u) { return u.role === "usuario"; }).length,
      instructor: state.users.filter(function (u) { return u.role === "instructor"; }).length,
      admin: state.users.filter(function (u) { return u.role === "admin"; }).length
    };
    const socioConversion = totalUsers > 0 ? Math.round((roleCounts.socio / totalUsers) * 100) : 0;

    const totalInquiries = state.userInquiries.length;
    const pendingInquiries = state.userInquiries.filter(function (iq) { return iq.status === "Pendiente"; }).length;
    const answeredInquiries = state.userInquiries.filter(function (iq) { return iq.status === "Respondida"; }).length;
    const responseRate = totalInquiries > 0 ? Math.round((answeredInquiries / totalInquiries) * 100) : 0;

    const dbPct = Math.round((m.dbUsedMb / m.dbLimitMb) * 100);
    const stPct = Math.round((m.storageUsedMb / m.storageLimitMb) * 100);
    const bwPct = Math.round((m.bandwidthUsedGb / m.bandwidthLimitGb) * 100);
    const maxHostingPct = Math.max(dbPct, stPct, bwPct);

    const maxFunnel = p.funnel.length > 0 ? Math.max(p.funnel[0].value, 1) : 1;
    const maxWa = Math.max.apply(null, p.whatsappBreakdown.map(function (w) { return w.count; }).concat([1]));
    const maxPageViews = Math.max.apply(null, p.topPages.map(function (pg) { return pg.views; }).concat([1]));
    const maxManualViews = Math.max.apply(null, m.topManuals.map(function (doc) { return doc.views; }).concat([1]));

    function renderSplit(items) {
      return (
        '<div class="split-bar">' +
          items.map(function (it) {
            return '<div class="split-bar__seg split-bar__seg--' + it.cls + '" style="width:' + it.pct + '%;" title="' + escapeHtml(it.label) + ': ' + it.pct + '%"></div>';
          }).join("") +
        "</div>" +
        '<div class="split-legend">' +
          items.map(function (it) {
            return '<span class="split-legend__item"><span class="split-legend__dot split-bar__seg--' + it.cls + '"></span>' + escapeHtml(it.label) + " <strong>" + it.pct + "%</strong></span>";
          }).join("") +
        "</div>"
      );
    }

    function renderSvgAreaChart(points) {
      const W = 420, H = 148, padL = 28, padR = 20, padT = 20, padB = 26;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const maxV = Math.max.apply(null, points.map(function (pt) { return pt.visits; }).concat([1]));
      const stepX = points.length > 1 ? plotW / (points.length - 1) : 0;
      const coords = points.map(function (pt, i) {
        return {
          x: Math.round(padL + i * stepX),
          y: Math.round(padT + plotH - (pt.visits / maxV) * plotH),
          val: pt.visits,
          label: pt.month
        };
      });
      const linePath = coords.map(function (c, i) { return (i === 0 ? "M" : "L") + c.x + " " + c.y; }).join(" ");
      const areaPath = linePath + " L" + coords[coords.length - 1].x + " " + (padT + plotH) + " L" + coords[0].x + " " + (padT + plotH) + " Z";
      const guides = [0, 0.5, 1].map(function (r) {
        const y = Math.round(padT + plotH - r * plotH);
        return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="#e0e0e0" stroke-width="1" />';
      }).join("");
      const dots = coords.map(function (c, i) {
        const isLast = i === coords.length - 1;
        return (
          '<circle cx="' + c.x + '" cy="' + c.y + '" r="' + (isLast ? "4.5" : "3.2") + '" fill="' + (isLast ? "#111111" : "#ffffff") + '" stroke="#111111" stroke-width="2" />' +
          '<text x="' + c.x + '" y="' + (c.y - 8) + '" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" font-weight="' + (isLast ? "700" : "500") + '" fill="#1a1a1a">' + c.val + "</text>" +
          '<text x="' + c.x + '" y="' + (H - 8) + '" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" fill="#555555">' + escapeHtml(c.label) + "</text>"
        );
      }).join("");
      return (
        '<svg class="svg-chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Tendencia de visitas">' +
          guides +
          '<path d="' + areaPath + '" fill="rgba(26,26,26,0.1)" />' +
          '<path d="' + linePath + '" fill="none" stroke="#1a1a1a" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" />' +
          dots +
        "</svg>"
      );
    }

    function renderSvgDonut(segments, centerVal, centerLbl) {
      const r = 46, cx = 70, cy = 70;
      const circ = 2 * Math.PI * r;
      const total = segments.reduce(function (s, x) { return s + x.count; }, 0) || 1;
      let offset = 0;
      const arcs = segments.map(function (seg) {
        if (!seg.count) return "";
        const len = (seg.count / total) * circ;
        const el = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + seg.color + '" stroke-width="18" stroke-dasharray="' + len.toFixed(2) + " " + circ.toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 ' + cx + " " + cy + ')" />';
        offset += len;
        return el;
      }).join("");
      return (
        '<svg class="donut-svg" viewBox="0 0 140 140" role="img" aria-label="Distribución por rol">' +
          '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#efefef" stroke-width="18" />' +
          arcs +
          '<text x="' + cx + '" y="' + (cy + 3) + '" text-anchor="middle" font-size="24" font-weight="800" fill="#111111">' + escapeHtml(centerVal) + "</text>" +
          '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-family="ui-monospace, monospace" font-size="9" fill="#666666">' + escapeHtml(centerLbl) + "</text>" +
        "</svg>"
      );
    }

    function renderSvgRing(pct, title, detail) {
      const r = 32, cx = 41, cy = 41;
      const circ = 2 * Math.PI * r;
      const len = (Math.min(100, Math.max(0, pct)) / 100) * circ;
      return (
        '<div class="ring-card">' +
          '<svg class="ring-svg" viewBox="0 0 82 82" role="img" aria-label="' + escapeHtml(title) + ": " + pct + '%">' +
            '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#e6e6e6" stroke-width="9" />' +
            '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#1a1a1a" stroke-width="9" stroke-dasharray="' + len.toFixed(2) + " " + circ.toFixed(2) + '" stroke-linecap="butt" transform="rotate(-90 ' + cx + " " + cy + ')" />' +
            '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-family="ui-monospace, monospace" font-size="14" font-weight="800" fill="#111111">' + pct + "%</text>" +
          "</svg>" +
          '<div>' +
            '<div class="xs mono muted">' + escapeHtml(title) + "</div>" +
            '<strong class="small">' + escapeHtml(detail) + "</strong>" +
            '<div class="xs muted">' + (pct < 70 ? "Holgado" : "Vigilar") + "</div>" +
          "</div>" +
        "</div>"
      );
    }

    const roleSegments = [
      { label: "Socio / Alumno", count: roleCounts.socio, color: "#1a1a1a" },
      { label: "Usuario", count: roleCounts.usuario, color: "#666666" },
      { label: "Instructor", count: roleCounts.instructor, color: "#a3a3a3" },
      { label: "Admin", count: roleCounts.admin, color: "#d4d4d4" }
    ];

    const overviewHtml =
      '<div class="kpi-mini-grid">' +
        '<div class="kpi-mini">' +
          '<span class="kpi-mini__label">Visitas (' + escapeHtml(periodKey) + ")</span>" +
          '<div class="kpi-mini__row"><span class="kpi-mini__value">' + p.visits + '</span><span class="kpi-mini__delta">' + (visitsDelta >= 0 ? "+" : "") + visitsDelta + "%</span></div>" +
          '<span class="kpi-mini__sub">' + p.uniqueVisitors + " &uacute;nicos &middot; " + p.logins + " logins</span>" +
        "</div>" +
        '<div class="kpi-mini">' +
          '<span class="kpi-mini__label">Usuarios (en vivo)</span>' +
          '<div class="kpi-mini__row"><span class="kpi-mini__value">' + totalUsers + '</span><span class="kpi-mini__delta">+' + p.newSignups + "</span></div>" +
          '<span class="kpi-mini__sub">' + activeUsers + " activos &middot; " + p.activeUsersRatio + "% retenci&oacute;n</span>" +
        "</div>" +
        '<div class="kpi-mini">' +
          '<span class="kpi-mini__label">WhatsApp / PDF</span>' +
          '<div class="kpi-mini__row"><span class="kpi-mini__value">' + p.whatsappClicks + '</span><span class="kpi-mini__delta">' + p.fichaDownloads + " PDF</span></div>" +
          '<span class="kpi-mini__sub">Clics de inter&eacute;s comercial</span>' +
        "</div>" +
        '<div class="kpi-mini">' +
          '<span class="kpi-mini__label">Consultas (en vivo)</span>' +
          '<div class="kpi-mini__row"><span class="kpi-mini__value">' + responseRate + '%</span><span class="kpi-mini__delta">' + escapeHtml(p.avgResponseHours) + "</span></div>" +
          '<span class="kpi-mini__sub">' + answeredInquiries + "/" + totalInquiries + " respondidas</span>" +
        "</div>" +
      "</div>" +

      '<div class="grid grid--2" style="margin-bottom:0.9rem;">' +
        '<section class="chart-card">' +
          '<div class="chart-card__head"><h3>Visitas por mes</h3><span class="xs mono muted">Jul &ndash; Dic 2026</span></div>' +
          renderSvgAreaChart(m.monthlyTrend) +
        "</section>" +

        '<section class="chart-card">' +
          '<div class="chart-card__head"><h3>Usuarios por rol (en vivo)</h3><span class="xs mono muted">' + socioConversion + "% socios</span></div>" +
          '<div class="donut-layout">' +
            renderSvgDonut(roleSegments, totalUsers, "TOTAL") +
            '<div class="donut-legend">' +
              roleSegments.map(function (seg) {
                const pct = totalUsers > 0 ? Math.round((seg.count / totalUsers) * 100) : 0;
                return (
                  '<div class="donut-legend__row">' +
                    '<span class="donut-legend__name"><span class="donut-dot" style="background:' + seg.color + ';"></span>' + escapeHtml(seg.label) + "</span>" +
                    '<span class="mono"><strong>' + seg.count + "</strong> <span class=\"muted\">(" + pct + "%)</span></span>" +
                  "</div>"
                );
              }).join("") +
            "</div>" +
          "</div>" +
        "</section>" +
      "</div>" +

      '<div class="grid grid--2" style="margin-bottom:0.9rem;">' +
        '<section class="chart-card">' +
          '<div class="chart-card__head"><h3>Embudo de conversi&oacute;n</h3><span class="xs mono muted">' + escapeHtml(p.label) + "</span></div>" +
          '<div class="funnel-list">' +
            p.funnel.map(function (f, i) {
              const pct = Math.max(10, Math.round((f.value / maxFunnel) * 100));
              const realPct = Math.round((f.value / maxFunnel) * 100);
              return (
                '<div class="funnel-step">' +
                  '<div class="funnel-step__meta"><span>' + escapeHtml(f.step) + '</span><span class="mono"><strong>' + f.value + "</strong> (" + realPct + "%)</span></div>" +
                  '<div class="funnel-bar-bg"><div class="funnel-bar funnel-bar--' + (i + 1) + '" style="width:' + pct + '%;">' + realPct + "%</div></div>" +
                "</div>"
              );
            }).join("") +
          "</div>" +
        "</section>" +

        '<section class="chart-card">' +
          '<div class="chart-card__head"><h3>Motivos de consulta (WhatsApp)</h3><span class="xs mono muted">' + p.whatsappClicks + " clics</span></div>" +
          '<div class="hbar-list">' +
            p.whatsappBreakdown.map(function (w, idx) {
              const pct = Math.round((w.count / maxWa) * 100);
              return (
                '<div class="hbar-row">' +
                  '<div class="hbar-row__top"><span>' + escapeHtml(w.label) + '</span><span class="mono"><strong>' + w.count + "</strong></span></div>" +
                  '<div class="hbar-track"><div class="hbar-fill ' + (idx === 0 ? "" : "hbar-fill--mid") + '" style="width:' + pct + '%;"></div></div>' +
                "</div>"
              );
            }).join("") +
          "</div>" +
        "</section>" +
      "</div>" +

      '<div class="grid grid--2">' +
        '<section class="chart-card">' +
          '<div class="chart-card__head"><h3>Lo m&aacute;s visto</h3><span class="xs mono muted">P&aacute;ginas y material</span></div>' +
          '<div class="rank-list">' +
            p.topPages.slice(0, 4).map(function (pg) {
              const w = Math.round((pg.views / maxPageViews) * 100);
              return (
                '<div class="rank-item">' +
                  '<div class="rank-item__top"><span>' + escapeHtml(pg.page) + '</span><span class="mono">' + pg.views + " (" + pg.share + "%)</span></div>" +
                  '<div class="rank-item__bar"><div class="rank-item__fill" style="width:' + w + '%;"></div></div>' +
                "</div>"
              );
            }).join("") +
            '<div class="xs mono muted" style="margin-top:0.3rem;">SECTOR PRIVADO (TOP MANUALES)</div>' +
            m.topManuals.slice(0, 3).map(function (doc) {
              const w = Math.round((doc.views / maxManualViews) * 100);
              return (
                '<div class="rank-item">' +
                  '<div class="rank-item__top"><span>' + escapeHtml(doc.title) + '</span><span class="mono">' + doc.views + "</span></div>" +
                  '<div class="rank-item__bar"><div class="rank-item__fill rank-item__fill--mid" style="width:' + w + '%;"></div></div>' +
                "</div>"
              );
            }).join("") +
          "</div>" +
        "</section>" +

        '<section class="chart-card">' +
          '<div class="chart-card__head"><h3>Audiencia</h3><span class="xs mono muted">Origen y equipo</span></div>' +
          '<div>' +
            '<span class="xs mono muted">ORIGEN</span>' +
            renderSplit(p.sources) +
          "</div>" +
          '<div>' +
            '<span class="xs mono muted">DISPOSITIVOS</span>' +
            renderSplit(p.devices) +
          "</div>" +
          '<div class="notice small" style="margin:0.2rem 0 0 0;"><strong>Pico:</strong> ' + escapeHtml(p.peakHours) + "</div>" +
        "</section>" +
      "</div>";

    const infraHtml =
      '<div class="ring-grid">' +
        renderSvgRing(dbPct, "BASE DE DATOS", m.dbUsedMb + " / " + m.dbLimitMb + " MB") +
        renderSvgRing(stPct, "ARCHIVOS / PDFS", m.storageUsedMb + " / " + m.storageLimitMb + " MB") +
        renderSvgRing(bwPct, "TRÁFICO DB/FILES", m.bandwidthUsedGb + " / " + m.bandwidthLimitGb + " GB") +
      "</div>" +

      '<div class="notice small" style="margin-bottom:0.9rem;">' +
        '<strong>Plan actual:</strong> Cloudflare Pages + Supabase Free &middot; <strong>Recomendaci&oacute;n:</strong> seguir en plan gratuito (ahorro estimado USD 25/mes). Videos en YouTube = 0 MB ocupados.' +
      "</div>" +

      '<div class="grid grid--2" style="margin-bottom:0.9rem;">' +
        '<section class="chart-card">' +
          '<div class="chart-card__head"><h3>Supabase (regla 7 d&iacute;as)</h3><span class="badge badge--public">Activo</span></div>' +
          '<p class="small" style="margin:0;">' + escapeHtml(m.lastHeartbeat) + "</p>" +
          '<p class="xs muted" style="margin:0;">Alerta autom&aacute;tica al superar 80% de Storage o 5 d&iacute;as sin actividad.</p>' +
        "</section>" +

        '<section class="chart-card">' +
          '<div class="chart-card__head">' +
            '<h3>APIs de Clima</h3>' +
            '<button type="button" class="btn btn--sm btn--primary" data-refresh-weather>Probar ahora</button>' +
          "</div>" +
          '<div class="small" style="display:flex;flex-direction:column;gap:0.25rem;">' +
            '<div><strong>Estado:</strong> ' + escapeHtml(state.weather.status) + " &middot; <strong>Fuente:</strong> " + escapeHtml(state.weather.source || "—") + "</div>" +
            '<div class="xs mono muted">&Uacute;lt. OK: ' + escapeHtml(state.weather.health.lastSuccessAt ? formatDateTimeArg(state.weather.health.lastSuccessAt) : "—") + " &middot; Intentos/Fallbacks: " + state.weather.health.attempts + "/" + state.weather.health.fallbacks + "</div>" +
            (state.weather.lastError ? '<div class="xs"><strong>Error:</strong> ' + escapeHtml(state.weather.lastError) + "</div>" : "") +
          "</div>" +
        "</section>" +
      "</div>" +

      '<section class="chart-card">' +
        '<div class="chart-card__head"><h3>Inventario de contenido (en vivo)</h3></div>' +
        '<div class="mini-pills">' +
          '<div class="mini-pill"><span>Novedades</span><strong>' + state.news.length + "</strong></div>" +
          '<div class="mini-pill"><span>Comunicados</span><strong>' + state.announcements.length + "</strong></div>" +
          '<div class="mini-pill"><span>Manuales</span><strong>' + state.manuals.length + "</strong></div>" +
          '<div class="mini-pill"><span>Reglamentos</span><strong>' + state.regulations.length + "</strong></div>" +
        "</div>" +
      "</section>";

    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Administración" }, { label: "Métricas y uso del hosting" }],
          level: "admin",
          subnavKey: "admin",
          title: "Métricas y uso del hosting",
          desc: "Vista ejecutiva visual de comunidad, demanda, tráfico e infraestructura.",
          route: "#/admin/metricas"
        }) +

        '<div class="metrics-topbar">' +
          '<div class="metrics-tabs" role="tablist" aria-label="Vista de métricas">' +
            '<button type="button" class="metrics-tab' + (tabKey === "overview" ? " is-active" : "") + '" data-metrics-tab="overview">Resumen</button>' +
            '<button type="button" class="metrics-tab' + (tabKey === "infra" ? " is-active" : "") + '" data-metrics-tab="infra">Hosting y APIs</button>' +
          "</div>" +
          '<div class="period-switcher" role="group" aria-label="Cambiar período de métricas">' +
            '<button type="button" class="period-btn' + (periodKey === "7d" ? " is-active" : "") + '" data-metrics-period="7d">7d</button>' +
            '<button type="button" class="period-btn' + (periodKey === "30d" ? " is-active" : "") + '" data-metrics-period="30d">30d</button>' +
            '<button type="button" class="period-btn' + (periodKey === "90d" ? " is-active" : "") + '" data-metrics-period="90d">90d</button>' +
          "</div>" +
        "</div>" +

        '<div class="metrics-alert-bar">' +
          '<a href="#/admin/consultas" class="alert-pill' + (pendingInquiries > 0 ? " alert-pill--active" : "") + '">' +
            '<span class="alert-pill__num">' + pendingInquiries + "</span> Consultas pendientes" +
          "</a>" +
          '<a href="#/admin/usuarios" class="alert-pill' + (pendingRoleRequests > 0 ? " alert-pill--active" : "") + '">' +
            '<span class="alert-pill__num">' + pendingRoleRequests + "</span> Roles pedidos" +
          "</a>" +
          '<a href="#/admin/parametros" class="alert-pill">' +
            '<span class="alert-pill__num">' + (state.fieldOpen.isOpen ? "AB" : "CE") + "</span> Campo " + (state.fieldOpen.isOpen ? "abierto" : "cerrado") +
          "</a>" +
          '<button type="button" class="alert-pill" style="cursor:pointer;" data-metrics-tab="infra">' +
            '<span class="alert-pill__num">' + maxHostingPct + "%</span> M&aacute;x. uso hosting" +
          "</button>" +
        "</div>" +

        (tabKey === "infra" ? infraHtml : overviewHtml) +
      "</div>"
    );
  }

  function pageAdminFicha() {
    if (!roleHasAccess("admin")) return renderAccessGate("admin", "Administración · Ficha del club", "#/admin/ficha");
    const cs = state.clubSheet;
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Administración" }, { label: "Ficha del club" }],
          level: "admin",
          subnavKey: "admin",
          title: "Ficha general del club",
          desc: "Editá todos los datos de la planilla oficial. Los cambios se reflejan en Inicio, en la vista pública y en el PDF descargable.",
          route: "#/admin/ficha"
        }) +

        '<form id="club-sheet-form" class="form-grid">' +
          '<div class="btn-row" style="margin-bottom:0.25rem;">' +
            '<button type="submit" class="btn btn--primary">Guardar ficha del club</button>' +
            '<button type="button" class="btn" data-download-club-pdf>Descargar PDF actual</button>' +
            '<a href="#/ficha" class="btn btn--dashed">Ver ficha p&uacute;blica</a>' +
          "</div>" +

          '<section class="panel" style="margin-bottom:0;">' +
            '<h2>1. Datos del lugar de vuelo y contactos</h2>' +
            '<div class="form-grid">' +
              '<div class="form-row">' +
                '<div class="field"><label for="cs-nombreFantasia">Nombre fantas&iacute;a</label><input id="cs-nombreFantasia" name="nombreFantasia" type="text" value="' + escapeHtml(cs.nombreFantasia) + '"></div>' +
                '<div class="field"><label for="cs-entidad">Denominaci&oacute;n de la entidad</label><input id="cs-entidad" name="entidad" type="text" value="' + escapeHtml(cs.entidad) + '"></div>' +
              "</div>" +
              '<div class="form-row">' +
                '<div class="field"><label for="cs-presidente">Presidente / Responsable / Contacto</label><input id="cs-presidente" name="presidente" type="text" value="' + escapeHtml(cs.presidente) + '"></div>' +
                '<div class="field"><label for="cs-telefono">Tel&eacute;fono del contacto</label><input id="cs-telefono" name="telefono" type="text" value="' + escapeHtml(cs.telefono) + '"></div>' +
              "</div>" +
              '<div class="form-row">' +
                '<div class="field"><label for="cs-whatsapp">WhatsApp de contacto</label><input id="cs-whatsapp" name="whatsapp" type="text" value="' + escapeHtml(cs.whatsapp) + '"></div>' +
                '<div class="field"><label for="cs-email">Correo electr&oacute;nico</label><input id="cs-email" name="email" type="email" value="' + escapeHtml(cs.email) + '"></div>' +
              "</div>" +
              '<div class="form-row">' +
                '<div class="field"><label for="cs-web">Sitio web</label><input id="cs-web" name="web" type="text" value="' + escapeHtml(cs.web) + '"></div>' +
                '<div class="field"><label for="cs-facebook">Facebook / Red principal</label><input id="cs-facebook" name="facebook" type="text" value="' + escapeHtml(cs.facebook) + '"></div>' +
              "</div>" +
            "</div>" +
          "</section>" +

          '<section class="panel" style="margin-bottom:0;">' +
            '<h2>2. Datos de ubicaci&oacute;n</h2>' +
            '<div class="form-grid">' +
              '<div class="field"><label for="cs-direccion">Direcci&oacute;n</label><input id="cs-direccion" name="direccion" type="text" value="' + escapeHtml(cs.direccion) + '"></div>' +
              '<div class="form-row">' +
                '<div class="field"><label for="cs-ciudad">Ciudad</label><input id="cs-ciudad" name="ciudad" type="text" value="' + escapeHtml(cs.ciudad) + '"></div>' +
                '<div class="field"><label for="cs-provincia">Provincia</label><input id="cs-provincia" name="provincia" type="text" value="' + escapeHtml(cs.provincia) + '"></div>' +
              "</div>" +
              '<div class="form-row">' +
                '<div class="field"><label for="cs-coordenadas">Coordenadas</label><input id="cs-coordenadas" name="coordenadas" type="text" value="' + escapeHtml(cs.coordenadas) + '"></div>' +
                '<div class="field"><label for="cs-otrosUbicacion">Otros datos de ubicaci&oacute;n</label><input id="cs-otrosUbicacion" name="otrosUbicacion" type="text" value="' + escapeHtml(cs.otrosUbicacion) + '"></div>' +
              "</div>" +
              '<div class="form-row">' +
                '<div class="field"><label for="cs-mapsCampo">Link Google Maps (Campo)</label><input id="cs-mapsCampo" name="mapsCampo" type="text" value="' + escapeHtml(cs.mapsCampo) + '"></div>' +
                '<div class="field"><label for="cs-mapsSede">Link Google Maps (Sede)</label><input id="cs-mapsSede" name="mapsSede" type="text" value="' + escapeHtml(cs.mapsSede) + '"></div>' +
              "</div>" +
            "</div>" +
          "</section>" +

          '<section class="panel" style="margin-bottom:0;">' +
            '<h2>3. Sobre el lugar de vuelo</h2>' +
            '<div class="form-grid">' +
              '<div class="form-row">' +
                '<div class="field"><label for="cs-tipoAgrupacion">Tipo de agrupaci&oacute;n</label>' +
                  '<select id="cs-tipoAgrupacion" name="tipoAgrupacion">' +
                    CLUB_SHEET_LABELS.tiposAgrupacion.map(function (t) {
                      return '<option value="' + escapeHtml(t) + '"' + (cs.tipoAgrupacion === t ? " selected" : "") + ">" + escapeHtml(t) + "</option>";
                    }).join("") +
                  "</select>" +
                "</div>" +
                '<div class="field"><label for="cs-tipoAgrupacionOtros">Especifique si eligi&oacute; &ldquo;Otros&rdquo;</label><input id="cs-tipoAgrupacionOtros" name="tipoAgrupacionOtros" type="text" value="' + escapeHtml(cs.tipoAgrupacionOtros) + '"></div>' +
              "</div>" +
              '<div class="form-row">' +
                '<div class="field"><label class="check-option" style="margin-top:0.2rem;"><input type="checkbox" name="federadaFAVL"' + (cs.federadaFAVL ? " checked" : "") + '><span>Entidad federada a la FAVL</span></label></div>' +
                '<div class="field"><label for="cs-tipoPista">Tipo de pista</label><input id="cs-tipoPista" name="tipoPista" type="text" value="' + escapeHtml(cs.tipoPista) + '"></div>' +
              "</div>" +
              '<div class="form-row">' +
                '<div class="field"><label for="cs-coordDespegue">Coordenadas despegue</label><input id="cs-coordDespegue" name="coordDespegue" type="text" value="' + escapeHtml(cs.coordDespegue) + '"></div>' +
                '<div class="field"><label for="cs-coordAterrizaje">Coordenadas aterrizaje</label><input id="cs-coordAterrizaje" name="coordAterrizaje" type="text" value="' + escapeHtml(cs.coordAterrizaje) + '"></div>' +
              "</div>" +
              '<div class="field"><label for="cs-techoMaximo">Techo m&aacute;ximo de vuelo (m o pies)</label><input id="cs-techoMaximo" name="techoMaximo" type="text" value="' + escapeHtml(cs.techoMaximo) + '"></div>' +
              '<div class="field"><label for="cs-coordCajon">Coordenadas caj&oacute;n de vuelo (una por l&iacute;nea)</label><textarea id="cs-coordCajon" name="coordCajon">' + escapeHtml(cs.coordCajon) + "</textarea></div>" +
            "</div>" +
          "</section>" +

          '<section class="panel" style="margin-bottom:0;">' +
            '<h2>4. Actividades y acceso al predio</h2>' +
            '<div class="form-grid">' +
              '<div class="field"><label>Actividades principales</label>' + renderCheckGroup("actividadesPrincipales", cs.actividadesPrincipales, CLUB_SHEET_LABELS.actividadesPrincipales) + "</div>" +
              '<div class="field"><label for="cs-otrasActividades">Otras actividades</label><input id="cs-otrasActividades" name="otrasActividades" type="text" value="' + escapeHtml(cs.otrasActividades) + '"></div>' +
              '<div class="field"><label>Actividades comerciales relacionadas</label>' + renderCheckGroup("actividadesComerciales", cs.actividadesComerciales, CLUB_SHEET_LABELS.actividadesComerciales) + "</div>" +
              '<div class="form-row">' +
                '<div class="field"><label for="cs-otrasComerciales">Otras comerciales relacionadas</label><input id="cs-otrasComerciales" name="otrasComerciales" type="text" value="' + escapeHtml(cs.otrasComerciales) + '"></div>' +
                '<div class="field"><label for="cs-actividadesNoRelacionadas">Comerciales no relacionadas</label><input id="cs-actividadesNoRelacionadas" name="actividadesNoRelacionadas" type="text" value="' + escapeHtml(cs.actividadesNoRelacionadas) + '"></div>' +
              "</div>" +
              '<div class="field"><label>En el predio pueden volar y/o asistir</label>' + renderCheckGroup("accesoPredio", cs.accesoPredio, CLUB_SHEET_LABELS.accesoPredio) + "</div>" +
              '<div class="field"><label for="cs-accesoOtros">Otros accesos</label><input id="cs-accesoOtros" name="accesoOtros" type="text" value="' + escapeHtml(cs.accesoOtros) + '"></div>' +
            "</div>" +
          "</section>" +

          '<section class="panel" style="margin-bottom:0;">' +
            '<h2>5. Servicios espec&iacute;ficos de vuelo</h2>' +
            '<div class="form-grid">' +
              renderCheckGroup("serviciosVuelo", cs.serviciosVuelo, CLUB_SHEET_LABELS.serviciosVuelo) +
              '<div class="form-row">' +
                '<div class="field"><label for="cs-distanciaEstacionKm">Distancia estaci&oacute;n de combustible (km)</label><input id="cs-distanciaEstacionKm" name="distanciaEstacionKm" type="text" value="' + escapeHtml(cs.distanciaEstacionKm) + '"></div>' +
                '<div class="field"><label for="cs-suspendePorBarro">&iquest;Se suspende por barro en el ingreso?</label><select id="cs-suspendePorBarro" name="suspendePorBarro"><option value="No"' + (cs.suspendePorBarro === "No" ? " selected" : "") + '>No</option><option value="Sí"' + (cs.suspendePorBarro === "Sí" ? " selected" : "") + '>S&iacute;</option></select></div>' +
              "</div>" +
            "</div>" +
          "</section>" +

          '<section class="panel" style="margin-bottom:0;">' +
            '<h2>6. Emergencias</h2>' +
            '<div class="form-grid">' +
              '<div class="form-row">' +
                '<div class="field"><label for="cs-telEmergencias">Emergencias m&eacute;dicas locales</label><input id="cs-telEmergencias" name="telEmergencias" type="text" value="' + escapeHtml(cs.telEmergencias) + '"></div>' +
                '<div class="field"><label for="cs-distanciaSaludKm">Distancia al centro de salud (km)</label><input id="cs-distanciaSaludKm" name="distanciaSaludKm" type="text" value="' + escapeHtml(cs.distanciaSaludKm) + '"></div>' +
              "</div>" +
              '<div class="field"><label for="cs-centroSalud">Centro de salud p&uacute;blica m&aacute;s cercano</label><input id="cs-centroSalud" name="centroSalud" type="text" value="' + escapeHtml(cs.centroSalud) + '"></div>' +
              '<div class="form-row">' +
                '<div class="field"><label for="cs-telPolicia">Polic&iacute;a local</label><input id="cs-telPolicia" name="telPolicia" type="text" value="' + escapeHtml(cs.telPolicia) + '"></div>' +
                '<div class="field"><label for="cs-telBomberos">Bomberos local</label><input id="cs-telBomberos" name="telBomberos" type="text" value="' + escapeHtml(cs.telBomberos) + '"></div>' +
              "</div>" +
            "</div>" +
          "</section>" +

          '<section class="panel" style="margin-bottom:0;">' +
            '<h2>7. Servicios del predio, se&ntilde;al celular y alojamiento</h2>' +
            '<div class="form-grid">' +
              '<div class="field"><label>Servicios e instalaciones del predio</label>' + renderCheckGroup("serviciosPredio", cs.serviciosPredio, CLUB_SHEET_LABELS.serviciosPredio) + "</div>" +
              '<div class="field"><label>Se&ntilde;al de datos celulares</label>' + renderCheckGroup("senalCelular", cs.senalCelular, CLUB_SHEET_LABELS.senalCelular) + "</div>" +
              '<div class="form-row">' +
                '<div class="field"><label for="cs-contactoTurismo">Contacto de turismo local</label><input id="cs-contactoTurismo" name="contactoTurismo" type="text" value="' + escapeHtml(cs.contactoTurismo) + '"></div>' +
                '<div class="field"><label for="cs-alojamientoPropio">&iquest;Alojamiento propio para pernoctar?</label><select id="cs-alojamientoPropio" name="alojamientoPropio"><option value="No"' + (cs.alojamientoPropio === "No" ? " selected" : "") + '>No</option><option value="Sí"' + (cs.alojamientoPropio === "Sí" ? " selected" : "") + '>S&iacute;</option></select></div>' +
              "</div>" +
              '<div class="form-row">' +
                '<div class="field"><label for="cs-alojamientoCercanoKm">Alojamiento m&aacute;s cercano (km)</label><input id="cs-alojamientoCercanoKm" name="alojamientoCercanoKm" type="text" value="' + escapeHtml(cs.alojamientoCercanoKm) + '"></div>' +
                '<div class="field"><label for="cs-alojamientoRecomendado">Alojamiento recomendado</label><input id="cs-alojamientoRecomendado" name="alojamientoRecomendado" type="text" value="' + escapeHtml(cs.alojamientoRecomendado) + '"></div>' +
              "</div>" +
              '<div class="field"><label for="cs-alojamientoPublicidad">Detalle / publicidad de alojamiento propio</label><input id="cs-alojamientoPublicidad" name="alojamientoPublicidad" type="text" value="' + escapeHtml(cs.alojamientoPublicidad) + '"></div>' +
            "</div>" +
          "</section>" +

          '<section class="panel" style="margin-bottom:0;">' +
            '<h2>8. Reglas, normativas internas y descripci&oacute;n</h2>' +
            '<div class="form-grid">' +
              '<div class="field"><label for="cs-prohibicionesPilotos">Prohibiciones para pilotos</label><textarea id="cs-prohibicionesPilotos" name="prohibicionesPilotos">' + escapeHtml(cs.prohibicionesPilotos) + "</textarea></div>" +
              '<div class="field"><label>Obligatoriedad de uso</label>' + renderCheckGroup("obligatoriedad", cs.obligatoriedad, CLUB_SHEET_LABELS.obligatoriedad) + "</div>" +
              '<div class="field"><label for="cs-obligatoriedadOtros">Otras obligatoriedades</label><input id="cs-obligatoriedadOtros" name="obligatoriedadOtros" type="text" value="' + escapeHtml(cs.obligatoriedadOtros) + '"></div>' +
              '<div class="field"><label for="cs-descripcionBreve">Descripci&oacute;n breve del lugar de vuelo</label><textarea id="cs-descripcionBreve" name="descripcionBreve">' + escapeHtml(cs.descripcionBreve) + "</textarea></div>" +
            "</div>" +
          "</section>" +

          '<div class="btn-row">' +
            '<button type="submit" class="btn btn--primary">Guardar ficha del club</button>' +
            '<button type="button" class="btn" data-download-club-pdf>Descargar PDF actual</button>' +
            '<a href="#/ficha" class="btn btn--dashed">Ver ficha p&uacute;blica</a>' +
          "</div>" +
        "</form>" +
      "</div>"
    );
  }

  function pageAdminParametros() {
    if (!roleHasAccess("admin")) return renderAccessGate("admin", "Administración · Parámetros generales", "#/admin/parametros");
    const sp = state.siteParams;
    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Administración" }, { label: "Parámetros generales" }],
          level: "admin",
          subnavKey: "admin",
          title: "Parámetros generales",
          desc: "Un solo lugar para actualizar ubicación, WhatsApp, correo, redes y texto del pie de página en todo el sitio.",
          route: "#/admin/parametros"
        }) +

        '<section class="panel">' +
          '<div class="panel__header">' +
            '<h2>Estado del campo (Inicio)</h2>' +
            '<span class="field-open-pill ' + (state.fieldOpen.isOpen ? "field-open-pill--open" : "field-open-pill--closed") + '">' +
              (state.fieldOpen.isOpen ? "ABIERTO" : "CERRADO") +
            "</span>" +
          "</div>" +
          '<p class="small muted">Defin&iacute; si el cartel de la izquierda en Inicio muestra el campo como abierto o cerrado.</p>' +
          '<form id="field-open-form" class="form-grid">' +
            '<div class="form-row">' +
              '<div class="field">' +
                '<label for="fo-status">Estado</label>' +
                '<select id="fo-status" name="isOpen">' +
                  '<option value="open"' + (state.fieldOpen.isOpen ? " selected" : "") + '>Abierto</option>' +
                  '<option value="closed"' + (!state.fieldOpen.isOpen ? " selected" : "") + '>Cerrado</option>' +
                "</select>" +
              "</div>" +
              '<div class="field">' +
                '<label for="fo-note">Nota breve (opcional)</label>' +
                '<input id="fo-note" name="note" type="text" value="' + escapeHtml(state.fieldOpen.note) + '" placeholder="Ej: Predio disponible para actividad.">' +
              "</div>" +
            "</div>" +
            '<div class="btn-row">' +
              '<button type="submit" class="btn btn--primary">Guardar estado</button>' +
              '<button type="button" class="btn" data-toggle-field-open>' +
                (state.fieldOpen.isOpen ? "Cerrar campo" : "Abrir campo") +
              "</button>" +
            "</div>" +
          "</form>" +
        "</section>" +

        '<section class="panel">' +
          '<form id="params-form" class="form-grid">' +
            '<div class="field"><label for="sp-predio">Ubicaci&oacute;n del predio</label><input id="sp-predio" name="predio" type="text" required value="' + escapeHtml(sp.predio) + '"></div>' +
            '<div class="form-row">' +
              '<div class="field"><label for="sp-ciudad">Localidad / Provincia</label><input id="sp-ciudad" name="ciudad" type="text" required value="' + escapeHtml(sp.ciudad) + '"></div>' +
              '<div class="field"><label for="sp-wa">WhatsApp</label><input id="sp-wa" name="whatsapp" type="text" required value="' + escapeHtml(sp.whatsapp) + '"></div>' +
            "</div>" +
            '<div class="form-row">' +
              '<div class="field"><label for="sp-tel2">Tel&eacute;fonos alternativos</label><input id="sp-tel2" name="telefonoSecundario" type="text" value="' + escapeHtml(sp.telefonoSecundario || "") + '"></div>' +
              '<div class="field"><label for="sp-email">Correo electr&oacute;nico</label><input id="sp-email" name="email" type="email" required value="' + escapeHtml(sp.email) + '"></div>' +
            "</div>" +
            '<div class="form-row">' +
              '<div class="field"><label for="sp-fb">Facebook</label><input id="sp-fb" name="facebook" type="text" value="' + escapeHtml(sp.facebook || "") + '"></div>' +
              '<div class="field"><label for="sp-ig">Instagram</label><input id="sp-ig" name="instagram" type="text" value="' + escapeHtml(sp.instagram || "") + '"></div>' +
            "</div>" +
            '<div class="form-row">' +
              '<div class="field"><label for="sp-yt">YouTube</label><input id="sp-yt" name="youtube" type="text" value="' + escapeHtml(sp.youtube || "") + '"></div>' +
              '<div class="field"><label for="sp-note">Texto institucional del pie</label><input id="sp-note" name="footerNote" type="text" value="' + escapeHtml(sp.footerNote) + '"></div>' +
            "</div>" +
            '<div class="btn-row">' +
              '<button type="submit" class="btn btn--primary">Guardar y actualizar pie de p&aacute;gina</button>' +
            "</div>" +
          "</form>" +
        "</section>" +
      "</div>"
    );
  }

  function pageMapa() {
    function nodeLink(label, route, level, requiredRole) {
      const cls = "sm-node sm-node--" + level;
      const reqAttr = requiredRole ? ' data-map-role="' + requiredRole + '"' : "";
      return (
        '<a href="' + route + '" class="' + cls + '"' + reqAttr + ">" +
          "<span>" + escapeHtml(label) + "</span>" +
        "</a>"
      );
    }

    return (
      '<div class="container">' +
        renderPageHeader({
          crumbs: [{ label: "Inicio", href: "#/inicio" }, { label: "Mapa del sitio" }],
          level: "public",
          title: "Mapa del sitio",
          desc: "Distribución completa de secciones y niveles de acceso. Hacé clic en cualquier bloque para abrirla.",
          route: "#/mapa"
        }) +

        '<div class="toolbar">' +
          '<label class="small" style="display:inline-flex;align-items:center;gap:0.45rem;cursor:pointer;">' +
            '<input type="checkbox" id="auto-switch-map"' + (state.autoSwitchFromMap ? " checked" : "") + '>' +
            '<span>Cambiar vista de rol autom&aacute;ticamente al abrir secciones privadas</span>' +
          "</label>" +
        "</div>" +

        '<div class="sitemap-tree">' +
          '<div class="sm-layout">' +
            '<div class="sm-root-col">' +
              '<a href="#/inicio" class="sm-node sm-node--root">' +
                '<strong>Inicio</strong>' +
                '<strong>VOL&Aacute; / ADMA</strong>' +
                '<small>Cartelera de novedades &middot; Qui&eacute;nes somos &middot; Ubicaci&oacute;n</small>' +
              "</a>" +
            "</div>" +

            '<div class="sm-groups">' +
              '<div class="sm-row">' +
                nodeLink("Vuelos y Cursos", "#/vuelos/bautismo", "public") +
                '<div class="sm-children">' +
                  nodeLink("Vuelos bautismo", "#/vuelos/bautismo", "public") +
                  nodeLink("Curso de piloto (inicial / adaptación)", "#/vuelos/cursos", "public") +
                  nodeLink("Cómo asociarse", "#/vuelos/asociarse", "public") +
                "</div>" +
              "</div>" +

              '<div class="sm-row">' + nodeLink("Ficha general del club (PDF)", "#/ficha", "public") + '<div></div></div>' +
              '<div class="sm-row">' + nodeLink("Clima y estado del campo", "#/clima", "public") + '<div></div></div>' +
              '<div class="sm-row">' + nodeLink("Preguntas frecuentes y Contacto", "#/contacto", "public") + '<div></div></div>' +
              '<div class="sm-row">' + nodeLink("Tienda / Equipamiento (opcional)", "#/tienda", "public") + '<div></div></div>' +
              '<div class="sm-row">' + nodeLink("Ingresar", "#/login", "public") + '<div></div></div>' +
              '<div class="sm-row">' + nodeLink("Registrarse", "#/registro", "public") + '<div></div></div>' +

              '<hr class="sm-divider">' +

              '<div class="sm-row">' +
                nodeLink("Mi cuenta (Rol Usuario)", "#/cuenta", "usuario", "usuario") +
                '<div class="sm-children">' +
                  nodeLink("Mi cuenta", "#/cuenta", "usuario", "usuario") +
                  nodeLink("Mis consultas", "#/cuenta/consultas", "usuario", "usuario") +
                "</div>" +
              "</div>" +

              '<hr class="sm-divider">' +

              '<div class="sm-row">' +
                nodeLink("Sector Socios y Alumnos", "#/socios/comunicados", "socio", "socio") +
                '<div class="sm-children">' +
                  nodeLink("Comunicados internos", "#/socios/comunicados", "socio", "socio") +
                  nodeLink("Manuales e instructivos", "#/socios/manuales", "socio", "socio") +
                  nodeLink("Reglamentos y documentos", "#/socios/reglamentos", "socio", "socio") +
                "</div>" +
              "</div>" +

              '<hr class="sm-divider">' +

              '<div class="sm-row">' +
                nodeLink("Panel de Instructor", "#/instructor/novedades", "instructor", "instructor") +
                '<div class="sm-children">' +
                  nodeLink("Cargar novedades", "#/instructor/novedades", "instructor", "instructor") +
                  nodeLink("Actualizar clima y campo", "#/instructor/clima", "instructor", "instructor") +
                  nodeLink("Subir manuales y avisos", "#/instructor/manuales", "instructor", "instructor") +
                "</div>" +
              "</div>" +

              '<hr class="sm-divider">' +

              '<div class="sm-row">' +
                nodeLink("Administración", "#/admin/usuarios", "admin", "admin") +
                '<div class="sm-children">' +
                  nodeLink("Usuarios y roles", "#/admin/usuarios", "admin", "admin") +
                  nodeLink("Gestión de contenido", "#/admin/contenido", "admin", "admin") +
                  nodeLink("Consultas", "#/admin/consultas", "admin", "admin") +
                  nodeLink("Métricas y uso del hosting", "#/admin/metricas", "admin", "admin") +
                  nodeLink("Ficha del club", "#/admin/ficha", "admin", "admin") +
                  nodeLink("Parámetros generales", "#/admin/parametros", "admin", "admin") +
                "</div>" +
              "</div>" +
            "</div>" +
          "</div>" +

          '<div class="sm-footer-bar">' +
            'Pie de p&aacute;gina fijo en todo el sitio: ubicaci&oacute;n del predio, WhatsApp, correo y redes sociales.' +
          "</div>" +

          '<div class="sm-legend" aria-label="Leyenda de niveles de acceso">' +
            '<span class="sm-legend__item"><span class="sm-swatch sm-swatch--public"></span> Acceso p&uacute;blico</span>' +
            '<span class="sm-legend__item"><span class="sm-swatch sm-swatch--usuario"></span> Rol Usuario</span>' +
            '<span class="sm-legend__item"><span class="sm-swatch sm-swatch--socio"></span> Rol Alumno / Socio</span>' +
            '<span class="sm-legend__item"><span class="sm-swatch sm-swatch--instructor"></span> Rol Instructor / Colaborador (opcional)</span>' +
            '<span class="sm-legend__item"><span class="sm-swatch sm-swatch--admin"></span> Rol Administrador</span>' +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  /* ------------------------------------------------------------------------
     Router Map
     ------------------------------------------------------------------------ */
  const ROUTES = {
    "#/inicio": { nav: "inicio", render: pageInicio },
    "#/ficha": { nav: "inicio", render: pageFichaClub },
    "#/novedades": { nav: "inicio", render: pageNovedades },
    "#/vuelos/bautismo": { nav: "vuelos", render: pageVuelosBautismo },
    "#/vuelos/cursos": { nav: "vuelos", render: pageVuelosCursos },
    "#/vuelos/asociarse": { nav: "vuelos", render: pageVuelosAsociarse },
    "#/clima": { nav: "clima", render: pageClima },
    "#/contacto": { nav: "contacto", render: pageContacto },
    "#/tienda": { nav: "tienda", render: pageTienda },
    "#/login": { nav: "login", render: pageLogin },
    "#/registro": { nav: "registro", render: pageRegistro },
    "#/cuenta": { nav: "cuenta", render: pageUsuarioCuenta },
    "#/cuenta/consultas": { nav: "cuenta", render: pageUsuarioConsultas },
    "#/socios/comunicados": { nav: "socios", render: pageSociosComunicados },
    "#/socios/manuales": { nav: "socios", render: pageSociosManuales },
    "#/socios/reglamentos": { nav: "socios", render: pageSociosReglamentos },
    "#/instructor/novedades": { nav: "instructor", render: pageInstructorNovedades },
    "#/instructor/clima": { nav: "instructor", render: pageInstructorClima },
    "#/instructor/manuales": { nav: "instructor", render: pageInstructorManuales },
    "#/admin/usuarios": { nav: "admin", render: pageAdminUsuarios },
    "#/admin/contenido": { nav: "admin", render: pageAdminContenido },
    "#/admin/consultas": { nav: "admin", render: pageAdminConsultas },
    "#/admin/metricas": { nav: "admin", render: pageAdminMetricas },
    "#/admin/ficha": { nav: "admin", render: pageAdminFicha },
    "#/admin/parametros": { nav: "admin", render: pageAdminParametros }
  };

  const ALIASES = {
    "": "#/inicio",
    "#": "#/inicio",
    "#/": "#/inicio",
    "#/club": "#/inicio",
    "#/club/historia": "#/inicio",
    "#/club/ubicacion": "#/inicio",
    "#/galeria": "#/inicio",
    "#/vuelos": "#/vuelos/bautismo",
    "#/socios": "#/socios/comunicados",
    "#/socios/cuenta": "#/cuenta",
    "#/instructor": "#/instructor/novedades",
    "#/admin": "#/admin/usuarios",
    "#/admin/consultas-usuarios": "#/admin/consultas"
  };

  function getCurrentRoute() {
    const raw = window.location.hash || "#/inicio";
    const resolved = ALIASES[raw] || raw;
    return ROUTES[resolved] ? resolved : "#/inicio";
  }

  /* ------------------------------------------------------------------------
     Persistent Chrome Rendering
     ------------------------------------------------------------------------ */
  function renderFooter() {
    const el = document.getElementById("site-footer");
    if (!el) return;
    const sp = state.siteParams;
    el.innerHTML =
      '<div class="container">' +
        '<div class="footer-grid">' +
          '<div class="footer-col">' +
            '<h3>Ubicaci&oacute;n del predio</h3>' +
            '<p>' + escapeHtml(sp.predio) + "</p>" +
            '<p>' + escapeHtml(sp.ciudad) + "</p>" +
          "</div>" +
          '<div class="footer-col">' +
            '<h3>Contacto directo</h3>' +
            "<ul>" +
              '<li>WhatsApp: <strong class="mono">' + escapeHtml(sp.whatsapp) + "</strong></li>" +
              (sp.telefonoSecundario ? '<li>Tel.: ' + escapeHtml(sp.telefonoSecundario) + "</li>" : "") +
              '<li>Correo: ' + escapeHtml(sp.email) + "</li>" +
              '<li><a href="#/contacto">Formulario y FAQ</a></li>' +
            "</ul>" +
          "</div>" +
          '<div class="footer-col">' +
            '<h3>Redes sociales</h3>' +
            "<ul>" +
              (sp.facebook ? '<li><a href="' + escapeHtml(sp.facebook) + '" target="_blank" rel="noopener noreferrer">Facebook: PARAMOTORVOLA</a></li>' : "") +
              (sp.instagram ? '<li>Instagram: ' + escapeHtml(sp.instagram) + "</li>" : "") +
              (sp.youtube ? '<li>YouTube: ' + escapeHtml(sp.youtube) + "</li>" : "") +
              '<li><a href="#/ficha">Ficha general del club (PDF)</a></li>' +
            "</ul>" +
          "</div>" +
          '<div class="footer-col">' +
            '<h3>Accesos</h3>' +
            "<ul>" +
              '<li><a href="#/clima">Clima y estado del campo</a></li>' +
              '<li><a href="#/login">Ingresar al sector privado</a></li>' +
              '<li><a href="#/registro">Registrarse</a></li>' +
            "</ul>" +
          "</div>" +
        "</div>" +
        '<div class="footer-bottom">' +
          '<span>' + escapeHtml(sp.footerNote) + "</span>" +
          '<span>&copy; 2026 VOL&Aacute; / A.D.M.A.</span>' +
        "</div>" +
      "</div>";
  }

  function updateChrome() {
    const route = getCurrentRoute();
    const meta = ROUTES[route];

    // Role switcher buttons
    document.querySelectorAll(".role-btn").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-role") === state.role);
    });

    // Optional store link visibility
    const storeItem = document.getElementById("nav-tienda-item");
    if (storeItem) storeItem.style.display = state.showStore ? "" : "none";

    // Public nav active state
    document.querySelectorAll("#nav-list-public [data-nav]").forEach(function (el) {
      el.classList.toggle("is-active", el.getAttribute("data-nav") === meta.nav);
    });

    // Dropdown item active state
    document.querySelectorAll(".nav-dropdown a").forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("href") === route);
    });

    // Auth area (with expandable user menu showing sections unlocked by role)
    const navAuth = document.getElementById("nav-auth");
    if (navAuth) {
      if (state.role === "visitor") {
        navAuth.innerHTML =
          '<a href="#/registro" class="btn btn--sm">Registrarse</a>' +
          '<a href="#/login" class="btn btn--sm btn--primary">Ingresar</a>';
      } else {
        const rm = ROLE_META[state.role];
        const activeUser = getActiveUser();
        const menuItems = [];
        menuItems.push('<div class="user-menu__label">Sectores habilitados</div>');
        if (roleHasAccess("usuario")) {
          menuItems.push('<a href="#/cuenta" class="user-menu__item' + (route === "#/cuenta" ? " is-active" : "") + '"><span>Mi cuenta</span></a>');
          menuItems.push('<a href="#/cuenta/consultas" class="user-menu__item' + (route === "#/cuenta/consultas" ? " is-active" : "") + '"><span>Mis consultas</span></a>');
        }
        if (roleHasAccess("socio")) {
          menuItems.push('<hr class="user-menu__divider">');
          menuItems.push('<a href="#/socios/comunicados" class="user-menu__item' + (meta.nav === "socios" ? " is-active" : "") + '"><span>Sector Socios y Alumnos</span><span class="badge badge--socio">Socio</span></a>');
        }
        if (roleHasAccess("instructor")) {
          menuItems.push('<a href="#/instructor/novedades" class="user-menu__item' + (meta.nav === "instructor" ? " is-active" : "") + '"><span>Panel de Instructor</span><span class="badge badge--instructor">Instructor</span></a>');
        }
        if (roleHasAccess("admin")) {
          menuItems.push('<a href="#/admin/usuarios" class="user-menu__item' + (meta.nav === "admin" ? " is-active" : "") + '"><span>Administraci&oacute;n</span><span class="badge badge--admin">Admin</span></a>');
        }
        navAuth.innerHTML =
          '<div class="user-menu" id="user-menu">' +
            '<button type="button" class="user-chip user-menu__trigger" id="user-menu-toggle" aria-expanded="false" aria-haspopup="menu" aria-controls="user-menu-dropdown">' +
              '<span>' + escapeHtml(rm.shortLabel) + ':</span> <strong>' + escapeHtml(activeUser.name) + '</strong>' +
              '<span class="caret" aria-hidden="true">&#9662;</span>' +
            "</button>" +
            '<div class="user-menu__dropdown" id="user-menu-dropdown" role="menu">' +
              menuItems.join("") +
            "</div>" +
          "</div>" +
          '<button type="button" class="btn btn--sm" id="logout-btn">Salir</button>';
      }
    }

    renderFooter();
  }

  function renderCurrentRoute(scrollTop) {
    const raw = window.location.hash || "#/inicio";
    if (ALIASES[raw] && raw !== "#/inicio") {
      window.location.replace(ALIASES[raw]);
      return;
    }

    if (weatherMapCleanup) {
      weatherMapCleanup();
      weatherMapCleanup = null;
    }
    if (mapDragCleanup) {
      mapDragCleanup();
      mapDragCleanup = null;
    }

    const route = getCurrentRoute();
    const app = document.getElementById("app");
    if (app) {
      app.innerHTML = ROUTES[route].render();
    }

    if (route === "#/inicio") {
      mountAeroMap();
    } else if (route === "#/clima") {
      mountWeatherMap();
    }

    updateChrome();
    closeMobileMenus();
    if (scrollTop) {
      window.scrollTo(0, 0);
    }
  }

  function closeMobileMenus() {
    const nav = document.getElementById("site-nav");
    const toggle = document.getElementById("nav-toggle");
    if (nav) nav.classList.remove("is-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    document.querySelectorAll(".nav-item--has-menu.is-open").forEach(function (li) {
      li.classList.remove("is-open");
      const btn = li.querySelector(".nav-dropdown-toggle");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
    const userMenu = document.getElementById("user-menu");
    const userToggle = document.getElementById("user-menu-toggle");
    if (userMenu) userMenu.classList.remove("is-open");
    if (userToggle) userToggle.setAttribute("aria-expanded", "false");
  }

  /* ------------------------------------------------------------------------
     Global Event Delegation
     ------------------------------------------------------------------------ */
  document.addEventListener("click", function (e) {
    // Role switcher in prototype bar
    const roleBtn = e.target.closest(".role-btn");
    if (roleBtn) {
      state.loggedInUser = null;
      setRole(roleBtn.getAttribute("data-role"));
      renderCurrentRoute(false);
      return;
    }

    // Switch role button inside access gate
    const switchBtn = e.target.closest("[data-switch-role]");
    if (switchBtn) {
      setRole(switchBtn.getAttribute("data-switch-role"));
      renderCurrentRoute(false);
      return;
    }

    // One-click role + route jump
    const goBtn = e.target.closest("[data-go-role][data-go-route]");
    if (goBtn) {
      setRole(goBtn.getAttribute("data-go-role"));
      window.location.hash = goBtn.getAttribute("data-go-route");
      return;
    }

    // Sitemap node auto role switch
    const mapNode = e.target.closest("[data-map-role]");
    if (mapNode && state.autoSwitchFromMap) {
      const req = mapNode.getAttribute("data-map-role");
      if (!roleHasAccess(req)) {
        setRole(req, true);
        showToast("Vista cambiada a " + ROLE_META[req].label + ".");
      }
      return;
    }

    // User menu dropdown toggle
    const userToggle = e.target.closest("#user-menu-toggle");
    if (userToggle) {
      const userMenu = document.getElementById("user-menu");
      if (userMenu) {
        const isOpen = userMenu.classList.toggle("is-open");
        userToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
        document.querySelectorAll(".nav-item--has-menu.is-open").forEach(function (li) {
          li.classList.remove("is-open");
          const btn = li.querySelector(".nav-dropdown-toggle");
          if (btn) btn.setAttribute("aria-expanded", "false");
        });
      }
      return;
    }

    // Close user menu when selecting an item inside it
    if (e.target.closest(".user-menu__dropdown a")) {
      const userMenu = document.getElementById("user-menu");
      const umToggle = document.getElementById("user-menu-toggle");
      if (userMenu) userMenu.classList.remove("is-open");
      if (umToggle) umToggle.setAttribute("aria-expanded", "false");
    }

    // Logout
    if (e.target.closest("#logout-btn")) {
      state.loggedInUser = null;
      setRole("visitor", true);
      showToast("Sesión cerrada.");
      renderCurrentRoute(false);
      return;
    }

    // Mobile hamburger toggle
    const navToggle = e.target.closest("#nav-toggle");
    if (navToggle) {
      const nav = document.getElementById("site-nav");
      const open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      return;
    }

    // Dropdown toggle
    const ddToggle = e.target.closest(".nav-dropdown-toggle");
    if (ddToggle) {
      const parent = ddToggle.closest(".nav-item--has-menu");
      const wasOpen = parent.classList.contains("is-open");
      document.querySelectorAll(".nav-item--has-menu.is-open").forEach(function (li) {
        li.classList.remove("is-open");
        const btn = li.querySelector(".nav-dropdown-toggle");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        parent.classList.add("is-open");
        ddToggle.setAttribute("aria-expanded", "true");
      }
      return;
    }

    // FAQ accordion
    const faqBtn = e.target.closest("[data-faq-index]");
    if (faqBtn) {
      const idx = parseInt(faqBtn.getAttribute("data-faq-index"), 10);
      state.openFaqIndex = state.openFaqIndex === idx ? -1 : idx;
      renderCurrentRoute(false);
      return;
    }

    // Toast demo buttons
    const toastBtn = e.target.closest("[data-toast]");
    if (toastBtn) {
      showToast(toastBtn.getAttribute("data-toast"));
      return;
    }

    // Request role upgrade (Usuario -> Alumno / Socio)
    const reqRoleBtn = e.target.closest("[data-request-role]");
    if (reqRoleBtn) {
      if (!roleHasAccess("usuario")) {
        showToast("Iniciá sesión para solicitar un cambio de rol.");
        return;
      }
      const requested = reqRoleBtn.getAttribute("data-request-role") || "socio";
      const rec = getActiveUserRecord();
      if (rec) {
        rec.requestedRole = requested;
        showToast("Solicitud enviada: Administración podrá aprobar tu cambio a " + roleDisplayName(requested) + ".");
        renderCurrentRoute(false);
      } else {
        showToast("No se encontró tu registro de usuario.");
      }
      return;
    }

    // Approve requested role upgrade (Admin)
    const approveRoleBtn = e.target.closest("[data-approve-role-request]");
    if (approveRoleBtn) {
      if (!roleHasAccess("admin")) return;
      const uid = parseInt(approveRoleBtn.getAttribute("data-approve-role-request"), 10);
      const user = state.users.find(function (u) { return u.id === uid; });
      if (user && user.requestedRole) {
        if (isCurrentAdminUser(user)) {
          showToast("No podés modificar ni suspender tu propia cuenta de Administrador.");
          return;
        }
        const nextRole = user.requestedRole;
        user.role = nextRole;
        user.requestedRole = null;
        if (state.loggedInUser && state.loggedInUser.id === user.id) {
          state.loggedInUser = user;
        }
        showToast("Solicitud aprobada: " + user.name + " ahora tiene rol " + roleDisplayName(nextRole) + ".");
        renderCurrentRoute(false);
      }
      return;
    }

    // Admin user status actions
    const statusBtn = e.target.closest("[data-user-status-id]");
    if (statusBtn) {
      const uid = parseInt(statusBtn.getAttribute("data-user-status-id"), 10);
      const next = statusBtn.getAttribute("data-next-status");
      const user = state.users.find(function (u) { return u.id === uid; });
      if (user) {
        if (isCurrentAdminUser(user)) {
          showToast("No podés modificar ni suspender tu propia cuenta de Administrador.");
          return;
        }
        user.status = next;
        showToast("Usuario " + user.name + " actualizado a estado: " + next);
        renderCurrentRoute(false);
      }
      return;
    }

    // Admin content edit toggle
    const editContentBtn = e.target.closest("[data-edit-content]");
    if (editContentBtn) {
      state.activeContentId = editContentBtn.getAttribute("data-edit-content");
      renderCurrentRoute(false);
      return;
    }

    if (e.target.closest("#close-content-editor")) {
      state.activeContentId = null;
      renderCurrentRoute(false);
      return;
    }

    // Noticeboard carousel arrows (Inicio)
    if (e.target.closest("[data-news-prev]")) {
      state.newsOffset = Math.max(0, state.newsOffset - 1);
      renderCurrentRoute(false);
      return;
    }

    if (e.target.closest("[data-news-next]")) {
      const maxOffset = Math.max(0, state.news.length - getNewsPerView());
      state.newsOffset = Math.min(maxOffset, state.newsOffset + 1);
      renderCurrentRoute(false);
      return;
    }

    // Delete news item from noticeboard (Instructor / Admin)
    const delNewsBtn = e.target.closest("[data-delete-news]");
    if (delNewsBtn) {
      if (!roleHasAccess("instructor")) return;
      const nid = parseInt(delNewsBtn.getAttribute("data-delete-news"), 10);
      state.news = state.news.filter(function (n) { return n.id !== nid; });
      state.newsOffset = Math.min(state.newsOffset, Math.max(0, state.news.length - getNewsPerView()));
      showToast("Novedad quitada de la cartelera.");
      renderCurrentRoute(false);
      return;
    }

    // Download club sheet PDF
    if (e.target.closest("[data-download-club-pdf]")) {
      downloadClubSheetPdf();
      return;
    }

    // Interactive aeronautical map controls
    if (e.target.closest("[data-map-toggle-cajon]")) {
      state.mapView.showCajon = !state.mapView.showCajon;
      renderCurrentRoute(false);
      return;
    }

    const mapZoomBtn = e.target.closest("[data-map-zoom]");
    if (mapZoomBtn) {
      const action = mapZoomBtn.getAttribute("data-map-zoom");
      if (action === "in") {
        state.mapView.zoom = Math.min(16, state.mapView.zoom + 1);
      } else if (action === "out") {
        state.mapView.zoom = Math.max(13, state.mapView.zoom - 1);
      } else if (action === "reset") {
        state.mapView.zoom = MAP_DEFAULT.zoom;
        state.mapView.centerLat = MAP_DEFAULT.centerLat;
        state.mapView.centerLon = MAP_DEFAULT.centerLon;
        state.mapView.selectedLabel = "Despegue / Aterrizaje: -34.668241°, -59.027699°";
      }
      renderCurrentRoute(false);
      return;
    }

    const mapPointEl = e.target.closest("[data-map-point]");
    if (mapPointEl) {
      const label = mapPointEl.getAttribute("data-map-point");
      state.mapView.selectedLabel = label;
      const coordsEl = document.getElementById("aero-map-coords");
      if (coordsEl) coordsEl.textContent = label;
      showToast(label);
      return;
    }

    // Switch native weather map layer in place
    const windyBtn = e.target.closest("[data-windy-layer]");
    if (windyBtn) {
      const layerKey = windyBtn.getAttribute("data-windy-layer");
      const layer = getWindyLayer(layerKey);
      state.weather.windyLayer = layer.key;
      const extLink = document.getElementById("windy-external-link");
      if (extLink) extLink.setAttribute("href", buildWindyExternalUrl(layer));
      document.querySelectorAll("[data-windy-layer]").forEach(function (btn) {
        btn.classList.toggle("btn--primary", btn.getAttribute("data-windy-layer") === layer.key);
      });
      mountWeatherMap();
      return;
    }

    // Play/pause 24h weather forecast playback on map
    if (e.target.closest("[data-weather-map-play]")) {
      state.weather.mapPlaying = !state.weather.mapPlaying;
      if (weatherMapCleanup && typeof weatherMapCleanup.syncHour === "function") {
        weatherMapCleanup.syncHour();
      } else {
        mountWeatherMap();
      }
      return;
    }

    // Metrics tab switcher (Resumen / Hosting y APIs)
    const mTabBtn = e.target.closest("[data-metrics-tab]");
    if (mTabBtn) {
      const nextTab = mTabBtn.getAttribute("data-metrics-tab");
      state.metricsTab = nextTab === "infra" ? "infra" : "overview";
      renderCurrentRoute(false);
      return;
    }

    // Metrics period switcher (7d / 30d / 90d)
    const periodBtn = e.target.closest("[data-metrics-period]");
    if (periodBtn) {
      const nextPeriod = periodBtn.getAttribute("data-metrics-period");
      if (state.metrics.periods && state.metrics.periods[nextPeriod]) {
        state.metricsPeriod = nextPeriod;
        renderCurrentRoute(false);
      }
      return;
    }

    // Manual weather refresh (Socios and above only)
    if (e.target.closest("[data-refresh-weather]")) {
      if (!roleHasAccess("socio")) {
        showToast("Solo socios, instructores o administradores pueden actualizar manualmente el clima.");
        return;
      }
      loadWeather(true);
      return;
    }

    // Print page
    if (e.target.closest("[data-print-page]")) {
      window.print();
      return;
    }

    // Toggle field open/closed (Admin only)
    if (e.target.closest("[data-toggle-field-open]")) {
      if (!roleHasAccess("admin")) {
        showToast("Solo Administración puede cambiar el estado del campo.");
        return;
      }
      const nextOpen = !state.fieldOpen.isOpen;
      state.fieldOpen.isOpen = nextOpen;
      state.fieldOpen.updatedAt = formatNow();
      if (state.fieldOpen.note === "Predio disponible para actividad." || state.fieldOpen.note === "Predio cerrado por el momento.") {
        state.fieldOpen.note = nextOpen ? "Predio disponible para actividad." : "Predio cerrado por el momento.";
      }
      showToast(nextOpen ? "Campo marcado como ABIERTO." : "Campo marcado como CERRADO.");
      renderCurrentRoute(false);
      return;
    }

    // Toggle optional store
    if (e.target.closest("#toggle-store-btn")) {
      state.showStore = !state.showStore;
      showToast(state.showStore ? "Sección Tienda activada en la navegación." : "Sección Tienda ocultada de la navegación.");
      renderCurrentRoute(false);
      return;
    }

    // Admin user role editor actions
    const editRoleBtn = e.target.closest("[data-edit-user-role]");
    if (editRoleBtn) {
      if (!roleHasAccess("admin")) return;
      const uid = parseInt(editRoleBtn.getAttribute("data-edit-user-role"), 10);
      const targetUser = state.users.find(function (u) { return u.id === uid; });
      if (isCurrentAdminUser(targetUser)) {
        showToast("No podés modificar ni suspender tu propia cuenta de Administrador.");
        return;
      }
      state.editingRoleUserId = uid;
      renderCurrentRoute(false);
      return;
    }

    if (e.target.closest("#close-role-editor") || e.target.closest("#close-role-editor-cancel")) {
      state.editingRoleUserId = null;
      renderCurrentRoute(false);
      return;
    }

    // Admin user inquiry reply / status actions
    const replyUserIqBtn = e.target.closest("[data-reply-user-inquiry]");
    if (replyUserIqBtn) {
      if (!roleHasAccess("admin")) return;
      state.activeReplyInquiryId = parseInt(replyUserIqBtn.getAttribute("data-reply-user-inquiry"), 10);
      renderCurrentRoute(false);
      return;
    }

    if (e.target.closest("#close-reply-editor") || e.target.closest("#close-reply-editor-cancel")) {
      state.activeReplyInquiryId = null;
      renderCurrentRoute(false);
      return;
    }

    // Manual upload dropzone: clear button or open file picker
    if (e.target.closest("#manual-file-clear")) {
      e.preventDefault();
      e.stopPropagation();
      state.pendingManualFile = null;
      const fileInput = document.getElementById("mn-file");
      if (fileInput) fileInput.value = "";
      const dropzoneBody = document.getElementById("manual-dropzone-body");
      if (dropzoneBody) dropzoneBody.innerHTML = renderManualDropzoneBody();
      const sizeInput = document.getElementById("mn-size");
      if (sizeInput) sizeInput.value = "";
      return;
    }

    if (e.target.closest("#manual-dropzone")) {
      const fileInput = document.getElementById("mn-file");
      if (fileInput && e.target !== fileInput) {
        fileInput.click();
      }
      return;
    }

    // Close open dropdown if clicking outside
    if (!e.target.closest(".nav-item--has-menu")) {
      document.querySelectorAll(".nav-item--has-menu.is-open").forEach(function (li) {
        li.classList.remove("is-open");
        const btn = li.querySelector(".nav-dropdown-toggle");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });
    }

    // Close user menu if clicking outside
    if (!e.target.closest("#user-menu")) {
      const userMenu = document.getElementById("user-menu");
      const umToggle = document.getElementById("user-menu-toggle");
      if (userMenu) userMenu.classList.remove("is-open");
      if (umToggle) umToggle.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target && e.target.id === "manual-dropzone") {
      e.preventDefault();
      const fileInput = document.getElementById("mn-file");
      if (fileInput) fileInput.click();
      return;
    }
    if (e.key === "Escape") {
      const userMenu = document.getElementById("user-menu");
      const umToggle = document.getElementById("user-menu-toggle");
      if (userMenu) userMenu.classList.remove("is-open");
      if (umToggle) umToggle.setAttribute("aria-expanded", "false");
      document.querySelectorAll(".nav-item--has-menu.is-open").forEach(function (li) {
        li.classList.remove("is-open");
        const btn = li.querySelector(".nav-dropdown-toggle");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });
    }
  });

  ["dragenter", "dragover", "dragleave", "drop"].forEach(function (evtName) {
    document.addEventListener(evtName, function (e) {
      const dz = e.target && e.target.closest ? e.target.closest("#manual-dropzone") : null;
      if (!dz) return;
      e.preventDefault();
      e.stopPropagation();
      if (evtName === "dragenter" || evtName === "dragover") {
        dz.classList.add("is-dragover");
      } else if (evtName === "dragleave") {
        if (!dz.contains(e.relatedTarget)) {
          dz.classList.remove("is-dragover");
        }
      } else if (evtName === "drop") {
        dz.classList.remove("is-dragover");
        const files = e.dataTransfer && e.dataTransfer.files;
        if (files && files.length > 0) {
          applyManualFile(files[0]);
        }
      }
    });
  });

  document.addEventListener("change", function (e) {
    // Manual file picker
    if (e.target.id === "mn-file") {
      const files = e.target.files;
      if (files && files.length > 0) {
        applyManualFile(files[0]);
      }
      return;
    }

    // Auto switch checkbox on sitemap page
    if (e.target.id === "auto-switch-map") {
      state.autoSwitchFromMap = e.target.checked;
      return;
    }

    // Manual category filter
    if (e.target.id === "manual-category") {
      state.manualFilter.category = e.target.value;
      renderCurrentRoute(false);
      return;
    }

    // Admin user filters
    if (e.target.id === "user-role-filter") {
      state.userFilter.role = e.target.value;
      renderCurrentRoute(false);
      return;
    }
    if (e.target.id === "user-status-filter") {
      state.userFilter.status = e.target.value;
      renderCurrentRoute(false);
      return;
    }

    // Admin user inquiry status filter
    if (e.target.id === "user-inquiry-status-filter") {
      state.userInquiryFilter.status = e.target.value;
      renderCurrentRoute(false);
      return;
    }
  });

  document.addEventListener("input", function (e) {
    if (e.target.id === "weather-map-hour") {
      state.weather.mapPlaying = false;
      state.weather.mapHourIdx = Number(e.target.value) || 0;
      if (weatherMapCleanup && typeof weatherMapCleanup.syncHour === "function") {
        weatherMapCleanup.syncHour();
      } else {
        mountWeatherMap();
      }
      return;
    }

    if (e.target.id === "manual-search") {
      state.manualFilter.query = e.target.value;
      renderCurrentRoute(false);
      const next = document.getElementById("manual-search");
      if (next) {
        next.focus();
        next.setSelectionRange(next.value.length, next.value.length);
      }
      return;
    }

    if (e.target.id === "user-search") {
      state.userFilter.query = e.target.value;
      renderCurrentRoute(false);
      const next = document.getElementById("user-search");
      if (next) {
        next.focus();
        next.setSelectionRange(next.value.length, next.value.length);
      }
      return;
    }

    if (e.target.id === "user-inquiry-search") {
      state.userInquiryFilter.query = e.target.value;
      renderCurrentRoute(false);
      const next = document.getElementById("user-inquiry-search");
      if (next) {
        next.focus();
        next.setSelectionRange(next.value.length, next.value.length);
      }
    }
  });

  document.addEventListener("submit", function (e) {
    const form = e.target;

    // Contact form
    if (form.id === "contact-form") {
      e.preventDefault();
      if (!roleHasAccess("usuario")) {
        showToast("Iniciá sesión para enviar una consulta.");
        return;
      }
      const fd = new FormData(form);
      const active = getActiveUser();
      const subject = String(fd.get("subject") || "").trim();
      const message = String(fd.get("message") || "").trim();
      state.userInquiries.unshift({
        id: Date.now(),
        date: formatNow(),
        userName: active.name,
        userEmail: active.email,
        userRole: state.role,
        subject: subject,
        message: message,
        status: "Pendiente",
        reply: "",
        repliedAt: ""
      });
      if (state.role === "usuario" && subject === "Solicitud de rol Alumno / Socio") {
        const rec = getActiveUserRecord();
        if (rec && !rec.requestedRole) {
          rec.requestedRole = "socio";
        }
      }
      showToast("Consulta enviada. Podés seguir la respuesta en Mis consultas.");
      renderCurrentRoute(false);
      return;
    }

    // Registered user inquiry form (#/cuenta/consultas)
    if (form.id === "user-inquiry-form") {
      e.preventDefault();
      if (!roleHasAccess("usuario")) {
        showToast("Iniciá sesión para enviar consultas.");
        return;
      }
      const fd = new FormData(form);
      const active = getActiveUser();
      const subject = String(fd.get("subject") || "Otra consulta").trim();
      state.userInquiries.unshift({
        id: Date.now(),
        date: formatNow(),
        userName: active.name,
        userEmail: active.email,
        userRole: state.role,
        subject: subject,
        message: String(fd.get("message") || "").trim(),
        status: "Pendiente",
        reply: "",
        repliedAt: ""
      });
      if (state.role === "usuario" && subject === "Solicitud de rol Alumno / Socio") {
        const rec = getActiveUserRecord();
        if (rec && !rec.requestedRole) {
          rec.requestedRole = "socio";
        }
      }
      showToast(
        state.role === "usuario" && subject === "Solicitud de rol Alumno / Socio"
          ? "Consulta y solicitud de rol Alumno / Socio enviadas a Administración."
          : "Consulta enviada a Administración."
      );
      renderCurrentRoute(false);
      return;
    }

    // Admin reply to inquiry (#/admin/consultas)
    if (form.id === "reply-user-inquiry-form") {
      e.preventDefault();
      if (!roleHasAccess("admin")) return;
      const fd = new FormData(form);
      const replyText = String(fd.get("reply") || "").trim();
      const iq = state.userInquiries.find(function (item) { return item.id === state.activeReplyInquiryId; });
      if (iq) {
        iq.reply = replyText;
        iq.repliedAt = formatNow();
        iq.status = "Respondida";
        showToast("Respuesta guardada para " + iq.userName + ".");
      }
      state.activeReplyInquiryId = null;
      renderCurrentRoute(false);
      return;
    }

    // Login form
    if (form.id === "login-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const email = String(fd.get("email") || "").trim().toLowerCase();
      const landingByRole = {
        admin: "#/admin/usuarios",
        instructor: "#/instructor/novedades",
        socio: "#/socios/comunicados",
        usuario: "#/cuenta"
      };
      const existing = state.users.find(function (u) { return u.email.toLowerCase() === email; });
      if (existing) {
        if (existing.status === "Suspendido") {
          showToast("Esta cuenta está suspendida. Comunicate con Administración.");
          return;
        }
        state.loggedInUser = existing;
        setRole(existing.role, true);
        showToast("Sesión iniciada como " + roleDisplayName(existing.role) + ".");
        window.location.hash = landingByRole[existing.role] || "#/cuenta";
        return;
      }
      state.loggedInUser = null;
      let targetRole = "usuario";
      if (email.includes("admin")) {
        targetRole = "admin";
      } else if (email.includes("instructor")) {
        targetRole = "instructor";
      } else if (email.includes("socio")) {
        targetRole = "socio";
      }
      setRole(targetRole, true);
      showToast("Sesión iniciada como " + roleDisplayName(targetRole) + ".");
      window.location.hash = landingByRole[targetRole];
      return;
    }

    // Register form
    if (form.id === "register-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get("name") || "").trim();
      const email = String(fd.get("email") || "").trim().toLowerCase();
      const pass = String(fd.get("password") || "");
      const pass2 = String(fd.get("passwordConfirm") || "");
      if (pass !== pass2) {
        showToast("Las contraseñas no coinciden.");
        return;
      }
      const duplicate = state.users.some(function (u) { return u.email.toLowerCase() === email; });
      if (duplicate) {
        showToast("Ya existe una cuenta registrada con ese correo.");
        return;
      }
      const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        phone: String(fd.get("phone") || "").trim(),
        role: "usuario",
        requestedRole: null,
        status: "Activo",
        joined: formatNow().split(" ")[0]
      };
      state.users.unshift(newUser);
      state.loggedInUser = newUser;
      setRole("usuario", true);
      showToast("Cuenta creada. Sesión iniciada como Usuario.");
      window.location.hash = "#/cuenta";
      return;
    }

    // Account profile form
    if (form.id === "account-form") {
      e.preventDefault();
      showToast("Datos personales actualizados.");
      return;
    }

    // Password change form
    if (form.id === "password-form") {
      e.preventDefault();
      form.reset();
      showToast("Contraseña actualizada.");
      return;
    }

    // Instructor news form
    if (form.id === "news-form") {
      e.preventDefault();
      const fd = new FormData(form);
      state.news.unshift({
        id: Date.now(),
        date: formatNow().split(" ")[0],
        title: String(fd.get("title") || "").trim(),
        summary: String(fd.get("summary") || "").trim()
      });
      state.newsOffset = 0;
      showToast("Novedad publicada en la cartelera de Inicio.");
      renderCurrentRoute(false);
      return;
    }

    // Instructor field status form
    if (form.id === "field-status-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const isOpen = String(fd.get("isOpen") || "open") === "open";
      const note = String(fd.get("note") || "").trim();
      state.fieldOpen = {
        isOpen: isOpen,
        note: note,
        updatedAt: formatNow()
      };
      showToast(isOpen ? "Estado del campo actualizado: ABIERTO." : "Estado del campo actualizado: CERRADO.");
      renderCurrentRoute(false);
      return;
    }

    // Instructor announcement form
    if (form.id === "announcement-form") {
      e.preventDefault();
      const fd = new FormData(form);
      state.announcements.unshift({
        id: Date.now(),
        date: formatNow().split(" ")[0],
        tag: String(fd.get("tag") || "Aviso"),
        title: String(fd.get("title") || "").trim(),
        body: String(fd.get("body") || "").trim()
      });
      form.reset();
      showToast("Comunicado interno publicado en Sector Socios.");
      return;
    }

    // Instructor manual form
    if (form.id === "manual-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const pf = state.pendingManualFile;
      state.manuals.unshift({
        id: Date.now(),
        title: String(fd.get("title") || "").trim(),
        category: String(fd.get("category") || "PDF / Manual"),
        updated: formatNow().split(" ")[0],
        size: String(fd.get("size") || (pf ? pf.sizeLabel : "1.0 MB")).trim() || (pf ? pf.sizeLabel : "1.0 MB"),
        fileName: pf ? pf.name : "",
        fileUrl: pf ? pf.url : ""
      });
      state.pendingManualFile = null;
      showToast("Material agregado en Sector Socios → Manuales e instructivos.");
      renderCurrentRoute(false);
      return;
    }

    // Admin modify user role form
    if (form.id === "edit-user-role-form") {
      e.preventDefault();
      if (!roleHasAccess("admin")) return;
      const fd = new FormData(form);
      const newRole = String(fd.get("role") || "usuario");
      const user = state.users.find(function (u) { return u.id === state.editingRoleUserId; });
      if (user) {
        if (isCurrentAdminUser(user)) {
          showToast("No podés modificar ni suspender tu propia cuenta de Administrador.");
          state.editingRoleUserId = null;
          renderCurrentRoute(false);
          return;
        }
        user.role = newRole;
        if (user.requestedRole && user.role === user.requestedRole) {
          user.requestedRole = null;
        }
        if (state.loggedInUser && state.loggedInUser.id === user.id) {
          state.loggedInUser = user;
        }
        showToast("Rol de " + user.name + " actualizado a: " + roleDisplayName(user.role) + ".");
      }
      state.editingRoleUserId = null;
      renderCurrentRoute(false);
      return;
    }

    // Admin content edit form
    if (form.id === "content-edit-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const block = state.contentBlocks.find(function (b) { return b.id === state.activeContentId; });
      if (block) {
        block.title = String(fd.get("title") || "").trim();
        block.body = String(fd.get("body") || "").trim();
        block.updated = formatNow().split(" ")[0];
        showToast("Bloque «" + block.section + "» guardado.");
      }
      state.activeContentId = null;
      renderCurrentRoute(false);
      return;
    }

    // Admin club sheet form
    if (form.id === "club-sheet-form") {
      e.preventDefault();
      if (!roleHasAccess("admin")) {
        showToast("Solo Administración puede editar la ficha del club.");
        return;
      }
      const fd = new FormData(form);
      function readText(name) {
        return String(fd.get(name) || "").trim();
      }
      function readGroup(groupName, catalog) {
        const obj = {};
        catalog.forEach(function (item) {
          obj[item.key] = form.querySelector('input[name="' + groupName + '__' + item.key + '"]').checked;
        });
        return obj;
      }
      const fedEl = form.querySelector('input[name="federadaFAVL"]');
      state.clubSheet = {
        nombreFantasia: readText("nombreFantasia"),
        entidad: readText("entidad"),
        presidente: readText("presidente"),
        telefono: readText("telefono"),
        whatsapp: readText("whatsapp"),
        web: readText("web"),
        email: readText("email"),
        facebook: readText("facebook"),
        direccion: readText("direccion"),
        ciudad: readText("ciudad"),
        provincia: readText("provincia"),
        coordenadas: readText("coordenadas"),
        mapsCampo: readText("mapsCampo"),
        mapsSede: readText("mapsSede"),
        otrosUbicacion: readText("otrosUbicacion"),
        tipoAgrupacion: readText("tipoAgrupacion") || "Asociación",
        tipoAgrupacionOtros: readText("tipoAgrupacionOtros"),
        federadaFAVL: Boolean(fedEl && fedEl.checked),
        tipoPista: readText("tipoPista"),
        coordDespegue: readText("coordDespegue"),
        coordAterrizaje: readText("coordAterrizaje"),
        techoMaximo: readText("techoMaximo"),
        coordCajon: readText("coordCajon"),
        actividadesPrincipales: readGroup("actividadesPrincipales", CLUB_SHEET_LABELS.actividadesPrincipales),
        otrasActividades: readText("otrasActividades"),
        actividadesComerciales: readGroup("actividadesComerciales", CLUB_SHEET_LABELS.actividadesComerciales),
        otrasComerciales: readText("otrasComerciales"),
        actividadesNoRelacionadas: readText("actividadesNoRelacionadas"),
        accesoPredio: readGroup("accesoPredio", CLUB_SHEET_LABELS.accesoPredio),
        accesoOtros: readText("accesoOtros"),
        serviciosVuelo: readGroup("serviciosVuelo", CLUB_SHEET_LABELS.serviciosVuelo),
        distanciaEstacionKm: readText("distanciaEstacionKm"),
        suspendePorBarro: readText("suspendePorBarro") || "No",
        telEmergencias: readText("telEmergencias"),
        distanciaSaludKm: readText("distanciaSaludKm"),
        centroSalud: readText("centroSalud"),
        telPolicia: readText("telPolicia"),
        telBomberos: readText("telBomberos"),
        serviciosPredio: readGroup("serviciosPredio", CLUB_SHEET_LABELS.serviciosPredio),
        senalCelular: readGroup("senalCelular", CLUB_SHEET_LABELS.senalCelular),
        contactoTurismo: readText("contactoTurismo"),
        alojamientoPropio: readText("alojamientoPropio") || "No",
        alojamientoPublicidad: readText("alojamientoPublicidad"),
        alojamientoCercanoKm: readText("alojamientoCercanoKm"),
        alojamientoRecomendado: readText("alojamientoRecomendado"),
        prohibicionesPilotos: readText("prohibicionesPilotos"),
        obligatoriedad: readGroup("obligatoriedad", CLUB_SHEET_LABELS.obligatoriedad),
        obligatoriedadOtros: readText("obligatoriedadOtros"),
        descripcionBreve: readText("descripcionBreve"),
        updatedAt: formatNow()
      };
      showToast("Ficha general del club guardada. Ya se refleja en Inicio y en el PDF.");
      renderCurrentRoute(false);
      return;
    }

    // Admin field open/closed form
    if (form.id === "field-open-form") {
      e.preventDefault();
      if (!roleHasAccess("admin")) {
        showToast("Solo Administración puede cambiar el estado del campo.");
        return;
      }
      const fd = new FormData(form);
      const isOpen = String(fd.get("isOpen") || "open") === "open";
      const note = String(fd.get("note") || "").trim();
      state.fieldOpen = {
        isOpen: isOpen,
        note: note,
        updatedAt: formatNow()
      };
      showToast(isOpen ? "Estado actualizado: ABIERTO." : "Estado actualizado: CERRADO.");
      renderCurrentRoute(false);
      return;
    }

    // Admin global parameters form
    if (form.id === "params-form") {
      e.preventDefault();
      const fd = new FormData(form);
      state.siteParams = {
        predio: String(fd.get("predio") || "").trim(),
        ciudad: String(fd.get("ciudad") || "").trim(),
        whatsapp: String(fd.get("whatsapp") || "").trim(),
        telefonoSecundario: String(fd.get("telefonoSecundario") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        facebook: String(fd.get("facebook") || "").trim(),
        instagram: String(fd.get("instagram") || "").trim(),
        youtube: String(fd.get("youtube") || "").trim(),
        footerNote: String(fd.get("footerNote") || "").trim()
      };
      renderFooter();
      showToast("Parámetros guardados. Pie de página actualizado en todo el sitio.");
    }
  });

  window.addEventListener("hashchange", function () {
    renderCurrentRoute(true);
  });

  let mapResizeTimer = null;
  window.addEventListener("resize", function () {
    const r = getCurrentRoute();
    if (r !== "#/inicio" && r !== "#/clima") return;
    if (mapResizeTimer !== null) window.clearTimeout(mapResizeTimer);
    mapResizeTimer = window.setTimeout(function () {
      const cur = getCurrentRoute();
      if (cur === "#/inicio") mountAeroMap();
      else if (cur === "#/clima") mountWeatherMap();
    }, 150);
  });

  // Hydrate weather cache & auto-refresh every hour
  hydrateWeatherCache();
  if (typeof window.setInterval === "function") {
    window.setInterval(function () {
      const age = state.weather.fetchedAt ? (Date.now() - state.weather.fetchedAt) : Infinity;
      if (age >= WEATHER_CONFIG.refreshIntervalMs) {
        ensureWeatherFresh();
      } else if (getCurrentRoute() === "#/clima") {
        renderCurrentRoute(false);
      }
    }, 60 * 1000);
  }

  // Keep noticeboard card count synced with viewport breakpoint
  let lastNewsPerView = getNewsPerView();
  window.addEventListener("resize", function () {
    const nextPerView = getNewsPerView();
    if (nextPerView !== lastNewsPerView) {
      lastNewsPerView = nextPerView;
      const currentRoute = getCurrentRoute();
      if (currentRoute === "#/inicio" || currentRoute === "#/clima") {
        renderCurrentRoute(false);
      }
    }
  });

  // Initial render
  if (!window.location.hash) {
    window.location.hash = "#/inicio";
  }
  renderCurrentRoute(false);
  ensureWeatherFresh();
})();
