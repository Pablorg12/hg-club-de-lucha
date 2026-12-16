document.addEventListener('DOMContentLoaded', () => {
    // Año actual en el footer
    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // 1. MENÚ MÓVIL
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileMenuIcon = document.getElementById('mobile-menu-icon');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            const isHidden = mobileMenu.classList.contains('hidden');
            if (isHidden) {
                mobileMenu.classList.remove('hidden');
                mobileMenuIcon.classList.remove('fa-bars');
                mobileMenuIcon.classList.add('fa-xmark');
            } else {
                mobileMenu.classList.add('hidden');
                mobileMenuIcon.classList.remove('fa-xmark');
                mobileMenuIcon.classList.add('fa-bars');
            }
        });

        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.add('hidden');
                mobileMenuIcon.classList.remove('fa-xmark');
                mobileMenuIcon.classList.add('fa-bars');
            });
        });
    }

    // 2. INDICADOR DINÁMICO DE HORARIO EN TIEMPO REAL (ZONA HORARIA MADRID)
    function updateGymStatus() {
        const now = new Date();
        const madridTimeStr = now.toLocaleString("en-US", { timeZone: "Europe/Madrid" });
        const madridDate = new Date(madridTimeStr);

        const day = madridDate.getDay(); // 0 = Domingo, 1 = Lunes, ..., 6 = Sábado
        const hours = madridDate.getHours();
        const minutes = madridDate.getMinutes();
        const currentMinutes = hours * 60 + minutes;

        // Formatear reloj
        const formattedTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
        const clockEl = document.getElementById('madrid-clock');
        if (clockEl) clockEl.textContent = formattedTime;

        // Franjas de Lunes (1) a Viernes (5):
        // Mañana: 8:45 (525 min) a 10:00 (600 min)
        // Tarde: 17:00 (1020 min) a 22:00 (1320 min)
        const morningStart = 8 * 60 + 45;
        const morningEnd = 10 * 60;
        const eveningStart = 17 * 60;
        const eveningEnd = 22 * 60;

        const isWeekday = day >= 1 && day <= 5;
        const isOpenMorning = isWeekday && currentMinutes >= morningStart && currentMinutes < morningEnd;
        const isOpenEvening = isWeekday && currentMinutes >= eveningStart && currentMinutes < eveningEnd;
        const isOpenNow = isOpenMorning || isOpenEvening;

        // Elementos DOM del Hero y de la Sección Horarios
        const heroDot = document.getElementById('hero-status-dot');
        const heroText = document.getElementById('hero-status-text');
        const statusRing = document.getElementById('status-indicator-ring');
        const statusPulse = document.getElementById('status-indicator-pulse');
        const statusTitle = document.getElementById('status-main-title');
        const statusSub = document.getElementById('status-sub-detail');

        if (isOpenNow) {
            const closingTime = isOpenMorning ? "10:00" : "22:00";

            if (heroDot) heroDot.className = "w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse";
            if (heroText) heroText.innerHTML = `<span class="text-emerald-400 font-bold">Abierto ahora</span> · Cierra a las ${closingTime}`;

            if (statusRing) statusRing.className = "w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0";
            if (statusPulse) statusPulse.className = "w-4 h-4 rounded-full bg-emerald-400 animate-ping";
            if (statusTitle) {
                statusTitle.textContent = "ABIERTO AHORA";
                statusTitle.className = "font-display font-bold text-2xl uppercase text-emerald-400";
            }
            if (statusSub) statusSub.textContent = `Turno en activo · Entrenamiento hasta las ${closingTime}`;
        } else {
            let nextOpeningText = "";
            if (isWeekday && currentMinutes < morningStart) {
                nextOpeningText = "Abre hoy a las 8:45";
            } else if (isWeekday && currentMinutes >= morningEnd && currentMinutes < eveningStart) {
                nextOpeningText = "Abre hoy a las 17:00";
            } else if (day === 5 && currentMinutes >= eveningEnd) {
                nextOpeningText = "Abre el lunes a las 8:45";
            } else if (day === 6 || day === 0) {
                nextOpeningText = "Abre el lunes a las 8:45";
            } else {
                nextOpeningText = "Abre mañana a las 8:45";
            }

            if (heroDot) heroDot.className = "w-2.5 h-2.5 rounded-full bg-crimson-500";
            if (heroText) heroText.innerHTML = `<span class="text-crimson-400 font-bold">Cerrado ahora</span> · ${nextOpeningText}`;

            if (statusRing) statusRing.className = "w-12 h-12 rounded-xl bg-crimson-600/20 border border-crimson-500/40 flex items-center justify-center shrink-0";
            if (statusPulse) statusPulse.className = "w-4 h-4 rounded-full bg-crimson-500";
            if (statusTitle) {
                statusTitle.textContent = "CERRADO AHORA";
                statusTitle.className = "font-display font-bold text-2xl uppercase text-crimson-500";
            }
            if (statusSub) statusSub.textContent = nextOpeningText;
        }

        // Resaltar fila del día actual en la tabla
        document.querySelectorAll('.schedule-row').forEach(row => {
            const rowDay = parseInt(row.getAttribute('data-day'), 10);
            const badge = row.querySelector('.day-badge');
            if (rowDay === day) {
                row.classList.add('bg-carbon-900/90', 'border-l-4', 'border-l-crimson-600');
                if (badge) badge.classList.remove('hidden');
            } else {
                row.classList.remove('bg-carbon-900/90', 'border-l-4', 'border-l-crimson-600');
                if (badge) badge.classList.add('hidden');
            }
        });
    }

    updateGymStatus();
    setInterval(updateGymStatus, 30000);

    // 3. ANIMACIONES DE APARICIÓN AL HACER SCROLL (IntersectionObserver)
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.12 });

    revealElements.forEach(el => revealObserver.observe(el));

    // 4. ACORDEÓN Y FILTRO DE PREGUNTAS FRECUENTES (FAQ)
    const faqItems = document.querySelectorAll('.faq-item');
    const faqFilterBtns = document.querySelectorAll('.faq-filter-btn');

    faqItems.forEach(item => {
        const trigger = item.querySelector('.faq-trigger');
        if (!trigger) return;

        trigger.addEventListener('click', () => {
            const isOpen = item.getAttribute('data-open') === 'true';

            // Cerrar las demás preguntas para mantener la lectura limpia
            faqItems.forEach(otherItem => {
                otherItem.setAttribute('data-open', 'false');
                const otherTrigger = otherItem.querySelector('.faq-trigger');
                if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
            });

            if (!isOpen) {
                item.setAttribute('data-open', 'true');
                trigger.setAttribute('aria-expanded', 'true');
            }
        });
    });

    faqFilterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const selectedCategory = btn.getAttribute('data-faq-filter');

            // Actualizar estado visual de los botones de filtro
            faqFilterBtns.forEach(b => {
                b.classList.remove('bg-ink', 'text-white');
                b.classList.add('bg-white/80', 'text-ink', 'border', 'border-stone-300');
            });
            btn.classList.remove('bg-white/80', 'text-ink', 'border', 'border-stone-300');
            btn.classList.add('bg-ink', 'text-white');

            // Mostrar/ocultar preguntas según categoría
            let firstVisibleOpened = false;
            faqItems.forEach(item => {
                const itemCategory = item.getAttribute('data-category');
                const trigger = item.querySelector('.faq-trigger');
                const matches = selectedCategory === 'all' || itemCategory === selectedCategory;

                if (matches) {
                    item.classList.remove('hidden');
                    if (!firstVisibleOpened) {
                        item.setAttribute('data-open', 'true');
                        if (trigger) trigger.setAttribute('aria-expanded', 'true');
                        firstVisibleOpened = true;
                    } else {
                        item.setAttribute('data-open', 'false');
                        if (trigger) trigger.setAttribute('aria-expanded', 'false');
                    }
                } else {
                    item.classList.add('hidden');
                }
            });
        });
    });

    // 5. FORMULARIO DE RESERVA DE CLASE DE PRUEBA -> WHATSAPP
    const trialForm = document.getElementById('trial-form');
    const successBox = document.getElementById('form-success-box');
    const fallbackWaLink = document.getElementById('fallback-wa-link');

    if (trialForm) {
        trialForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('user-name').value.trim();
            const phone = document.getElementById('user-phone').value.trim();
            const discipline = document.getElementById('user-discipline').value;
            const schedule = document.getElementById('user-schedule').value;
            const level = document.getElementById('user-level').value;
            const notes = document.getElementById('user-notes').value.trim();

            let message = `¡Hola HG Club de Lucha! Me gustaría reservar una *clase de prueba gratuita*.\n\n`;
            message += `👤 *Nombre:* ${name}\n`;
            if (phone) {
                message += `📱 *Teléfono:* ${phone}\n`;
            }
            message += `🥊 *Disciplina:* ${discipline}\n`;
            message += `🕒 *Horario preferido:* ${schedule}\n`;
            message += `📊 *Nivel:* ${level}`;
            if (notes) {
                message += `\n💬 *Comentario:* ${notes}`;
            }

            const encodedMessage = encodeURIComponent(message);
            const whatsappUrl = `https://wa.me/34614107618?text=${encodedMessage}`;

            if (fallbackWaLink) fallbackWaLink.href = whatsappUrl;
            if (successBox) successBox.classList.remove('hidden');

            // Abrir WhatsApp en nueva pestaña
            window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        });
    }

    // 6. POP-UP FLOTANTE DE INSTAGRAM
    const igToggleBtn = document.getElementById('ig-toggle-btn');
    const igPopup = document.getElementById('ig-popup');
    const closeIgPopup = document.getElementById('close-ig-popup');
    const igContainer = document.getElementById('ig-widget-container');

    if (igToggleBtn && igPopup && igContainer) {
        const toggleIgModal = (forceClose = false) => {
            const isOpen = !igPopup.classList.contains('hidden');

            if (isOpen || forceClose) {
                igPopup.classList.add('scale-95', 'opacity-0');
                igToggleBtn.setAttribute('aria-expanded', 'false');
                setTimeout(() => {
                    igPopup.classList.add('hidden');
                }, 200);
            } else {
                igPopup.classList.remove('hidden');
                igToggleBtn.setAttribute('aria-expanded', 'true');
                requestAnimationFrame(() => {
                    igPopup.classList.remove('scale-95', 'opacity-0');
                });
            }
        };

        igToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleIgModal();
        });

        if (closeIgPopup) {
            closeIgPopup.addEventListener('click', () => toggleIgModal(true));
        }

        // Cerrar al hacer clic fuera del widget
        document.addEventListener('click', (e) => {
            if (!igContainer.contains(e.target) && !igPopup.classList.contains('hidden')) {
                toggleIgModal(true);
            }
        });
    }
});

// Preseleccionar disciplina al pulsar "Probar clase" desde las tarjetas
function selectDiscipline(disciplineName) {
    const select = document.getElementById('user-discipline');
    if (select) {
        for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].value === disciplineName) {
                select.selectedIndex = i;
                break;
            }
        }
    }
}

// Copiar dirección al portapapeles de forma segura
// Sustituye tu función copyAddress() por esta versión moderna con fallback:
async function copyAddress() {
    const addressText = "C. de Villajoyosa, 77 (posterior, local 2), Villaverde, 28041 Madrid";
    const feedback = document.getElementById('copy-feedback');

    try {
        await navigator.clipboard.writeText(addressText);
        if (feedback) {
            feedback.classList.remove('hidden');
            setTimeout(() => feedback.classList.add('hidden'), 3000);
        }
    } catch (err) {
        // Fallback por si se abre en local (file://) sin HTTPS
        const tempInput = document.createElement("input");
        tempInput.value = addressText;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
        if (feedback) {
            feedback.classList.remove('hidden');
            setTimeout(() => feedback.classList.add('hidden'), 3000);
        }
    }
}