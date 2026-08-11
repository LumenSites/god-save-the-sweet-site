/**
 * God Save The Sweet — Complete Product Catalog
 * Centralized product data · full-screen catalog overlay
 */
(function () {
  'use strict';

  var BUSINESS_WHATSAPP = window.GSTQuote ? window.GSTQuote.BUSINESS_WHATSAPP : '525554527859';
  var PLACEHOLDER_IMAGE = 'images/favicon.svg';

  var CATEGORIES = [
    { id: 'all', label: 'Todos' },
    { id: 'individuales', label: 'Individuales' },
    { id: 'pasteles-medianos', label: 'Pasteles medianos' },
    { id: 'pasteles-grandes', label: 'Pasteles grandes' },
    { id: 'squares-y-cajas', label: 'Squares y cajas' },
    { id: 'postres-y-especialidades', label: 'Postres y especialidades' },
    { id: 'panques-galletas-y-granola', label: 'Panqués, galletas y granola' },
    { id: 'complementos', label: 'Complementos' }
  ];

  /* ── Product catalog (official pricing) ── */
  var GST_CATALOG_PRODUCTS = [
    { name: "The Crown Cake individual", size: "Individual", category: "individuales", price: 110, description: "Elegancia real en cada capa. Creación signature inspirada en la realeza británica.", image: "images/crown-cake-individual.jpg" },
    { name: "Meghan's Brave Pie individual", size: "Individual", category: "individuales", price: 110, description: "Una propuesta sofisticada y memorable.", image: "images/meghans-brave-pie-individual-fixed.jpg" },
    { name: "William's Chocolate Pie individual", size: "Individual", category: "individuales", price: 110, description: "Chocolate premium para los amantes de los sabores intensos.", image: "images/williams-chocolate-pie-individual.jpg" },
    { name: "Camila's Secret Pie individual", size: "Individual", category: "individuales", price: 110, image: "images/camilas-secret-pie-individual-fixed.jpg" },
    { name: "Philip's Lemon Pie individual", size: "Individual", category: "individuales", price: 110, description: "Equilibrio perfecto entre acidez cítrica y dulzura artesanal en una masa fina y crujiente.", image: "images/philips-lemon-pie.jpg" }, /* TODO: missing philips-lemon-pie-individual.jpg */
    { name: "Prince of Wales Individual", size: "Individual", category: "individuales", price: 110, description: "Uno de nuestros clásicos más reconocidos.", image: "images/prince-of-wales-individual.jpg" },

    { name: "King George Cake", size: "Grande", category: "pasteles-grandes", price: 660, image: "images/king-george-cake-grande.jpg" },
    { name: "Queen Elizabeth's Cake", size: "Grande", category: "pasteles-grandes", price: 660, image: "images/queen-elizabeth-cake-grande.jpg" },
    { name: "Harry's Rogel Cake", size: "Grande", category: "pasteles-grandes", price: 850, image: "images/harrys-rogel-cake-grande.jpg" },
    { name: "Kate's Elegant Pavlova", size: "Grande", category: "pasteles-grandes", price: 650, image: "images/kates-elegant-pavlova-grande.jpg" },
    { name: "The Crown Cake", size: "Grande", category: "pasteles-grandes", price: 660, description: "Elegancia real en cada capa. Creación signature inspirada en la realeza británica.", image: "images/crown-cake.jpg" }, /* TODO: missing crown-cake-grande.jpg */
    { name: "Lady Di's Cheesecake", size: "Grande", category: "pasteles-grandes", price: 660, image: "images/lady-dis-cheesecake-grande.jpg" },
    { name: "William's Chocolate Pie", size: "Grande", category: "pasteles-grandes", price: 550, description: "Chocolate premium para los amantes de los sabores intensos.", image: "images/williams-chocolate-pie-grande.jpg" },
    { name: "Prince of Wales Pie", size: "Grande", category: "pasteles-grandes", price: 550, description: "Uno de nuestros clásicos más reconocidos.", image: "images/tarta-de-moras.jpg" }, /* TODO: missing prince-of-wales-pie-grande.jpg */
    { name: "Camila's Secret Pie", size: "Grande", category: "pasteles-grandes", price: 550, image: "images/camilas-secret-pie-grande-fixed.jpg" },
    { name: "Meghan's Brave Pie", size: "Grande", category: "pasteles-grandes", price: 550, description: "Una propuesta sofisticada y memorable.", image: "images/meghans-brave-pie-grande.jpg" },
    { name: "Philip's Lemon Pie", size: "Grande", category: "pasteles-grandes", price: 550, description: "Equilibrio perfecto entre acidez cítrica y dulzura artesanal en una masa fina y crujiente.", image: "images/philips-lemon-pie.jpg" }, /* TODO: missing philips-lemon-pie-grande.jpg */

    { name: "Queen Elizabeth's Cake", size: "Mediano", category: "pasteles-medianos", price: 550, image: "images/queen-elizabeth-cake-mediano.jpg" },
    { name: "Lady Di's Cheesecake", size: "Mediano", category: "pasteles-medianos", price: 550, image: "images/lady-dis-cheesecake-mediano-fixed.jpg" },
    { name: "Harry's Rogel Cake", size: "Mediano", category: "pasteles-medianos", price: 620, image: "images/harrys-rogel-cake-mediano.jpg" },
    { name: "King George Cake", size: "Mediano", category: "pasteles-medianos", price: 550, image: "images/crown-cake.jpg" }, /* TODO: missing king-george-cake-mediano.jpg */
    { name: "The Crown Cake", size: "Mediano", category: "pasteles-medianos", price: 550, description: "Elegancia real en cada capa. Creación signature inspirada en la realeza británica.", image: "images/crown-cake-mediano.jpg" },

    { name: "Squares to go", size: "Pack con 3 squares a elegir", category: "squares-y-cajas", price: 110, image: "images/gallery2.jpg" }, /* TODO: missing squares-to-go.jpg */
    { name: "Caja de 6 squares", category: "squares-y-cajas", price: 205, image: "images/caja-6-squares.jpg" },
    { name: "12 squares variados", size: "Caja de 12 squares variados", category: "squares-y-cajas", price: 390, image: "images/gallery2.jpg" }, /* TODO: missing 12-squares-variados.jpg */
    { name: "Brownies", category: "squares-y-cajas", price: 390, description: "Intensos, húmedos y elaborados con chocolate premium de la más alta calidad.", image: "images/brownies.jpg" },
    { name: "Cheese Squares", category: "squares-y-cajas", price: 390, image: "images/cheese-squares.jpg" },
    { name: "Alfajores argentinos", category: "squares-y-cajas", price: 390, image: "images/alfajores-argentinos.jpg" },
    { name: "Apple Squares", category: "squares-y-cajas", price: 390, image: "images/apple-squares.jpg" },
    { name: "Coco & Dulce de Leche Squares", category: "squares-y-cajas", price: 390, image: "images/coco-dulce-de-leche-squares.jpg" },
    { name: "Lemon & Chocolate Squares", category: "squares-y-cajas", price: 390, image: "images/lemon-chocolate-squares.jpg" },

    { name: "Merengues con dulce de leche", size: "Pack de 250 g", category: "postres-y-especialidades", price: 340, image: "images/merengues-dulce-de-leche.jpg" },
    { name: "Mousse de Chocolate", size: "Tarro de 600 g", category: "postres-y-especialidades", price: 405, image: "images/mousse-chocolate-fixed.jpg" },
    { name: "Mousse de Dulce de Leche", size: "Tarro de 600 g", category: "postres-y-especialidades", price: 405, image: "images/mousse-dulce-de-leche-fixed.jpg" },
    { name: "Mousse de Chocolate Blanco", size: "Tarro de 600 g", category: "postres-y-especialidades", price: 405, image: "images/mousse-chocolate-blanco.jpg" },

    { name: "Biscotti", size: "Pack de 250 g", category: "panques-galletas-y-granola", price: 180, image: "images/biscotti.jpg" },
    { name: "Panqué de zanahoria y naranja", category: "panques-galletas-y-granola", price: 405, image: "images/panque-zanahoria-naranja.jpg" },
    { name: "Panqué Marmoleado", category: "panques-galletas-y-granola", price: 405, image: "images/panque-marmoleado.jpg" },
    { name: "Granola", size: "Pack de 340 g", category: "panques-galletas-y-granola", price: 160, image: "images/granola.jpg" },
    { name: "Choco Cookies", category: "panques-galletas-y-granola", price: 200, image: "images/gallery3.jpg" }, /* TODO: missing choco-cookies.jpg */

    { name: "Vela para pastel", category: "complementos", price: 8, image: "images/vela-pastel.jpg" },
    { name: "Letrero Happy Birthday", category: "complementos", price: 75, image: "images/letrero-happy-birthday.jpg" },
    { name: "Envío CDMX hasta 12 km desde nuestra tienda", category: "complementos", price: 99, image: "images/envio-cdmx.jpg" }
  ];

  var modal = document.getElementById('catalog-modal');
  if (!modal) return;

  var overlay = modal.querySelector('.catalog-modal-overlay');
  var closeBtn = modal.querySelector('.catalog-modal-close');
  var backBtn = modal.querySelector('.catalog-back-btn');
  var searchInput = document.getElementById('catalog-search');
  var filtersEl = document.getElementById('catalog-filters');
  var gridEl = document.getElementById('catalog-grid');
  var quoteBtn = document.getElementById('catalog-quote-btn');

  var isOpen = false;
  var lastFocused = null;
  var savedScrollY = 0;
  var activeCategory = 'all';
  var searchQuery = '';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function formatPrice(price) {
    return '$' + price + ' MXN';
  }

  function buildWhatsAppMessage(product) {
    var label = product.whatsappLabel || product.name;
    var sizePart = '';
    if (product.size) {
      var normalized = product.size.toLowerCase();
      if (normalized === 'grande' || normalized === 'mediano' || normalized === 'individual') {
        sizePart = ', tamaño ' + normalized;
      } else {
        sizePart = ', ' + product.size;
      }
    }
    return 'Hola, me interesa pedir ' + label + sizePart + '. ¿Me pueden confirmar disponibilidad y ayudarme con mi pedido?';
  }

  function buildWhatsAppUrl(product) {
    return 'https://wa.me/' + BUSINESS_WHATSAPP + '?text=' + encodeURIComponent(buildWhatsAppMessage(product));
  }

  function productMatches(product) {
    if (activeCategory !== 'all' && product.category !== activeCategory) return false;
    if (!searchQuery) return true;

    var haystack = normalizeText(
      product.name + ' ' +
      (product.size || '') + ' ' +
      (product.description || '') + ' ' +
      product.category
    );

    var keywords = normalizeText(searchQuery)
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(function (w) { return w.length >= 2; });

    if (!keywords.length) return true;

    return keywords.every(function (kw) {
      return haystack.indexOf(kw) !== -1;
    });
  }

  function renderFilters() {
    if (!filtersEl) return;
    filtersEl.innerHTML = CATEGORIES.map(function (cat) {
      return (
        '<button type="button" class="catalog-filter-btn' + (cat.id === activeCategory ? ' is-active' : '') + '" data-category="' + cat.id + '" aria-pressed="' + (cat.id === activeCategory ? 'true' : 'false') + '">' +
        escapeHtml(cat.label) +
        '</button>'
      );
    }).join('');

    filtersEl.querySelectorAll('.catalog-filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCategory = btn.getAttribute('data-category');
        renderFilters();
        renderProducts();
      });
    });
  }

  function renderProducts() {
    if (!gridEl) return;
    var filtered = GST_CATALOG_PRODUCTS.filter(productMatches);

    if (!filtered.length) {
      gridEl.innerHTML = '<p class="catalog-empty" role="status">No encontramos productos con ese criterio. Prueba otra búsqueda o categoría.</p>';
      return;
    }

    gridEl.innerHTML = filtered.map(function (product) {
      var isPlaceholder = product.image === PLACEHOLDER_IMAGE;
      var sizeHtml = product.size ? '<p class="catalog-card-size">' + escapeHtml(product.size) + '</p>' : '';
      var descHtml = product.description ? '<p class="catalog-card-desc">' + escapeHtml(product.description) + '</p>' : '';
      var waUrl = buildWhatsAppUrl(product);

      return (
        '<article class="catalog-card">' +
        '<div class="catalog-card-image">' +
        '<img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.name) + '" width="400" height="300" loading="lazy" decoding="async"' + (isPlaceholder ? ' class="is-placeholder"' : '') + '>' +
        '</div>' +
        '<div class="catalog-card-content">' +
        '<h3>' + escapeHtml(product.name) + '</h3>' +
        sizeHtml +
        '<p class="catalog-card-price">' + escapeHtml(formatPrice(product.price)) + '</p>' +
        descHtml +
        '<a href="' + escapeHtml(waUrl) + '" class="btn-whatsapp" rel="noopener noreferrer" target="_blank">Pedir por WhatsApp</a>' +
        '</div>' +
        '</article>'
      );
    }).join('');
  }

  function openCatalog() {
    if (isOpen) return;
    lastFocused = document.activeElement;
    savedScrollY = window.scrollY || window.pageYOffset || 0;

    activeCategory = 'all';
    searchQuery = '';
    if (searchInput) searchInput.value = '';

    renderFilters();
    renderProducts();

    modal.classList.add('is-open');
    modal.removeAttribute('hidden');
    document.body.classList.add('catalog-open');
    document.body.style.top = '-' + savedScrollY + 'px';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    isOpen = true;

    setTimeout(function () {
      if (searchInput) searchInput.focus();
    }, 320);
  }

  function closeCatalog() {
    if (!isOpen) return;
    modal.classList.remove('is-open');
    modal.setAttribute('hidden', '');
    document.body.classList.remove('catalog-open');
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.width = '';
    window.scrollTo(0, savedScrollY);
    isOpen = false;

    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  function initNavTriggers() {
    document.querySelectorAll('.js-catalog-open').forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        var mobileMenu = document.getElementById('mobile-menu');
        var navToggle = document.querySelector('.nav-toggle');
        if (mobileMenu && mobileMenu.classList.contains('is-open')) {
          mobileMenu.classList.remove('is-open');
          mobileMenu.setAttribute('aria-hidden', 'true');
          document.body.classList.remove('menu-open');
          if (navToggle) {
            navToggle.setAttribute('aria-expanded', 'false');
            navToggle.setAttribute('aria-label', 'Abrir menú');
          }
        }
        openCatalog();
      });
    });
  }

  if (closeBtn) closeBtn.addEventListener('click', closeCatalog);
  if (backBtn) backBtn.addEventListener('click', closeCatalog);

  if (overlay) {
    overlay.addEventListener('click', function (e) {
      if (window.matchMedia('(min-width: 769px)').matches) {
        closeCatalog();
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      searchQuery = searchInput.value.trim();
      renderProducts();
    });
  }

  if (quoteBtn) {
    quoteBtn.addEventListener('click', function () {
      closeCatalog();
      setTimeout(function () {
        if (window.GSTQuote && window.GSTQuote.openQuoteModal) {
          window.GSTQuote.openQuoteModal();
        }
      }, 320);
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      closeCatalog();
    }
  });

  initNavTriggers();
  renderFilters();

  window.GSTCatalog = {
    open: openCatalog,
    close: closeCatalog,
    products: GST_CATALOG_PRODUCTS,
    BUSINESS_WHATSAPP: BUSINESS_WHATSAPP,
    buildWhatsAppUrl: buildWhatsAppUrl
  };

  window.GST_CATALOG_PRODUCTS = GST_CATALOG_PRODUCTS;
})();
