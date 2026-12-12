/* Versión que se muestra en el pie de página.
   Cada vez que publiques un cambio, actualiza estas dos líneas
   y el número ?v= en index.html (si no, el navegador usa archivos viejos). */
(function () {
    'use strict';

    const VERSION = '1.0.1';
    const UPDATED = '2026-12-11'; // año-mes-día

    function render() {
        const el = document.getElementById('footer-version');
        if (!el) return;
        const [y, m, d] = UPDATED.split('-').map(Number);
        el.textContent = I18N.t('ui.footer-version', {
            version: VERSION,
            date: I18N.fmtDate(new Date(y, m - 1, d))
        });
    }

    I18N.onChange(render);
    render();
})();
