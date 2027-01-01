// ──────────────────────────────────────────────────────────────────────────────
//  CONFIGURACIÓN DE "COSITAS DE TEMPORADA"
//  Para cambiar de temporada solo hay que tocar la línea  activa: '...'  (abajo).
//  Cambia automáticamente: la página temporada.html, la tarjeta de la portada,
//  los colores y los productos. El nombre del apartado y el menú no cambian.
//
//  imagenPortada = foto de la tarjeta en la portada del sitio (la página de temporada no lleva foto de cabecera).
//  Para añadir una temporada nueva: copia un bloque de "temporadas", cámbiale la
//  clave (p. ej. verano, otono, sanvalentin…) y rellénalo.
//  Para probar una temporada sin publicarla: temporada.html?t=primavera
//
//  Cada producto puede ser:
//    · la ficha completa de un producto (con sus opciones y carrito):  ficha: 'adorno-navidad', nombre: '…'  (plantilla <template id="ficha-…"> en temporada.html)
//    · o un producto NUEVO que solo existe en esta temporada (se compra aquí mismo):
//        {
//          carrito: true, id: 'adorno-estrella', nombre: 'Adorno estrella', descripcion: '...',
//          precio: '8 €', peso: 40, imagen: 'images/adorno-estrella.jpg', etiqueta: 'Novedad',
//          nota: 'Hecho a mano',                       // (opcional) texto pequeño bajo el precio
//          opciones: [                                 // (opcional) lo que puede elegir o escribir el cliente
//            { nombre: 'Color', valores: ['Rojo', 'Verde', { texto: 'Dorado', extra: 2 }] },   // extra = suplemento en €
//            { nombre: 'Nombre a grabar', tipo: 'texto', placeholder: 'ej. Carla', maximo: 30, obligatorio: false }
//          ]
//        }
//      Para quitarlo cuando acabe la temporada, borra su bloque (o cambia la temporada activa).
//    · o un aviso "Próximamente":            proximamente: true
//
//  CAMBIOS AUTOMÁTICOS POR FECHA (abajo, en "cambios"):
//    { desde: '2027-01-07', activa: 'entre' }  → a partir de ese día (00:00) se activa esa temporada sola.
//    Si hay varios, manda el último cuya fecha ya ha llegado. Para desactivarlo, borra la línea.
//  portadaAlFinal: true → la tarjeta de la portada se mueve al final de "Mis categorías"
//    (para que una tarjeta de "Próximamente" no ocupe el primer puesto).
// ──────────────────────────────────────────────────────────────────────────────
window.TEMPORADA_CONFIG = {

  activa: 'navidad',

  cambios: [
    { desde: '2027-01-07', activa: 'entre' }   // pasado Reyes: modo "entre temporadas"
  ],

  temporadas: {

    navidad: {
      emoji: '🎄',
      etiqueta: '🎄 Navidad',
      titulo: 'Cositas de Navidad',
      intro: 'Pequeños detalles navideños hechos a mano, para regalar o para vestir tu casa. Ediciones especiales que solo aparecen en estas fechas.',
      subPortada: 'Detalles navideños hechos a mano · Edición especial',
      imagenPortada: 'images/temporada-navidad.jpg',
      colores: { acento: '#9c3b3b', suave: '#f6e3df', fondo: '#fdf4f1' },
      aviso: '🎁 Si quieres tu pedido personalizado para Navidad, hazlo con tiempo: en fechas de alta demanda los plazos se amplían.',
      productos: [
        { ficha: 'tabla-navidad', nombre: 'Tabla de cocina · Navidad' },
        { ficha: 'tabla-ciervo', nombre: 'Tabla de cocina · Ciervo' },
        { ficha: 'adorno-navidad', nombre: 'Adorno · Mi primera Navidad' },
        { ficha: 'bola-nombre', nombre: 'Bola de Navidad · Con tu nombre' },
        { ficha: 'adorno-calado', nombre: 'Adorno · Mi primera Navidad calado' },
        { ficha: 'adorno-hermanos', nombre: 'Adorno · Soy hermano/a' },
        { ficha: 'adorno-familia', nombre: 'Adornos navideños · Para la familia' },
        { ficha: 'adorno-perro', nombre: 'Adorno navideño · Mi perro' },
        { ficha: 'adorno-gato', nombre: 'Adorno navideño · Mi gato' },
        { ficha: 'adorno-otro-peludo', nombre: 'Adorno navideño · Para otro peludo' },
        {
          nombre: 'Más cositas navideñas',
          descripcion: 'Estoy preparando nuevas piezas para esta Navidad. Pronto las verás aquí.',
          proximamente: true
        }
      ]
    },

    // Entre temporadas: la página sigue viva (no se pierde la dirección), sin productos a la venta.
    entre: {
      emoji: '✨',
      etiqueta: '✨ Próximamente',
      titulo: 'Cositas de Temporada',
      intro: 'Ahora mismo estoy preparando la próxima temporada. Muy pronto encontrarás aquí más novedades hechas a mano.',
      subPortada: 'Próximamente más novedades',
      imagenPortada: 'images/puerta.jpg',
      portadaAlFinal: true,
      colores: { acento: '#8b6a4f', suave: '#f1e7dc', fondo: '#fbf7f2' },
      productos: [
        {
          nombre: 'Próximamente más novedades',
          descripcion: 'Estoy preparando las piezas de la próxima temporada. Vuelve pronto para verlas.',
          proximamente: true
        },
        {
          nombre: '¿Necesitas algo especial ya?',
          descripcion: 'Si tienes una celebración cerca o buscas un detalle personalizado, escríbeme y lo preparamos juntos.',
          enlace: 'https://wa.me/34622562499?text=' + encodeURIComponent('Hola! Quería preguntarte por un encargo personalizado'),
          textoEnlace: 'Escríbeme por WhatsApp'
        }
      ]
    },

    primavera: {
      emoji: '🌸',
      etiqueta: '🌸 Bodas y comuniones',
      titulo: 'Cositas para Bodas y Comuniones',
      intro: 'Detalles para los días más especiales de la primavera: bodas, comuniones y celebraciones. Personalizados para que cada invitado se lleve un recuerdo.',
      subPortada: 'Bodas · Comuniones · Detalles para invitados',
      imagenPortada: 'images/marcasitio2.jpg',
      colores: { acento: '#6a9e8a', suave: '#e0ede8', fondo: '#f6faf8' },
      aviso: '💌 Para bodas y comuniones, escríbeme con tiempo: los pedidos de más de 10 unidades tienen plazos propios.',
      productos: [
        {
          nombre: 'Detalles para bodas y comuniones',
          descripcion: 'Estoy preparando los detalles de esta temporada. Mientras tanto, escríbeme y los vemos juntos.',
          proximamente: true
        }
      ]
    }

  }
};

// Aplica los cambios automáticos por fecha (no tocar)
(function (c) {
  var hoy = new Date();
  (c.cambios || []).forEach(function (x) {
    var d = new Date(x.desde + 'T00:00:00');
    if (!isNaN(d) && hoy >= d && c.temporadas[x.activa]) c.activa = x.activa;
  });
})(window.TEMPORADA_CONFIG);
