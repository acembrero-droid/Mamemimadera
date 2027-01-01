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
//            // un texto con  siElige: ['Nombre', 1, 2]  solo aparece (y es obligatorio) si en la opción 'Nombre'
//            // se ha elegido el valor 1 o el 2 (se cuenta desde 0)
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
    { desde: '2027-01-07', activa: 'entre' },   // pasado Reyes: modo "entre temporadas"
    { desde: '2027-02-01', activa: 'padre' },   // Día del Padre (19 de marzo)
    { desde: '2027-03-20', activa: 'entre' }    // acaba el Día del Padre: "Próximamente más novedades"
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

    // Día del Padre: productos de Mamemi y de Esencia que se compran aquí mismo
    padre: {
      emoji: '💛',
      etiqueta: '💛 Día del Padre',
      titulo: 'Cositas para el Día del Padre',
      intro: 'Regalos grabados a mano para el 19 de marzo: llaveros, abrebotellas, tablas, vasos y pequeños detalles con su nombre o esa frase que solo entendéis vosotros.',
      subPortada: 'Regalos grabados para el 19 de marzo',
      imagenPortada: 'images/esencia-llavero-3en1.jpg',
      colores: { acento: '#5f6f4c', suave: '#e6eadc', fondo: '#f7f8f2' },
      aviso: '💛 Pide con tiempo: cada pieza se graba a mano y en estas fechas los plazos se alargan.',
      productos: [
        { carrito: true, id: 'padre-llavero-3en1', nombre: 'Llavero 3 en 1', precio: '18 €', peso: 30, imagen: 'images/esencia-llavero-3en1.jpg', etiqueta: 'El favorito',
          descripcion: 'Llavero 3 en 1 de madera con la frase corta o el nombre que quieras grabado al láser, incluido en el precio. Cada pieza es única: las vetas y los tonos de la madera cambian de una a otra.',
          nota: 'Te confirmo el diseño antes de grabarlo',
          opciones: [ { nombre: 'Frase o nombre', tipo: 'texto', placeholder: 'ej. El mejor papá (máx. 5 palabras)', maximo: 40 } ] },
        { carrito: true, id: 'padre-llavero-madera', nombre: 'Llavero de madera con dibujo', precio: '10 €', peso: 20, imagen: 'images/esencia-llavero-madera.jpg',
          descripcion: 'Llavero redondo de madera con borla y el dibujo que elijas grabado al láser. Si quieres, añado un nombre debajo del dibujo.',
          opciones: [
            { nombre: 'Dibujo', valores: ['Ciervo', 'Jabalí', 'Corzo', 'Zorro', 'Podenco andaluz', 'Bretón', 'Ciervo (cuerpo)', 'Jabalí (cuerpo)', 'Corzo (cuerpo)', 'Zorro (cuerpo)', 'Podenco andaluz (cuerpo)', 'Bretón (cuerpo)', 'Bretón (cabeza)', 'Podenco (cabeza)'] },
            { nombre: 'Nombre debajo', valores: ['Sin nombre', { texto: 'Con nombre', extra: 3 }] },
            { nombre: 'Nombre', tipo: 'texto', placeholder: 'ej. Juan (una palabra)', maximo: 14, siElige: ['Nombre debajo', 1] }
          ] },
        { carrito: true, id: 'padre-llavero-cuero', nombre: 'Llavero de cuero', precio: '12 €', peso: 30, imagen: 'images/grabados/esencia/llavero-cuero.jpg',
          descripcion: 'Llavero de cuero genuino de vaca con su nombre grabado al láser, incluido en el precio. Con mosquetón, anilla y botón metálico. El tono y la textura del cuero cambian de una pieza a otra.',
          opciones: [ { nombre: 'Nombre', tipo: 'texto', placeholder: 'ej. Papá Luis (máx. 2 palabras)', maximo: 20 } ] },
        { carrito: true, id: 'padre-abrebotellas-mano', nombre: 'Abrebotellas de mano', precio: '13 €', peso: 60, imagen: 'images/esencia-abrebotellas-mano.jpg',
          descripcion: 'Abrebotellas de madera con una frase corta o un nombre grabado al láser, incluido en el precio.',
          nota: 'Te confirmo el diseño antes de grabarlo',
          opciones: [ { nombre: 'Frase o nombre', tipo: 'texto', placeholder: 'ej. La cervecita de papá', maximo: 40 } ] },
        { carrito: true, id: 'padre-abrebotellas-pared', nombre: 'Abrebotellas de pared con recogetapas', precio: '20 €', peso: 500, imagen: 'images/esencia-abrebotellas-pared.jpg',
          descripcion: 'Abrebotellas de madera para colgar en la pared, con recogetapas de rejilla. Desde 20 € sin grabar hasta 28 € con dibujo y frase.',
          opciones: [
            { nombre: 'Grabado', valores: ['Sin grabar', { texto: 'Solo dibujo', extra: 3 }, { texto: 'Solo nombre (máx. 2 palabras)', extra: 3 }, { texto: 'Dibujo + nombre', extra: 5 }, { texto: 'Solo frase (máx. 10 palabras)', extra: 5 }, { texto: 'Dibujo + frase', extra: 8 }] },
            { nombre: 'Dibujo', valores: ['Jabalí', 'Ciervo', 'Corzo', 'Zorro', 'Podenco', 'Bretón'], siElige: ['Grabado', 1, 3, 5] },
            { nombre: 'Nombre o frase', tipo: 'texto', placeholder: 'ej. Bar de papá', maximo: 70, siElige: ['Grabado', 2, 3, 4, 5] }
          ] },
        { carrito: true, id: 'padre-vaso-termico', nombre: 'Vaso térmico · 600 ml', precio: '35 €', peso: 400, imagen: 'images/esencia-vasos.jpg',
          descripcion: 'Vaso térmico de 600 ml con tapa y grabado láser, en verde militar o negro mate. Eliges el dibujo y qué lleva debajo: un nombre o dedicatoria, la marca Esencia de Monte y Tradición o nada.',
          opciones: [
            { nombre: 'Color', valores: ['Verde militar', 'Negro mate'] },
            { nombre: 'Dibujo', valores: ['Ciervo', 'Jabalí', 'Corzo', 'Zorro', 'Podenco andaluz', 'Bretón (cuerpo)', 'Bretón (cabeza)', 'Podenco (cabeza)'] },
            { nombre: 'Debajo del dibujo', valores: ['Nada', 'Marca Esencia de Monte y Tradición', { texto: 'Nombre o dedicatoria (máx. 6 palabras)', extra: 5 }] },
            { nombre: 'Nombre o dedicatoria', tipo: 'texto', placeholder: 'ej. Para el mejor papá', maximo: 50, siElige: ['Debajo del dibujo', 2] }
          ] },
        { carrito: true, id: 'padre-tabla-grabada', nombre: 'Tabla grabada con dibujo', precio: '28 €', peso: 680, imagen: 'images/esencia-tabla-ciervo.jpg',
          descripcion: 'Tabla de madera con el dibujo que elijas grabado al láser y su tarjeta. Si quieres, añado una dedicatoria y una cuerda de yute con abalorios de madera. Cada tabla es única: las vetas y los tonos cambian de una a otra.',
          opciones: [
            { nombre: 'Dibujo', valores: ['Ciervo', 'Jabalí', 'Corzo', 'Zorro', 'Podenco andaluz', 'Bretón'] },
            { nombre: 'Cuerda de yute con abalorios', valores: ['No', { texto: 'Sí', extra: 1 }] },
            { nombre: '¿Añadimos una dedicatoria?', valores: ['No', { texto: 'Sí (máx. 20 palabras)', extra: 5 }] },
            { nombre: 'Dedicatoria', tipo: 'texto', placeholder: 'ej. Para el mejor papá del mundo', maximo: 140, siElige: ['¿Añadimos una dedicatoria?', 1] }
          ] },
        { carrito: true, id: 'padre-tabla-arbol', nombre: 'Tabla de cocina · Árbol', precio: '29 €', peso: 680, imagen: 'images/tabla-arbol-grabado.jpg',
          descripcion: 'Tabla de presentación de 26,5 × 16 cm con un árbol grabado al láser, hidratada con aceite de calidad mineral y decorada con cuerda de yute y flor seca. Si quieres, grabo una dedicatoria.',
          opciones: [
            { nombre: '¿Añadimos una dedicatoria?', valores: ['No', { texto: 'Sí (máx. 20 palabras)', extra: 5 }] },
            { nombre: 'Dedicatoria', tipo: 'texto', placeholder: 'ej. Papá, gracias por tanto', maximo: 140, siElige: ['¿Añadimos una dedicatoria?', 1] }
          ] },
        { carrito: true, id: 'padre-abrebotellas-cesta', nombre: 'Abrebotellas de pared con cesta', precio: '20 €', peso: 500, imagen: 'images/abrebotellas_pared.jpg',
          descripcion: 'Abrebotellas de pared en madera con mecanismo metálico y una cesta de rejilla debajo que recoge las chapas. Si quieres, lo personalizo con un texto, un dibujo o las dos cosas.',
          opciones: [
            { nombre: '¿Lo personalizamos?', valores: ['No, tal cual', { texto: 'Sí, con grabado', extra: 5 }] },
            { nombre: '¿Qué grabo? (texto, dibujo o ambos)', tipo: 'texto', placeholder: 'ej. "El bar de Toni" con una jarra de cerveza', maximo: 120, siElige: ['¿Lo personalizamos?', 1] }
          ] },
        { carrito: true, id: 'padre-lapiz', nombre: 'Lápiz de madera', precio: '8 €', peso: 20, imagen: 'images/esencia-lapiz-producto.jpg',
          descripcion: 'Para que no se quede nunca sin tinta y pueda sacarle punta con una navaja. Lápiz de madera con su nombre grabado al láser, incluido en el precio.',
          opciones: [ { nombre: 'Nombre', tipo: 'texto', placeholder: 'ej. Papá Manolo (máx. 3 palabras)', maximo: 30 } ] }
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
