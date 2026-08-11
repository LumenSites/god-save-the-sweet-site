/**
 * God Save The Sweet — Premium Quote Generator v2
 * CRM-ready lead capture · WhatsApp handoff · Admin dashboard
 */
(function () {
  'use strict';

  /* ── Constants ── */
  var BUSINESS_WHATSAPP = '525554527859';
  var LEADS_STORAGE_KEY = 'gst_leads';
  var TOTAL_STEPS = 5;
  var TRANSITION_MS = 300;

  var STATUS_OPTIONS = ['new', 'contacted', 'quote_sent', 'won', 'lost'];
  var STATUS_LABELS = {
    new: 'New',
    contacted: 'Contacted',
    quote_sent: 'Quote Sent',
    won: 'Won',
    lost: 'Lost'
  };

  var OPTION_LABELS = {
    birthday: 'Cumpleaños',
    wedding: 'Boda',
    corporate: 'Evento corporativo',
    baby_shower: 'Baby shower',
    bar_mitzvah: 'Bar/Bat Mitzvah',
    other_event: 'Otro evento',
    custom_cake: 'Pastel personalizado',
    dessert_table: 'Mesa de postres',
    brownies: 'Brownies',
    cupcakes: 'Cupcakes',
    cookies: 'Galletas',
    other_product: 'Otro',
    under_2000: 'Menos de $2,000',
    '2000_5000': '$2,000 – $5,000',
    '5000_10000': '$5,000 – $10,000',
    over_10000: '$10,000+',
    flexible: 'Flexible'
  };

  var STEPPER_LABELS = ['Cliente', 'Evento', 'Pastel', 'Diseño', 'Resumen'];

  /* ── DOM refs ── */
  var modal = document.getElementById('quote-modal');
  if (!modal) return;

  var form = document.getElementById('quote-form');
  var steps = modal.querySelectorAll('.quote-step');
  var stepperItems = modal.querySelectorAll('.quote-stepper-item');
  var stepperFill = document.getElementById('quote-stepper-fill');
  var btnBack = document.getElementById('quote-back');
  var btnNext = document.getElementById('quote-next');
  var btnClose = modal.querySelector('.quote-modal-close');
  var overlay = modal.querySelector('.quote-modal-overlay');
  var quoteFooter = document.getElementById('quote-modal-footer');
  var quoteHeader = document.getElementById('quote-modal-header');
  var confirmPanel = document.getElementById('quote-confirm');
  var summaryEl = document.getElementById('quote-summary');

  var currentStep = 1;
  var lastFocused = null;
  var isTransitioning = false;
  var inspirationPreview = null;

  /* ── Utilities ── */
  function getField(id) {
    return document.getElementById(id);
  }

  function displayLabel(value) {
    return OPTION_LABELS[value] || value || '—';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDateDisplay(iso) {
    if (!iso) return '—';
    var d = new Date(iso + 'T12:00:00');
    if (isNaN(d.getTime())) {
      var parts = iso.split('-');
      if (parts.length === 3) return parts[2] + '/' + parts[1] + '/' + parts[0];
      return iso;
    }
    return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function formatDateShort(iso) {
    if (!iso) return '—';
    var d = new Date(iso + 'T12:00:00');
    return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
  }

  /* ── Card selection ── */
  function selectCard(group, value) {
    var hidden = getField(group.dataset.field);
    if (!hidden) return;
    hidden.value = value;
    group.querySelectorAll('.quote-option-card').forEach(function (card) {
      var match = card.dataset.value === value;
      card.classList.toggle('is-selected', match);
      card.setAttribute('aria-pressed', match ? 'true' : 'false');
    });
  }

  function initCardGroups() {
    modal.querySelectorAll('[data-card-group]').forEach(function (group) {
      group.querySelectorAll('.quote-option-card').forEach(function (card) {
        card.addEventListener('click', function () {
          selectCard(group, card.dataset.value);
          var errId = group.dataset.error;
          if (errId) {
            var err = document.getElementById(errId);
            if (err) err.textContent = '';
          }
        });
        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectCard(group, card.dataset.value);
          }
        });
      });
    });
  }

  function resetCardGroups() {
    modal.querySelectorAll('[data-card-group]').forEach(function (group) {
      var hidden = getField(group.dataset.field);
      if (hidden) hidden.value = '';
      group.querySelectorAll('.quote-option-card').forEach(function (card) {
        card.classList.remove('is-selected');
        card.setAttribute('aria-pressed', 'false');
      });
    });
  }

  /* ── Form data ── */
  function getFormData() {
    return {
      name: getField('quote-name').value.trim(),
      phone: getField('quote-phone').value.trim(),
      email: getField('quote-email').value.trim(),
      eventType: getField('quote-event-type').value,
      eventDate: getField('quote-event-date').value,
      guestCount: getField('quote-guests').value.trim(),
      deliveryMethod: getField('quote-delivery').value,
      productType: getField('quote-product-type').value,
      flavor: getField('quote-flavor').value.trim(),
      designNotes: getField('quote-design-notes').value.trim(),
      budget: getField('quote-budget').value,
      additionalNotes: getField('quote-additional-notes').value.trim(),
      inspirationFileName: inspirationPreview ? inspirationPreview.name : ''
    };
  }

  /* ── Validation ── */
  function setInputError(id, message) {
    var wrap = getField(id) && getField(id).closest('.gst-input');
    var errorEl = document.getElementById(id + '-error');
    if (wrap) wrap.classList.toggle('is-invalid', !!message);
    if (errorEl) errorEl.textContent = message || '';
  }

  function setGroupError(errorId, message) {
    var errorEl = document.getElementById(errorId);
    if (errorEl) errorEl.textContent = message || '';
  }

  function clearErrors() {
    ['quote-name', 'quote-phone', 'quote-email', 'quote-event-date', 'quote-guests', 'quote-flavor', 'quote-design-notes', 'quote-additional-notes'].forEach(function (id) {
      setInputError(id, '');
    });
    ['quote-event-type-error', 'quote-delivery-error', 'quote-product-type-error', 'quote-budget-error'].forEach(function (id) {
      setGroupError(id, '');
    });
  }

  function validateStep(step) {
    clearErrors();
    var valid = true;
    var data = getFormData();

    if (step === 1) {
      if (!data.name) { setInputError('quote-name', 'Ingresa tu nombre completo.'); valid = false; }
      if (!data.phone) {
        setInputError('quote-phone', 'Ingresa tu WhatsApp.');
        valid = false;
      } else if (!/^[\d\s+\-()]{8,20}$/.test(data.phone)) {
        setInputError('quote-phone', 'Número no válido.');
        valid = false;
      }
      if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        setInputError('quote-email', 'Correo no válido.');
        valid = false;
      }
    }

    if (step === 2) {
      if (!data.eventType) { setGroupError('quote-event-type-error', 'Selecciona el tipo de evento.'); valid = false; }
      if (!data.eventDate) { setInputError('quote-event-date', 'Indica la fecha.'); valid = false; }
      if (!data.guestCount) {
        setInputError('quote-guests', 'Indica invitados.');
        valid = false;
      } else if (!/^\d+$/.test(data.guestCount) || parseInt(data.guestCount, 10) < 1) {
        setInputError('quote-guests', 'Número no válido.');
        valid = false;
      }
      if (!data.deliveryMethod) { setGroupError('quote-delivery-error', 'Elige entrega o recolección.'); valid = false; }
    }

    if (step === 3) {
      if (!data.productType) { setGroupError('quote-product-type-error', 'Selecciona un producto.'); valid = false; }
    }

    return valid;
  }

  /* ── Stepper ── */
  function updateStepper(step) {
    stepperItems.forEach(function (item, i) {
      var n = i + 1;
      item.classList.toggle('is-complete', n < step);
      item.classList.toggle('is-current', n === step);
      item.setAttribute('aria-current', n === step ? 'step' : 'false');
    });
    if (stepperFill) {
      var pct = TOTAL_STEPS <= 1 ? 0 : ((step - 1) / (TOTAL_STEPS - 1)) * 100;
      stepperFill.style.width = pct + '%';
    }
  }

  function updateButtons(step) {
    if (btnBack) btnBack.style.visibility = step === 1 ? 'hidden' : 'visible';

    if (step === TOTAL_STEPS) {
      btnNext.textContent = 'Generar cotización';
      btnNext.className = 'quote-btn quote-btn-primary quote-btn-generate';
    } else {
      btnNext.textContent = step === TOTAL_STEPS - 1 ? 'Ver resumen' : 'Continuar';
      btnNext.className = 'quote-btn quote-btn-primary';
    }
  }

  function showStep(step, instant) {
    if (isTransitioning && !instant) return;
    var prev = modal.querySelector('.quote-step.is-active');
    var next = modal.querySelector('.quote-step[data-step="' + step + '"]');
    if (!next) return;

    currentStep = step;
    updateStepper(step);
    updateButtons(step);

    if (step === TOTAL_STEPS) renderSummary();

    if (instant || !prev || prev === next) {
      steps.forEach(function (el) { el.classList.remove('is-active', 'is-exiting'); });
      next.classList.add('is-active');
      return;
    }

    isTransitioning = true;
    prev.classList.add('is-exiting');
    prev.classList.remove('is-active');

    setTimeout(function () {
      prev.classList.remove('is-exiting');
      steps.forEach(function (el) { el.classList.remove('is-active'); });
      next.classList.add('is-active');
      isTransitioning = false;
    }, TRANSITION_MS);
  }

  /* ── Summary ── */
  function renderSummary() {
    if (!summaryEl) return;
    var d = getFormData();
    var deliveryLabel = d.deliveryMethod === 'delivery' ? '🚚 Entrega a domicilio' : d.deliveryMethod === 'pickup' ? '🏪 Recolección en tienda' : '—';

    var html =
      '<div class="quote-summary-grid">' +
      '<article class="summary-card">' +
      '<h4 class="summary-card-title">Cliente</h4>' +
      '<ul class="summary-card-list">' +
      '<li><span>👤</span><span>' + escapeHtml(d.name) + '</span></li>' +
      '<li><span>📱</span><span>' + escapeHtml(d.phone) + '</span></li>' +
      '<li><span>📧</span><span>' + escapeHtml(d.email || 'No indicado') + '</span></li>' +
      '</ul></article>' +
      '<article class="summary-card">' +
      '<h4 class="summary-card-title">Evento</h4>' +
      '<ul class="summary-card-list">' +
      '<li><span>🎉</span><span>' + escapeHtml(displayLabel(d.eventType)) + '</span></li>' +
      '<li><span>📅</span><span>' + escapeHtml(formatDateDisplay(d.eventDate)) + '</span></li>' +
      '<li><span>👥</span><span>' + escapeHtml(d.guestCount) + ' invitados</span></li>' +
      '<li><span>' + (d.deliveryMethod === 'delivery' ? '🚚' : '🏪') + '</span><span>' + escapeHtml(deliveryLabel.replace(/^[^\s]+ /, '')) + '</span></li>' +
      '</ul></article>' +
      '<article class="summary-card">' +
      '<h4 class="summary-card-title">Pastel</h4>' +
      '<ul class="summary-card-list">' +
      '<li><span>🎂</span><span>' + escapeHtml(displayLabel(d.productType)) + '</span></li>' +
      '<li><span>🍫</span><span>' + escapeHtml(d.flavor || 'Por definir') + '</span></li>' +
      '<li><span>💰</span><span>' + escapeHtml(displayLabel(d.budget) || 'Por definir') + '</span></li>' +
      (d.designNotes ? '<li><span>✨</span><span>' + escapeHtml(d.designNotes) + '</span></li>' : '') +
      '</ul></article>';

    if (inspirationPreview || d.additionalNotes) {
      html += '<article class="summary-card"><h4 class="summary-card-title">Referencia</h4><ul class="summary-card-list">';
      if (inspirationPreview && inspirationPreview.dataUrl) {
        html += '<li><img class="summary-thumb" src="' + inspirationPreview.dataUrl + '" alt="Referencia"></li>';
      } else if (inspirationPreview) {
        html += '<li><span>🖼️</span><span>' + escapeHtml(inspirationPreview.name) + '</span></li>';
      }
      if (d.additionalNotes) {
        html += '<li><span>📝</span><span>' + escapeHtml(d.additionalNotes) + '</span></li>';
      }
      html += '</ul></article>';
    }

    html += '</div>';
    summaryEl.innerHTML = html;
  }

  /* ── CRM lead payload (integration-ready) ── */
  function generateId() {
    return 'lead_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
  }

  function buildLeadPayload(data) {
    return {
      id: generateId(),
      timestamp: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      customer: {
        name: data.name,
        phone: data.phone,
        email: data.email || null
      },
      event: {
        type: data.eventType,
        date: data.eventDate,
        guests: parseInt(data.guestCount, 10),
        delivery: data.deliveryMethod
      },
      product: {
        type: data.productType,
        flavor: data.flavor || null,
        budget: data.budget || null,
        style: data.designNotes || null,
        notes: data.additionalNotes || null
      },
      referenceImage: inspirationPreview
        ? { name: inspirationPreview.name, preview: inspirationPreview.dataUrl || null }
        : null,
      status: 'new',
      source: 'website_quote_generator',
      meta: { version: 2, exportReady: true }
    };
  }

  function normalizeLead(lead) {
    if (lead.customer) {
      return {
        id: lead.id,
        createdAt: lead.timestamp || lead.createdAt,
        name: lead.customer.name,
        phone: lead.customer.phone,
        email: lead.customer.email,
        eventType: lead.event.type,
        eventDate: lead.event.date,
        guestCount: String(lead.event.guests),
        deliveryMethod: lead.event.delivery,
        productType: lead.product.type,
        flavor: lead.product.flavor,
        budget: lead.product.budget,
        designNotes: lead.product.style,
        additionalNotes: lead.product.notes,
        status: lead.status || 'new'
      };
    }
    return lead;
  }

  function getLeads() {
    try {
      var raw = localStorage.getItem(LEADS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveLeads(leads) {
    localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(leads));
  }

  function saveLead(payload) {
    var leads = getLeads();
    leads.unshift(payload);
    saveLeads(leads);
    return payload;
  }

  /* ── WhatsApp ── */
  function buildWhatsAppMessage(data) {
    var lines = [
      'Hola God Save The Sweet, quiero cotizar un pedido personalizado:',
      '',
      'Nombre:', data.name,
      'WhatsApp:', data.phone,
      'Email:', data.email || 'No indicado',
      'Tipo de evento:', displayLabel(data.eventType),
      'Fecha del evento:', formatDateDisplay(data.eventDate),
      'Número de invitados:', data.guestCount,
      'Entrega o recolección:', data.deliveryMethod === 'delivery' ? 'Entrega' : 'Recolección',
      'Producto:', displayLabel(data.productType),
      'Sabor:', data.flavor || 'No indicado',
      'Presupuesto:', displayLabel(data.budget) || 'No indicado',
      'Notas de diseño:', data.designNotes || 'No indicadas',
      'Notas adicionales:', data.additionalNotes || 'No indicadas'
    ];
    if (data.inspirationFileName) {
      lines.push('', 'Archivo de inspiración:', data.inspirationFileName + ' (lo adjuntaré en el chat)');
    }
    return lines.join('\n');
  }

  function openWhatsApp(message) {
    window.open(
      'https://wa.me/' + BUSINESS_WHATSAPP + '?text=' + encodeURIComponent(message),
      '_blank',
      'noopener,noreferrer'
    );
  }

  /* ── Confirmation flow ── */
  function runConfirmationFlow(data, message) {
    saveLead(buildLeadPayload(data));

    if (quoteHeader) quoteHeader.hidden = true;
    form.hidden = true;
    if (quoteFooter) quoteFooter.hidden = true;

    var statusEl = document.getElementById('quote-confirm-status');
    var countdownEl = document.getElementById('quote-confirm-countdown');
    var loaderEl = document.getElementById('quote-confirm-loader');

    confirmPanel.classList.add('is-visible');
    confirmPanel.hidden = false;

    if (loaderEl) loaderEl.hidden = false;
    if (countdownEl) countdownEl.hidden = true;
    if (statusEl) statusEl.textContent = 'Estamos preparando tu cotización personalizada…';

    setTimeout(function () {
      if (loaderEl) loaderEl.hidden = true;
      if (statusEl) statusEl.textContent = 'Preparando WhatsApp…';
      if (countdownEl) {
        countdownEl.hidden = false;
        var count = 3;
        countdownEl.textContent = count;
        var interval = setInterval(function () {
          count -= 1;
          if (count > 0) {
            countdownEl.textContent = count;
          } else {
            clearInterval(interval);
            countdownEl.hidden = true;
            if (statusEl) statusEl.textContent = '¡Listo! Abriendo WhatsApp…';
            openWhatsApp(message);
            setTimeout(function () {
              if (statusEl) statusEl.textContent = 'Tu cotización está lista. Si no se abrió, revisa ventanas emergentes.';
            }, 800);
          }
        }, 1000);
      }
    }, 1800);
  }

  function submitQuote() {
    var data = getFormData();
    runConfirmationFlow(data, buildWhatsAppMessage(data));
  }

  /* ── Upload zone ── */
  function initUploadZone() {
    var zone = document.getElementById('quote-upload-zone');
    var input = getField('quote-inspiration');
    var preview = document.getElementById('quote-upload-preview');
    var previewImg = document.getElementById('quote-upload-preview-img');
    var previewName = document.getElementById('quote-upload-preview-name');
    var removeBtn = document.getElementById('quote-upload-remove');

    if (!zone || !input) return;

    function handleFile(file) {
      if (!file || !file.type.startsWith('image/')) return;
      inspirationPreview = { name: file.name, dataUrl: null };
      var reader = new FileReader();
      reader.onload = function (e) {
        inspirationPreview.dataUrl = e.target.result;
        if (previewImg) previewImg.src = e.target.result;
        if (previewName) previewName.textContent = file.name;
        if (preview) preview.classList.add('is-visible');
        zone.hidden = true;
      };
      reader.readAsDataURL(file);
    }

    zone.addEventListener('click', function () { input.click(); });
    zone.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        input.click();
      }
    });
    zone.addEventListener('dragover', function (e) {
      e.preventDefault();
      zone.classList.add('is-dragover');
    });
    zone.addEventListener('dragleave', function () { zone.classList.remove('is-dragover'); });
    zone.addEventListener('drop', function (e) {
      e.preventDefault();
      zone.classList.remove('is-dragover');
      if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });
    input.addEventListener('change', function () {
      if (input.files[0]) handleFile(input.files[0]);
    });

    if (removeBtn) {
      removeBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        inspirationPreview = null;
        input.value = '';
        if (preview) preview.classList.remove('is-visible');
        zone.hidden = false;
      });
    }
  }

  function resetUpload() {
    inspirationPreview = null;
    var input = getField('quote-inspiration');
    var zone = document.getElementById('quote-upload-zone');
    var preview = document.getElementById('quote-upload-preview');
    if (input) input.value = '';
    if (zone) zone.hidden = false;
    if (preview) preview.classList.remove('is-visible');
  }

  /* ── Modal lifecycle ── */
  function resetForm() {
    form.reset();
    clearErrors();
    resetCardGroups();
    resetUpload();
    currentStep = 1;
    form.hidden = false;
    if (quoteHeader) quoteHeader.hidden = false;
    if (quoteFooter) quoteFooter.hidden = false;
    confirmPanel.classList.remove('is-visible');
    confirmPanel.hidden = true;
    showStep(1, true);
  }

  function openModal(preset) {
    lastFocused = document.activeElement;
    resetForm();
    if (preset && preset.productType) {
      var prodGroup = modal.querySelector('[data-card-group][data-field="quote-product-type"]');
      if (prodGroup) selectCard(prodGroup, preset.productType);
    }
    if (preset && preset.eventType) {
      var evtGroup = modal.querySelector('[data-card-group][data-field="quote-event-type"]');
      if (evtGroup) selectCard(evtGroup, preset.eventType);
    }
    modal.classList.add('is-open');
    modal.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { getField('quote-name').focus(); }, 320);
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('hidden', '');
    document.body.style.overflow = '';
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  function handleNext() {
    if (isTransitioning) return;
    if (!validateStep(currentStep)) {
      var invalid = modal.querySelector('.is-invalid input, .is-invalid textarea');
      if (invalid) invalid.focus();
      return;
    }
    if (currentStep < TOTAL_STEPS) {
      showStep(currentStep + 1);
    } else {
      submitQuote();
    }
  }

  function handleBack() {
    if (isTransitioning || currentStep <= 1) return;
    showStep(currentStep - 1);
  }

  /* ── Event bindings ── */
  btnNext.addEventListener('click', handleNext);
  btnBack.addEventListener('click', handleBack);
  btnClose.addEventListener('click', closeModal);
  overlay.addEventListener('click', closeModal);

  form.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
      e.preventDefault();
      handleNext();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('is-open') && !confirmPanel.classList.contains('is-visible')) {
      closeModal();
    }
  });

  document.querySelectorAll('.js-quote-open').forEach(function (trigger) {
    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      var preset = {};
      if (trigger.dataset.quoteProduct) preset.productType = trigger.dataset.quoteProduct;
      if (trigger.dataset.quoteEvent) preset.eventType = trigger.dataset.quoteEvent;
      openModal(preset);
    });
  });

  var confirmClose = document.getElementById('quote-confirm-close');
  if (confirmClose) confirmClose.addEventListener('click', closeModal);

  initCardGroups();
  initUploadZone();
  initValueInputs();

  function initValueInputs() {
    ['quote-event-date', 'quote-guests'].forEach(function (id) {
      var el = getField(id);
      if (!el) return;
      function sync() {
        var wrap = el.closest('.gst-input');
        if (wrap) wrap.classList.toggle('has-value', !!el.value);
      }
      el.addEventListener('change', sync);
      el.addEventListener('input', sync);
    });
  }

  var today = new Date().toISOString().split('T')[0];
  var dateInput = getField('quote-event-date');
  if (dateInput) dateInput.setAttribute('min', today);

  /* ── Admin CRM ── */
  function renderAdminDashboard() {
    var gridEl = document.getElementById('admin-leads-grid');
    var totalEl = document.getElementById('admin-total-leads');
    var newEl = document.getElementById('admin-new-leads');
    if (!gridEl) return;

    var leads = getLeads().map(normalizeLead);
    if (totalEl) totalEl.textContent = leads.length;
    if (newEl) newEl.textContent = leads.filter(function (l) { return l.status === 'new'; }).length;

    if (leads.length === 0) {
      gridEl.innerHTML = '<div class="admin-empty">No hay leads guardados todavía.</div>';
      return;
    }

    gridEl.innerHTML = leads.map(function (lead) {
      var opts = STATUS_OPTIONS.map(function (s) {
        return '<option value="' + s + '"' + (lead.status === s ? ' selected' : '') + '>' + STATUS_LABELS[s] + '</option>';
      }).join('');
      return (
        '<article class="admin-lead-card">' +
        '<h3>' + escapeHtml(lead.name) + '</h3>' +
        '<p class="admin-lead-meta">' + formatAdminDate(lead.createdAt) + '</p>' +
        '<p class="admin-lead-detail"><strong>Tel:</strong> ' + escapeHtml(lead.phone) + '</p>' +
        '<p class="admin-lead-detail"><strong>Evento:</strong> ' + escapeHtml(formatDateShort(lead.eventDate)) + '</p>' +
        '<p class="admin-lead-detail"><strong>Producto:</strong> ' + escapeHtml(displayLabel(lead.productType)) + '</p>' +
        '<p class="admin-lead-detail"><strong>Presupuesto:</strong> ' + escapeHtml(displayLabel(lead.budget)) + '</p>' +
        '<select class="admin-status-select" data-lead-id="' + escapeHtml(lead.id) + '" aria-label="Estado">' + opts + '</select>' +
        '</article>'
      );
    }).join('');

    gridEl.querySelectorAll('.admin-status-select').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var id = sel.getAttribute('data-lead-id');
        saveLeads(getLeads().map(function (l) {
          if (l.id === id) l.status = sel.value;
          return l;
        }));
        renderAdminDashboard();
      });
    });
  }

  function formatAdminDate(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function checkAdminRoute() {
    var isAdmin = window.location.hash === '#admin-leads';
    document.body.classList.toggle('gst-admin-mode', isAdmin);
    if (isAdmin) renderAdminDashboard();
  }

  window.addEventListener('hashchange', checkAdminRoute);
  checkAdminRoute();

  var adminBack = document.getElementById('admin-back-link');
  if (adminBack) {
    adminBack.addEventListener('click', function (e) {
      e.preventDefault();
      window.location.hash = '';
    });
  }

  /* ── Public API ── */
  window.GSTQuote = {
    BUSINESS_WHATSAPP: BUSINESS_WHATSAPP,
    openQuoteModal: openModal,
    getLeads: getLeads,
    buildLeadPayload: buildLeadPayload
  };
})();
