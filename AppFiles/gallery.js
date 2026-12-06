(() => {
    'use strict';

    const grid = document.querySelector('.grid');
    const gallery = document.createDocumentFragment();
    for (const { title, folder, category, preview, fallback } of window.screensaverCatalogue) {
        const card = document.createElement('article');
        card.className = 'card';
        card.dataset.category = category;

        const tile = document.createElement('div');
        tile.className = preview.startsWith('data:image/webp') ? 'preview preview-scene' : 'preview';
        tile.setAttribute('aria-hidden', 'true');
        const symbol = document.createElement('span');
        symbol.textContent = fallback;
        const image = document.createElement('img');
        image.alt = '';
        image.loading = 'lazy';
        image.src = preview;
        tile.append(symbol, image);

        const info = document.createElement('div');
        info.className = 'card-info';
        const heading = document.createElement('h2');
        heading.textContent = title;
        const link = document.createElement('a');
        link.className = 'launch';
        link.href = 'screensavers/' + encodeURIComponent(folder) + '/index.html';
        link.target = '_blank';
        link.rel = 'noopener';
        link.setAttribute('aria-label', 'Launch ' + title + ' in a new tab');
        link.textContent = 'Launch ';
        const arrow = document.createElement('span');
        arrow.className = 'launch-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        link.append(arrow);
        info.append(heading, link);
        card.append(tile, info);
        gallery.append(card);
    }
    grid.append(gallery);
})();