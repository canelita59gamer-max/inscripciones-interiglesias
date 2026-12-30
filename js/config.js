/* =========================================================
   TORNEO DE MICRO ARENA SPORTS · FEBRERO 2027 (versión de prueba)
   Todo lo que se muestra en la página sale de aquí.
   Nombre: Arena Sports Cup 2027. Se cambia solo en "nombre" y "nombreCorto".
   Fechas, premios y calendario son tentativos.
   ========================================================= */
window.FAITHCUP = {
  // ⬇️ Cambia el nombre del torneo SOLO aquí (elegido en la llamada del 30 dic)
  nombre: 'Arena Sports Cup',
  nombreCorto: ['Arena Sports', 'Cup 2027'],
  edicion: '1ª edición',
  subtitulo: 'Micro libre 5 vs 5',
  anio: 2027,
  lugar: 'Riverside',
  fechasCorto: 'FEB 2027',
  causa: 'Juega por la copa',
  whatsapp: '573222462392',
  instagram: 'arenasportsco_',

  // Redes sociales de Arena Sports
  redes: [
    { id: 'instagram', nombre: 'Instagram', usuario: '@arenasportsco_', url: 'https://www.instagram.com/arenasportsco_/', texto: 'Fotos, historias y resultados del día' },
    { id: 'tiktok', nombre: 'TikTok', usuario: '@arenasportsco_', url: 'https://www.tiktok.com/@arenasportsco_', texto: 'Los mejores goles y momentos' },
    { id: 'youtube', nombre: 'YouTube', usuario: '@ArenaSportsCo', url: 'https://www.youtube.com/@ArenaSportsCo', texto: 'Resúmenes y partidos completos' },
    { id: 'facebook', nombre: 'Facebook', usuario: 'Arena Sports', url: 'https://www.facebook.com/share/19YH5N7aiq/', texto: 'Noticias y transmisiones' }
  ],

  // Fechas clave (hora Colombia, UTC-5) · TENTATIVAS
  fechas: {
    abreInscripcion: '2027-01-11T00:00:00-05:00',
    cierraInscripcion: '2027-02-07T23:59:00-05:00',
    inicioTorneo: '2027-02-13T15:00:00-05:00',
    finTorneo: '2027-02-21T19:30:00-05:00'
  },
  textoFechas: {
    abre: 'lunes 11 de enero', cierra: '7 de febrero', torneo: 'mediados de febrero'
  },

  linkEnVivo: null,

  // Inscripciones en la página. preinscripcion: true deja inscribirse antes de que abran.
  // Usa colecciones propias (ac27_*): no toca nada de la Faith Cup.
  inscripcion: {
    preinscripcion: true,
    tiposDoc: ['CC', 'TI', 'Otro'],
    firebase: {
      apiKey: 'AIzaSyDkoBlrMc12TOCOe0lSg5kb2ZO6iNdW8Wo',
      authDomain: 'torneo-interiglesias.firebaseapp.com',
      projectId: 'torneo-interiglesias',
      storageBucket: 'torneo-interiglesias.firebasestorage.app',
      messagingSenderId: '494456395930',
      appId: '1:494456395930:web:5b680697e9460ece05a723'
    },
    prefijo: 'ac27_',
    coleccionPrivada: 'ac27_equipos',
    coleccionPublica: 'ac27_publico'
  },

  // Lo que incluye la inscripción. destacado: true sale grande.
  incluye: [
    { id: 'camerino', icono: '📲', titulo: 'Camerino', texto: 'La app de tu equipo: plantilla, camiseta, estadísticas y todo el torneo en el celular.', destacado: true },
    { id: 'resumen', icono: '🎬', titulo: 'Resumen de cada partido', texto: 'Video con los goles y jugadas de cada partido, listo para redes.', destacado: true },
    { id: 'var', icono: '📺', titulo: 'VAR en las finales', texto: 'Las jugadas polémicas de la final se revisan en video.' },
    { id: 'arbitros', icono: '🟨', titulo: 'Árbitros', texto: 'Árbitro en todos los partidos.' },
    { id: 'petos', icono: '🎽', titulo: 'Petos', texto: 'Petos para los partidos.' },
    { id: 'carta', icono: '⭐', titulo: 'Carta del jugador de la fecha', texto: 'La figura de cada fecha recibe su carta oficial.' },
    { id: 'foto', icono: '📸', titulo: 'Foto oficial del equipo', texto: 'Foto profesional de tu equipo para redes.' }
  ],

  // Paquetes de patrocinio · PRECIOS POR CONFIRMAR (cámbialos aquí)
  patrocinio: {
    mostrarPrecios: true,
    nota: 'Precios por confirmar.',
    paquetes: [
      { id: 'principal', nombre: 'Patrocinador principal', precio: 600000, cupos: 1,
        items: ['El torneo lleva tu nombre', 'Tu logo en los trofeos', 'Comercial en los partidos', 'Exclusivo de tu rubro'] },
      { id: 'petos', nombre: 'Patrocinador de petos', precio: 300000, cupos: 2,
        items: ['Tu logo en los petos de un equipo', 'Todo lo del paquete sencillo'] },
      { id: 'sencillo', nombre: 'Patrocinador', precio: 150000, cupos: null,
        items: ['Tu logo en el Camerino', 'Tu logo en las publicaciones', 'Tu logo en el backing'] }
    ],
    premioEspecial: 'Un patrocinador también puede regalar un premio especial, como el del mejor jugador.'
  },

  categorias: [
    {
      id: 'libre', nombre: 'Libre', deporte: 'Microfútbol', icono: 'ball', destacada: true,
      docs: ['CC', 'TI', 'Otro'],
      anioDesde: null, anioHasta: 2012, minJugadores: 5, maxJugadores: 12,
      edad: '15 años o más', nacimiento: '2012 o antes',
      cancha: 'Cancha de micro · Riverside', cuando: 'Fines de semana · febrero',
      jugadores: 'Hasta 12 por equipo · 5 en cancha',
      minEquipos: 8, maxEquipos: 12, inscritos: 0,
      inscripcion: 400000,
      arbitraje: 60000,
      premio: { tipo: 'dinero', tercero: 'Medallas',
        fisicos: 'Cerca de $1.000.000 en premios físicos: trofeos y medallas propios de Arena',
        especial: 'Premio al mejor jugador, regalado por un patrocinador',
        escalas: [
        { min: 12, campeon: 1200000, sub: 800000 },
        { min: 8, campeon: 800000, sub: 400000 }
      ] },
      partido: '2 tiempos de 20 min',
      formato: ['Fase de grupos', 'Semifinales', 'Final con VAR · 3er puesto']
    }
  ],

  calendario: [
    {
      id: 'grupos', etiqueta: 'Febrero', titulo: 'Fase de grupos', horario: 'Por confirmar',
      canchas: [
        { nombre: 'Cancha de micro', items: [
          { hora: 'Por confirmar', texto: 'Fase de grupos', detalle: 'Las fechas exactas salen cuando cierren las inscripciones.' }
        ] }
      ]
    },
    {
      id: 'semis', etiqueta: 'Semis', titulo: 'Semifinales', horario: 'Por confirmar',
      canchas: [
        { nombre: 'Cancha de micro', items: [
          { hora: 'Por confirmar', texto: 'Semifinales' }
        ] }
      ]
    },
    {
      id: 'final', etiqueta: 'Final', titulo: 'Gran Final', horario: 'Por confirmar',
      canchas: [
        { nombre: 'Cancha de micro', items: [
          { hora: 'Por confirmar', texto: '3er puesto' },
          { hora: 'Por confirmar', texto: 'Final con VAR', final: true }
        ] }
      ],
      cierre: { hora: 'Al final', texto: 'Premiación', detalle: 'Premios en efectivo, medallas y foto oficial.' }
    }
  ],

  reglamento: [
    { titulo: 'Microfútbol 5 vs 5', items: [
      'Solo zapatillas, no guayos.',
      'Tarjeta azul: 3 minutos fuera, no acumulable.',
      'Tarjeta roja: 4 minutos fuera o hasta que haya gol.',
      'Puntos en grupos: ganado 3, empate 1, perdido 0.',
      'Desempate: diferencia de gol, goles a favor y resultado entre ellos.',
      'Empate en eliminatoria: 3 penales por equipo; si sigue, muerte súbita.'
    ] },
    { titulo: 'Para todos', items: [
      'Torneo abierto: no importa religión, barrio ni colegio.',
      'Mayores de 15 años, con documento.',
      'El arbitraje se paga aparte: unos $60.000 por equipo por partido.',
      'Toda la inscripción va a premios.',
      'Si no se llega al mínimo de equipos, se devuelve la inscripción.'
    ] }
  ],

  faq: [
    { p: '¿Quién puede inscribirse?', r: 'Cualquier equipo de 5 contra 5 con jugadores de 15 años o más. No es interiglesias: está abierto a todos.' },
    { p: '¿Cuánto cuesta?', r: 'La inscripción vale $400.000 por equipo y va toda a premios. El arbitraje se paga aparte, unos $60.000 por equipo por partido.' },
    { p: '¿Cuánto es el premio?', r: 'Hasta $1.200.000 en efectivo para el campeón, más cerca de $1.000.000 en premios físicos (trofeos y medallas).  Con 12 equipos o más: $1.200.000 campeón y $800.000 subcampeón. Con 8 equipos: $800.000 y $400.000. El tercero recibe medallas.' },
    { p: '¿Qué es el Camerino?', r: 'La app de tu equipo: tu plantilla, tu camiseta, tus estadísticas y todo lo del torneo en el celular.' },
    { p: '¿Cuándo es?', r: 'Mediados de febrero de 2027 en Riverside. Las fechas exactas se confirman al cerrar inscripciones.' }
  ]
};
