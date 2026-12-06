import { readFileSync, writeFileSync, accessSync } from 'node:fs';

const catalogPath = new URL('../trips.json', import.meta.url);
const pagePath = new URL('../index.html', import.meta.url);
const trips = JSON.parse(readFileSync(catalogPath, 'utf8'));
const html = readFileSync(pagePath, 'utf8');
const sizes = '(max-width: 480px) 100vw, (max-width: 1280px) 50vw, (max-width: 1680px) 33.333vw, 25vw';
const markers = /(        <!-- BEGIN GENERATED TRIPS -->\n)[\s\S]*?(        <!-- END GENERATED TRIPS -->)/;

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

function escapeHtml(text) {
    return text.replace(/[&<>"]/g, (character) => entities[character]);
}

function videoLinks({ provider, id }) {
    if (provider === 'vimeo' && /^\d+$/.test(id)) {
        return {
            watch: `https://vimeo.com/${id}`,
            embed: `https://player.vimeo.com/video/${id}?title=0&byline=0&portrait=0`,
        };
    }

    if (provider === 'mux' && /^[a-zA-Z0-9]+$/.test(id)) {
        const url = `https://player.mux.com/${id}`;
        return { watch: url, embed: url };
    }

    throw new Error(`Invalid playback ID for provider "${provider}"`);
}

function renderTrip(trip, index) {
    const { poster, video, aspectRatio } = trip;
    const title = escapeHtml(trip.title);
    const orientation = { '16:9': 'landscape', '9:16': 'portrait' }[aspectRatio];
    if (!orientation) throw new Error(`Invalid aspect ratio for "${trip.title}"`);

    const links = videoLinks(video);
    const imagePath = (width) => `images/posters/${poster.name}-${width}.webp`;
    const srcset = poster.sizes.map((width) => {
        const path = imagePath(width);
        accessSync(new URL(`../${path}`, import.meta.url));
        return `${path} ${width}w`;
    }).join(', ');
    const fallbackWidth = poster.sizes.find((width) => width >= 640) ?? poster.sizes.at(-1);
    const imageLoading = index < 4 ? 'eager' : 'lazy';
    const priority = index === 0 ? ' fetchpriority="high"' : '';
    const description = [
        `<strong>${escapeHtml(trip.places)}</strong>`,
        trip.featured && `feat. ${escapeHtml(trip.featured)}`,
        trip.date && escapeHtml(trip.date),
    ].filter(Boolean).join(' | ');

    return `        <article class="thumb">
            <a href="${escapeHtml(links.watch)}" class="image" aria-label="Play ${title}"
               data-embed="${escapeHtml(links.embed)}" data-orientation="${orientation}">
                <img src="${escapeHtml(imagePath(fallbackWidth))}"
                     srcset="${escapeHtml(srcset)}"
                     sizes="${sizes}"
                     width="${poster.width}" height="${poster.height}"
                     decoding="async" loading="${imageLoading}"${priority} alt="">
            </a>
            <h2>${title}</h2>
            <template>${description}</template>
        </article>`;
}

if (!markers.test(html)) throw new Error('Trip markers are missing from index.html');
const cards = trips.map(renderTrip).join('\n');
const generated = html.replace(markers, (_, start, end) => `${start}${cards}\n${end}`);

if (process.argv.includes('--check')) {
    if (generated !== html) {
        console.error('index.html is out of sync. Run node scripts/build.mjs.');
        process.exitCode = 1;
    }
} else {
    writeFileSync(pagePath, generated);
}
