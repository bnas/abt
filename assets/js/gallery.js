const aboutToggle = document.querySelector('#about-toggle');
const about = document.querySelector('#footer');
const gallery = document.querySelector('#main');
const dialog = document.querySelector('#video-dialog');
const player = document.querySelector('#video-player');
const title = document.querySelector('#video-title');
const caption = document.querySelector('#video-caption');
const directLink = document.querySelector('#video-link');

if (typeof about.showPopover === 'function') {
    about.setAttribute('popover', 'auto');
    document.querySelector('#about-link').hidden = true;
    document.querySelector('#about-close').hidden = false;
    aboutToggle.hidden = false;
}

if (typeof dialog.showModal === 'function') {
    let opener;

    gallery.addEventListener('click', (event) => {
        const link = event.target.closest('a[data-embed]');
        if (!link || event.defaultPrevented || event.button !== 0 ||
            event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || dialog.open) {
            return;
        }

        event.preventDefault();
        const card = link.closest('.thumb');
        title.textContent = card.querySelector('h2').textContent;
        caption.replaceChildren(card.querySelector('template').content.cloneNode(true));
        directLink.href = link.href;
        dialog.dataset.orientation = link.dataset.orientation;

        const frame = document.createElement('iframe');
        frame.title = title.textContent;
        frame.allow = 'fullscreen; picture-in-picture; encrypted-media';
        frame.allowFullscreen = true;
        frame.src = link.dataset.embed;
        player.replaceChildren(frame);

        opener = link;
        dialog.showModal();
    });

    dialog.addEventListener('close', () => {
        if (dialog.open) return;
        player.replaceChildren();
        opener?.focus({ preventScroll: true });
        opener = undefined;
    });
}
