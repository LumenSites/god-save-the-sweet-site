/**
 * Spine Clinic Polanco — Premium Demo Website
 * JavaScript: Navigation, animations, form validation, WhatsApp integration
 */

(function () {
  'use strict';

  /* ==========================================================================
     Configuration
     ========================================================================== */
  const CONFIG = {
    whatsappNumber: '525552032727',
    whatsappDefaultMessage:
      'Hola. Me gustaría recibir información sobre una valoración en Spine Clinic Polanco.',
  };

  /* ==========================================================================
     DOM Elements
     ========================================================================== */
  const header = document.getElementById('header');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const appointmentForm = document.getElementById('appointmentForm');
  const chatMessages = document.getElementById('chatMessages');

  /* ==========================================================================
     Navigation
     ========================================================================== */

  /** Toggle mobile navigation menu */
  function initMobileNav() {
    if (!navToggle || !navMenu) return;

    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('is-open');
      navToggle.classList.toggle('is-active', isOpen);
      navToggle.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu when clicking a link
    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('is-open');
        navToggle.classList.remove('is-active');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
        navMenu.classList.remove('is-open');
        navToggle.classList.remove('is-active');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /** Add shadow to header on scroll */
  function initHeaderScroll() {
    if (!header) return;

    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 20);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ==========================================================================
     Scroll Animations
     ========================================================================== */

  /** Reveal elements on scroll using Intersection Observer */
  function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('[data-animate]');
    if (!animatedElements.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      animatedElements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    animatedElements.forEach((el) => observer.observe(el));
  }

  /* ==========================================================================
     AI Chat Animation
     ========================================================================== */

  /** Animate chat messages appearing sequentially */
  function initChatAnimation() {
    if (!chatMessages) return;

    const messages = chatMessages.querySelectorAll('.chat-msg');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      messages.forEach((msg) => msg.classList.add('is-visible'));
      return;
    }

    let hasAnimated = false;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            hasAnimated = true;
            animateChatMessages(messages);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(chatMessages);
  }

  /** Show chat messages with staggered delay */
  function animateChatMessages(messages) {
    messages.forEach((msg) => {
      const delay = parseInt(msg.dataset.delay, 10) || 0;
      setTimeout(() => {
        msg.classList.add('is-visible');
        // Auto-scroll to latest message
        const chatContainer = msg.closest('.phone-mock__messages, .ai-chat__messages');
        if (chatContainer) {
          chatContainer.scrollTop = chatContainer.scrollHeight;
        }
      }, delay);
    });
  }

  /* ==========================================================================
     Appointment Form
     ========================================================================== */

  /** Initialize form validation and WhatsApp submission */
  function initAppointmentForm() {
    if (!appointmentForm) return;

    const fechaInput = document.getElementById('fecha');

    // Set minimum date to today
    if (fechaInput) {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      fechaInput.min = `${yyyy}-${mm}-${dd}`;
    }

    appointmentForm.addEventListener('submit', handleFormSubmit);

    // Clear errors on input
    appointmentForm.querySelectorAll('.form-input').forEach((input) => {
      input.addEventListener('input', () => clearFieldError(input));
      input.addEventListener('change', () => clearFieldError(input));
    });
  }

  /** Handle form submission */
  function handleFormSubmit(e) {
    e.preventDefault();

    const formData = {
      nombre: document.getElementById('nombre').value.trim(),
      telefono: document.getElementById('telefono').value.trim(),
      motivo: document.getElementById('motivo').value,
      fecha: document.getElementById('fecha').value,
    };

    if (!validateForm(formData)) return;

    const message = buildWhatsAppMessage(formData);
    openWhatsApp(message);
  }

  /** Validate all form fields */
  function validateForm(data) {
    let isValid = true;

    // Nombre
    if (!data.nombre) {
      showFieldError('nombre', 'Por favor ingresa tu nombre.');
      isValid = false;
    } else if (data.nombre.length < 2) {
      showFieldError('nombre', 'El nombre debe tener al menos 2 caracteres.');
      isValid = false;
    }

    // Teléfono
    if (!data.telefono) {
      showFieldError('telefono', 'Por favor ingresa tu teléfono.');
      isValid = false;
    } else if (!isValidPhone(data.telefono)) {
      showFieldError('telefono', 'Ingresa un número de teléfono válido.');
      isValid = false;
    }

    // Motivo
    if (!data.motivo) {
      showFieldError('motivo', 'Por favor selecciona un motivo.');
      isValid = false;
    }

    // Fecha
    if (!data.fecha) {
      showFieldError('fecha', 'Por favor selecciona una fecha preferida.');
      isValid = false;
    } else if (!isValidDate(data.fecha)) {
      showFieldError('fecha', 'La fecha debe ser hoy o posterior.');
      isValid = false;
    }

    return isValid;
  }

  /** Validate phone number format (Mexican) */
  function isValidPhone(phone) {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length >= 10 && cleaned.length <= 12;
  }

  /** Validate date is today or in the future */
  function isValidDate(dateString) {
    const selected = new Date(dateString + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selected >= today;
  }

  /** Show validation error for a field */
  function showFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const errorEl = document.getElementById(`error-${fieldId}`);

    if (input) input.classList.add('is-error');
    if (errorEl) errorEl.textContent = message;
  }

  /** Clear validation error for a field */
  function clearFieldError(input) {
    input.classList.remove('is-error');
    const errorEl = document.getElementById(`error-${input.id}`);
    if (errorEl) errorEl.textContent = '';
  }

  /** Build WhatsApp message from form data */
  function buildWhatsAppMessage(data) {
    const formattedDate = formatDate(data.fecha);

    return (
      `Hola, me gustaría agendar una valoración en Spine Clinic Polanco.\n\n` +
      `*Nombre:* ${data.nombre}\n` +
      `*Teléfono:* ${data.telefono}\n` +
      `*Motivo:* ${data.motivo}\n` +
      `*Fecha preferida:* ${formattedDate}`
    );
  }

  /** Format date string to readable Spanish format */
  function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('es-MX', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  /* ==========================================================================
     WhatsApp Integration
     ========================================================================== */

  /** Open WhatsApp with encoded message */
  function openWhatsApp(message) {
    const encodedMessage = encodeURIComponent(message);
    const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodedMessage}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  /* ==========================================================================
     Smooth Scroll (fallback for older browsers)
     ========================================================================== */

  /** Enhance anchor link scrolling with header offset */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();

        const headerHeight = header ? header.offsetHeight : 72;
        const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth',
        });
      });
    });
  }

  /* ==========================================================================
     Initialize
     ========================================================================== */

  function init() {
    initMobileNav();
    initHeaderScroll();
    initScrollAnimations();
    initChatAnimation();
    initAppointmentForm();
    initSmoothScroll();
  }

  // Run when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
