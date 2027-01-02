// ── MAMEMI Madera · Carrito de compra ──
(function() {

  // ── Tarifa plana de envío (sin tramos por peso) ──
  const SHIPPING_RATES = {
    domicilio: { peninsula: 4.95, baleares_ceuta_melilla: 7.99, canarias: 11.99 },
    correos:   { peninsula: 3.99 } // recogida en Oficina de Correos, solo disponible en Península
  };
  const FREE_SHIPPING_THRESHOLD = 60;
  const ENVIOS_INFO_URL = 'envios.html';

  // ── Descuento de packs (productos añadidos con pack: true desde la página de packs) ──
  const PACK_MIN_PIECES = 3;   // piezas de pack necesarias para aplicar el descuento
  const PACK_DISCOUNT = 0;     // desactivado: ahora el pack de regalo se vende como embalaje con suplemento (0.10 = 10 %)
  window.PACK_CONFIG = { minPieces: PACK_MIN_PIECES, discount: PACK_DISCOUNT };

  let cart = JSON.parse(localStorage.getItem('mamemi_cart') || '[]');
  // ── Unidades disponibles ──
  // Máximo de unidades que se pueden comprar de cada producto (sumando todas sus líneas del carrito).
  // 0 = agotado (no se puede añadir). Para cambiar las unidades que quedan, toca solo el número.
  // El id es el que lleva el producto en su botón «Añadir al carrito».
  const STOCK_LIMITE = {
    'tabla-mar': 2,
    'tabla-otono': 2,
    'tabla-invierno': 2,
    'collar-luna-negra': 0,
    // Colección Viva la Vida (el aviso «Últimas N» solo sale con 3 o menos).
    // Los packs comparten unidades: el pack cocina y el dúo cuentan como tabla grande, y el pack paseo como la tote elegida.
    'vlv-tabla-grande': 10,
    'vlv-tabla-grabada': 10,
    'vlv-posavasos-loro': 20,
    'vlv-posavasos-frida': 10,
    'vlv-mochila': 2,
    'vlv-bolsita-grande': 0,
    'vlv-bolsita-pequena': 0,
    'vlv-tote-pompones': 5,
    'vlv-tote-retratos': 5,
    'vlv-pulsera-filigrana': 10   // pulsera Encaje Dorado: piezas doradas disponibles (total entre los tres colores)
  };
  window.STOCK_LIMITE = STOCK_LIMITE;
  function limiteDe(id) { return Object.prototype.hasOwnProperty.call(STOCK_LIMITE, id) ? STOCK_LIMITE[id] : undefined; }
  function unidadesEnCarrito(id, salvoIndice) { return cart.reduce((n, i, k) => n + (i.id === id && k !== salvoIndice ? i.qty : 0), 0); }
  // Si alguien tenía en el carrito más unidades de las que quedan (o un producto ya agotado), se ajusta al abrir la web
  (function ajustarCarritoAlStock() {
    let cambiado = false;
    cart = cart.filter(function (i) { if (limiteDe(i.id) === 0) { cambiado = true; return false; } return true; });
    Object.keys(STOCK_LIMITE).forEach(function (id) {
      let restante = STOCK_LIMITE[id];
      cart.forEach(function (i) {
        if (i.id !== id) return;
        if (i.qty > restante) { i.qty = restante; cambiado = true; }
        restante -= i.qty;
      });
    });
    cart = cart.filter(function (i) { return i.qty > 0; });
    if (cambiado) localStorage.setItem('mamemi_cart', JSON.stringify(cart));
  })();
  let deliveryMode = localStorage.getItem('mamemi_delivery') || 'domicilio';
  if (deliveryMode === 'envio') deliveryMode = 'domicilio'; // migración de un valor antiguo guardado en el navegador
  let orderRef = localStorage.getItem('mamemi_orderref') || generateRef();
  let currentStep = 1;

  function generateRef() {
    const ref = 'MM' + Date.now().toString().slice(-8);
    localStorage.setItem('mamemi_orderref', ref);
    return ref;
  }

  // ── Posavasos Viva la Vida: 15 €/u, y desde 4 (combinando diseños) 12 €/u ──
  const POSAVASOS_IDS = ['vlv-posavasos-loro', 'vlv-posavasos-frida'];
  const POSAVASOS_PRECIO = 15, POSAVASOS_PRECIO_DESDE4 = 12;
  function ajustarPrecioPosavasos() {
    const n = cart.reduce((t, i) => t + (POSAVASOS_IDS.indexOf(i.id) !== -1 ? i.qty : 0), 0);
    const precio = n >= 4 ? POSAVASOS_PRECIO_DESDE4 : POSAVASOS_PRECIO;
    cart.forEach(function (i) { if (POSAVASOS_IDS.indexOf(i.id) !== -1) i.price = precio; });
  }
  ajustarPrecioPosavasos();

  function saveCart() {
    ajustarPrecioPosavasos();
    localStorage.setItem('mamemi_cart', JSON.stringify(cart));
    localStorage.setItem('mamemi_delivery', deliveryMode);
    updateCartBadge();
    renderStep();
  }

  window.addToCart = function(product) {
    let cantidad = product.qty || 1;
    const lim = limiteDe(product.id);
    if (lim !== undefined) {
      const disponibles = lim - unidadesEnCarrito(product.id);
      if (lim === 0) { showCartWarning(product.name + ' está agotado'); return; }
      if (disponibles <= 0) { showCartWarning('Solo quedan ' + lim + (lim === 1 ? ' unidad' : ' unidades') + ' y ya ' + (lim === 1 ? 'la tienes' : 'las tienes') + ' en el carrito'); return; }
      if (cantidad > disponibles) { cantidad = disponibles; showCartWarning('Solo quedan ' + lim + (lim === 1 ? ' unidad' : ' unidades') + ': he añadido ' + cantidad); }
    }
    const existing = cart.find(i => i.id === product.id && JSON.stringify(i.options) === JSON.stringify(product.options));
    if (existing) {
      existing.qty += cantidad;
    } else {
      cart.push({ ...product, qty: cantidad });
    }
    orderRef = generateRef();
    saveCart();
    if (cantidad === (product.qty || 1)) showCartNotification(product.name);
  };

  window.removeFromCart = function(index) {
    cart.splice(index, 1);
    saveCart();
  };

  window.updateQty = function(index, qty) {
    if (qty < 1) { removeFromCart(index); return; }
    const lim = limiteDe(cart[index].id);
    if (lim !== undefined) {
      const maximo = lim - unidadesEnCarrito(cart[index].id, index);
      if (qty > maximo) { qty = Math.max(1, maximo); showCartWarning('Solo quedan ' + lim + (lim === 1 ? ' unidad' : ' unidades') + ' de este producto'); }
    }
    cart[index].qty = qty;
    saveCart();
  };

  window.clearCart = function() {
    cart = [];
    orderRef = generateRef();
    saveCart();
  };

  // ── Tarjeta dedicada (5 €), que se ofrece en cada producto de Esencia con la pregunta "¿Es para regalar?" ──
  const GIFT_CARD_PRICE = 5;

  function cartQtyStored() {
    try { return JSON.parse(localStorage.getItem('mamemi_cart') || '[]').reduce((sum, i) => sum + i.qty, 0); }
    catch (e) { return 0; }
  }

  // Una tarjeta por regalo: si ya hay otra igual (mismo "para" y misma dedicatoria) no se vuelve a cobrar
  window.addGiftCard = function(para, text) {
    const options = { 'Para': para, 'Dedicatoria de la tarjeta': text };
    if (cart.some(i => i.card && JSON.stringify(i.options) === JSON.stringify(options))) return;
    window.addToCart({ id: 'esencia-tarjeta', name: 'Esencia · Tarjeta de regalo dedicada', price: GIFT_CARD_PRICE, qty: 1, card: true, options });
  };

  // Engancha la casilla "¿Es para regalar?" al botón "Añadir al carrito" de un producto.
  // cfg: { boton, check, para, texto, extra, msg }
  window.setupGiftCard = function(cfg) {
    const btn = document.getElementById(cfg.boton);
    const chk = document.getElementById(cfg.check);
    const para = document.getElementById(cfg.para);
    const txt = document.getElementById(cfg.texto);
    const extra = document.getElementById(cfg.extra);
    const msg = document.getElementById(cfg.msg);
    if (!btn || !chk || !para || !txt || !extra) return;
    chk.addEventListener('change', () => extra.classList.toggle('visible', chk.checked));
    let before = 0;
    // 1) en fase de captura: si falta algo de la tarjeta, se frena todo antes de añadir el producto
    btn.addEventListener('click', e => {
      if (chk.checked && (!para.value.trim() || !txt.value.trim())) {
        e.stopImmediatePropagation();
        if (msg) msg.textContent = 'Rellena "Para quién es" y la dedicatoria de la tarjeta, o desmarca la casilla.';
        (para.value.trim() ? txt : para).focus();
        return;
      }
      before = cartQtyStored();
    }, true);
    // 2) después del botón del producto: si el producto se añadió, se añade también la tarjeta
    btn.addEventListener('click', () => {
      if (!chk.checked || cartQtyStored() <= before) return;
      window.addGiftCard(para.value.trim(), txt.value.trim());
      chk.checked = false; extra.classList.remove('visible'); para.value = ''; txt.value = '';
    });
  };

  // 'domicilio' y 'correos' necesitan dirección; 'tienda' solo necesita datos de contacto
  function needsAddress(mode) {
    return mode === 'domicilio' || mode === 'correos';
  }

  window.setDeliveryMode = function(mode) {
    // la recogida en Oficina de Correos solo está disponible en Península
    if (mode === 'correos' && getCurrentRegion() !== 'peninsula') mode = 'domicilio';
    deliveryMode = mode;
    saveCart();
  };

  // Importe bruto, sin descuento
  function cartGross() {
    return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  }

  // El descuento se calcula a partir del contenido del carrito: si se quitan piezas del pack, se ajusta solo
  function cartPackDiscount() {
    const packItems = cart.filter(i => i.pack);
    const pieces = packItems.reduce((sum, i) => sum + i.qty, 0);
    if (pieces < PACK_MIN_PIECES) return 0;
    const packTotal = packItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    return Math.round(packTotal * PACK_DISCOUNT * 100) / 100;
  }

  // Subtotal con el descuento aplicado: es el que se usa para el envío gratis, el total y el pago
  function cartSubtotal() {
    return cartGross() - cartPackDiscount();
  }

  function cartWeightGrams() {
    return cart.reduce((sum, i) => sum + (i.peso || 0) * i.qty, 0);
  }

  function cartHasPersonalizacion() {
    return cart.some(item => item.options && Object.keys(item.options).length > 0);
  }

  function getRegionFromCP(cp) {
    if (!cp) return 'peninsula';
    const prefix = parseInt(String(cp).trim().slice(0, 2), 10);
    if (isNaN(prefix)) return 'peninsula';
    if (prefix === 35 || prefix === 38) return 'canarias';
    if (prefix === 7 || prefix === 51 || prefix === 52) return 'baleares_ceuta_melilla';
    return 'peninsula';
  }

  function getCurrentRegion() {
    const savedAddress = JSON.parse(localStorage.getItem('mamemi_address') || '{}');
    return getRegionFromCP(savedAddress.cp);
  }

  function getShippingLabel(mode, region) {
    if (region === 'canarias') return 'Envío a Canarias';
    if (region === 'baleares_ceuta_melilla') return 'Envío a Baleares / Ceuta / Melilla';
    return mode === 'correos' ? 'Recogida en Oficina de Correos' : 'Envío a domicilio';
  }

  function getShipping(subtotal) {
    if (deliveryMode === 'tienda') return 0;
    const region = getCurrentRegion();
    if (region === 'peninsula' && subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
    if (region === 'peninsula') {
      return deliveryMode === 'correos' ? SHIPPING_RATES.correos.peninsula : SHIPPING_RATES.domicilio.peninsula;
    }
    // Baleares/Ceuta/Melilla y Canarias: tarifa única, sin opción de elegir método
    return SHIPPING_RATES.domicilio[region];
  }

  function cartTotal() {
    const subtotal = cartSubtotal();
    if (deliveryMode === 'tienda') return subtotal;
    return subtotal + getShipping(subtotal);
  }

  function cartCount() {
    return cart.reduce((sum, i) => sum + i.qty, 0);
  }

  function getEstimatedDelivery() {
    const totalQty = cartCount();
    // Se considera personalizado cualquier producto con nombre, dedicatoria o animal/raza a grabar
    const hasPersonalizacion = cart.some(item => item.options && (item.options['Nombre'] || item.options['Dedicatoria'] || item.options['Animal o raza']));
    if (totalQty > 20) return '15-20 días laborables';
    if (hasPersonalizacion || totalQty > 10) return '7-10 días laborables';
    return '3-5 días laborables en piezas sin personalizar';
  }

  // Convierte los símbolos que el navegador entendería como código (& < > " ') en texto seguro.
  // Se usa SOLO al pintar en pantalla; el resumen del pedido (email) es texto plano y no se toca.
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function updateCartBadge() {
    const count = cartCount();
    document.querySelectorAll('.cart-badge').forEach(b => {
      b.textContent = count;
      b.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  function showCartWarning(texto) {
    let notif = document.getElementById('cart-notif');
    if (!notif) {
      notif = document.createElement('div');
      notif.id = 'cart-notif';
      document.body.appendChild(notif);
    }
    notif.textContent = '⚠ ' + texto;
    notif.classList.add('show');
    clearTimeout(notif._t);
    notif._t = setTimeout(() => notif.classList.remove('show'), 3500);
  }

  function showCartNotification(name) {
    let notif = document.getElementById('cart-notif');
    if (!notif) {
      notif = document.createElement('div');
      notif.id = 'cart-notif';
      document.body.appendChild(notif);
    }
    notif.textContent = '✓ ' + name + ' añadido al carrito';
    notif.classList.add('show');
    clearTimeout(notif._t);
    notif._t = setTimeout(() => notif.classList.remove('show'), 2500);
  }

  // ── Dirección de envío (modo "domicilio" o "correos") ──
  function getAddrVal(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function getShippingAddress() {
    return {
      nombre:    getAddrVal('addr-nombre'),
      calle:     getAddrVal('addr-calle'),
      numero:    getAddrVal('addr-numero'),
      bloque:    getAddrVal('addr-bloque'),
      puerta:    getAddrVal('addr-puerta'),
      cp:        getAddrVal('addr-cp'),
      poblacion: getAddrVal('addr-poblacion'),
      ciudad:    getAddrVal('addr-ciudad'),
      telefono:  getAddrVal('addr-telefono'),
      email:     getAddrVal('addr-email'),
      otros:     getAddrVal('addr-otros'),
    };
  }

  function validateShippingAddress() {
    const required = {
      'addr-nombre':    'Nombre y apellidos',
      'addr-calle':     'Calle / Avenida',
      'addr-numero':    'Número',
      'addr-cp':        'Código postal',
      'addr-poblacion': 'Población',
      'addr-ciudad':    'Provincia',
      'addr-telefono':  'Teléfono',
      'addr-email':     'Email de contacto',
    };
    const missing = [];
    Object.entries(required).forEach(([id, label]) => {
      const el = document.getElementById(id);
      if (!el || !el.value.trim()) {
        missing.push(label);
        if (el) el.style.borderColor = '#e74c3c';
      } else {
        if (el) el.style.borderColor = '#d4a96a';
      }
    });
    return missing;
  }

  function validateSavedAddress(addr) {
    const required = {
      nombre:    'Nombre y apellidos',
      calle:     'Calle / Avenida',
      numero:    'Número',
      cp:        'Código postal',
      poblacion: 'Población',
      ciudad:    'Provincia',
      telefono:  'Teléfono',
      email:     'Email de contacto',
    };
    const missing = [];
    Object.entries(required).forEach(([key, label]) => {
      if (!addr[key] || !addr[key].trim()) missing.push(label);
    });
    return missing;
  }

  // ── Datos de contacto (modo "tienda" · recogida en el taller) ──
  function getContactVal(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function getContactData() {
    return {
      nombre:    getContactVal('contact-nombre'),
      apellidos: getContactVal('contact-apellidos'),
      telefono:  getContactVal('contact-telefono'),
      email:     getContactVal('contact-email'),
    };
  }

  function validateContactData() {
    const required = {
      'contact-nombre':    'Nombre',
      'contact-apellidos': 'Apellidos',
      'contact-telefono':  'Teléfono',
      'contact-email':     'Email de contacto',
    };
    const missing = [];
    Object.entries(required).forEach(([id, label]) => {
      const el = document.getElementById(id);
      if (!el || !el.value.trim()) {
        missing.push(label);
        if (el) el.style.borderColor = '#e74c3c';
      } else {
        if (el) el.style.borderColor = '#d4a96a';
      }
    });
    return missing;
  }

  function validateSavedContact(contact) {
    const required = {
      nombre:    'Nombre',
      apellidos: 'Apellidos',
      telefono:  'Teléfono',
      email:     'Email de contacto',
    };
    const missing = [];
    Object.entries(required).forEach(([key, label]) => {
      if (!contact[key] || !contact[key].trim()) missing.push(label);
    });
    return missing;
  }

  function buildOrderSummary(customer) {
    const subtotal = cartSubtotal();
    const shipping = getShipping(subtotal);
    const total = cartTotal();
    const weight = cartWeightGrams();
    const personalizado = cartHasPersonalizacion();
    const region = getCurrentRegion();

    const modeLabel = deliveryMode === 'tienda'
      ? 'Recogida en tienda'
      : getShippingLabel(deliveryMode, region);

    let text = `🛍️ NUEVO PEDIDO MAMEMI MADERA\n`;
    text += `Referencia: ${orderRef}\n`;
    text += `Modo de entrega: ${modeLabel}\n`;
    text += `────────────────────────\n`;
    text += `PRODUCTOS:\n`;
    cart.forEach(item => {
      text += `• ${item.qty}x ${item.name} — ${(item.price * item.qty).toFixed(2)} €\n`;
      if (item.options) {
        Object.entries(item.options).forEach(([k, v]) => { text += `   · ${k}: ${v}\n`; });
      }
    });
    text += `────────────────────────\n`;
    if (deliveryMode === 'tienda') {
      text += `Producto (IVA incluido): ${cartGross().toFixed(2)} €\n`;
      if (cartPackDiscount() > 0) text += `Descuento pack (-${Math.round(PACK_DISCOUNT * 100)}%): -${cartPackDiscount().toFixed(2)} €\n`;
      text += `Recogida en: Estudi | Caldes d'Estrac (Barcelona)\n`;
      text += `────────────────────────\n`;
      text += `DATOS DE CONTACTO:\n`;
      text += `${customer.nombre} ${customer.apellidos}\n`;
      text += `Tel: ${customer.telefono}\n`;
      text += `Email: ${customer.email}\n`;
    } else {
      text += `Producto (IVA incluido): ${cartGross().toFixed(2)} €\n`;
      if (cartPackDiscount() > 0) text += `Descuento pack (-${Math.round(PACK_DISCOUNT * 100)}%): -${cartPackDiscount().toFixed(2)} €\n`;
      text += `Peso total del pedido: ${weight} g\n`;
      text += `Envío (${modeLabel}): ${shipping === 0 ? 'GRATIS' : shipping.toFixed(2) + ' €'}\n`;
      text += `────────────────────────\n`;
      text += `DIRECCIÓN DE ENVÍO:\n`;
      text += `${customer.nombre}\n`;
      text += `${customer.calle}, ${customer.numero}`;
      if (customer.bloque) text += ` · Bloque: ${customer.bloque}`;
      if (customer.puerta) text += ` · Puerta: ${customer.puerta}`;
      text += `\n${customer.cp} ${customer.poblacion}, ${customer.ciudad}\n`;
      text += `Tel: ${customer.telefono}\n`;
      if (customer.email) text += `Email: ${customer.email}\n`;
      if (customer.otros) text += `Indicaciones: ${customer.otros}\n`;
    }
    text += `────────────────────────\n`;
    text += `TOTAL: ${total.toFixed(2)} €\n`;
    text += `────────────────────────\n`;
    text += personalizado
      ? `✦ Pedido CON personalización.\n`
      : `✦ Pedido SIN personalización.\n`;
    return text;
  }

  window.goToStep = function(step) {
    currentStep = step;
    renderStep();
  };

  window.checkout = async function() {
    if (cart.length === 0) return;

    let customer;
    if (needsAddress(deliveryMode)) {
      customer = JSON.parse(localStorage.getItem('mamemi_address') || '{}');
      const missing = validateSavedAddress(customer);
      if (missing.length > 0) {
        currentStep = 2;
        renderStep();
        alert('Por favor completa la dirección de envío:\n\n• ' + missing.join('\n• '));
        return;
      }
    } else {
      customer = JSON.parse(localStorage.getItem('mamemi_contact') || '{}');
      const missing = validateSavedContact(customer);
      if (missing.length > 0) {
        currentStep = 2;
        renderStep();
        alert('Por favor completa tus datos de contacto:\n\n• ' + missing.join('\n• '));
        return;
      }
    }

    const summary = buildOrderSummary(customer);
    const subtotal = cartSubtotal();
    const shipping = getShipping(subtotal);
    const finalTotalCentimos = Math.round((subtotal + shipping) * 100);

    const payBtn = document.querySelector('.cart-pay-btn');
    const textoOriginalBoton = payBtn ? payBtn.innerHTML : '';
    if (payBtn) {
        payBtn.innerText = "⏳ Enviando pedido y conectando con el banco...";
        payBtn.style.opacity = '0.7';
        payBtn.style.cursor = 'wait';
        payBtn.disabled = true;
    }

    const redsysOrder = Date.now().toString().slice(-12);

    try {
        const emailCliente = customer.email || "";

        const respuesta = await fetch('/api/generar-firma', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                importe: finalTotalCentimos,
                pedido: redsysOrder,
                referencia: orderRef,
                emailCliente: emailCliente,
                resumen: summary
            })
        });

        if (!respuesta.ok) {
            const textoError = await respuesta.text();
            throw new Error(textoError);
        }
        const datosFirma = await respuesta.json();

        if (datosFirma.error) {
            throw new Error(datosFirma.error);
        }

        const form = document.createElement('form');
        form.method = 'POST';
        form.action = 'https://sis.redsys.es/sis/realizarPago';
        const addInput = (name, value) => {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = name;
            input.value = value;
            form.appendChild(input);
        };

        addInput('Ds_MerchantParameters', datosFirma.Ds_MerchantParameters);
        addInput('Ds_SignatureVersion', datosFirma.Ds_SignatureVersion || 'HMAC_SHA256_V1');
        addInput('Ds_Signature', datosFirma.Ds_Signature);

        document.body.appendChild(form);
        form.submit();

    } catch (error) {
        console.error("Error al procesar el pago:", error);
        alert("Hubo un problema de conexión con la pasarela segura. Por favor, inténtelo de nuevo.");

        if (payBtn) {
            payBtn.innerHTML = textoOriginalBoton;
            payBtn.style.opacity = '1';
            payBtn.style.cursor = 'pointer';
            payBtn.disabled = false;
        }
    }
  };

  function renderStep() {
    const panel = document.getElementById('cart-panel');
    if (!panel) return;
    const body = panel.querySelector('.cart-body');
    if (!body) return;
    if (cart.length === 0) currentStep = 1;
    panel.querySelectorAll('.step-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i + 1 === currentStep);
      dot.classList.toggle('done', i + 1 < currentStep);
    });
    switch(currentStep) {
      case 1: renderStep1(body); break;
      case 2: renderStep2(body); break;
      case 3: renderStep3(body); break;
    }
  }

  function renderStep1(body) {
    const subtotal = cartSubtotal();
    const shipping = getShipping(subtotal);
    const total = cartTotal();
    const region = getCurrentRegion();

    if (cart.length === 0) {
      body.innerHTML = `
        <div class="cart-empty">
          <span>🛒</span>
          <p>Tu carrito está vacío</p>
          <p class="cart-empty-sub">¡Añade algo bonito!</p>
        </div>`;
      return;
    }

    let itemsHtml = '';
    cart.forEach((item, i) => {
      const optStr = item.options ? Object.entries(item.options).map(([k,v]) => `<span>${esc(k)}: ${esc(v)}</span>`).join('') : '';
      itemsHtml += `
        <div class="cart-item">
          <div class="cart-item-info">
            <p class="cart-item-name">${esc(item.name)}</p>
            ${optStr ? `<div class="cart-item-opts">${optStr}</div>` : ''}
            <p class="cart-item-price">${item.price.toFixed(2)} € / u${limiteDe(item.id) !== undefined && limiteDe(item.id) > 0 && limiteDe(item.id) <= 5 ? ' · <span class="cart-item-stock">Últimas ' + limiteDe(item.id) + ' unidades</span>' : ''}</p>
          </div>
          <div class="cart-item-controls">
            <button onclick="updateQty(${i}, ${item.qty - 1})">−</button>
            <span>${item.qty}</span>
            <button onclick="updateQty(${i}, ${item.qty + 1})"${limiteDe(item.id) !== undefined && unidadesEnCarrito(item.id) >= limiteDe(item.id) ? ' disabled title="No quedan más unidades"' : ''}>+</button>
            <button class="cart-remove" onclick="removeFromCart(${i})">✕</button>
          </div>
          <p class="cart-item-subtotal">${(item.price * item.qty).toFixed(2)} €</p>
        </div>`;
    });

    let noteHtml = '';
    if (deliveryMode === 'tienda') {
      noteHtml = `✨ Tu pedido incluirá un envoltorio bonito listo para regalo.<br>📍 <a href="https://maps.app.goo.gl/W1SzAuzFyPJjTitc8" target="_blank" style="color:#6a9e8a;font-weight:700;">Estudi | Caldes d'Estrac (Barcelona)</a>`;
    } else {
      noteHtml = `✨ Envoltorio mimado para entregar como regalo`;
      if (region === 'peninsula') {
        const pct = Math.min(100, Math.round(subtotal / FREE_SHIPPING_THRESHOLD * 100));
        if (shipping === 0) {
          noteHtml += `<div style="margin:0.6rem 0 0.2rem;padding:0.55rem 0.7rem;border-radius:10px;background:#e3efe6;border:1px solid #6a9e8a;font-size:0.8rem;font-weight:700;color:#2f5d4a;">🎉 ¡Envío gratis conseguido!</div>`;
        } else {
          const remainingEur = FREE_SHIPPING_THRESHOLD - subtotal;
          noteHtml += `<div style="margin:0.6rem 0 0.2rem;padding:0.55rem 0.7rem;border-radius:10px;background:#fff;border:1px solid #6a9e8a;font-size:0.8rem;font-weight:600;color:#2f5d4a;">🚚 Envío gratis desde ${FREE_SHIPPING_THRESHOLD} € · te faltan solo <strong>${remainingEur.toFixed(2)} €</strong><div style="height:6px;border-radius:4px;background:#e3efe6;margin-top:0.45rem;overflow:hidden;"><div style="width:${pct}%;height:100%;background:#6a9e8a;"></div></div></div>`;
        }
        noteHtml += `<br><span style="font-size:0.68rem;opacity:0.8;">💡 Recuerda: en recogida en tienda no se cobran gastos de envío</span>`;
      } else {
        noteHtml += `<br><span style="font-size:0.68rem;opacity:0.8;">✦ El envío gratis solo aplica a envíos dentro de la Península</span>`;
      }
    }
    if (deliveryMode === 'tienda') {
      noteHtml += `<br><span style="font-size:0.68rem;opacity:0.8;">📦 Plazo estimado para recoger tu pedido: <strong>${getEstimatedDelivery()}</strong> · Te avisaré por WhatsApp/email cuando esté listo</span>`;
    } else {
      noteHtml += `<br><span style="font-size:0.68rem;opacity:0.8;">📦 Plazo de envío estimado: <strong>${getEstimatedDelivery()}</strong> · Todos los envíos son certificados con seguimiento (puede ampliarse en fechas de alta demanda)</span>`;
    }

    body.innerHTML = `
      <div class="delivery-selector">
        <button class="delivery-btn ${deliveryMode === 'domicilio' ? 'active' : ''}" onclick="setDeliveryMode('domicilio')">
          <span class="delivery-icon">🚚</span>
          Envío a domicilio
        </button>
        ${region === 'peninsula' ? `
        <button class="delivery-btn ${deliveryMode === 'correos' ? 'active' : ''}" onclick="setDeliveryMode('correos')">
          <span class="delivery-icon">🏤</span>
          Recogida en Correos
        </button>` : ''}
        <button class="delivery-btn ${deliveryMode === 'tienda' ? 'active' : ''}" onclick="setDeliveryMode('tienda')">
          <span class="delivery-icon">🤝</span>
          Recogida en tienda
        </button>
      </div>
      <div class="cart-items-list">${itemsHtml}</div>
      <div class="cart-step-footer">
        <div class="cart-totals">
          <div class="cart-total-row"><span>Producto (IVA incluido)</span><span>${cartGross().toFixed(2)} €</span></div>
          ${cartPackDiscount() > 0 ? `<div class="cart-total-row"><span>Descuento pack (−${Math.round(PACK_DISCOUNT * 100)}%)</span><span>−${cartPackDiscount().toFixed(2)} €</span></div>` : ''}
          ${deliveryMode === 'tienda'
            ? `<div class="cart-total-row"><span>Recogida en tienda</span><span>Sin gastos de envío</span></div>`
            : `<div class="cart-total-row"><span>${shipping === 0 ? 'Envío' : getShippingLabel(deliveryMode, region)} <a href="${ENVIOS_INFO_URL}" style="color:#6a9e8a;font-weight:700;text-decoration:none;">ℹ️</a></span><span>${shipping === 0 ? '¡Gratis! 🎉' : shipping.toFixed(2) + ' €'}</span></div>`
          }
          <div class="cart-total-row final"><span>Total</span><span>${total.toFixed(2)} €</span></div>
        </div>
        <p class="cart-note">${noteHtml}</p>
        <button class="cart-next-btn" onclick="goToStep(2)">
          ${deliveryMode === 'tienda' ? 'Tus datos de contacto →' : 'Dirección de envío →'}
        </button>
      </div>`;
  }

  function renderStep2(body) {
    if (deliveryMode === 'tienda') {
      renderStep2Contact(body);
    } else {
      renderStep2Address(body);
    }
  }

  function renderStep2Address(body) {
    const saved = JSON.parse(localStorage.getItem('mamemi_address') || '{}');
    const v = (key, placeholder) => `value="${esc(saved[key])}" placeholder="${placeholder}"`;
    const isCorreos = deliveryMode === 'correos';

    body.innerHTML = `
      <div class="cart-step-header">
        <button class="cart-back-step" onclick="goToStep(1)">← Volver al carrito</button>
        <p class="cart-step-title">${isCorreos ? '🏤 Datos para la recogida en Correos' : '📦 Dirección de envío'}</p>
        <p class="cart-step-sub">* Campos obligatorios</p>
        ${isCorreos
          ? `<p class="cart-step-sub">✦ Te asignaré la Oficina de Correos más cercana a esta dirección — si prefieres una en concreto, indícalo en "Otras indicaciones"</p>`
          : `<p class="cart-step-sub">✦ El envío gratis a partir de ${FREE_SHIPPING_THRESHOLD}€ aplica solo a envíos dentro de la España peninsular</p>`
        }
      </div>
      <div class="cart-addr-form">
        <input id="addr-nombre" class="addr-input" type="text" ${v('nombre','* Nombre y apellidos')}>
        <div class="addr-row-3">
          <input id="addr-calle" class="addr-input" type="text" ${v('calle','* Calle / Avda. / Pasaje')} style="margin:0;">
          <input id="addr-numero" class="addr-input" type="text" ${v('numero','* Nº')} style="margin:0;">
          <input id="addr-bloque" class="addr-input" type="text" ${v('bloque','Bloque')} style="margin:0;">
        </div>
        <div class="addr-row" style="margin-top:0.4rem;">
          <input id="addr-puerta" class="addr-input" type="text" ${v('puerta','Puerta')} style="margin:0;">
          <input id="addr-cp" class="addr-input" type="text" ${v('cp','* C.P.')} style="margin:0;">
        </div>
        <div class="addr-row" style="margin-top:0.4rem;">
          <input id="addr-poblacion" class="addr-input" type="text" ${v('poblacion','* Población')} style="margin:0;">
          <input id="addr-ciudad" class="addr-input" type="text" ${v('ciudad','* Provincia')} style="margin:0;">
        </div>
        <input id="addr-telefono" class="addr-input" type="tel" ${v('telefono','* Teléfono de contacto')} style="margin-top:0.4rem;">
        <input id="addr-email" class="addr-input" type="email" ${v('email','* Email de contacto')} style="margin-top:0.4rem;">
        <input id="addr-otros" class="addr-input" type="text" ${v('otros', isCorreos ? 'Oficina de Correos preferida, u otras indicaciones' : 'Otras indicaciones (timbre, piso, horario...)')} style="margin-top:0.4rem;">
      </div>
      <div class="cart-step-footer">
        <button class="cart-next-btn" onclick="saveAddressAndContinue()">Revisar pedido →</button>
      </div>`;
  }

  function renderStep2Contact(body) {
    const saved = JSON.parse(localStorage.getItem('mamemi_contact') || '{}');
    const v = (key, placeholder) => `value="${esc(saved[key])}" placeholder="${placeholder}"`;

    body.innerHTML = `
      <div class="cart-step-header">
        <button class="cart-back-step" onclick="goToStep(1)">← Volver al carrito</button>
        <p class="cart-step-title">🤝 Tus datos de contacto</p>
        <p class="cart-step-sub">Para poder avisarte cuando tenga tu pedido listo, necesito estos datos:</p>
        <p class="cart-step-sub">* Campos obligatorios</p>
      </div>
      <div class="cart-addr-form">
        <div class="addr-row">
          <input id="contact-nombre" class="addr-input" type="text" ${v('nombre','* Nombre')} style="margin:0;">
          <input id="contact-apellidos" class="addr-input" type="text" ${v('apellidos','* Apellidos')} style="margin:0;">
        </div>
        <input id="contact-telefono" class="addr-input" type="tel" ${v('telefono','* Teléfono de contacto')} style="margin-top:0.4rem;">
        <input id="contact-email" class="addr-input" type="email" ${v('email','* Email de contacto')} style="margin-top:0.4rem;">
      </div>
      <div class="cart-step-footer">
        <button class="cart-next-btn" onclick="saveContactAndContinue()">Revisar pedido →</button>
      </div>`;
  }

  window.saveAddressAndContinue = function() {
    const missing = validateShippingAddress();
    if (missing.length > 0) {
      alert('Por favor rellena los siguientes campos:\n\n• ' + missing.join('\n• '));
      return;
    }
    const addr = getShippingAddress();
    localStorage.setItem('mamemi_address', JSON.stringify(addr));
    // si tras guardar la dirección resulta que la región ya no admite "correos", pasamos a domicilio
    if (deliveryMode === 'correos' && getCurrentRegion() !== 'peninsula') {
      deliveryMode = 'domicilio';
      localStorage.setItem('mamemi_delivery', deliveryMode);
    }
    currentStep = 3;
    renderStep();
  };

  window.saveContactAndContinue = function() {
    const missing = validateContactData();
    if (missing.length > 0) {
      alert('Por favor rellena los siguientes campos:\n\n• ' + missing.join('\n• '));
      return;
    }
    const contact = getContactData();
    localStorage.setItem('mamemi_contact', JSON.stringify(contact));
    currentStep = 3;
    renderStep();
  };

  function renderStep3(body) {
    const subtotal = cartSubtotal();
    const shipping = getShipping(subtotal);
    const total = cartTotal();
    const region = getCurrentRegion();
    const addr = needsAddress(deliveryMode)
      ? JSON.parse(localStorage.getItem('mamemi_address') || '{}')
      : {};
    const contact = deliveryMode === 'tienda'
      ? JSON.parse(localStorage.getItem('mamemi_contact') || '{}')
      : {};

    let itemsSummary = cart.map(item => {
      const opts = item.options ? Object.entries(item.options).map(([k,v]) => `${esc(k)}: ${esc(v)}`).join(' · ') : '';
      return `<div class="summary-item"><span>${item.qty}x ${esc(item.name)}${opts ? '<br><small style="color:#8b5e3c;">' + opts + '</small>' : ''}</span><span>${(item.price * item.qty).toFixed(2)} €</span></div>`;
    }).join('');

    let addrSummary = '';
    if (needsAddress(deliveryMode) && addr.nombre) {
      const heading = deliveryMode === 'correos' ? '🏤 Recogida en Oficina de Correos' : '📦 Dirección de envío';
      addrSummary = `
        <div class="summary-block">
          <p class="summary-label">${heading} <button class="edit-link" onclick="goToStep(2)">Editar</button></p>
          <p>${esc(addr.nombre)}<br>${esc(addr.calle)} ${esc(addr.numero)}${addr.bloque ? ', Bl. ' + esc(addr.bloque) : ''}${addr.puerta ? ', Pta. ' + esc(addr.puerta) : ''}<br>${esc(addr.cp)} ${esc(addr.poblacion)}, ${esc(addr.ciudad)}<br>Tel: ${esc(addr.telefono)}${addr.email ? '<br>' + esc(addr.email) : ''}${addr.otros ? '<br><em>' + esc(addr.otros) + '</em>' : ''}</p>
        </div>`;
    } else if (deliveryMode === 'tienda') {
      addrSummary = `
        <div class="summary-block">
          <p class="summary-label">🏪 Recogida en tienda <button class="edit-link" onclick="goToStep(2)">Editar</button></p>
          <p><a href="https://maps.app.goo.gl/W1SzAuzFyPJjTitc8" target="_blank" style="color:#6a9e8a;font-weight:700;">Estudi | Caldes d'Estrac (Barcelona)</a></p>
          <p style="margin-top:0.4rem;">${esc(contact.nombre)} ${esc(contact.apellidos)}<br>Tel: ${esc(contact.telefono)}${contact.email ? '<br>' + esc(contact.email) : ''}</p>
        </div>`;
    }

    body.innerHTML = `
      <div class="cart-step-header">
        <button class="cart-back-step" onclick="goToStep(2)">← Volver</button>
        <p class="cart-step-title">✦ Resumen del pedido</p>
        <p class="cart-ref-line">Ref. ${orderRef}</p>
        <p class="cart-ref-line">📦 Plazo de envío estimado: <strong>${getEstimatedDelivery()}</strong></p>
      </div>
      <div class="summary-items">${itemsSummary}</div>
      ${addrSummary}
      <div class="cart-totals" style="padding:0.8rem 1.5rem;border-top:1px dashed #f5e9d6;">
        <div class="cart-total-row"><span>Producto (IVA incluido)</span><span>${cartGross().toFixed(2)} €</span></div>
          ${cartPackDiscount() > 0 ? `<div class="cart-total-row"><span>Descuento pack (−${Math.round(PACK_DISCOUNT * 100)}%)</span><span>−${cartPackDiscount().toFixed(2)} €</span></div>` : ''}
        ${deliveryMode === 'tienda'
          ? `<div class="cart-total-row"><span>Recogida en tienda</span><span>Sin gastos de envío</span></div>`
          : `<div class="cart-total-row"><span>${shipping === 0 ? 'Envío' : getShippingLabel(deliveryMode, region)} <a href="${ENVIOS_INFO_URL}" style="color:#6a9e8a;font-weight:700;text-decoration:none;">ℹ️</a></span><span>${shipping === 0 ? '¡Gratis! 🎉' : shipping.toFixed(2) + ' €'}</span></div>`
        }
        <div class="cart-total-row final"><span>Total</span><span>${total.toFixed(2)} €</span></div>
      </div>
      <div class="cart-step-footer">
        <p style="font-size:0.72rem;color:#6b4c2a;text-align:center;margin-bottom:0.6rem;">Al pulsar "Pagar" recibirás el pedido por email automáticamente y accederás a la pasarela segura del banco</p>
        <button class="cart-pay-btn" onclick="checkout()">
          🔒 Pagar ahora — ${total.toFixed(2)} €
        </button>
        <div class="cart-pay-sub">
          <p>Pago 100% seguro · Tus datos bancarios solo los gestiona Redsys</p>
          <div class="cart-pay-methods">
            <span>💳 Tarjeta</span><span>Bizum</span><span>🔒 Redsys</span>
          </div>
        </div>
      </div>`;
  }

  window.toggleCart = function() {
    const panel = document.getElementById('cart-panel');
    const overlay = document.getElementById('cart-overlay');
    if (!panel) return;
    const open = panel.classList.toggle('open');
    overlay.classList.toggle('open', open);
    if (open) renderStep();
  };

  window.closeCart = function() {
    document.getElementById('cart-panel')?.classList.remove('open');
    document.getElementById('cart-overlay')?.classList.remove('open');
  };

  function injectCartUI() {
    const style = document.createElement('style');
    style.textContent = `
      .cart-btn { background:#6a9e8a;color:#fff;border:none;outline:none;border-radius:30px;padding:0.5rem 1.2rem;font-family:'Nunito',sans-serif;font-size:0.78rem;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:0.4rem;transition:background 0.25s;letter-spacing:0.08em;text-transform:uppercase;position:relative;box-shadow:none; }
      .cart-btn:hover { background:#4d8a72; }
      .cart-btn:focus { outline:none;box-shadow:none; }
      .cart-badge { background:#e74c3c;color:#fff;border-radius:50%;width:20px;height:20px;font-size:0.72rem;font-weight:700;display:none;align-items:center;justify-content:center; }
      .cart-overlay { display:none;position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:950;backdrop-filter:blur(3px); }
      .cart-overlay.open { display:block; }
      #cart-panel { position:fixed;right:-420px;top:0;bottom:0;width:min(420px,100vw);background:#fff;z-index:1000;box-shadow:-4px 0 30px rgba(90,58,26,0.15);display:flex;flex-direction:column;transition:right 0.35s ease;font-family:'Nunito',sans-serif; }
      #cart-panel.open { right:0; }
      .cart-header { padding:1rem 1.5rem;border-bottom:1.5px solid #f5e9d6;display:flex;align-items:center;justify-content:space-between;background:#fdf8f0;flex-shrink:0; }
      .cart-header h2 { font-family:'Playfair Display',serif;font-size:1.1rem;color:#5a3a1a; }
      .cart-close { background:none;border:none;font-size:1.5rem;cursor:pointer;color:#6b4c2a;padding:0.2rem 0.5rem;border-radius:6px; }
      .cart-close:hover { background:#f5e9d6; }
      .cart-steps { display:flex;align-items:center;justify-content:center;gap:0.4rem;padding:0.6rem 1.5rem;background:#f9f2e4;border-bottom:1.5px solid #f5e9d6;flex-shrink:0; }
      .step-dot { width:28px;height:28px;border-radius:50%;border:2px solid #d4a96a;display:flex;align-items:center;justify-content:center;font-size:0.72rem;font-weight:700;color:#d4a96a;transition:all 0.2s; }
      .step-dot.active { background:#8b5e3c;border-color:#8b5e3c;color:#fff; }
      .step-dot.done { background:#6a9e8a;border-color:#6a9e8a;color:#fff; }
      .step-line { width:24px;height:2px;background:#f5e9d6; }
      .step-label { font-size:0.62rem;color:#6b4c2a;text-align:center;margin-top:0.2rem; }
      .cart-body { flex:1;overflow-y:auto;display:flex;flex-direction:column; }
      .delivery-selector { display:flex;gap:0.5rem;padding:0.8rem 1.5rem;background:#f9f2e4;flex-shrink:0; }
      .delivery-btn { flex:1;padding:0.5rem 0.5rem;border:1.5px solid #f5e9d6;border-radius:10px;background:#fff;font-family:'Nunito',sans-serif;font-size:0.7rem;font-weight:700;cursor:pointer;text-align:center;color:#6b4c2a;transition:all 0.2s;line-height:1.4; }
      .delivery-btn:hover { border-color:#d4a96a; }
      .delivery-btn.active { background:#8b5e3c;color:#fff;border-color:#8b5e3c; }
      .delivery-icon { font-size:1rem;display:block;margin-bottom:0.2rem; }
      .cart-items-list { padding:0.8rem 1.5rem;flex:1; }
      .cart-item { display:grid;grid-template-columns:1fr auto auto;gap:0.5rem;align-items:start;padding:0.8rem 0;border-bottom:1px dashed #f5e9d6; }
      .cart-item:last-child { border-bottom:none; }
      .cart-item-name { font-size:0.85rem;font-weight:700;color:#3a2510;margin-bottom:0.2rem; }
      .cart-item-opts { display:flex;flex-wrap:wrap;gap:0.3rem;margin-bottom:0.2rem; }
      .cart-item-opts span { font-size:0.7rem;background:#e0ede8;color:#2d6a4f;padding:0.15rem 0.5rem;border-radius:10px; }
      .cart-item-price { font-size:0.75rem;color:#6b4c2a;font-weight:300; }
      .cart-item-controls { display:flex;align-items:center;gap:0.3rem; }
      .cart-item-controls button { background:#f5e9d6;border:none;border-radius:6px;width:26px;height:26px;font-size:0.9rem;cursor:pointer;font-weight:700;color:#5a3a1a; }
      .cart-item-controls button:hover { background:#d4a96a;color:#fff; }
      .cart-item-controls button:disabled { opacity:0.35;cursor:not-allowed;background:#f5e9d6;color:#5a3a1a; }
      .cart-item-stock { color:#b5651d;font-weight:700; }
      .cart-item-controls span { font-size:0.85rem;font-weight:700;min-width:20px;text-align:center; }
      .cart-remove { color:#e74c3c !important; }
      .cart-item-subtotal { font-size:0.88rem;font-weight:700;color:#8b5e3c;text-align:right;white-space:nowrap; }
      .cart-step-footer { padding:1rem 1.5rem;border-top:1.5px solid #f5e9d6;background:#fdf8f0;flex-shrink:0; }
      .cart-totals { margin-bottom:0.6rem; }
      .cart-total-row { display:flex;justify-content:space-between;font-size:0.82rem;color:#6b4c2a;padding:0.18rem 0; }
      .cart-total-row.final { font-size:1rem;font-weight:700;color:#5a3a1a;border-top:1px solid #f5e9d6;padding-top:0.5rem;margin-top:0.2rem; }
      .cart-note { font-size:0.72rem;font-style:italic;margin-bottom:0.7rem;text-align:center;color:#6b4c2a; }
      .cart-next-btn { display:block;width:100%;padding:0.85rem;background:#8b5e3c;color:#fff;border:none;border-radius:30px;font-family:'Nunito',sans-serif;font-size:0.85rem;font-weight:700;cursor:pointer;letter-spacing:0.06em;text-transform:uppercase;transition:background 0.25s;margin-bottom:0.4rem; }
      .cart-next-btn:hover { background:#6a9e8a; }
      .cart-step-header { padding:0.8rem 1.5rem;border-bottom:1px solid #f5e9d6;background:#fdf8f0;flex-shrink:0; }
      .cart-back-step { background:none;border:none;color:#6a9e8a;font-family:'Nunito',sans-serif;font-size:0.78rem;font-weight:700;cursor:pointer;padding:0;margin-bottom:0.3rem; }
      .cart-step-title { font-family:'Playfair Display',serif;font-size:1rem;color:#5a3a1a;font-weight:600; }
      .cart-step-sub { font-size:0.7rem;color:#6b4c2a;margin-top:0.2rem; }
      .cart-addr-form { padding:0.8rem 1.5rem;flex:1; }
      .addr-input { width:100%;padding:0.45rem 0.6rem;border-radius:7px;border:1.5px solid #d4a96a;font-family:'Nunito',sans-serif;font-size:0.8rem;color:#3a2510;margin-bottom:0.4rem;box-sizing:border-box;background:#fff;outline:none; }
      .addr-input:focus { border-color:#6a9e8a; }
      .addr-row { display:grid;grid-template-columns:1fr 1fr;gap:0.4rem; }
      .addr-row-3 { display:grid;grid-template-columns:2fr 1fr 1fr;gap:0.4rem; }
      .cart-ref-line { font-size:0.7rem;color:#8b5e3c;font-style:italic;margin-top:0.1rem; }
      .summary-items { padding:0.8rem 1.5rem;flex:1; }
      .summary-item { display:flex;justify-content:space-between;align-items:start;padding:0.5rem 0;border-bottom:1px dashed #f5e9d6;font-size:0.82rem;color:#3a2510;gap:0.5rem; }
      .summary-item:last-child { border-bottom:none; }
      .summary-block { margin:0.6rem 1.5rem;background:#f0f7f4;border-radius:10px;padding:0.7rem 0.9rem; }
      .summary-label { font-size:0.7rem;font-weight:700;color:#5a3a1a;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:0.4rem;display:flex;align-items:center;gap:0.5rem; }
      .edit-link { background:none;border:none;color:#6a9e8a;font-size:0.7rem;font-weight:700;cursor:pointer;font-family:'Nunito',sans-serif;text-decoration:underline; }
      .summary-block p { font-size:0.8rem;color:#6b4c2a;line-height:1.6; }
      .cart-pay-btn { display:block;width:100%;padding:0.85rem;background:#8b5e3c;color:#fff;border:none;border-radius:30px;font-family:'Nunito',sans-serif;font-size:0.85rem;font-weight:700;cursor:pointer;letter-spacing:0.06em;text-transform:uppercase;transition:background 0.25s;margin-bottom:0.5rem; }
      .cart-pay-btn:hover:not([disabled]) { background:#6a9e8a; }
      .cart-pay-sub { font-size:0.7rem;color:#6b4c2a;text-align:center; }
      .cart-pay-methods { display:flex;align-items:center;justify-content:center;gap:0.5rem;margin-top:0.3rem; }
      .cart-pay-methods span { font-size:0.68rem;background:#f5e9d6;padding:0.2rem 0.6rem;border-radius:10px;color:#5a3a1a;font-weight:600; }
      .cart-empty { text-align:center;padding:3rem 1rem;color:#6b4c2a;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center; }
      .cart-empty span { font-size:3rem;display:block;margin-bottom:0.8rem; }
      .cart-empty p { font-size:0.95rem;font-weight:600;margin-bottom:0.3rem; }
      .cart-empty-sub { font-size:0.82rem;font-weight:300 !important; }
      #cart-notif { position:fixed;bottom:6rem;right:1.5rem;z-index:1100;background:#5a3a1a;color:#fff;padding:0.7rem 1.2rem;border-radius:30px;font-family:'Nunito',sans-serif;font-size:0.82rem;font-weight:600;opacity:0;transform:translateY(10px);transition:all 0.3s;pointer-events:none; }
      #cart-notif.show { opacity:1;transform:translateY(0); }
      .btn-add-cart { display:block;width:100%;margin-top:0.6rem;padding:0.65rem 1rem;background:var(--mint-dark,#6a9e8a);color:#fff;border:none;border-radius:30px;font-family:'Nunito',sans-serif;font-size:0.78rem;font-weight:700;cursor:pointer;letter-spacing:0.08em;text-transform:uppercase;transition:background 0.25s; }
      .btn-add-cart:hover { background:var(--wood-dark,#8b5e3c); }
    `;
    document.head.appendChild(style);

    const overlay = document.createElement('div');
    overlay.id = 'cart-overlay';
    overlay.className = 'cart-overlay';
    overlay.onclick = closeCart;
    document.body.appendChild(overlay);

    const panel = document.createElement('div');
    panel.id = 'cart-panel';
    panel.innerHTML = `
      <div class="cart-header">
        <h2>Tu carrito 🛒</h2>
        <button class="cart-close" onclick="closeCart()">✕</button>
      </div>
      <div class="cart-steps">
        <div style="text-align:center;">
          <div class="step-dot active" id="step-dot-1">1</div>
          <div class="step-label">Carrito</div>
        </div>
        <div class="step-line"></div>
        <div style="text-align:center;">
          <div class="step-dot" id="step-dot-2">2</div>
          <div class="step-label">Datos</div>
        </div>
        <div class="step-line"></div>
        <div style="text-align:center;">
          <div class="step-dot" id="step-dot-3">3</div>
          <div class="step-label">Pago</div>
        </div>
      </div>
      <div class="cart-body"></div>`;
    document.body.appendChild(panel);

    updateCartBadge();
  }

  function checkRetryParam() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reintentar') === 'pago' && cart.length > 0) {
        currentStep = 3;
        setTimeout(() => { toggleCart(); }, 400);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { injectCartUI(); checkRetryParam(); });
  } else {
    injectCartUI();
    checkRetryParam();
  }


  // ── Etiquetas «Últimas N unidades» de las páginas, tomadas de STOCK_LIMITE (un solo sitio donde cambiar el número) ──
  function rellenarEtiquetasStock() {
    document.querySelectorAll('[data-stock-label]').forEach(function (el) {
      const n = limiteDe(el.getAttribute('data-stock-label'));
      if (n === undefined) return;
      el.textContent = n === 1 ? 'Última unidad' : 'Últimas ' + n + ' unidades';
    });
    document.querySelectorAll('[data-stock-n]').forEach(function (el) {
      const n = limiteDe(el.getAttribute('data-stock-n'));
      if (n !== undefined) el.textContent = n;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', rellenarEtiquetasStock); else rellenarEtiquetasStock();
})();
