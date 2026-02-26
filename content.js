let observer = null;
let enabled = false;

function cleanReelsOverlay() {
    if (!enabled) return;

    // tiap reels pasti punya video
    document.querySelectorAll("video").forEach(video => {
        const reel = video.closest("article") || video.parentElement;
        if (!reel) return;

        // cari semua elemen overlay di dalam reels
        reel.querySelectorAll("div, section, header").forEach(el => {

            // kalau dia mengandung video → itu container asli, jangan sentuh
            if (el.querySelector("video")) return;

            // kalau dia toolbar kanan (punya icon action) → jangan sentuh
            if (el.querySelector('svg[aria-label="Like"]') ||
                el.querySelector('svg[aria-label="Comment"]') ||
                el.querySelector('svg[aria-label="Share"]')) {
                return;
            }

            // kalau ada link profile / follow / caption → itu overlay, hide
            if (el.innerText &&
                (el.innerText.includes("Follow") ||
                 el.querySelector('a[href*="/reels/"]') ||
                 el.querySelector('a[href*="/audio/"]'))) {

                el.style.display = "none";
            }
        });
    });
}

function start() {
    if (observer) return;

    observer = new MutationObserver(cleanReelsOverlay);
    observer.observe(document.body, { childList: true, subtree: true });

    cleanReelsOverlay();
}

function stop() {
    if (!observer) return;

    observer.disconnect();
    observer = null;

    location.reload();
}

// init state
async function init() {
    const data = await chrome.storage.local.get("enabled");
    enabled = !!data.enabled;

    if (enabled) start();
}

init();

// toggle listener
chrome.storage.onChanged.addListener((changes) => {
    if (changes.enabled) {
        enabled = changes.enabled.newValue;

        if (enabled) start();
        else stop();
    }
});