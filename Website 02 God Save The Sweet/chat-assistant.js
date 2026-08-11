/**
 * God Save The Sweet — AI Chat Assistant (Frontend UI only)
 * Backend integration point: replace simulateResponse() with API call
 */
(function () {
  'use strict';

  var BUSINESS_WHATSAPP = window.GSTQuote ? window.GSTQuote.BUSINESS_WHATSAPP : '525554527859';

  /* ── Product catalog (official pricing) ── */
  var GST_PRODUCT_CATALOG = [
    { name: "The Crown Cake individual", price: 110, category: "Individual dessert" },
    { name: "Meghan's Brave Pie individual", price: 110, category: "Individual dessert" },
    { name: "William's Chocolate Pie individual", price: 110, category: "Individual dessert" },
    { name: "Camila's Secret Pie individual", price: 110, category: "Individual dessert" },
    { name: "Philip's Lemon Pie individual", price: 110, category: "Individual dessert" },
    { name: "Camila's Secret Pie", price: null, category: "Pie" },
    { name: "Prince of Wales Individual", price: 110, category: "Individual dessert" },
    { name: "Merengues con dulce de leche", description: "Pack 250g", price: 340, category: "Pack" },
    { name: "King George Cake -Grande-", price: 660, category: "Large cake" },
    { name: "Queen Elizabeth's Cake", price: 660, category: "Cake" },
    { name: "Harry's Rogel Cake -Grande-", price: 850, category: "Large cake" },
    { name: "Kate's Elegant Pavlova", price: 650, category: "Cake" },
    { name: "Biscotti", description: "Pack 250g", price: 180, category: "Pack" },
    { name: "Panqué zanahoria y naranja", price: 405, category: "Panqué" },
    { name: "Panqué Marmoleado", price: 405, category: "Panqué" },
    { name: "Granola", description: "Pack 340g", price: 160, category: "Pack" },
    { name: "Squares to go", description: "Pack con 3 squares a elección", price: 110, category: "Squares" },
    { name: "Mousse de Chocolate", description: "Tarro 600g", price: 405, category: "Mousse" },
    { name: "Mousse de Dulce de Leche", description: "Tarro 600g", price: 405, category: "Mousse" },
    { name: "Mousse de Chocolate Blanco", description: "Tarro 600g", price: 405, category: "Mousse" },
    { name: "Choco cookies", description: "Cookies con trozos de chocolate", price: 200, category: "Cookies" },
    { name: "12 squares variados", description: "Arma tu caja de 12 squares", price: 390, category: "Squares" },
    { name: "The Crown Cake -Grande-", price: 660, category: "Large cake" },
    { name: "Lady Di's Cheesecake -Grande-", price: 660, category: "Large cake" },
    { name: "William's Chocolate Pie -Grande-", price: 550, category: "Large pie" },
    { name: "Queen Elizabeth's Cake -Mediano-", price: 550, category: "Medium cake" },
    { name: "Prince of Wales Pie -Grande-", price: 550, category: "Large pie" },
    { name: "Lady Di's Cheesecake -Mediano-", price: 550, category: "Medium cake" },
    { name: "Harry's Rogel Cake -Mediano-", price: 620, category: "Medium cake" },
    { name: "Camila's Secret Pie -Grande-", price: 550, category: "Large pie" },
    { name: "Meghan's Brave Pie -Grande-", price: 550, category: "Large pie" },
    { name: "King George Cake -Mediano-", price: 550, category: "Medium cake" },
    { name: "Philip's Lemon Pie -Grande-", price: 550, category: "Large pie" },
    { name: "The Crown Cake -Mediano-", price: 550, category: "Medium cake" },
    { name: "Caja de 6 squares", description: "Arma tu caja con 6 squares", price: 205, category: "Squares" },
    { name: "Brownies", price: 390, category: "Squares" },
    { name: "Cheese squares", price: 390, category: "Squares" },
    { name: "Alfajores argentinos", description: "Caja con 12 piezas", price: 390, category: "Alfajores" },
    { name: "Apple squares", price: 390, category: "Squares" },
    { name: "Coco & Dulce de leche squares", price: 390, category: "Squares" },
    { name: "Lemon & Chocolate Squares", price: 390, category: "Squares" },
    { name: "Vela para pastel", price: 8, category: "Accessory" },
    { name: "Letrero Happy Birthday", price: 75, category: "Accessory" },
    { name: "Envío CDMX 12km desde nuestra tienda", price: 99, category: "Delivery" }
  ];

  var launcher = document.getElementById('gst-chat-launcher');
  var chatWindow = document.getElementById('gst-chat-window');
  var closeBtn = document.getElementById('gst-chat-close');
  var messagesEl = document.getElementById('gst-chat-messages');
  var inputEl = document.getElementById('gst-chat-input');
  var sendBtn = document.getElementById('gst-chat-send');
  var chips = document.querySelectorAll('.gst-chat-chip');

  if (!launcher || !chatWindow) return;

  var isOpen = false;
  var greeted = false;

  var CHIP_RESPONSES = {
    productos: '__OPEN_CATALOG__',
    cotizar: '__OPEN_QUOTE__',
    ubicacion: 'Estamos en Plaza Vista Hermosa, Av. Noche de Paz 14 Local 14, Granjas Navidad, Cuajimalpa, CDMX. 📍',
    whatsapp: '__OPEN_WHATSAPP__',
    horarios: 'Visítanos en horario de tienda o escríbenos por WhatsApp para confirmar disponibilidad. Con gusto te atendemos. 🕐'
  };

  /* ── Catalog helpers ── */
  function formatProductList(products) {
    if (!products.length) {
      return '<p>No encontré productos con ese criterio en nuestro catálogo.</p>';
    }
    var html = products.map(function (p) {
      var line = '• <strong>' + escapeHtml(p.name) + '</strong>';
      if (p.price === null || p.price === undefined) {
        line += ' — Ese producto requiere cotización o confirmación por WhatsApp.';
      } else {
        line += ' — $' + p.price + ' MXN';
      }
      if (p.description) {
        line += '<br><span style="font-size:0.75rem;opacity:0.75;margin-left:12px">' + escapeHtml(p.description) + '</span>';
      }
      return line;
    }).join('<br><br>');
    return '<p>' + html + '</p>';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function searchProducts(query) {
    var lower = query.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    var budgetMatch = lower.match(/(?:menos de|under|hasta|max|m[aá]ximo)\s*\$?\s*(\d+)/);
    if (budgetMatch) {
      var max = parseInt(budgetMatch[1], 10);
      return GST_PRODUCT_CATALOG.filter(function (p) {
        return p.price !== null && p.price <= max;
      });
    }

    var keywords = lower
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(function (w) { return w.length >= 2; });

    if (!keywords.length) return [];

    return GST_PRODUCT_CATALOG.filter(function (p) {
      var haystack = (
        p.name + ' ' +
        (p.category || '') + ' ' +
        (p.description || '')
      ).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

      return keywords.every(function (kw) {
        return haystack.indexOf(kw) !== -1;
      }) || keywords.some(function (kw) {
        return haystack.indexOf(kw) !== -1;
      });
    });
  }

  function getCategoriesOverview() {
    var byCat = {};
    GST_PRODUCT_CATALOG.forEach(function (p) {
      if (!byCat[p.category]) byCat[p.category] = [];
      byCat[p.category].push(p);
    });
    var html = '<p><strong>Nuestro menú incluye estas categorías:</strong></p><ul>';
    Object.keys(byCat).sort().forEach(function (cat) {
      var samples = byCat[cat].slice(0, 2).map(function (p) {
        return p.name + (p.price !== null ? ' ($' + p.price + ')' : '');
      }).join(', ');
      html += '<li><strong>' + escapeHtml(cat) + '</strong> — ' + escapeHtml(samples);
      if (byCat[cat].length > 2) html += ' y más…';
      html += '</li>';
    });
    html += '</ul>';
    return html;
  }

  function getPriceOverview() {
    var priced = GST_PRODUCT_CATALOG.filter(function (p) { return p.price !== null; });
    var prices = priced.map(function (p) { return p.price; });
    var min = Math.min.apply(null, prices);
    var max = Math.max.apply(null, prices);
    return (
      '<p><strong>Rango de precios en nuestro catálogo:</strong></p>' +
      '<p>Desde <strong>$' + min + ' MXN</strong> hasta <strong>$' + max + ' MXN</strong>.</p>' +
      '<p>Puedes preguntarme, por ejemplo:</p>' +
      '<ul>' +
      '<li>«¿Qué cuesta menos de $300?»</li>' +
      '<li>«¿Qué pasteles grandes tienen?»</li>' +
      '<li>«¿Qué opciones individuales hay?»</li>' +
      '</ul>'
    );
  }

  function filterByCategory(categories) {
    return GST_PRODUCT_CATALOG.filter(function (p) {
      return categories.indexOf(p.category) !== -1;
    });
  }

  function filterCakes(includeLargeOnly) {
    return GST_PRODUCT_CATALOG.filter(function (p) {
      var cat = p.category.toLowerCase();
      var isCake = cat.indexOf('cake') !== -1 || cat === 'pie' || cat.indexOf('pie') !== -1 || cat === 'panqué';
      if (includeLargeOnly) {
        return p.category === 'Large cake' || p.category === 'Large pie' ||
          (p.name.indexOf('-Grande-') !== -1);
      }
      return isCake || p.category === 'Cake' || p.category === 'Medium cake';
    });
  }

  function filterChocolate() {
    return GST_PRODUCT_CATALOG.filter(function (p) {
      var text = (p.name + ' ' + (p.description || '')).toLowerCase();
      return /chocolate|brownie|choco/.test(text);
    });
  }

  function getBirthdayRecommendations() {
    var cakes = filterCakes(false).filter(function (p) {
      return p.category === 'Medium cake' || p.category === 'Large cake' || p.category === 'Cake';
    }).slice(0, 4);
    var extras = GST_PRODUCT_CATALOG.filter(function (p) {
      return p.name === 'Vela para pastel' ||
        p.name === 'Letrero Happy Birthday' ||
        p.name.indexOf('Envío CDMX') !== -1;
    });
    return cakes.concat(extras);
  }

  function openChat() {
    isOpen = true;
    chatWindow.classList.add('is-open');
    chatWindow.setAttribute('aria-hidden', 'false');
    launcher.classList.add('is-open');
    launcher.setAttribute('aria-expanded', 'true');
    if (!greeted) {
      greeted = true;
      showGreeting();
    }
    setTimeout(function () { inputEl.focus(); }, 350);
  }

  function closeChat() {
    isOpen = false;
    chatWindow.classList.remove('is-open');
    chatWindow.setAttribute('aria-hidden', 'true');
    launcher.classList.remove('is-open');
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
  }

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function addCtaButtons(bubble, options) {
    options = options || {};

    if (options.quoteOnly) {
      var btnQuote = document.createElement('button');
      btnQuote.type = 'button';
      btnQuote.className = 'gst-chat-cta-btn';
      btnQuote.textContent = 'Iniciar cotización';
      btnQuote.addEventListener('click', function () {
        closeChat();
        if (window.GSTQuote && window.GSTQuote.openQuoteModal) window.GSTQuote.openQuoteModal();
      });
      bubble.appendChild(btnQuote);
      return;
    }

    var wrap = document.createElement('div');
    wrap.className = 'gst-chat-cta-group';

    if (options.cotizar !== false) {
      var btnCotizar = document.createElement('button');
      btnCotizar.type = 'button';
      btnCotizar.className = 'gst-chat-cta-btn';
      btnCotizar.textContent = 'Cotizar';
      btnCotizar.addEventListener('click', function () {
        closeChat();
        if (window.GSTQuote && window.GSTQuote.openQuoteModal) window.GSTQuote.openQuoteModal();
      });
      wrap.appendChild(btnCotizar);
    }

    if (options.whatsapp !== false) {
      var btnWa = document.createElement('button');
      btnWa.type = 'button';
      btnWa.className = 'gst-chat-cta-btn';
      btnWa.textContent = 'WhatsApp';
      btnWa.addEventListener('click', function () {
        window.open('https://wa.me/' + BUSINESS_WHATSAPP, '_blank', 'noopener,noreferrer');
      });
      wrap.appendChild(btnWa);
    }

    if (options.productos) {
      var btnProd = document.createElement('button');
      btnProd.type = 'button';
      btnProd.className = 'gst-chat-cta-btn';
      btnProd.textContent = 'Ver productos';
      btnProd.addEventListener('click', function () {
        closeChat();
        if (window.GSTCatalog && window.GSTCatalog.open) window.GSTCatalog.open();
      });
      wrap.appendChild(btnProd);
    }

    bubble.appendChild(wrap);
  }

  function appendCatalogMessage(html) {
    var msg = document.createElement('div');
    msg.className = 'gst-chat-msg gst-chat-msg--bot';
    var bubble = document.createElement('div');
    bubble.className = 'gst-chat-bubble';
    bubble.innerHTML = html + '<p style="margin-top:10px">¿Quieres que te ayude a cotizar o prefieres continuar por WhatsApp?</p>';
    addCtaButtons(bubble, { productos: true });
    msg.appendChild(bubble);
    messagesEl.appendChild(msg);
    scrollToBottom();
  }

  function appendMessage(text, type, withQuoteCta) {
    var msg = document.createElement('div');
    msg.className = 'gst-chat-msg gst-chat-msg--' + type;
    var bubble = document.createElement('div');
    bubble.className = 'gst-chat-bubble';
    bubble.innerHTML = text.indexOf('<') === 0 ? text : '<p>' + text + '</p>';
    if (withQuoteCta) {
      addCtaButtons(bubble, { quoteOnly: true, cotizar: false, whatsapp: false });
    }
    msg.appendChild(bubble);
    messagesEl.appendChild(msg);
    scrollToBottom();
  }

  function showTyping(callback) {
    var typing = document.createElement('div');
    typing.className = 'gst-chat-typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    typing.setAttribute('aria-label', 'Escribiendo…');
    messagesEl.appendChild(typing);
    scrollToBottom();
    setTimeout(function () {
      typing.remove();
      callback();
    }, 900 + Math.random() * 400);
  }

  function showGreeting() {
    var html =
      '<p><strong>Hola 👋</strong></p>' +
      '<p>Soy el asistente virtual de <strong>God Save The Sweet</strong>.</p>' +
      '<p>Puedo ayudarte con:</p>' +
      '<ul>' +
      '<li>🎂 Productos y menú</li>' +
      '<li>💰 Precios</li>' +
      '<li>📅 Disponibilidad</li>' +
      '<li>🚚 Entregas</li>' +
      '<li>📍 Ubicación</li>' +
      '<li>❓ Preguntas frecuentes</li>' +
      '<li>✨ Cotizaciones</li>' +
      '</ul>';
    appendMessage(html, 'bot');
  }

  function handleSpecialAction(key) {
    if (key === '__OPEN_QUOTE__') {
      closeChat();
      if (window.GSTQuote && window.GSTQuote.openQuoteModal) window.GSTQuote.openQuoteModal();
      return true;
    }
    if (key === '__OPEN_CATALOG__') {
      closeChat();
      if (window.GSTCatalog && window.GSTCatalog.open) window.GSTCatalog.open();
      return true;
    }
    if (key === '__OPEN_WHATSAPP__') {
      window.open('https://wa.me/' + BUSINESS_WHATSAPP, '_blank', 'noopener,noreferrer');
      return true;
    }
    return false;
  }

  function simulateResponse(userText) {
    var lower = userText.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    /* Event / quote */
    if (/mesa de postres|\bevento\b|evento corporativo|cotiz|pastel personal|pedido especial/.test(lower)) {
      return { text: '¡Perfecto! Para eventos y mesas de postres te recomiendo nuestro cotizador personalizado. ✨', quoteCta: true };
    }

    /* Delivery */
    if (/envio|entrega|delivery/.test(lower)) {
      return {
        text: '<p>El envío CDMX dentro de 12 km desde la tienda aparece en <strong>$99 MXN</strong> (Envío CDMX 12km desde nuestra tienda).</p><p>Para zonas fuera del rango, confirmar por WhatsApp.</p>',
        catalog: true
      };
    }

    /* Birthday */
    if (/cumpleanos|cumpleaños|birthday/.test(lower)) {
      return {
        text: '<p><strong>Recomendaciones para cumpleaños 🎂</strong></p>' + formatProductList(getBirthdayRecommendations()),
        catalog: true
      };
    }

    /* Budget filters */
    if (/menos de 300|under 300|hasta 300|maximo 300|max 300|cuesta menos de.?300/.test(lower)) {
      var under300 = GST_PRODUCT_CATALOG.filter(function (p) { return p.price !== null && p.price <= 300; });
      return { text: '<p><strong>Productos de $300 MXN o menos:</strong></p>' + formatProductList(under300), catalog: true };
    }
    if (/menos de 500|under 500|hasta 500|maximo 500|max 500|cuesta menos de.?500/.test(lower)) {
      var under500 = GST_PRODUCT_CATALOG.filter(function (p) { return p.price !== null && p.price <= 500; });
      return { text: '<p><strong>Productos de $500 MXN o menos:</strong></p>' + formatProductList(under500), catalog: true };
    }

    /* Large cakes */
    if (/pasteles grandes|pastel grande|tamaño grande|tamano grande|grande/.test(lower) && /pastel|cake|torta/.test(lower)) {
      var large = filterCakes(true);
      return { text: '<p><strong>Pasteles y pies grandes:</strong></p>' + formatProductList(large), catalog: true };
    }

    /* Cakes general */
    if (/pasteles|pastel|torta|tortas|cakes/.test(lower)) {
      var cakes = filterCakes(false);
      return { text: '<p><strong>Pasteles y tortas en nuestro catálogo:</strong></p>' + formatProductList(cakes), catalog: true };
    }

    /* Individual */
    if (/individual|individuales|por persona/.test(lower)) {
      var ind = filterByCategory(['Individual dessert']);
      return { text: '<p><strong>Postres individuales:</strong></p>' + formatProductList(ind), catalog: true };
    }

    /* Chocolate / brownie */
    if (/brownie|chocolate|choco/.test(lower)) {
      var choco = filterChocolate();
      return { text: '<p><strong>Opciones de chocolate:</strong></p>' + formatProductList(choco), catalog: true };
    }

    /* Menu / products */
    if (/^menu$|^menú$|que productos|qué productos|productos tienen|catalogo|catálogo|ver menu|ver menú/.test(lower) ||
        (/productos|producto|menu|menú/.test(lower) && !/precio/.test(lower))) {
      return { text: getCategoriesOverview(), catalog: true };
    }

    /* Prices overview */
    if (/precios|precio|cuanto cuesta|cuánto cuesta|costos|costo/.test(lower)) {
      return { text: getPriceOverview(), catalog: true };
    }

    /* Location / hours / whatsapp */
    if (/ubicaci|donde|dónde|direcci|mapa/.test(lower)) {
      return { text: CHIP_RESPONSES.ubicacion };
    }
    if (/horario|hora|abierto|cierr/.test(lower)) {
      return { text: CHIP_RESPONSES.horarios };
    }
    if (/whatsapp|contacto|telefono|teléfono/.test(lower)) {
      return { text: 'Puedes escribirnos por WhatsApp al <strong>55 5452 7859</strong>. 💬', catalog: true };
    }

    /* Keyword search fallback */
    var found = searchProducts(userText);
    if (found.length) {
      return { text: formatProductList(found.slice(0, 12)), catalog: true };
    }

    return {
      text: '<p>Gracias por tu mensaje.</p><p>En la siguiente versión responderé con IA avanzada. Mientras tanto, pregúntame por el menú, precios, pasteles, envíos o inicia una cotización.</p>',
      quoteCta: true
    };
  }

  function botReply(textOrKey) {
    if (textOrKey === '__OPEN_CATALOG__') {
      handleSpecialAction('__OPEN_CATALOG__');
      return;
    }

    var response = typeof textOrKey === 'string' && CHIP_RESPONSES[textOrKey] && CHIP_RESPONSES[textOrKey] !== '__OPEN_CATALOG__'
      ? { text: CHIP_RESPONSES[textOrKey] }
      : simulateResponse(textOrKey);

    if (response.text === '__OPEN_QUOTE__' || response.text === '__OPEN_WHATSAPP__' || response.text === '__OPEN_CATALOG__') {
      handleSpecialAction(response.text);
      return;
    }

    showTyping(function () {
      if (response.catalog) {
        appendCatalogMessage(response.text.indexOf('<') === 0 ? response.text : '<p>' + response.text + '</p>');
      } else {
        var html = response.text.indexOf('<') === 0 ? response.text : '<p>' + response.text + '</p>';
        appendMessage(html, 'bot', response.quoteCta);
      }
    });
  }

  function sendUserMessage() {
    var text = inputEl.value.trim();
    if (!text) return;
    inputEl.value = '';
    appendMessage('<p>' + escapeHtml(text) + '</p>', 'user');
    botReply(text);
  }

  launcher.addEventListener('click', function () {
    if (isOpen) closeChat();
    else openChat();
  });

  closeBtn.addEventListener('click', closeChat);
  sendBtn.addEventListener('click', sendUserMessage);

  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendUserMessage();
    }
  });

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var action = chip.dataset.action;
      var label = chip.textContent.trim();
      appendMessage('<p>' + escapeHtml(label) + '</p>', 'user');
      if (CHIP_RESPONSES[action] === '__OPEN_QUOTE__') {
        handleSpecialAction('__OPEN_QUOTE__');
        return;
      }
      if (CHIP_RESPONSES[action] === '__OPEN_CATALOG__') {
        handleSpecialAction('__OPEN_CATALOG__');
        return;
      }
      if (CHIP_RESPONSES[action] === '__OPEN_WHATSAPP__') {
        handleSpecialAction('__OPEN_WHATSAPP__');
        showTyping(function () {
          appendMessage('<p>Te redirigimos a WhatsApp. ¡Escríbenos con confianza! 💬</p>', 'bot');
        });
        return;
      }
      botReply(action);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) closeChat();
  });

  window.GSTChat = {
    open: openChat,
    close: closeChat,
    searchProducts: searchProducts,
    formatProductList: formatProductList
  };

  window.GST_PRODUCT_CATALOG = GST_PRODUCT_CATALOG;
})();
