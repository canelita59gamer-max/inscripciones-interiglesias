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
    inicioTorneo: '2027-02-12T18:00:00-05:00',
    finTorneo: '2027-03-07T19:30:00-05:00'
  },
  textoFechas: {
    abre: 'lunes 11 de enero', cierra: '7 de febrero', torneo: '12 de febrero al 7 de marzo'
  },

  linkEnVivo: null,

  // Inscripciones en la página. preinscripcion: true deja inscribirse antes de que abran.
  // false mientras no estén listos los permisos de Firebase: nadie puede enviar todavía.
  // Usa colecciones propias (ac27_*): no toca nada de la Faith Cup.
  inscripcion: {
    preinscripcion: false,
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
    { id: 'resumen', emoji: '🎬', grupo: 'Medios', titulo: 'Video resumen', texto: 'Cada partido con sus goles y mejores jugadas, listo para tus redes.', destacado: true },
    { id: 'arbitros', emoji: '🟨', grupo: 'Cancha', titulo: 'Arbitraje', texto: 'Árbitro en todos los partidos. Se paga aparte: unos $60.000 por equipo por partido.', destacado: true },
    { id: 'foto', emoji: '📸', grupo: 'Medios', titulo: 'Foto oficial', texto: 'Foto profesional de tu equipo antes de arrancar.' },
    { id: 'carta', emoji: '⭐', grupo: 'Medios', titulo: 'Jugador de la fecha', texto: 'La figura de cada fecha recibe su carta oficial para redes.' },
    { id: 'var', emoji: '📺', grupo: 'Cancha', titulo: 'VAR en las finales', texto: 'Las jugadas dudosas de la final se revisan en video.' },
    { id: 'petos', emoji: '🎽', grupo: 'Cancha', titulo: 'Petos', texto: 'Petos listos para cada partido.' },
    { id: 'camerino', emoji: '📲', grupo: 'App', titulo: 'Camerino', texto: 'La app de tu equipo: plantilla, tabla y estadísticas en el celular.', destacado: true }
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
    premioEspecial: 'Un patrocinador también puede regalar un premio especial, por ejemplo al mejor jugador.'
  },

  categorias: [
    {
      id: 'libre', nombre: 'Libre', deporte: 'Microfútbol', icono: 'ball', destacada: true,
      docs: ['CC', 'TI', 'Otro'],
      anioDesde: null, anioHasta: 2012, minJugadores: 5, maxJugadores: 10,
      edad: '15 años o más', nacimiento: '2012 o antes',
      cancha: 'Cancha de micro · Riverside', cuando: 'Viernes a domingo · 12 feb – 7 mar',
      jugadores: 'Hasta 10 por equipo · 5 en cancha',
      // mínimo 8 equipos; no hay máximo fijo (12 o más). maxEquipos es solo un tope interno.
      minEquipos: 8, maxEquipos: 16, equiposTexto: '8 mínimo · 12 o más', inscritos: 0,
      inscripcion: 400000,
      arbitraje: 60000,
      premio: { tipo: 'dinero', tercero: 'Medallas',
        // El efectivo es FIJO (1,2 M y 800 mil). Si no se llega a 8 equipos, lo que baja son los premios físicos.
        fisicos: 'Más de $1.000.000 en premios físicos',
        fisicosTiers: [
          { k: '8 o más', t: 'Copas, medallas y premios individuales: valla, goleador y mejor jugador' },
          { k: 'Menos de 8', t: 'Las 2 copas y las medallas, sin premios individuales' }
        ],
        especial: 'Posibles premios especiales de patrocinadores',
        escalas: [
        { min: 8, campeon: 1200000, sub: 800000 }
      ] },
      partido: '2 tiempos de 20 min',
      formato: ['3 grupos de 4', 'Cuartos de final', 'Semifinales', 'Final con VAR']
    }
  ],

  // Agenda APROXIMADA: un mes, partidos de viernes a domingo
  calendario: [
    { id: 'f1', etiqueta: '12 – 14 feb', titulo: 'Fase de grupos · fechas 1 y 2', horario: 'Vie a dom · desde las 6 pm',
      canchas: [{ nombre: 'Cancha de micro', items: [
        { hora: 'Vie a dom', texto: '3 grupos de 4 equipos', detalle: 'Cada equipo juega sus 2 primeros partidos.' }
      ] }] },
    { id: 'f2', etiqueta: '19 – 21 feb', titulo: 'Fase de grupos · fecha 3', horario: 'Vie a dom · desde las 6 pm',
      canchas: [{ nombre: 'Cancha de micro', items: [
        { hora: 'Vie a dom', texto: 'Cierra la fase de grupos', detalle: 'Pasan los 2 primeros de cada grupo y los 2 mejores terceros.' }
      ] }] },
    { id: 'f3', etiqueta: '26 – 28 feb', titulo: 'Cuartos de final', horario: 'Vie a dom',
      canchas: [{ nombre: 'Cancha de micro', items: [
        { hora: 'Por confirmar', texto: 'Cuartos de final', detalle: 'Partido único. Si hay empate, 3 penales por equipo.' }
      ] }] },
    { id: 'f4', etiqueta: '5 – 7 mar', titulo: 'Semis y Gran Final', horario: 'Vie a dom',
      canchas: [{ nombre: 'Cancha de micro', items: [
        { hora: 'Viernes', texto: 'Semifinales' },
        { hora: 'Domingo', texto: '3er puesto' },
        { hora: 'Domingo', texto: 'Gran Final con VAR', final: true }
      ] }],
      cierre: { hora: 'Al final', texto: 'Premiación', detalle: 'Efectivo, trofeos, medallas y foto oficial.' } }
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
      'El efectivo es fijo. Con menos de 8 equipos quedan las 2 copas y las medallas, sin premios individuales.'
    ] }
  ],

  faq: [
    { p: '¿Quién puede inscribirse?', r: 'Cualquier equipo de 5 contra 5 con jugadores de 15 años o más. No es interiglesias: está abierto a todos.' },
    { p: '¿Cuánto cuesta?', r: 'La inscripción vale $400.000 por equipo y va toda a premios. El arbitraje se paga aparte, unos $60.000 por equipo por partido.' },
    { p: '¿Cuánto es el premio?', r: '$1.200.000 en efectivo al campeón y $800.000 al subcampeón. Ese efectivo es fijo. Además hay más de $1.000.000 en copas, medallas y premios individuales (valla, goleador y mejor jugador). Si se inscriben menos de 8 equipos, quedan las 2 copas y las medallas, sin los premios individuales.' },
    { p: '¿Qué es el Camerino?', r: 'La app de tu equipo: tu plantilla, tu camiseta, tus estadísticas y todo lo del torneo en el celular.' },
    { p: '¿Cuándo es?', r: 'Del 12 de febrero al 7 de marzo de 2027 en Riverside, de viernes a domingo. Las fechas exactas se confirman al cerrar inscripciones.' }
  ]
};
