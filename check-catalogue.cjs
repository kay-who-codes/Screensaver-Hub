
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const cataloguePath = path.join(root, 'AppFiles', 'catalogue.js');

try {
    const source = fs.readFileSync(cataloguePath, 'utf8').trim();
    const prefix = 'window.screensaverCatalogue = ';
    if (!source.startsWith(prefix) || !source.endsWith(';')) {
        throw new Error('Expected a JSON array assigned to window.screensaverCatalogue.');
    }
    const catalogue = JSON.parse(source.slice(prefix.length, -1));
    if (!Array.isArray(catalogue) || !catalogue.length) throw new Error('The catalogue is empty.');
    const folders = new Set();
    const errors = [];
    for (const entry of catalogue) {
        const { folder, title, category, preview, fallback } = entry;
        if (typeof folder !== 'string' || !/^[a-z0-9]+(?:[ -][a-z0-9]+)*$/i.test(folder)) {
            errors.push('Invalid screensaver folder: ' + String(folder));
            continue;
        }
        const key = folder.toLowerCase();
        if (folders.has(key)) errors.push('Duplicate screensaver folder: ' + folder);
        folders.add(key);
        if ([title, category, preview, fallback].some(value => typeof value !== 'string' || !value.trim())) {
            errors.push('Incomplete catalogue entry: ' + folder);
        }
        const entryPoint = path.join('screensavers', folder, 'index.html');
        if (!fs.statSync(path.join(root, entryPoint), { throwIfNoEntry: false })?.isFile()) {
            errors.push('Missing launch file: ' + entryPoint);
        }
        if (typeof preview === 'string' && !preview.startsWith('data:image/')) {
            if (!fs.statSync(path.resolve(root, preview), { throwIfNoEntry: false })?.isFile()) {
                errors.push('Missing preview for ' + folder + ': ' + preview);
            }
        }
    }
    for (const entry of fs.readdirSync(path.join(root, 'screensavers'), { withFileTypes: true })) {
        if (entry.isDirectory() && fs.existsSync(path.join(root, 'screensavers', entry.name, 'index.html'))
            && !folders.has(entry.name.toLowerCase())) {
            errors.push('Screensaver missing from catalogue: ' + entry.name);
        }
    }
    if (errors.length) throw new Error(errors.join('\n'));
    console.log('Verified ' + catalogue.length + ' screensaver launch files and previews.');
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
}
