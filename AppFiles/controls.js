(() => {
    'use strict';

    function mount(driver = {}) {
        let paused = false;
        const isPaused = driver.isPaused ?? (() => paused);
        const togglePause = driver.togglePause ?? (() => { paused = !paused; });

        const toolbar = document.createElement('nav');
        toolbar.className = 'saver-toolbar';
        toolbar.setAttribute('aria-label', 'Screensaver playback');

        const hub = document.createElement('a');
        hub.href = '../../index.html';
        hub.textContent = 'Back to hub';

        function button() {
            const control = document.createElement('button');
            control.type = 'button';
            return control;
        }

        const playback = button();
        const fullscreen = button();
        const status = document.createElement('span');
        status.className = 'saver-toolbar-status';
        status.setAttribute('role', 'status');
        toolbar.append(hub, playback, fullscreen, status);
        document.body.append(toolbar);

        function refresh() {
            const stopped = isPaused();
            playback.textContent = stopped ? 'Play' : 'Pause';
            document.documentElement.classList.toggle('saver-paused', stopped);
        }

        function toggle() {
            togglePause();
            refresh();
        }

        function syncFullscreen() {
            const active = Boolean(document.fullscreenElement);
            fullscreen.textContent = active ? 'Exit fullscreen' : 'Fullscreen';
            fullscreen.disabled = !active && !document.fullscreenEnabled;
            status.textContent = '';
        }

        playback.addEventListener('click', toggle);
        fullscreen.addEventListener('click', async () => {
            try {
                if (document.fullscreenElement) await document.exitFullscreen();
                else await document.documentElement.requestFullscreen();
                syncFullscreen();
            } catch {
                status.textContent = 'Fullscreen is unavailable.';
            }
        });
        document.addEventListener('fullscreenchange', syncFullscreen);

        document.addEventListener('keydown', event => {
            if (event.code !== 'Space' || event.repeat || event.defaultPrevented ||
                event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
                event.target.closest?.('a, button, input, select, textarea, [contenteditable], [role="button"]')) return;
            event.preventDefault();
            event.stopPropagation();
            toggle();
        }, true);

        refresh();
        syncFullscreen();
        return { get paused() { return isPaused(); }, refresh };
    }

    window.ScreensaverControls = { mount };
})();