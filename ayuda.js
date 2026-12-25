/* ===================================================
   ISpeedType — AYUDA POR MODO

   Añade un botón "?" junto al título de cada modo:
     · al pasar el cursor (o enfocarlo con el teclado) sale un resumen de una línea
     · al hacer clic se abre una ventana con el mini tutorial completo
     · la primera vez que se visita la web los botones laten suavemente hasta que
       el usuario abre alguna ayuda (se recuerda en localStorage)

   No toca la lógica de los modos: solo envuelve cada título y añade el botón, por lo
   que sigue funcionando aunque el motor de traducción reescriba el texto del título.
   La ventana reutiliza las clases del Salón de Logros (.achievements-*), así que
   hereda los colores de todos los temas sin CSS propio por tema.

   Para añadir o editar un modo: ver el objeto MODES (textos en es / en).
   =================================================== */
(function () {
    'use strict';

    const SEEN_KEY = 'speedtype-help-seen';

    // ---------------------------------------------------
    // Contenido. "target" localiza el título del modo en la página.
    // ---------------------------------------------------
    const MODES = [
        {
            id: 'classic', icon: '⌨️', target: '#setup-section .card-header h2', place: 'after',
            es: {
                title: 'Prueba clásica',
                tip: 'Escribe un texto lo más rápido y limpio que puedas. Mide tus WPM y tu precisión.',
                how: [
                    'Pega o escribe el texto que quieres practicar, o elige una categoría (Corto, Filosofía, Dichos y Refranes…).',
                    'Pulsa «Comenzar prueba» o la tecla Enter.',
                    'Escribe lo que ves. Las letras correctas se marcan y los errores se ponen en rojo; con Retroceso los corriges.',
                    'Al terminar ves tus WPM, tu precisión y tus récords.'
                ],
                notes: [
                    'WPM = palabras por minuto. La precisión baja con cada error.',
                    'Si el texto es repetitivo o demasiado raro, no cuenta para logros: puedes jugarlo igual en «Modo Práctica».'
                ],
                tip2: 'Mira el texto unas letras por delante de lo que escribes: así mantienes el ritmo.'
            },
            en: {
                title: 'Classic test',
                tip: 'Type a text as fast and cleanly as you can. It measures your WPM and accuracy.',
                how: [
                    'Paste or type the text you want to practice, or pick a category (Short, Philosophy, Sayings and Proverbs…).',
                    'Press “Start test” or the Enter key.',
                    'Type what you see. Correct letters are marked and mistakes turn red; use Backspace to fix them.',
                    'When you finish you see your WPM, accuracy and records.'
                ],
                notes: [
                    'WPM = words per minute. Accuracy drops with every mistake.',
                    'If the text is too repetitive or odd it does not count for achievements: you can still play it in “Practice mode”.'
                ],
                tip2: 'Read a few letters ahead of what you are typing to keep your rhythm.'
            }
        },
        {
            id: 'lives', icon: '❤️', target: '[data-i18n="ui.lives-title"]',
            es: {
                title: 'Modo Vidas',
                tip: 'Modo supervivencia: cada error te cuesta una vida. Si te quedas sin vidas, pierdes.',
                how: [
                    'Activa el interruptor y elige la dificultad: Fácil (10 vidas), Medio (5), Difícil (3) o Hardcore (1).',
                    'Empieza la prueba con un texto, como siempre.',
                    'Cada vez que te equivocas pierdes un corazón.',
                    'Si terminas el texto con al menos una vida, ganas.'
                ],
                notes: [
                    'Solo se puede activar un modo especial a la vez: al encender este se apaga el anterior.',
                    'Hardcore te deja una sola vida: el primer error acaba la partida.'
                ],
                tip2: 'Baja un poco la velocidad. Un error cuesta más que unos segundos.'
            },
            en: {
                title: 'Lives mode',
                tip: 'Survival mode: every mistake costs a life. Run out of lives and you lose.',
                how: [
                    'Turn the switch on and pick a difficulty: Easy (10 lives), Medium (5), Hard (3) or Hardcore (1).',
                    'Start the test with a text, as usual.',
                    'Every time you make a mistake you lose a heart.',
                    'If you finish the text with at least one life left, you win.'
                ],
                notes: [
                    'Only one special mode can be on at a time: turning this one on turns the previous one off.',
                    'Hardcore leaves you a single life: the first mistake ends the run.'
                ],
                tip2: 'Slow down a little. A mistake costs more than a few seconds.'
            }
        },
        {
            id: 'fade', icon: '🌫️', target: '[data-i18n="ui.fade-title"]',
            es: {
                title: 'Modo Desvanecimiento',
                tip: 'El texto se va borrando mientras escribes. Escribe cada letra antes de que desaparezca.',
                how: [
                    'Activa el interruptor y elige la velocidad: Lento (20 WPM), Medio (40), Rápido (60) o Pro (80).',
                    'Empieza la prueba: el texto empieza a desvanecerse letra a letra, desde el principio.',
                    'Escribe más rápido de lo que se desvanece: si el texto borrado te alcanza, pierdes la partida.'
                ],
                notes: [
                    'La velocidad elegida es la rapidez con la que desaparece el texto, no tu meta de escritura.',
                    'No puedes volver con Retroceso a letras que ya se desvanecieron.'
                ],
                tip2: 'No te detengas a corregir cada detalle: mantén el ritmo y memoriza la frase en bloques.'
            },
            en: {
                title: 'Fade mode',
                tip: 'The text fades away as you type. Type each letter before it disappears.',
                how: [
                    'Turn the switch on and pick a speed: Slow (20 WPM), Medium (40), Fast (60) or Pro (80).',
                    'Start the test: the text begins to fade letter by letter, from the start.',
                    'Type faster than it fades: if the erased text catches up with you, you lose the run.'
                ],
                notes: [
                    'The chosen speed is how fast the text disappears, not your typing goal.',
                    'You cannot Backspace into letters that have already faded.'
                ],
                tip2: 'Do not stop to fix every detail: keep the rhythm and memorize the phrase in chunks.'
            }
        },
        {
            id: 'storm', icon: '⚡', target: '[data-i18n="ui.storm-title"]',
            es: {
                title: 'Tormenta Eléctrica (Caos)',
                tip: 'Cada pocos segundos varias letras del texto se convierten en símbolos (@, #, $, *…). Escribe lo que ves.',
                how: [
                    'Activa el interruptor y elige la intensidad: Fácil (1 letra cada 5 s), Medio (2 cada 4 s), Pro (3 cada 2,5 s) o Hardcore (4 cada 1,5 s).',
                    'Empieza la prueba. Cada cierto tiempo cae un «rayo» y algunas letras que aún no escribiste cambian a símbolos.',
                    'Escribe el símbolo que aparece, no la letra original.'
                ],
                notes: [
                    'Los cambios afectan solo al texto que te falta por escribir y son permanentes en esa partida.',
                    'Pueden salir @, #, $, *, &, !, ? y %: conviene saber dónde están en tu teclado.'
                ],
                tip2: 'Mira siempre la letra siguiente justo antes de pulsar: puede haber cambiado.'
            },
            en: {
                title: 'Electric Storm (Chaos)',
                tip: 'Every few seconds some letters of the text turn into symbols (@, #, $, *…). Type what you see.',
                how: [
                    'Turn the switch on and pick an intensity: Easy (1 letter every 5 s), Medium (2 every 4 s), Pro (3 every 2.5 s) or Hardcore (4 every 1.5 s).',
                    'Start the test. Every so often a “bolt” strikes and some letters you have not typed yet change into symbols.',
                    'Type the symbol that appears, not the original letter.'
                ],
                notes: [
                    'Changes only affect text you still have to type, and they are permanent for that run.',
                    'You can get @, #, $, *, &, !, ? and %: it helps to know where they are on your keyboard.'
                ],
                tip2: 'Always check the next character right before pressing: it may have changed.'
            }
        },
        {
            id: 'deadzone', icon: '🚫', target: '[data-i18n="ui.dead-title"]',
            es: {
                title: 'Punto Muerto (Dead Zone)',
                tip: 'Algunas teclas están «rotas»: cuando te toque una, no la escribas y pulsa Espacio para saltarla.',
                how: [
                    'Activa el interruptor y elige cuántas teclas rotas: de 2 (Fácil) hasta 5.',
                    'Al empezar se sortean las teclas rotas y se muestran en un aviso sobre el texto.',
                    'Cuando la siguiente letra sea una tecla rota, pulsa Espacio para saltarla.',
                    'Las demás letras se escriben con normalidad.'
                ],
                notes: [
                    'Vale para todas las veces que aparezca esa letra en el texto, con o sin tilde.',
                    'Escribir la tecla rota, en vez de Espacio, cuenta como error. Las teclas se sortean de nuevo en cada partida.'
                ],
                tip2: 'Antes de empezar memoriza las teclas rotas: dependen de tus reflejos, no de la velocidad.'
            },
            en: {
                title: 'Dead Zone',
                tip: 'Some keys are “broken”: when one comes up, do not type it — press Space to skip it.',
                how: [
                    'Turn the switch on and choose how many broken keys: from 2 (Easy) up to 5.',
                    'When the test starts the broken keys are drawn and shown in a banner above the text.',
                    'When the next letter is a broken key, press Space to skip it.',
                    'All other letters are typed normally.'
                ],
                notes: [
                    'It applies every time that letter appears in the text, with or without an accent.',
                    'Typing the broken key instead of Space counts as a mistake. The keys are drawn again in every run.'
                ],
                tip2: 'Memorize the broken keys before you start: this mode is about reflexes, not speed.'
            }
        },
        {
            id: 'asedio', icon: '🛡️', target: '.asedio-entry-title',
            es: {
                title: 'Modo Asedio',
                tip: 'Defiende el núcleo: escribe las palabras que llegan volando antes de que lo toquen. Oleadas infinitas.',
                how: [
                    'Pulsa «Jugar». Las palabras llegan desde todos los lados hacia el núcleo del centro.',
                    'Escribe una palabra y pulsa Espacio o Enter para destruirla.',
                    'Cuando destruyes todas las de una oleada, empieza la siguiente: más rápida, con palabras más largas.',
                    'Cada palabra que toca el núcleo le quita una de sus 5 vidas. Sin vidas, el núcleo cae y termina la partida.'
                ],
                notes: [
                    'Esc pausa la partida.',
                    'Hay ráfagas masivas y palabras blindadas: avisan en pantalla cuando aparecen.',
                    'Encadenar palabras sin fallar sube tu combo.'
                ],
                tip2: 'Prioriza las palabras que están más cerca del núcleo, aunque sean las más largas.'
            },
            en: {
                title: 'Siege mode',
                tip: 'Defend the core: type the words flying in before they touch it. Endless waves.',
                how: [
                    'Press “Play”. Words fly in from every side towards the core in the center.',
                    'Type a word and press Space or Enter to destroy it.',
                    'When you destroy every word in a wave, the next one begins: faster, with longer words.',
                    'Each word that touches the core takes one of its 5 lives. With none left, the core falls and the run ends.'
                ],
                notes: [
                    'Esc pauses the game.',
                    'There are massive bursts and armored words: the screen warns you when they appear.',
                    'Chaining words without mistakes raises your combo.'
                ],
                tip2: 'Prioritize the words closest to the core, even if they are the longest.'
            }
        },
        {
            id: 'tutor', icon: '🎓', target: '.tutor-entry-title',
            es: {
                title: 'Modo Aprendizaje',
                tip: 'Aprende a colocar los dedos y a dominar el teclado desde cero, con 6 niveles progresivos.',
                how: [
                    'Pulsa «Empezar». Verás un teclado en pantalla que marca la tecla y el dedo que debes usar.',
                    'Nivel 1: fila guía (a s d f · j k l ñ). Después sumas e/i, la fila superior, la inferior, palabras reales y por último mayúsculas y puntuación.',
                    'Escribe cada texto del nivel sin mirar tu teclado físico.',
                    'Al superar un nivel puedes pasar al siguiente, repetirlo o salir cuando quieras.'
                ],
                notes: [
                    'Coloca los índices sobre la F y la J (suelen tener una marca en relieve).',
                    'No importa la velocidad al principio: importa la precisión y usar el dedo correcto.'
                ],
                tip2: 'Practica 10 minutos al día en vez de una hora de golpe: la memoria muscular se crea con constancia.'
            },
            en: {
                title: 'Learning mode',
                tip: 'Learn where your fingers go and master the keyboard from scratch, in 6 progressive levels.',
                how: [
                    'Press “Start”. An on-screen keyboard highlights the key and the finger you should use.',
                    'Level 1: home row (a s d f · j k l ñ). Then you add e/i, the top row, the bottom row, real words, and finally capitals and punctuation.',
                    'Type each level text without looking at your physical keyboard.',
                    'After clearing a level you can move on, repeat it or leave whenever you want.'
                ],
                notes: [
                    'Rest your index fingers on F and J (they usually have a raised mark).',
                    'Speed does not matter at first: accuracy and using the right finger do.'
                ],
                tip2: 'Practice 10 minutes a day instead of one hour at once: muscle memory builds with consistency.'
            }
        },
        {
            id: 'online', icon: '🌐', target: '.online-title',
            es: {
                title: 'Online',
                tip: 'Compite contra el mundo: ranking global y partidas 1v1, validadas por el servidor.',
                how: [
                    'Escribe tu nick (2 a 16 letras o números) y pulsa «Guardar». Es lo que verán los demás.',
                    'Carrera clasificatoria: escribes un texto que da el servidor y tu marca entra al ranking global.',
                    '1v1 rápido: te empareja con un rival y gana quien termine primero. Cambia tu ELO.',
                    'Crear sala / Unirse: juega contra un amigo con un código de 6 caracteres. Las salas privadas no cuentan para el ELO.',
                    '«Ranking» muestra la tabla de los mejores.'
                ],
                notes: [
                    'El servidor revisa las pulsaciones: ritmos no humanos o velocidades imposibles se rechazan.',
                    'Si abandonas en plena carrera, se cuenta como abandono.',
                    'Necesitas conexión a internet.'
                ],
                tip2: 'Para jugar con un amigo, crea una sala y envíale el código.'
            },
            en: {
                title: 'Online',
                tip: 'Compete against the world: global leaderboard and 1v1 races, validated by the server.',
                how: [
                    'Type your nickname (2 to 16 letters or numbers) and press “Save”. Others will see it.',
                    'Ranked race: you type a text given by the server and your score goes to the global leaderboard.',
                    'Quick 1v1: matches you with an opponent and whoever finishes first wins. It changes your ELO.',
                    'Create room / Join: play a friend with a 6-character code. Private rooms do not count for ELO.',
                    '“Leaderboard” shows the table of the best players.'
                ],
                notes: [
                    'The server checks your keystrokes: non-human rhythms or impossible speeds are rejected.',
                    'Leaving mid-race counts as forfeiting.',
                    'You need an internet connection.'
                ],
                tip2: 'To play a friend, create a room and send them the code.'
            }
        }
    ];

    // Textos de la interfaz de la ventana
    const UI = {
        es: { help: 'Ayuda', how: 'Cómo se juega', notes: 'Buenos datos', tip: 'Consejo', got: 'Entendido',
              prev: 'Anterior', next: 'Siguiente', close: 'Cerrar ayuda', sub: 'Mini tutorial', count: '{i} de {n}' },
        en: { help: 'Help', how: 'How to play', notes: 'Good to know', tip: 'Tip', got: 'Got it',
              prev: 'Previous', next: 'Next', close: 'Close help', sub: 'Mini tutorial', count: '{i} of {n}' }
    };

    const lang = () => (window.I18N && window.I18N.lang === 'en' ? 'en' : 'es');
    const ui = (k) => UI[lang()][k];
    const text = (m) => m[lang()];

    function esc(s) {
        return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    // ---------------------------------------------------
    // Estado
    // ---------------------------------------------------
    const buttons = new Map();   // id -> <button>
    let tipEl = null;
    let modal = null;
    let current = 0;
    let lastFocus = null;

    function seen() {
        try { return localStorage.getItem(SEEN_KEY) === '1'; } catch (e) { return true; }
    }
    function markSeen() {
        try { localStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* sin almacenamiento */ }
        document.documentElement.classList.remove('help-intro');
    }

    // ---------------------------------------------------
    // Botones "?"
    // ---------------------------------------------------
    function makeButton(mode, index) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ayuda-btn';
        b.dataset.helpMode = mode.id;
        b.setAttribute('aria-haspopup', 'dialog');
        b.textContent = '?';
        b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); hideTip(); openModal(index, b); });
        b.addEventListener('mouseenter', () => showTip(b, mode));
        b.addEventListener('focus', () => showTip(b, mode));
        b.addEventListener('mouseleave', hideTip);
        b.addEventListener('blur', hideTip);
        return b;
    }

    function labelButtons() {
        MODES.forEach(m => {
            const b = buttons.get(m.id);
            if (b) b.setAttribute('aria-label', ui('help') + ': ' + text(m).title);
        });
    }

    function attach(mode, index) {
        if (buttons.has(mode.id)) return true;
        const target = document.querySelector(mode.target);
        if (!target) return false;
        const btn = makeButton(mode, index);
        if (mode.place === 'after') {
            // Cabecera de la prueba clásica: el botón va justo detrás del <h2>
            btn.classList.add('ayuda-btn-inline');
            target.insertAdjacentElement('afterend', btn);
        } else {
            // Se envuelve el título (sin recrearlo) para que el motor de traducción siga funcionando
            const row = document.createElement('div');
            row.className = 'ayuda-row';
            target.parentNode.insertBefore(row, target);
            row.appendChild(target);
            row.appendChild(btn);
        }
        buttons.set(mode.id, btn);
        return true;
    }

    function attachAll() {
        let pending = 0;
        MODES.forEach((m, i) => { if (!attach(m, i)) pending++; });
        labelButtons();
        return pending;
    }

    // ---------------------------------------------------
    // Globo al pasar el cursor
    // ---------------------------------------------------
    function ensureTip() {
        if (tipEl) return tipEl;
        tipEl = document.createElement('div');
        tipEl.className = 'ayuda-tip';
        tipEl.id = 'ayuda-tip';
        tipEl.setAttribute('role', 'tooltip');
        tipEl.hidden = true;
        document.body.appendChild(tipEl);
        return tipEl;
    }

    function showTip(btn, mode) {
        if (modal && !modal.classList.contains('hidden')) return;
        const tip = ensureTip();
        tip.innerHTML = '<strong>' + esc(text(mode).title) + '</strong><span>' + esc(text(mode).tip) + '</span>' +
            '<em>' + esc(lang() === 'en' ? 'Click “?” for the full guide' : 'Haz clic en «?» para la guía completa') + '</em>';
        tip.hidden = false;
        btn.setAttribute('aria-describedby', 'ayuda-tip');
        const r = btn.getBoundingClientRect();
        const w = tip.offsetWidth, h = tip.offsetHeight;
        const margin = 10;
        let left = r.left + r.width / 2 - w / 2;
        left = Math.max(margin, Math.min(left, window.innerWidth - w - margin));
        let top = r.bottom + 10;
        if (top + h > window.innerHeight - margin) top = Math.max(margin, r.top - h - 10);
        tip.style.left = left + 'px';
        tip.style.top = top + 'px';
    }

    function hideTip() {
        if (tipEl) tipEl.hidden = true;
        buttons.forEach(b => b.removeAttribute('aria-describedby'));
    }

    // ---------------------------------------------------
    // Ventana de ayuda
    // ---------------------------------------------------
    function buildModal() {
        modal = document.createElement('div');
        modal.id = 'ayuda-modal';
        modal.className = 'achievements-modal-overlay ayuda-overlay hidden';
        modal.innerHTML =
            '<div class="achievements-panel glass-card ayuda-panel" role="dialog" aria-modal="true" aria-labelledby="ayuda-title">' +
                '<div class="achievements-header">' +
                    '<div class="achievements-title-group">' +
                        '<div class="ayuda-icon" id="ayuda-icon" aria-hidden="true"></div>' +
                        '<div><h2 class="achievements-title" id="ayuda-title"></h2>' +
                        '<p class="achievements-subtitle" id="ayuda-sub"></p></div>' +
                    '</div>' +
                    '<button type="button" class="achievements-close-btn" id="ayuda-close">' +
                        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>' +
                    '</button>' +
                '</div>' +
                '<div class="ayuda-body" id="ayuda-body"></div>' +
                '<div class="ayuda-footer">' +
                    '<div class="ayuda-nav">' +
                        '<button type="button" class="btn btn-secondary btn-sm" id="ayuda-prev"></button>' +
                        '<span class="ayuda-count" id="ayuda-count"></span>' +
                        '<button type="button" class="btn btn-secondary btn-sm" id="ayuda-next"></button>' +
                    '</div>' +
                    '<button type="button" class="btn btn-tutor-start" id="ayuda-got"></button>' +
                '</div>' +
            '</div>';
        document.body.appendChild(modal);

        modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
        modal.querySelector('#ayuda-close').addEventListener('click', closeModal);
        modal.querySelector('#ayuda-got').addEventListener('click', closeModal);
        modal.querySelector('#ayuda-prev').addEventListener('click', () => go(-1));
        modal.querySelector('#ayuda-next').addEventListener('click', () => go(1));
    }

    function renderModal() {
        if (!modal) return;
        const m = MODES[current], t = text(m);
        modal.querySelector('#ayuda-icon').textContent = m.icon;
        modal.querySelector('#ayuda-title').textContent = t.title;
        modal.querySelector('#ayuda-sub').textContent = ui('sub');
        const close = modal.querySelector('#ayuda-close');
        close.setAttribute('aria-label', ui('close'));
        close.title = ui('close');

        let html = '<p class="ayuda-lead">' + esc(t.tip) + '</p>' +
            '<h3 class="ayuda-h">' + esc(ui('how')) + '</h3><ol class="ayuda-steps">' +
            t.how.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>';
        if (t.notes && t.notes.length) {
            html += '<h3 class="ayuda-h">' + esc(ui('notes')) + '</h3><ul class="ayuda-notes">' +
                t.notes.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul>';
        }
        if (t.tip2) {
            html += '<div class="ayuda-tipbox"><strong>' + esc(ui('tip')) + ':</strong> ' + esc(t.tip2) + '</div>';
        }
        const body = modal.querySelector('#ayuda-body');
        body.innerHTML = html;
        body.scrollTop = 0;

        modal.querySelector('#ayuda-prev').textContent = '‹ ' + ui('prev');
        modal.querySelector('#ayuda-next').textContent = ui('next') + ' ›';
        modal.querySelector('#ayuda-got').textContent = ui('got');
        modal.querySelector('#ayuda-count').textContent = ui('count').replace('{i}', current + 1).replace('{n}', MODES.length);
    }

    function go(step) {
        current = (current + step + MODES.length) % MODES.length;
        renderModal();
    }

    function isOpen() { return !!modal && !modal.classList.contains('hidden'); }

    function openModal(index, from) {
        if (!modal) buildModal();
        current = index;
        lastFocus = from || document.activeElement;
        renderModal();
        modal.classList.remove('hidden');
        markSeen();
        modal.querySelector('#ayuda-got').focus();
    }

    function closeModal() {
        if (!isOpen()) return;
        modal.classList.add('hidden');
        if (lastFocus && document.contains(lastFocus) && lastFocus.focus) lastFocus.focus();
    }

    function onKeydown(e) {
        if (!isOpen()) return;
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeModal(); return; }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); return; }
        if (e.key === 'ArrowRight') { e.preventDefault(); go(1); return; }
        if (e.key === 'Tab') {
            // El foco se queda dentro de la ventana
            const f = Array.from(modal.querySelectorAll('button')).filter(el => !el.disabled && el.offsetParent !== null);
            if (!f.length) return;
            const first = f[0], last = f[f.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            else if (!modal.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        }
    }

    // ---------------------------------------------------
    // Arranque
    // ---------------------------------------------------
    function init() {
        if (!seen()) document.documentElement.classList.add('help-intro');
        const pending = attachAll();
        document.addEventListener('keydown', onKeydown, true);
        window.addEventListener('scroll', hideTip, { passive: true });

        // La tarjeta Online la construye online.js: si aún no existe se espera a que aparezca
        if (pending > 0) {
            const root = document.getElementById('setup-section') || document.body;
            const obs = new MutationObserver(() => {
                if (attachAll() === 0) obs.disconnect();
            });
            obs.observe(root, { childList: true, subtree: true });
            setTimeout(() => obs.disconnect(), 15000);
        }

        if (window.I18N && window.I18N.onChange) {
            window.I18N.onChange(() => { labelButtons(); hideTip(); if (isOpen()) renderModal(); });
        }
    }

    window.ISpeedTypeHelp = { open: (id) => { const i = MODES.findIndex(m => m.id === id); if (i >= 0) openModal(i); }, close: closeModal };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
