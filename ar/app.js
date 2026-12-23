(function () {
    'use strict';

    // Friday 8 January 2027, 14:00 Cairo time (EET, UTC+2) - the doors open at 2 PM,
    // the evening runs to 6 PM. Fixed so it counts to the same moment everywhere.
    var TARGET = Date.parse('2027-01-08T14:00:00+02:00');
    var audio = document.getElementById('music');
    var splash = document.getElementById('splash');
    var envelope = document.getElementById('envelope');
    var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-music]'));
    var opened = false;

    function pad(n) {
        // Arabic-Indic digits, two digits, so the clock reads Arabic end to end
        return String(n).padStart(2, '0').replace(/[0-9]/g, function (d) {
            return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[d];
        });
    }

    function tick() {
        var left = TARGET - Date.now();
        if (left <= 0) {
            var clock = document.getElementById('clock');
            var today = document.getElementById('today');
            if (clock) clock.hidden = true;
            if (today) today.hidden = false;
            return;
        }
        var total = Math.floor(left / 1000);
        set('days', Math.floor(total / 86400));
        set('hours', Math.floor((total % 86400) / 3600));
        set('minutes', Math.floor((total % 3600) / 60));
        set('seconds', total % 60);
    }

    function set(key, value) {
        var el = document.querySelector('[data-k="' + key + '"]');
        if (el) el.textContent = pad(value);
    }

    function paintPlaying(playing) {
        buttons.forEach(function (button) {
            button.classList.toggle('is-playing', playing);
            button.setAttribute('aria-pressed', playing ? 'true' : 'false');
            var label = button.querySelector('.w-music-label');
            if (label) label.textContent = playing ? 'الموسيقى شغالة' : 'الموسيقى مقفولة';
        });
    }

    function play() {
        audio.volume = 0.55;
        var promise = audio.play();
        if (promise && typeof promise.then === 'function') {
            promise.then(function () { paintPlaying(true); }).catch(function () { paintPlaying(false); });
        }
    }

    function toggle() {
        if (audio.paused) play();
        else { audio.pause(); paintPlaying(false); }
    }

    function unlock() {
        document.body.classList.remove('is-locked');
        document.removeEventListener('touchmove', blockScroll, { passive: false });
    }

    function blockScroll(event) {
        if (!opened) event.preventDefault();
    }

    function open() {
        if (opened) return;
        opened = true;
        unlock();
        if (envelope) envelope.classList.add('is-open');
        if (splash) splash.classList.add('is-open');
        play();
        window.setTimeout(function () {
            if (splash && splash.parentNode) splash.parentNode.removeChild(splash);
        }, 520);
    }

    if (splash) {
        splash.addEventListener('click', open);
        splash.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
        });
    }

    buttons.forEach(function (button) { button.addEventListener('click', toggle); });

    // Warm the audio in the background so the tap never waits on it.
    window.setTimeout(function () {
        if (audio.preload !== 'auto') { audio.preload = 'auto'; audio.load(); }
    }, 300);

    // ?open=1 skips the splash, for previews and screenshots only.
    if (/(\?|&)open=1/.test(window.location.search)) {
        opened = true;
        unlock();
        if (splash && splash.parentNode) splash.parentNode.removeChild(splash);
    } else {
        document.addEventListener('touchmove', blockScroll, { passive: false });
    }

    tick();
    window.setInterval(tick, 1000);

    var revealables = document.querySelectorAll('.w-reveal');
    if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
            });
        }, { threshold: 0.12, rootMargin: '-40px' });
        Array.prototype.forEach.call(revealables, function (el) { observer.observe(el); });
    } else {
        Array.prototype.forEach.call(revealables, function (el) { el.classList.add('is-visible'); });
    }
})();
