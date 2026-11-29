// ==UserScript==
// @name         Зимний ИТД 2027
// @namespace    winter2027
// @author       vtfradan
// @version      42
// @description  ОСТОРОЖНО!!!! ВАБКОДИНГ!!!! Снежный ивент для пользователей ИТД. Обратный отсчёт до НГ 2027, снежки, гирлянды и другое
// @updateURL    https://raw.githubusercontent.com/vtfradan/winter-event-itd-2027/main/%D0%97%D0%B8%D0%BC%D0%BD%D0%B8%D0%B9%20%D0%98%D0%A2%D0%94%202027.user.js
// @downloadURL  https://raw.githubusercontent.com/vtfradan/winter-event-itd-2027/main/%D0%97%D0%B8%D0%BC%D0%BD%D0%B8%D0%B9%20%D0%98%D0%A2%D0%94%202027.user.js
// @match        *://xn--d1ah4a.com/*
// @match        *://*.xn--d1ah4a.com/*
// @match        *://итд.com/*
// @match        *://*.итд.com/*
// @run-at       document-idle
// @grant        GM_registerMenuCommand
// @icon         https://cdn.итд.com/images/f2b0e217-fd65-4670-8481-faebc7a5e2e9.jpg
// ==/UserScript==

(() => {
    'use strict';

    if (window.__WINTER_2027__) return;
    window.__WINTER_2027__ = true;

    const CONFIG = {
        snowCount: 110,
        stormCount: 666,
        decorEnabled: true,
        targetDate: new Date(2027, 0, 1, 0, 0, 0)
    };

    // Хешированные классы сайта собраны в одном месте:
    // если ИТД обновит фронтенд, править нужно только здесь.
    const SEL = {
        avatar: '.vpOL, .Sazn, .ZFX5, .kqja',
        noHat: '.YrbV, .HKuF',
        post: '.Agfi',
        expandedPost: '.BRjX',
        banner: '.Qicq',
        settingsNav: '.Hamn nav',
        settingsContent: '.k9HM',
        settingsDefaultPane: ':scope > .ybLG'
    };

    // ==============================
    // SETTINGS (хранилище + подписчики)
    // ==============================

    const STORAGE_KEY = 'winter_extension_settings_v1';

    const DEFAULTS = {
        garland: 'all',   // all | top | off
        hats: 'on',       // on | off
        snow: 'normal',   // storm | normal | off
        snowAngle: 25,    // градусы, 0 = вертикально, + вправо
        frost: 'on',      // on | off
        fireworks: 'on',  // on | off
        cover: 'on'       // on | off
    };

    let settings = { ...DEFAULTS };

    try {
        settings = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
    } catch (e) { /* ignore */ }

    const subscribers = new Set();

    const S = {
        get: key => settings[key],
        // silent = true: только сохранить, без уведомления подписчиков
        set(key, value, silent = false) {
            if (!(key in DEFAULTS)) return;
            settings[key] = value;
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
            } catch (e) { /* ignore */ }
            if (!silent) {
                applySettingsCSS();
                subscribers.forEach(fn => fn());
            }
        },
        subscribe(fn) {
            subscribers.add(fn);
            return () => subscribers.delete(fn);
        }
    };

    function applySettingsCSS() {
        let el = document.getElementById('winter-settings-effects');

        if (!el) {
            el = document.createElement('style');
            el.id = 'winter-settings-effects';
            document.head.appendChild(el);
        }

        el.textContent = `
            ${settings.garland === 'off' ? '.winter-post-garland{display:none!important}' : ''}
            ${settings.hats === 'off' ? '.winter-santa-hat{display:none!important}' : ''}
            ${settings.frost === 'off' ? '.winter-banner-frost{display:none!important}' : ''}
        `;
    }

    // ==============================
    // THEME DETECTION
    // ==============================

    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');

    function isDarkTheme() {
        const root = document.documentElement;
        const t = root.dataset.theme;

        // Тема сайта важнее системной
        if (t === 'dark') return true;
        if (t === 'light') return false;

        return darkModeQuery.matches || root.classList.contains('dark');
    }

    function updateWinterTheme() {
        document.documentElement.classList.toggle('winter-dark-theme', isDarkTheme());
    }

    updateWinterTheme();
    darkModeQuery.addEventListener('change', updateWinterTheme);

    new MutationObserver(updateWinterTheme).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-theme']
    });

    // ==============================
    // CSS
    // ==============================

    const style = document.createElement('style');

    style.textContent = `
    /* SNOW */
    #winter-snow-canvas {
        position: fixed !important;
        inset: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        pointer-events: none !important;
        z-index: 999990 !important;
    }

    /* COUNTDOWN */
    #winter-countdown {
        position: fixed !important;
        right: 20px !important;
        top: 50% !important;
        transform: translateY(-50%) !important;
        width: 250px !important;
        z-index: 999995 !important;
        padding: 14px !important;
        box-sizing: border-box !important;
        border-radius: 20px !important;
        background: rgba(195,225,247,.23) !important;
        border: 1px solid rgba(255,255,255,.55) !important;
        box-shadow: 0 8px 35px rgba(100,160,210,.15) !important;
        backdrop-filter: blur(18px) !important;
        -webkit-backdrop-filter: blur(18px) !important;
        color: white !important;
        font-family: system-ui, sans-serif !important;
        overflow: visible !important;
    }
    #winter-countdown, #winter-countdown * { box-sizing: border-box !important; }
    #winter-countdown .winter-controls { display: flex; justify-content: flex-end; margin-bottom: 5px; }
    #winter-countdown button {
        border: 0; width: 25px; height: 25px; border-radius: 8px;
        background: rgba(255,255,255,.2); color: white; cursor: pointer; font-size: 15px;
    }
    #winter-countdown .winter-header { text-align: center; font-size: 10px; letter-spacing: 2px; color: #e7f6ff; margin-bottom: 8px; }
    #winter-countdown .winter-title { text-align: center; font-size: 15px; font-weight: 600; margin-bottom: 12px; color: white; }
    #winter-countdown .winter-timer { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
    #winter-countdown .winter-unit { text-align: center; border-radius: 10px; padding: 7px 2px; background: rgba(255,255,255,.2); }
    #winter-countdown .winter-number { display: block; font-size: 19px; font-weight: 700; font-variant-numeric: tabular-nums; color: white; }
    #winter-countdown .winter-label { display: block; font-size: 8px; margin-top: 3px; color: #e5f5ff; }
    #winter-countdown .winter-footer { text-align: center; margin-top: 10px; font-size: 10px; color: #e6f5ff; }
    #winter-countdown .winter-footer a { color: inherit; }
    #winter-countdown.winter-minimized { width: 48px !important; height: 48px !important; padding: 0 !important; border-radius: 50% !important; }
    #winter-countdown.winter-minimized .winter-content { display: none !important; }
    #winter-countdown.winter-minimized .winter-controls { height: 100%; margin: 0; align-items: center; justify-content: center; }
    #winter-countdown.winter-minimized button { background: transparent; width: 100%; height: 100%; font-size: 23px; }

    /* COUNTDOWN: высокое окно + подарок */
    #winter-countdown {
        height: min(430px, calc(100vh - 170px)) !important;
        display: flex !important;
        flex-direction: column !important;
    }
    #winter-countdown.winter-minimized { display: block !important; }
    #winter-countdown .winter-content { flex: 1; min-height: 0; display: flex; flex-direction: column; }
    #winter-countdown .winter-header { margin-bottom: 10px; }
    #winter-countdown .winter-title { margin-bottom: 16px; }
    #winter-countdown .winter-number { font-size: 21px; }
    #winter-countdown .winter-gift-zone {
        flex: 1; min-height: 0; display: flex; flex-direction: column;
        align-items: center; justify-content: flex-end; gap: 6px; padding: 8px 0 2px;
    }
    #winter-countdown .winter-gift-hint { font-size: 10px; color: #e6f5ff; opacity: .85; }
    #winter-gift {
        width: 96px; height: 96px; max-height: 100%; cursor: pointer; user-select: none;
        -webkit-user-select: none; outline: none; -webkit-tap-highlight-color: transparent;
    }
    #winter-gift svg {
        display: block; width: 100%; height: 100%; overflow: visible;
        transform-origin: 50% 100%; animation: winter-gift-wiggle 5s ease-in-out infinite;
    }
    #winter-gift:focus-visible svg { filter: drop-shadow(0 0 4px #55aaff); }
    .winter-gift-lid { transform-box: fill-box; transform-origin: 20% 100%; }
    @keyframes winter-gift-wiggle {
        0%, 84%, 100% { transform: rotate(0deg); }
        88% { transform: rotate(-5deg); }
        92% { transform: rotate(5deg); }
        96% { transform: rotate(-3deg); }
    }
    @media (prefers-reduced-motion: reduce) { #winter-gift svg { animation: none; } }
    .winter-dark-theme #winter-countdown .winter-gift-hint { color: #a9c5df !important; }

    #winter-toys { position: fixed; inset: 0; z-index: 999996; pointer-events: none; overflow: hidden; }
    .winter-toy { position: fixed; pointer-events: none; will-change: transform; }
    .winter-toy svg { display: block; width: 100%; height: 100%; overflow: visible; }
    #winter-cover-canvas {
        position: fixed; inset: 0; width: 100%; height: 100%; z-index: 2147483647;
        pointer-events: none; opacity: 0; transition: opacity 2.5s ease-out; cursor: grab;
    }
    #winter-fireworks-canvas { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 999997; pointer-events: none; }

    /* EVENT PAGE: книга на фоне заснеженной деревни */
    #winter-event-page {
        position: fixed; z-index: 99990; overflow: hidden; box-sizing: border-box;
        display: flex; align-items: flex-start; justify-content: center; padding-top: 28px;
        font-family: Georgia, "Times New Roman", serif; color: #3b2a1e;
    }
    #winter-event-page *, #winter-event-page *::before, #winter-event-page *::after { box-sizing: border-box; }
    #winter-event-page .we-scene { position: absolute; inset: 0; }
    #winter-event-page .we-scene svg { display: block; width: 100%; height: 100%; }
    #winter-event-page .we-close {
        position: absolute; top: 14px; right: 14px; z-index: 3; width: 38px; height: 38px; padding: 0;
        border: 0; border-radius: 50%; background: rgba(255,255,255,.88); color: #3b2a1e;
        font-size: 17px; cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,.3);
    }
    #winter-event-page .we-book {
        position: relative; z-index: 2; display: flex; flex-direction: column; gap: 14px;
        width: min(1060px, calc(100% - 40px)); height: min(540px, calc(100% - 100px));
    }
    #winter-event-page .we-spread {
        flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; perspective: 2200px;
        padding: 12px; border-radius: 16px; background: linear-gradient(#7a4a30, #5a331f);
        box-shadow: 0 25px 60px rgba(0,0,0,.5), inset 0 0 0 2px rgba(255,255,255,.08);
    }
    #winter-event-page .we-page { position: relative; min-height: 0; padding: 28px 30px; overflow: hidden; background: #fbf5e6; }
    #winter-event-page .we-left {
        display: flex; align-items: center; justify-content: center; border-radius: 8px 0 0 8px;
        background: linear-gradient(90deg, #f6eed9 0%, #fbf5e6 12%, #fbf5e6 85%, #e6dbc0 100%);
    }
    #winter-event-page .we-right {
        overflow-y: auto; border-radius: 0 8px 8px 0; display: flex; flex-direction: column; justify-content: center;
        background: linear-gradient(90deg, #e6dbc0 0%, #fbf5e6 12%, #fbf5e6 100%);
    }
    #winter-event-page .we-art {
        width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
    }
    #winter-event-page .we-svg { width: min(100%, 300px); height: auto; max-height: 100%; display: block; }
    #winter-event-page .we-chapter { font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: #9a7b5f; margin-bottom: 6px; }
    #winter-event-page .we-text h2 { margin: 0 0 12px; font-size: clamp(22px, 2.6vw, 30px); line-height: 1.2; color: #2b1d12; font-weight: 700; }
    #winter-event-page .we-text p { margin: 0 0 10px; font-size: clamp(14px, 1.5vw, 17px); line-height: 1.65; color: #3b2a1e; }
    #winter-event-page .we-text a { color: #2f7fcf; }
    #winter-event-page .we-tip {
        margin-top: 12px; padding: 10px 12px; border-left: 3px solid #4a9eed; border-radius: 0 8px 8px 0;
        background: rgba(74,158,237,.1); font-style: italic; font-size: 14px; line-height: 1.5;
    }
    #winter-event-page .we-caption { margin: 0; font-size: 13px; color: #9a7b5f; font-style: italic; }
    #winter-event-page .we-controls { display: flex; align-items: center; justify-content: center; gap: 14px; }
    #winter-event-page .we-nav-btn {
        width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: rgba(255,255,255,.92);
        color: #3b2a1e; font-size: 20px; cursor: pointer; box-shadow: 0 3px 10px rgba(0,0,0,.3);
    }
    #winter-event-page .we-nav-btn:disabled { opacity: .4; cursor: default; }
    #winter-event-page .we-dots { display: flex; gap: 8px; padding: 9px 14px; border-radius: 20px; background: rgba(10,20,40,.45); }
    #winter-event-page .we-dot { width: 9px; height: 9px; padding: 0; border: 0; border-radius: 50%; background: rgba(255,255,255,.5); cursor: pointer; }
    #winter-event-page .we-dot.on { background: #fff; transform: scale(1.35); }

    /* иллюстрации на левой странице */
    #winter-event-page .we-mini-timer { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; width: min(100%, 320px); padding: 16px; border-radius: 18px; background: #cfe6f7; box-shadow: inset 0 0 0 2px #fff; }
    #winter-event-page .we-mini-timer div { text-align: center; padding: 10px 2px; border-radius: 10px; background: rgba(255,255,255,.65); }
    #winter-event-page .we-mini-timer b { display: block; font-size: 24px; color: #2b4a7a; font-variant-numeric: tabular-nums; }
    #winter-event-page .we-mini-timer span { display: block; margin-top: 3px; font-size: 10px; color: #5b7aa0; }
    #winter-event-page .we-gift { width: 130px; }
    #winter-event-page .we-toys { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: center; gap: 10px; }
    #winter-event-page .we-toy svg { display: block; width: 100%; height: auto; }
    #winter-event-page .we-post { position: relative; width: min(100%, 250px); height: 150px; margin-top: 24px; border-radius: 14px; background: #fff; border: 1px solid #e3d9c3; box-shadow: 0 4px 14px rgba(80,50,20,.15); }
    #winter-event-page .we-garland { position: absolute; left: 0; top: -2px; width: 100%; height: 34px; overflow: visible; }
    #winter-event-page .we-avatar { position: absolute; left: 20px; top: 50px; width: 48px; height: 48px; border-radius: 50%; background: #cfd8e3; }
    #winter-event-page .we-hat { position: absolute; left: -2px; top: -25px; width: 54px; height: 41px; transform: rotate(-12deg); }
    #winter-event-page .we-hat svg { display: block; width: 100%; height: 100%; }
    #winter-event-page .we-lines { position: absolute; left: 84px; right: 18px; top: 56px; display: flex; flex-direction: column; gap: 9px; }
    #winter-event-page .we-lines i { display: block; height: 9px; border-radius: 5px; background: #e3e8ee; }
    #winter-event-page .we-lines i:nth-child(2) { width: 80%; }
    #winter-event-page .we-lines i:nth-child(3) { width: 55%; }
    #winter-event-page .we-icons { display: flex; gap: 28px; align-items: flex-end; justify-content: center; }
    #winter-event-page .we-icons figure { margin: 0; text-align: center; }
    #winter-event-page .we-icons figcaption { margin-top: 6px; font-size: 13px; color: #9a7b5f; font-style: italic; }
    #winter-event-page .we-icons .winter-icon { width: 100px !important; height: 100px !important; }
    #winter-event-page .we-toggles { width: min(100%, 280px); display: flex; flex-direction: column; gap: 10px; }
    #winter-event-page .we-toggles div { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-radius: 12px; background: #fff; border: 1px solid #e3d9c3; font-size: 14px; }
    #winter-event-page .we-toggles i { width: 38px; height: 22px; border-radius: 11px; background: #cfd5dc; position: relative; }
    #winter-event-page .we-toggles i::after { content: ""; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: #fff; }
    #winter-event-page .we-toggles i.on { background: #4a9eed; }
    #winter-event-page .we-toggles i.on::after { left: 19px; }
    #winter-event-page .we-keys { display: flex; gap: 8px; }
    #winter-event-page .we-keys span { width: 38px; height: 44px; display: flex; align-items: center; justify-content: center; border-radius: 8px; background: #fff; border: 1px solid #d7cbb0; border-bottom-width: 4px; font-size: 20px; color: #9a7b5f; }

    @media (max-width: 860px) {
        #winter-event-page .we-book { height: calc(100% - 80px); }
        #winter-event-page .we-spread { grid-template-columns: 1fr; grid-template-rows: minmax(0, 38%) minmax(0, 1fr); }
        #winter-event-page .we-page { padding: 16px 18px; }
        #winter-event-page .we-left { border-radius: 8px 8px 0 0; background: #f6eed9; }
        #winter-event-page .we-right { border-radius: 0 0 8px 8px; background: #fbf5e6; justify-content: flex-start; }
        #winter-event-page .we-art { transform: scale(.7); transform-origin: center; }
    }

    /* SANTA HATS */
    .vpOL { position: relative !important; overflow: visible !important; }
    /* Шапка живёт в собственном слое аватарки и не лезет поверх меню/модалок */
    .vpOL, .Sazn, .ZFX5, .kqja { isolation: isolate !important; }
    .winter-santa-hat {
        position: absolute !important; width: 58px !important; height: 45px !important;
        top: -27px !important; left: 50% !important;
        transform: translateX(-50%) rotate(-12deg) !important;
        z-index: 1 !important; pointer-events: none !important;
    }
    .winter-santa-hat svg { display: block !important; width: 100% !important; height: 100% !important; overflow: visible !important; }
    .vpOL.MaXQ.rUw9 .winter-santa-hat { width: 78px !important; height: 58px !important; top: -34px !important; }
    @media (max-width: 600px) {
        .winter-santa-hat { width: 48px !important; height: 38px !important; top: -23px !important; }
        .vpOL.MaXQ.rUw9 .winter-santa-hat { width: 66px !important; height: 50px !important; top: -30px !important; }
    }

    /* POST GARLAND */
    .winter-post-garland {
        position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important;
        pointer-events: none !important; z-index: 5 !important; overflow: visible !important;
    }
    /* Аватарки (и их шапки) внутри постов выше гирлянды: z-index 6 против 5 */
    .Agfi :is(.vpOL, .Sazn, .ZFX5, .kqja),
    .BRjX :is(.vpOL, .Sazn, .ZFX5, .kqja) { z-index: 6 !important; }
    .winter-post-garland svg { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; overflow: visible !important; }
    .winter-garland-wire {
        fill: none !important; stroke: rgba(35,65,38,.85) !important; stroke-width: 1.8 !important;
        stroke-linecap: round !important; stroke-linejoin: round !important;
    }
    .winter-garland-bulb {
        stroke: rgba(255,255,255,.9); stroke-width: .8;
        transform-box: fill-box; transform-origin: center;
        animation: winter-bulb-glow var(--speed) ease-in-out infinite alternate;
        animation-delay: var(--delay);
    }
    @keyframes winter-bulb-glow {
        from { opacity: .7; transform: scale(.88); }
        to   { opacity: 1;  transform: scale(1.12); }
    }
    @media (prefers-reduced-motion: reduce) { .winter-garland-bulb { animation: none !important; } }

    /* Перегоревшая лампочка: единственный кликабельный элемент гирлянды */
    .winter-burnt-hit, .winter-burnt-bulb { pointer-events: all !important; cursor: pointer; }
    .winter-burnt-hit { fill: transparent; }
    .winter-burnt-bulb { fill: #3b4048; stroke: #fff; stroke-width: 1.2; animation: winter-burnt-pulse 2.4s ease-in-out infinite; }
    .winter-repair-track, .winter-repair-ring { fill: none; stroke-width: 3; opacity: 0; pointer-events: none !important; }
    .winter-repair-track { stroke: rgba(255,255,255,.3); }
    .winter-repair-ring { stroke: #ffd166; stroke-linecap: round; filter: drop-shadow(0 0 3px #ffd166); }
    @keyframes winter-burnt-pulse { 0%, 100% { stroke-opacity: .12; } 50% { stroke-opacity: .9; } }
    @media (prefers-reduced-motion: reduce) { .winter-burnt-bulb { animation: none; stroke-opacity: .6; } }

    /* PROFILE FROST */
    .Qicq.winter-frost {
        box-shadow: inset 0 0 25px rgba(210,240,255,.30), inset 0 0 8px rgba(255,255,255,.55);
    }
    /* Оверлей вставляется ПЕРВЫМ ребёнком с z-index:0, поэтому кнопки поверх него,
       а сам он и всё внутри него не ловит клики */
    .winter-banner-frost, .winter-banner-frost * { pointer-events: none !important; }
    .winter-banner-frost {
        position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important;
        z-index: 0 !important; overflow: hidden !important; border-radius: inherit;
        background:
            linear-gradient(180deg, rgba(225,246,255,.20), transparent 40%, rgba(220,240,255,.08)),
            radial-gradient(ellipse at top left, rgba(255,255,255,.95) 0%, rgba(230,248,255,.5) 10%, transparent 35%),
            radial-gradient(ellipse at top right, rgba(255,255,255,.9) 0%, rgba(225,245,255,.4) 12%, transparent 36%),
            radial-gradient(ellipse at bottom left, rgba(255,255,255,.7) 0%, transparent 25%),
            radial-gradient(ellipse at bottom right, rgba(255,255,255,.75) 0%, transparent 28%);
    }
    .winter-banner-frost svg { display: block !important; width: 100% !important; height: 100% !important; }
    .Qicq.winter-frost button, .Qicq.winter-frost [role="button"], .Qicq.winter-frost a { z-index: 20; }

    /* DARK THEME */
    .winter-dark-theme #winter-countdown {
        background: rgba(15,27,43,.82) !important;
        border-color: rgba(150,190,220,.22) !important;
        box-shadow: 0 8px 35px rgba(0,0,0,.35), inset 0 0 15px rgba(100,150,200,.08) !important;
        color: #e2efff !important;
    }
    .winter-dark-theme #winter-countdown .winter-header,
    .winter-dark-theme #winter-countdown .winter-footer,
    .winter-dark-theme #winter-countdown .winter-label { color: #a9c5df !important; }
    .winter-dark-theme #winter-countdown .winter-title,
    .winter-dark-theme #winter-countdown .winter-number { color: #e5f1ff !important; }
    .winter-dark-theme #winter-countdown .winter-unit { background: rgba(100,140,180,.16) !important; }
    .winter-dark-theme #winter-countdown button { background: rgba(100,140,180,.2); color: #e5f1ff; }
    .winter-dark-theme #winter-snow-canvas { opacity: .68 !important; }
    .winter-dark-theme .Qicq.winter-frost {
        box-shadow: inset 0 0 25px rgba(100,160,200,.20), inset 0 0 8px rgba(160,200,230,.22);
    }
    .winter-dark-theme .winter-banner-frost {
        background:
            linear-gradient(180deg, rgba(120,170,205,.18), transparent 40%, rgba(100,150,190,.12)),
            radial-gradient(ellipse at top left, rgba(170,210,235,.48) 0%, rgba(120,175,210,.22) 10%, transparent 35%),
            radial-gradient(ellipse at top right, rgba(170,210,235,.42) 0%, rgba(120,175,210,.18) 12%, transparent 36%),
            radial-gradient(ellipse at bottom left, rgba(130,180,215,.28) 0%, transparent 25%),
            radial-gradient(ellipse at bottom right, rgba(130,180,215,.30) 0%, transparent 28%);
    }
    .winter-dark-theme .winter-banner-frost svg { opacity: .72; }

    /* ACTION ICONS */
    /* Оригинальные иконки сайта прячутся сразу по CSS, ещё до работы скрипта,
       поэтому при нажатии лайка сердечко не мелькает перед снежинкой */
    .winter-decor-on svg[viewBox="0 0 20 20"]:has(path[d*="M10 4.6"]),
    .winter-decor-on svg[viewBox="0 0 20 20"]:has(path[d*="M4 9V8"]) { display: none !important; }
    .winter-snowflake-icon.winter-pop { animation: winter-snow-pop .45s ease-out; }
    .winter-gift-icon.winter-pop { animation: winter-gift-pop .4s ease-out; }
    @keyframes winter-snow-pop {
        0% { transform: scale(1) rotate(0deg); }
        40% { transform: scale(1.35) rotate(35deg); }
        100% { transform: scale(1) rotate(60deg); }
    }
    @keyframes winter-gift-pop {
        0% { transform: scale(1); }
        40% { transform: scale(1.3) translateY(-3px); }
        100% { transform: scale(1); }
    }
    .winter-orig-hidden { display: none !important; }
    .winter-icon { width: 20px !important; height: 20px !important; display: block !important; fill: none !important; }
    .winter-snowflake-icon { color: #808080; }
    .winter-snowflake-icon.winter-liked { color: #55aaff; filter: drop-shadow(0 0 2px rgba(85,170,255,.35)); }
    .winter-gift-icon { color: #808080; }
    .winter-gift-icon.winter-reposted { color: #00ba7c; filter: drop-shadow(0 0 2px rgba(0,186,124,.3)); }
    button[aria-label="Нравится"] > span:last-child { color: #808080 !important; transition: color .2s ease; }
    button[aria-label="Нравится"]:has(.winter-liked) > span:last-child,
    button.k1My.Z4wE:has(.winter-liked) > span:last-child { color: #55aaff !important; }

    /* SNOWBALL GAME */
    #winter-snowball-pile {
        position: fixed; width: 155px; height: 100px; z-index: 2147483646;
        pointer-events: auto; cursor: grab; user-select: none; -webkit-user-select: none; touch-action: none;
    }
    #winter-snowball-pile:active { cursor: grabbing; }
    .winter-pile-ball {
        position: absolute; border-radius: 50%;
        background: radial-gradient(circle at 32% 27%, #fff 0%, #f8fcff 38%, #e1f1fc 73%, #b4d2e8 100%);
        box-shadow: inset -4px -5px 8px #9dbbd255, 0 2px 5px #0002;
        will-change: transform;
    }
    #winter-snowball-canvas {
        position: fixed; inset: 0; width: 100%; height: 100%;
        z-index: 2147483647 !important; pointer-events: none;
    }
    #winter-held-snowball {
        position: fixed; width: 28px; height: 28px; margin: -14px 0 0 -14px; border-radius: 50%;
        pointer-events: none; z-index: 2147483647; display: none;
        background: radial-gradient(circle at 32% 27%, #fff 0%, #f8fcff 38%, #e1f1fc 75%, #b4d2e8 100%);
        box-shadow: inset -4px -5px 8px #9dbbd255, 0 2px 8px #0003;
    }

    /* SETTINGS PANEL */
    #winter-extension-settings {
        padding: 12px 12px 24px; width: 100%; max-width: 100%;
        max-height: calc(100vh - 120px); overflow-y: auto; overflow-x: hidden;
        position: relative; z-index: 1;
    }
    #winter-extension-settings, #winter-extension-settings * { box-sizing: border-box; }
    #winter-extension-settings .PIvO { gap: 12px !important; }
    #winter-extension-settings .BW1o { min-width: 0; width: 100%; }
    #winter-extension-settings-button { position: relative; z-index: 1; }
    .winter-setting-select {
        width: 40%; max-width: 100%; margin-top: 6px; padding: 10px 12px;
        border: 1px solid var(--border-color, #8885); border-radius: 10px;
        background: var(--background-color, transparent); color: inherit; font: inherit;
    }
    html[data-theme="dark"] .winter-setting-select,
    html[data-theme="dark"] .winter-setting-select option { color: #f1f1f1 !important; background-color: #292929 !important; }
    html[data-theme="dark"] .winter-setting-select option:hover { background-color: #414141 !important; }

    #winter-angle-setting { margin-top: 6px; width: 100%; }
    #winter-angle-setting.hidden { display: none; }
    .winter-angle-dial { width: 180px; max-width: 55%; margin: 4px auto; cursor: crosshair; touch-action: none; user-select: none; }
    .winter-angle-dial svg { display: block; width: 100%; max-height: 100px; overflow: visible; }
    #winter-angle-handle { filter: drop-shadow(0 2px 4px #55aaff88); }
    .winter-angle-labels { display: flex; justify-content: space-between; font-size: 11px; opacity: .75; gap: 4px; margin-top: 2px; }
    .winter-angle-labels span:nth-child(2) { text-align: center; }
    .winter-angle-labels span:last-child { text-align: right; }
    `;

    document.head.appendChild(style);
    applySettingsCSS();
    document.documentElement.classList.add('winter-decor-on');

    // ==============================
    // SNOW
    // ==============================

    const canvas = document.createElement('canvas');
    canvas.id = 'winter-snow-canvas';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let flakes = [];

    function resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function newFlake(startRandom = false) {
        return {
            x: Math.random() * innerWidth,
            y: startRandom ? Math.random() * innerHeight : -10,
            r: Math.random() * 3 + .5,
            speed: Math.random() * 1.2 + .3,
            drift: Math.random() * .7 - .35,
            opacity: Math.random() * .6 + .25,
            color: Math.random() > .5 ? '#e5faff' : '#9cedff',
            phase: Math.random() * 6
        };
    }

    function respawnFlake(f, angleDeg) {
        const sideChance = Math.min(Math.abs(angleDeg) / 80, 0.85);
        const fromSide = Math.random() < sideChance;

        if (fromSide && angleDeg > 0) {
            f.x = -10;
            f.y = Math.random() * innerHeight;
        } else if (fromSide && angleDeg < 0) {
            f.x = innerWidth + 10;
            f.y = Math.random() * innerHeight;
        } else {
            f.x = Math.random() * innerWidth;
            f.y = -10;
        }

        f.phase = Math.random() * Math.PI * 2;
    }

    function animateSnow() {
        ctx.clearRect(0, 0, innerWidth, innerHeight);

        const mode = S.get('snow');

        if (CONFIG.decorEnabled && mode !== 'off') {
            const storm = mode === 'storm';
            const angleDeg = Number(S.get('snowAngle') ?? 25);
            const angleRad = angleDeg * Math.PI / 180;
            const target = storm ? CONFIG.stormCount : CONFIG.snowCount;

            while (flakes.length < target) flakes.push(newFlake(true));
            if (flakes.length > target) flakes.length = target;

            const vMul = storm ? 3.8 : 1;
            const hMul = storm ? 3.8 : 1.5;

            // Тень на каждой снежинке дорогая: в метели её отключаем
            ctx.shadowBlur = storm ? 0 : 4;
            ctx.shadowColor = '#d9f2ff';

            for (const f of flakes) {
                f.y += f.speed * vMul * Math.cos(angleRad);
                f.x += f.speed * hMul * Math.sin(angleRad) +
                    (storm ? 0 : f.drift + Math.sin(f.y * .01 + f.phase) * .3);

                if (f.y > innerHeight + 10 || f.x > innerWidth + 15 || f.x < -15 || f.y < -15) {
                    respawnFlake(f, angleDeg);
                }

                ctx.beginPath();
                ctx.arc(f.x, f.y, storm ? f.r * 1.15 : f.r, 0, Math.PI * 2);
                ctx.fillStyle = f.color;
                ctx.globalAlpha = f.opacity;
                ctx.fill();
            }

            ctx.globalAlpha = 1;
            ctx.shadowBlur = 0;
        }

        requestAnimationFrame(animateSnow);
    }

    resizeCanvas();
    animateSnow();
    window.addEventListener('resize', resizeCanvas);

    // ==============================
    // COUNTDOWN
    // ==============================

    const countdown = document.createElement('div');
    countdown.id = 'winter-countdown';

    countdown.innerHTML = `
        <div class="winter-controls">
            <button id="winter-minimize" title="Свернуть">−</button>
        </div>
        <div class="winter-content">
            <div class="winter-header">✦ WINTER 2027 ✦</div>
            <div class="winter-title">До Нового года</div>
            <div class="winter-timer">
                <div class="winter-unit"><span class="winter-number" id="winter-days">00</span><span class="winter-label">дней</span></div>
                <div class="winter-unit"><span class="winter-number" id="winter-hours">00</span><span class="winter-label">часов</span></div>
                <div class="winter-unit"><span class="winter-number" id="winter-minutes">00</span><span class="winter-label">минут</span></div>
                <div class="winter-unit"><span class="winter-number" id="winter-seconds">00</span><span class="winter-label">секунд</span></div>
            </div>
            <div class="winter-gift-zone">
                <span class="winter-gift-hint">Нажми на подарок</span>
                <div id="winter-gift" role="button" tabindex="0" aria-label="Открыть подарок">
                    <svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                        <rect x="14" y="40" width="68" height="50" rx="6" fill="#e5484d"/>
                        <rect x="43" y="40" width="10" height="50" fill="#f5c542"/>
                        <g class="winter-gift-lid">
                            <rect x="8" y="28" width="80" height="16" rx="5" fill="#cf3a40"/>
                            <rect x="43" y="28" width="10" height="16" fill="#f5c542"/>
                            <path d="M48 28C40 10 22 14 29 24c3 4 14 4 19 4Z" fill="#f5c542"/>
                            <path d="M48 28C56 10 74 14 67 24c-3 4-14 4-19 4Z" fill="#f5c542"/>
                        </g>
                    </svg>
                </div>
            </div>

            <div class="winter-footer">❄ Let it snow ❄</div>
            <div class="winter-footer">Made by <a href="https://итд.com/@vtfradan">@vtfradan</a></div>
        </div>
    `;

    document.body.appendChild(countdown);

    const cdEls = {
        days: countdown.querySelector('#winter-days'),
        hours: countdown.querySelector('#winter-hours'),
        minutes: countdown.querySelector('#winter-minutes'),
        seconds: countdown.querySelector('#winter-seconds'),
        title: countdown.querySelector('.winter-title')
    };

    const pad = n => String(n).padStart(2, '0');

    function updateCountdown() {
        const diff = CONFIG.targetDate - new Date();

        if (diff <= 0) {
            cdEls.days.textContent = cdEls.hours.textContent =
                cdEls.minutes.textContent = cdEls.seconds.textContent = '00';
            cdEls.title.textContent = 'С Новым 2027 годом! 🎉';
            return;
        }

        cdEls.days.textContent = pad(Math.floor(diff / 86400000));
        cdEls.hours.textContent = pad(Math.floor(diff / 3600000) % 24);
        cdEls.minutes.textContent = pad(Math.floor(diff / 60000) % 60);
        cdEls.seconds.textContent = pad(Math.floor(diff / 1000) % 60);
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    // ==============================
    // GIFT & TOYS
    // ==============================

    const toysLayer = document.createElement('div');
    toysLayer.id = 'winter-toys';
    document.body.appendChild(toysLayer);

    const TC = { red: '#e5484d', blue: '#4a9eed', darkBlue: '#2f7fcf', yellow: '#f5c542', dark: '#2b3a4a', orange: '#f08a24', line: '#c9dcec' };
    const rnd = (a, b) => a + Math.random() * (b - a);
    const wrapDeg = d => ((d % 360) + 540) % 360 - 180;

    // Падение из подарка на «землю» (низ экрана); возвращает расстояние падения
    async function dropToGround(el, c, sx) {
        const drop = Math.max(60, innerHeight - c.y0 - c.h - 6);
        const dur = 450 + Math.sqrt(drop) * 38;
        const up = Math.min(0.4, 260 / dur);

        await el.animate([
            { transform: 'translate(0px,0px) rotate(0deg)', easing: 'ease-out' },
            { transform: `translate(${sx * 0.5}px,-48px) rotate(${sx < 0 ? -10 : 10}deg)`, offset: up, easing: 'ease-in' },
            { transform: `translate(${sx}px,${drop}px) rotate(0deg)` }
        ], { duration: dur, fill: 'forwards' }).finished;

        return drop;
    }

    async function runGround(el, c, { dir, speed, easing, bob }) {
        const sx = dir * rnd(20, 50);
        const drop = await dropToGround(el, c, sx);

        const target = dir < 0 ? -(c.x0 + c.w + 40) : innerWidth - c.x0 + 40;
        const duration = Math.abs(target - sx) / speed * 1000;

        el.firstElementChild.style.transformOrigin = '50% 100%';
        el.firstElementChild.animate(bob, { duration: bob.period, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });

        await el.animate([
            { transform: `translate(${sx}px,${drop}px)` },
            { transform: `translate(${target}px,${drop}px)` }
        ], { duration, easing, fill: 'forwards' }).finished;
    }

    const bobCar = Object.assign([{ transform: 'translateY(0px)' }, { transform: 'translateY(-1.5px)' }], { period: 140 });
    const bobWalk = Object.assign([{ transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }], { period: 380 });

    const TOYS = [
        {   // самолётик: улетает влево-вверх
            w: 60, h: 38,
            svg: () => `<svg viewBox="0 0 64 40">
                <ellipse cx="30" cy="22" rx="26" ry="7" fill="${TC.blue}"/>
                <path d="M50 20 60 8h4l-6 14Z" fill="${TC.red}"/>
                <path d="M24 22h14l-8 14h-6Z" fill="${TC.darkBlue}"/>
                <circle cx="14" cy="21" r="2.2" fill="#fff"/><circle cx="21" cy="21" r="2.2" fill="#fff"/>
                <rect x="2" y="17" width="3" height="10" rx="1.5" fill="${TC.dark}"/></svg>`,
            run(el, c) {
                const dx = -(c.x0 + c.w + 90), dy = -(c.y0 + c.h + 90);
                const rot = wrapDeg(Math.atan2(dy, dx) * 180 / Math.PI - 180);
                return el.animate([
                    { transform: 'translate(0px,0px) rotate(0deg)' },
                    { transform: `translate(${dx * 0.25}px,${dy * 0.1}px) rotate(${rot * 0.6}deg)`, offset: 0.25 },
                    { transform: `translate(${dx}px,${dy}px) rotate(${rot}deg)` }
                ], { duration: 3000, easing: 'ease-in', fill: 'forwards' }).finished;
            }
        },
        {   // машинка: падает вниз и едет влево
            w: 60, h: 38,
            svg: () => `<svg viewBox="0 0 64 40">
                <path d="M4 28v-6q0-2 3-2h9l6-9h20l8 9h8q2 0 2 3v5Z" fill="${TC.red}"/>
                <path d="M24 13h9v7H19Z" fill="#cfe9ff"/><path d="M36 13h5l5 7H36Z" fill="#cfe9ff"/>
                <circle cx="18" cy="29" r="6" fill="${TC.dark}"/><circle cx="18" cy="29" r="2.2" fill="#c9d4de"/>
                <circle cx="46" cy="29" r="6" fill="${TC.dark}"/><circle cx="46" cy="29" r="2.2" fill="#c9d4de"/></svg>`,
            run: (el, c) => runGround(el, c, { dir: -1, speed: 230, easing: 'ease-in', bob: bobCar })
        },
        {   // снеговик: падает и уходит вправо
            w: 34, h: 51,
            svg: () => `<svg viewBox="0 0 40 60">
                <path d="M11 29 2 23M29 29l9-6" stroke="#7a5230" stroke-width="2" stroke-linecap="round"/>
                <circle cx="20" cy="45" r="13" fill="#fff" stroke="${TC.line}" stroke-width="2"/>
                <circle cx="20" cy="29" r="9.5" fill="#fff" stroke="${TC.line}" stroke-width="2"/>
                <circle cx="20" cy="15" r="7.5" fill="#fff" stroke="${TC.line}" stroke-width="2"/>
                <rect x="12" y="5" width="16" height="3" rx="1.5" fill="${TC.dark}"/><rect x="15" y="0" width="10" height="7" rx="1" fill="${TC.dark}"/>
                <rect x="11" y="20" width="18" height="4" rx="2" fill="${TC.red}"/>
                <path d="M23 15l9 2-9 2Z" fill="${TC.orange}"/>
                <circle cx="18" cy="12.5" r="1.2" fill="${TC.dark}"/><circle cx="23" cy="12.5" r="1.2" fill="${TC.dark}"/>
                <circle cx="20" cy="30" r="1.3" fill="${TC.dark}"/><circle cx="20" cy="38" r="1.3" fill="${TC.dark}"/></svg>`,
            run: (el, c) => runGround(el, c, { dir: 1, speed: 70, easing: 'linear', bob: bobWalk })
        },
        {   // пингвин: падает и уходит влево
            w: 32, h: 45,
            svg: () => `<svg viewBox="0 0 36 50">
                <ellipse cx="12" cy="47" rx="5" ry="2.5" fill="${TC.orange}"/><ellipse cx="23" cy="47" rx="5" ry="2.5" fill="${TC.orange}"/>
                <ellipse cx="18" cy="27" rx="13" ry="20" fill="${TC.dark}"/>
                <ellipse cx="15" cy="31" rx="8" ry="13" fill="#fff"/>
                <path d="M29 22c6 4 5 12 0 15Z" fill="#1f2a36"/>
                <circle cx="12" cy="14" r="2.4" fill="#fff"/><circle cx="11.4" cy="14" r="1.1" fill="${TC.dark}"/>
                <path d="M1 18l9-3v6Z" fill="${TC.orange}"/></svg>`,
            run: (el, c) => runGround(el, c, { dir: -1, speed: 70, easing: 'linear', bob: bobWalk })
        },
        {   // ракета: взлетает вверх
            w: 26, h: 50,
            svg: () => `<svg viewBox="0 0 32 60">
                <path d="M12 42h8l-4 17Z" fill="${TC.yellow}"/>
                <path d="M8 32 1 46l7-4ZM24 32l7 14-7-4Z" fill="${TC.red}"/>
                <path d="M16 2c8 10 10 22 8 40H8C6 24 8 12 16 2Z" fill="#fff" stroke="${TC.line}" stroke-width="1.5"/>
                <path d="M16 2c3 4 5 7 6 11H10c1-4 3-7 6-11Z" fill="${TC.red}"/>
                <circle cx="16" cy="26" r="4" fill="${TC.blue}"/></svg>`,
            run(el, c) {
                const dy = -(c.y0 + c.h + 100), dx = rnd(-30, 30);
                return el.animate([
                    { transform: 'translate(0px,0px) rotate(0deg)' },
                    { transform: `translate(${dx * 0.4}px,${dy * 0.3}px) rotate(${dx * 0.15}deg)`, offset: 0.35 },
                    { transform: `translate(${dx}px,${dy}px) rotate(${dx * 0.3}deg)` }
                ], { duration: 2400, easing: 'cubic-bezier(.5,0,1,.6)', fill: 'forwards' }).finished;
            }
        },
        {   // воздушный шарик: медленно улетает вверх
            w: 28, h: 49,
            svg: () => {
                const col = [TC.red, TC.blue, TC.yellow][Math.floor(Math.random() * 3)];
                return `<svg viewBox="0 0 32 56">
                    <path d="M16 37c-4 6 4 11 0 18" stroke="${TC.dark}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
                    <ellipse cx="16" cy="17" rx="13" ry="16" fill="${col}"/>
                    <path d="M13 33h6l-3 4Z" fill="${col}"/>
                    <ellipse cx="11" cy="11" rx="2.6" ry="4.5" fill="#fff" opacity=".35"/></svg>`;
            },
            run(el, c) {
                const dy = -(c.y0 + c.h + 80);
                return el.animate([
                    { transform: 'translate(0px,0px)' },
                    { transform: `translate(16px,${dy * 0.33}px)` },
                    { transform: `translate(-14px,${dy * 0.66}px)` },
                    { transform: `translate(8px,${dy}px)` }
                ], { duration: 6500, easing: 'ease-in', fill: 'forwards' }).finished;
            }
        }
    ];

    const giftEl = countdown.querySelector('#winter-gift');
    const giftLid = giftEl.querySelector('.winter-gift-lid');
    let lastToy = -1;

    function openGift() {
        giftLid.animate([
            { transform: 'translateY(0px) rotate(0deg)' },
            { transform: 'translateY(-14px) rotate(-12deg)', offset: 0.35 },
            { transform: 'translateY(0px) rotate(0deg)' }
        ], { duration: 560, easing: 'ease-out' });

        giftEl.animate([
            { transform: 'scale(1)' },
            { transform: 'scale(1.08,.92)' },
            { transform: 'scale(.96,1.05)' },
            { transform: 'scale(1)' }
        ], { duration: 420 });

        if (toysLayer.childElementCount >= 8) return;

        let i;
        do { i = Math.floor(Math.random() * TOYS.length); } while (i === lastToy);
        lastToy = i;

        const toy = TOYS[i];
        const g = giftEl.getBoundingClientRect();
        const c = { w: toy.w, h: toy.h, x0: g.left + g.width / 2 - toy.w / 2, y0: g.top + 6 - toy.h / 2 };

        const el = document.createElement('div');
        el.className = 'winter-toy';
        el.style.cssText = `width:${c.w}px;height:${c.h}px;left:${c.x0}px;top:${c.y0}px`;
        el.innerHTML = toy.svg();
        toysLayer.appendChild(el);

        el.animate([{ scale: 0.3 }, { scale: 1 }], { duration: 260, easing: 'cubic-bezier(.2,1.4,.5,1)' });

        Promise.resolve(toy.run(el, c)).catch(() => {}).finally(() => el.remove());
    }

    giftEl.addEventListener('click', openGift);
    giftEl.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openGift();
        }
    });

    // ==============================
    // FIREWORKS (при подписке)
    // ==============================

    const FW_TOTAL = 20;
    const FW_COLORS = ['#ff4d4f', '#4a9eed', '#f5c542', '#3ddc97', '#ff7ac6', '#ff9f43', '#36d1dc', '#b388ff'];

    const fwCanvas = document.createElement('canvas');
    fwCanvas.id = 'winter-fireworks-canvas';
    document.body.appendChild(fwCanvas);

    const fwCtx = fwCanvas.getContext('2d');
    const fw = { running: false, launched: 0, nextLaunch: 0, last: 0, rockets: [], sparks: [] };

    function fwResize() {
        const dpr = window.devicePixelRatio || 1;
        fwCanvas.width = window.innerWidth * dpr;
        fwCanvas.height = window.innerHeight * dpr;
        fwCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    fwResize();
    window.addEventListener('resize', fwResize);

    function fwLaunch(time) {
        const x = rnd(0.08, 0.92) * innerWidth;

        fw.rockets.push({
            x0: x,
            x: x,
            y: innerHeight + 10,
            startY: innerHeight + 10,
            targetY: rnd(0.14, 0.5) * innerHeight,
            start: time,
            duration: rnd(850, 1250),
            sway: rnd(-18, 18),
            color: FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)]
        });
    }

    function fwExplode(x, y, color) {
        const count = Math.round(rnd(70, 100));
        const ring = Math.random() < 0.3;
        const second = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
        const baseSpeed = rnd(2.4, 4.4);

        for (let i = 0; i < count; i++) {
            const angle = ring ? (i / count) * Math.PI * 2 : Math.random() * Math.PI * 2;
            const speed = ring ? baseSpeed : baseSpeed * Math.sqrt(Math.random()) + 0.6;

            fw.sparks.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                decay: rnd(0.011, 0.019),
                size: rnd(1.4, 2.6),
                color: i % 3 === 0 ? second : color
            });
        }
    }

    function fwFrame(time) {
        const dt = Math.min(40, time - (fw.last || time));
        fw.last = time;
        const k = dt / 16.67;

        // Плавное затухание = короткие хвосты за искрами
        fwCtx.globalCompositeOperation = 'destination-out';
        fwCtx.fillStyle = `rgba(0,0,0,${Math.min(0.6, 0.22 * k)})`;
        fwCtx.fillRect(0, 0, innerWidth, innerHeight);
        fwCtx.globalCompositeOperation = 'source-over';

        if (fw.launched < FW_TOTAL && time >= fw.nextLaunch) {
            fwLaunch(time);
            fw.launched++;
            fw.nextLaunch = time + rnd(250, 520);
        }

        for (let i = fw.rockets.length - 1; i >= 0; i--) {
            const r = fw.rockets[i];
            const t = Math.min(1, (time - r.start) / r.duration);
            const e = 1 - Math.pow(1 - t, 3); // easeOutCubic

            r.y = r.startY + (r.targetY - r.startY) * e;
            r.x = r.x0 + Math.sin(t * Math.PI) * r.sway;

            fwCtx.beginPath();
            fwCtx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
            fwCtx.fillStyle = r.color;
            fwCtx.fill();

            if (t >= 1) {
                fwExplode(r.x, r.y, r.color);
                fw.rockets.splice(i, 1);
            }
        }

        const friction = Math.pow(0.985, k);

        for (let i = fw.sparks.length - 1; i >= 0; i--) {
            const p = fw.sparks[i];

            p.vx *= friction;
            p.vy = p.vy * friction + 0.05 * k;
            p.x += p.vx * k;
            p.y += p.vy * k;
            p.life -= p.decay * k;

            if (p.life <= 0) {
                fw.sparks.splice(i, 1);
                continue;
            }

            fwCtx.beginPath();
            fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            fwCtx.fillStyle = p.color;
            fwCtx.globalAlpha = Math.min(1, p.life * 1.5);
            fwCtx.fill();
            fwCtx.globalAlpha = 1;
        }

        if (fw.launched >= FW_TOTAL && !fw.rockets.length && !fw.sparks.length) {
            fwCtx.clearRect(0, 0, innerWidth, innerHeight);
            fw.running = false;
            return;
        }

        requestAnimationFrame(fwFrame);
    }

    function startFireworks() {
        if (!CONFIG.decorEnabled || S.get('fireworks') === 'off' || fw.running) return;

        fw.running = true;
        fw.launched = 0;
        fw.nextLaunch = 0;
        fw.last = 0;
        requestAnimationFrame(fwFrame);
    }

    function stopFireworks() {
        fw.rockets.length = 0;
        fw.sparks.length = 0;
        fw.launched = FW_TOTAL;
    }

    // Клик по кнопке «Подписаться». Проверка идёт до обработки сайтом, пока текст
    // ещё «Подписаться», поэтому на «Отписаться» салют не срабатывает.
    document.addEventListener('click', e => {
        const btn = e.target.closest && e.target.closest('button, [role="button"], a');
        if (!btn) return;

        const text = (btn.textContent || '').replace(/\s+/g, ' ').trim();

        if (text.length <= 30 && /^подписаться(\s|$)/i.test(text)) startFireworks();
    }, true);

    // ==============================
    // SNOW COVER (заметание экрана)
    // ==============================

    const COVER = {
        GW: 128, GH: 72,        // сетка для подсчёта расчищенной площади
        R: 24,                  // радиус «кисти» в px
        DONE: 0.99,             // доля расчистки, после которой снег исчезает
        LIMIT: 43500,           // + 1.5 с на растворение = 45 с
        NORMAL_AFTER: 200,      // обычный снег: заметает после 200 с бездействия
        STORM_AFTER: 50,        // метель: заметает после 50 с бездействия
        MOVE_PX: 10             // сдвиг мыши, который считается действием
    };

    const COVER_CODE = ['KeyC', 'KeyY', 'KeyT', 'KeyU', 'Digit1', 'Digit2', 'Digit3']; // «снег123» (RU и EN раскладки)

    let cover = null;
    let coverSwallowUntil = 0;
    let coverClock = 0; // секунды бездействия пользователя
    let coverRef = null; // позиция мыши при последнем зарегистрированном движении

    function paintSnow(c, w, h) {
        const dark = isDarkTheme();
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, dark ? '#d3deea' : '#f4f9fd');
        g.addColorStop(1, dark ? '#aebfd1' : '#dbe9f4');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);

        // Сугробы: мягкие светлые и голубоватые пятна
        for (let i = 0; i < 900; i++) {
            const x = Math.random() * w, y = Math.random() * h, r = rnd(8, 46);
            const rg = c.createRadialGradient(x, y, 0, x, y, r);
            rg.addColorStop(0, Math.random() < 0.6 ? 'rgba(255,255,255,.55)' : 'rgba(160,195,222,.28)');
            rg.addColorStop(1, 'rgba(255,255,255,0)');
            c.fillStyle = rg;
            c.fillRect(x - r, y - r, r * 2, r * 2);
        }

        // Искорки
        c.fillStyle = 'rgba(255,255,255,.9)';
        for (let i = 0; i < 700; i++) {
            c.beginPath();
            c.arc(Math.random() * w, Math.random() * h, rnd(0.7, 2), 0, Math.PI * 2);
            c.fill();
        }
    }

    function startCover() {
        if (cover || !CONFIG.decorEnabled) return; // пока экран заметён, повторно замести нельзя

        coverClock = 0;

        const w = innerWidth, h = innerHeight;
        const canvas = document.createElement('canvas');
        canvas.id = 'winter-cover-canvas';
        canvas.width = w;
        canvas.height = h;

        const c = canvas.getContext('2d');
        paintSnow(c, w, h);
        c.globalCompositeOperation = 'destination-out'; // дальше холст только стирается

        document.body.appendChild(canvas);
        requestAnimationFrame(() => requestAnimationFrame(() => { canvas.style.opacity = '1'; }));

        cancelHold();

        cover = {
            canvas, c,
            cleared: new Uint8Array(COVER.GW * COVER.GH),
            count: 0,
            wiping: false,
            blocking: true,
            last: null,
            timer: setTimeout(() => endCover('timeout'), COVER.LIMIT)
        };
    }

    function endCover(reason, instant) {
        const cv = cover;
        if (!cv) return;

        clearTimeout(cv.timer);
        if (cv.wiping) coverSwallowUntil = performance.now() + 350;
        cv.wiping = false;
        cv.blocking = false; // взаимодействие со страницей возвращается сразу
        cv.canvas.style.pointerEvents = 'none';

        if (instant) {
            cv.canvas.remove();
            cover = null;
            return;
        }

        const sec = reason === 'timeout' ? 1.5 : 1.2;
        cv.canvas.style.transition = `opacity ${sec}s ease-in`;
        cv.canvas.style.opacity = '0';

        setTimeout(() => {
            cv.canvas.remove();
            if (cover === cv) cover = null; // только теперь можно снова замести
        }, sec * 1000 + 100);
    }

    function coverCellCleared(x, y) {
        const gx = Math.min(COVER.GW - 1, Math.max(0, Math.floor(x / innerWidth * COVER.GW)));
        const gy = Math.min(COVER.GH - 1, Math.max(0, Math.floor(y / innerHeight * COVER.GH)));
        return cover.cleared[gy * COVER.GW + gx] === 1;
    }

    function coverStamp(px, py) {
        const cv = cover;
        const r = COVER.R;
        const sx = cv.canvas.width / innerWidth;
        const sy = cv.canvas.height / innerHeight;

        cv.c.save();
        cv.c.scale(sx, sy);

        const g = cv.c.createRadialGradient(px, py, r * 0.35, px, py, r);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        cv.c.fillStyle = g;
        cv.c.beginPath();
        cv.c.arc(px, py, r, 0, Math.PI * 2);
        cv.c.fill();
        cv.c.restore();

        const cw = innerWidth / COVER.GW, ch = innerHeight / COVER.GH;
        const x0 = Math.max(0, Math.floor((px - r) / cw)), x1 = Math.min(COVER.GW - 1, Math.floor((px + r) / cw));
        const y0 = Math.max(0, Math.floor((py - r) / ch)), y1 = Math.min(COVER.GH - 1, Math.floor((py + r) / ch));

        for (let gy = y0; gy <= y1; gy++) {
            for (let gx = x0; gx <= x1; gx++) {
                const i = gy * COVER.GW + gx;
                if (cv.cleared[i]) continue;

                if (Math.hypot((gx + 0.5) * cw - px, (gy + 0.5) * ch - py) <= r * 0.85) {
                    cv.cleared[i] = 1;
                    cv.count++;
                }
            }
        }
    }

    function coverWipeTo(x, y) {
        const cv = cover;
        const from = cv.last || { x, y };
        const step = COVER.R * 0.3;
        const n = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / step));

        for (let i = 1; i <= n; i++) {
            coverStamp(from.x + (x - from.x) * i / n, from.y + (y - from.y) * i / n);
        }

        cv.last = { x, y };

        if (cv.count / (COVER.GW * COVER.GH) >= COVER.DONE) endCover('cleared');
    }

    // Нерасчищенные участки блокируют клики; расчищенные пропускают их на страницу
    function coverGuard(e) {
        const cv = cover;
        if (!cv || !cv.blocking) return;

        if (e.type === 'pointerup' || e.type === 'pointercancel') {
            if (cv.wiping) coverSwallowUntil = performance.now() + 350;
            cv.wiping = false;
        }

        const pt = (e.changedTouches && e.changedTouches[0]) || (e.touches && e.touches[0]) || e;
        if (typeof pt.clientX !== 'number') return;
        if (coverCellCleared(pt.clientX, pt.clientY)) return;

        if (e.type === 'pointerdown' && e.button === 0) {
            cv.wiping = true;
            cv.last = null;
            coverWipeTo(pt.clientX, pt.clientY);
        }

        e.stopImmediatePropagation();
        if (e.cancelable) e.preventDefault();
    }

    ['pointerdown', 'pointerup', 'pointercancel', 'mousedown', 'mouseup', 'click', 'dblclick',
     'auxclick', 'contextmenu', 'touchstart', 'touchend', 'touchcancel']
        .forEach(type => window.addEventListener(type, coverGuard, { capture: true, passive: false }));

    // Клик, «долетевший» после окончания протирания, на страницу не пускаем
    window.addEventListener('click', e => {
        if (performance.now() < coverSwallowUntil) {
            e.stopImmediatePropagation();
            e.preventDefault();
        }
    }, true);

    window.addEventListener('pointermove', e => {
        const cv = cover;
        if (!cv || !cv.blocking) return;

        if (cv.wiping) {
            if (e.buttons & 1 || e.pointerType === 'touch') coverWipeTo(e.clientX, e.clientY);
            else cv.wiping = false;
            if (!cover || !cover.blocking) return;
        }

        // Над снегом холст ловит курсор (рука), над расчищенным — события идут на страницу
        const covered = !coverCellCleared(e.clientX, e.clientY);
        cv.canvas.style.pointerEvents = covered || cv.wiping ? 'auto' : 'none';
        cv.canvas.style.cursor = cv.wiping ? 'grabbing' : 'grab';
    }, true);

    window.addEventListener('blur', () => { if (cover) cover.wiping = false; });

    // Заметание по бездействию. Любое действие пользователя обнуляет таймер:
    // движение мыши больше чем на 10 px, клик (в том числе по лайку),
    // нажатие клавиш в полях ввода (пост, комментарий, поиск).
    function coverActivity() {
        coverClock = 0;
    }

    window.addEventListener('pointermove', e => {
        if (!coverRef) {
            coverRef = { x: e.clientX, y: e.clientY };
            return;
        }

        if (Math.hypot(e.clientX - coverRef.x, e.clientY - coverRef.y) > COVER.MOVE_PX) {
            coverRef = { x: e.clientX, y: e.clientY };
            coverActivity();
        }
    }, true);

    ['pointerdown', 'mousedown', 'click', 'touchstart'].forEach(type =>
        window.addEventListener(type, coverActivity, true));

    // input приходит только из полей ввода
    window.addEventListener('input', coverActivity, true);
    document.addEventListener('visibilitychange', coverActivity);

    // Отсчёт идёт только при включённом снеге; во время заметания и
    // при скрытой вкладке таймер сброшен.
    setInterval(() => {
        const mode = S.get('snow');

        if (cover || document.hidden || !CONFIG.decorEnabled || S.get('cover') === 'off' || mode === 'off') {
            coverClock = 0;
            return;
        }

        coverClock++;

        if (coverClock >= (mode === 'storm' ? COVER.STORM_AFTER : COVER.NORMAL_AFTER)) startCover();
    }, 1000);

    // Секретное слово «снег123» (не срабатывает, пока человек печатает в поле)
    let codeBuf = [];

    function isEditable(t) {
        if (!t || t.nodeType !== 1) return false;
        return t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' ||
            t.isContentEditable || t.getAttribute('role') === 'textbox' ||
            !!t.closest('[contenteditable=""], [contenteditable="true"]');
    }

    document.addEventListener('keydown', e => {
        if (isEditable(e.target) || isEditable(document.activeElement)) { codeBuf = []; coverActivity(); return; }
        if (e.ctrlKey || e.metaKey || e.altKey) { codeBuf = []; return; }
        if (e.repeat || !e.code) return;
        if (['Shift', 'CapsLock', 'Control', 'Alt', 'Meta', 'AltGraph'].includes(e.key)) return;

        codeBuf.push(e.code.replace(/^Numpad(\d)$/, 'Digit$1'));
        if (codeBuf.length > COVER_CODE.length) codeBuf.shift();

        if (codeBuf.length === COVER_CODE.length && codeBuf.every((k, i) => k === COVER_CODE[i])) {
            codeBuf = [];
            startCover();
        }
    }, true);

    // ==============================
    // SNOWBALL PILE + THROWING GAME
    // ==============================

    const pile = document.createElement('div');
    pile.id = 'winter-snowball-pile';
    pile.title = 'Зажми ЛКМ, чтобы взять снежок';

    const pileBallElements = [
        [8, 48, 44], [39, 34, 50], [79, 45, 43], [22, 14, 43], [59, 9, 47],
        [47, 54, 38], [100, 62, 32], [4, 68, 30], [75, 70, 28], [112, 38, 34], [30, 65, 30]
    ].map(([x, y, size]) => {
        const ball = document.createElement('div');
        ball.className = 'winter-pile-ball';
        Object.assign(ball.style, {
            left: x + 'px', top: y + 'px', width: size + 'px', height: size + 'px'
        });
        pile.appendChild(ball);
        return ball;
    });

    document.body.appendChild(pile);

    function positionSnowballPile() {
        const rect = countdown.getBoundingClientRect();
        pile.style.left = (rect.left + (rect.width - 155) / 2) + 'px';
        pile.style.top = (rect.top - 78) + 'px';
    }

    positionSnowballPile();
    window.addEventListener('resize', positionSnowballPile);

    let pileAnimationId = 0;

    function cancelPileAnimations() {
        pileBallElements.forEach(ball => ball.getAnimations().forEach(a => a.cancel()));
    }

    function scatterPileDown() {
        const currentId = ++pileAnimationId;

        positionSnowballPile();
        pile.style.pointerEvents = 'none';
        cancelPileAnimations();

        const animations = pileBallElements.map(ball => {
            const dx = (Math.random() - 0.5) * 220;
            const dy = window.innerHeight + 180 + Math.random() * 350;
            const rotation = (Math.random() - 0.5) * 1000;

            return ball.animate(
                [
                    { transform: 'translate(0, 0) rotate(0deg)' },
                    { transform: `translate(${dx}px, ${dy}px) rotate(${rotation}deg)` }
                ],
                {
                    duration: 850 + Math.random() * 1500,
                    delay: Math.random() * 750,
                    easing: 'cubic-bezier(.55, 0, 1, .45)',
                    fill: 'forwards'
                }
            );
        });

        Promise.allSettled(animations.map(a => a.finished)).then(() => {
            if (currentId !== pileAnimationId) return;
            if (countdown.classList.contains('winter-minimized')) pile.style.opacity = '0';
        });
    }

    function gatherPileFromAbove() {
        ++pileAnimationId;
        cancelPileAnimations();
        positionSnowballPile();

        pile.style.opacity = '1';
        pile.style.pointerEvents = 'auto';

        pileBallElements.forEach(ball => {
            const dx = (Math.random() - 0.5) * 260;
            const startY = -window.innerHeight - Math.random() * 400;
            const rotation = (Math.random() - 0.5) * 900;

            ball.animate(
                [
                    { transform: `translate(${dx}px, ${startY}px) rotate(${rotation}deg)` },
                    { transform: 'translate(0, 0) rotate(0deg)' }
                ],
                {
                    duration: 900 + Math.random() * 1400,
                    delay: Math.random() * 900,
                    easing: 'cubic-bezier(.55, 0, .45, .25)',
                    fill: 'backwards'
                }
            );
        });
    }

    const minimizeButton = countdown.querySelector('#winter-minimize');

    minimizeButton.onclick = () => {
        if (!countdown.classList.contains('winter-minimized')) {
            scatterPileDown();
            countdown.classList.add('winter-minimized');
            minimizeButton.textContent = '❄';
        } else {
            countdown.classList.remove('winter-minimized');
            minimizeButton.textContent = '−';
            gatherPileFromAbove();
        }
    };

    const snowballCanvas = document.createElement('canvas');
    snowballCanvas.id = 'winter-snowball-canvas';
    const snowballCtx = snowballCanvas.getContext('2d');

    const held = document.createElement('div');
    held.id = 'winter-held-snowball';

    document.body.append(snowballCanvas, held);

    let holding = false;
    const flyingSnowballs = [];
    const snowballImpacts = [];
    const IMPACT_LIFETIME = 7000;

    function snowballResizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        snowballCanvas.width = window.innerWidth * dpr;
        snowballCanvas.height = window.innerHeight * dpr;
        snowballCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    snowballResizeCanvas();
    window.addEventListener('resize', snowballResizeCanvas);

    function cancelHold() {
        holding = false;
        held.style.display = 'none';
    }

    pile.addEventListener('pointerdown', e => {
        if (e.button !== 0 || holding) return;
        if (countdown.classList.contains('winter-minimized')) return;

        e.preventDefault();
        holding = true;

        held.style.display = 'block';
        held.style.left = e.clientX + 'px';
        held.style.top = e.clientY + 'px';
    });

    document.addEventListener('pointermove', e => {
        if (!holding) return;
        held.style.left = e.clientX + 'px';
        held.style.top = e.clientY + 'px';
    });

    document.addEventListener('pointerup', e => {
        if (!holding || e.button !== 0) return;

        const startX = window.innerWidth / 2;
        const startY = window.innerHeight + 20;
        const distance = Math.hypot(e.clientX - startX, e.clientY - startY);

        flyingSnowballs.push({
            startX, startY,
            targetX: e.clientX, targetY: e.clientY,
            progress: 0,
            duration: Math.max(300, Math.min(800, distance))
        });

        cancelHold();
    });

    document.addEventListener('pointercancel', cancelHold);
    window.addEventListener('blur', cancelHold);

    document.addEventListener('contextmenu', e => {
        if (holding || pile.contains(e.target)) e.preventDefault();
    });

    function drawSnowball(x, y, radius) {
        const g = snowballCtx.createRadialGradient(
            x - radius * 0.35, y - radius * 0.4, 1, x, y, radius
        );

        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.65, '#eaf7ff');
        g.addColorStop(1, '#a9cce3');

        snowballCtx.beginPath();
        snowballCtx.arc(x, y, radius, 0, Math.PI * 2);
        snowballCtx.fillStyle = g;
        snowballCtx.shadowColor = '#8bb9d8';
        snowballCtx.shadowBlur = Math.min(25, radius * 0.15);
        snowballCtx.fill();
        snowballCtx.shadowBlur = 0;
    }

    const IMPACT_BLOBS = [
        [-0.75, -0.15, 0.32], [0.72, -0.38, 0.30], [0.55, 0.65, 0.28],
        [-0.48, 0.68, 0.30], [-0.15, -0.82, 0.25], [0.12, 0.86, 0.22]
    ];

    function drawImpact(impact, life) {
        const { x, y, radius: r } = impact;

        snowballCtx.save();
        snowballCtx.globalAlpha = life * 0.8;

        const g = snowballCtx.createRadialGradient(x - r * 0.2, y - r * 0.3, 1, x, y, r);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.7, '#eaf7ff');
        g.addColorStop(1, '#b8d8ed');

        snowballCtx.fillStyle = g;

        snowballCtx.beginPath();
        snowballCtx.arc(x, y, r * 0.62, 0, Math.PI * 2);
        snowballCtx.fill();

        IMPACT_BLOBS.forEach(([dx, dy, size]) => {
            snowballCtx.beginPath();
            snowballCtx.arc(x + dx * r, y + dy * r, r * size, 0, Math.PI * 2);
            snowballCtx.fill();
        });

        snowballCtx.restore();
    }

    let previousTime = 0;
    let snowballDirty = false;

    function animateSnowballs(time) {
        const delta = previousTime ? Math.min(time - previousTime, 40) : 16;
        previousTime = time;

        // Пока снежков нет — холст не перерисовываем
        if (!flyingSnowballs.length && !snowballImpacts.length) {
            if (snowballDirty) {
                snowballCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
                snowballDirty = false;
            }
            requestAnimationFrame(animateSnowballs);
            return;
        }

        snowballDirty = true;
        snowballCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (let i = flyingSnowballs.length - 1; i >= 0; i--) {
            const b = flyingSnowballs[i];

            b.progress += delta / b.duration;
            const t = Math.min(1, b.progress);

            const dx = b.targetX - b.startX;
            const dy = b.targetY - b.startY;
            const arc = Math.min(100, Math.hypot(dx, dy) * 0.2);

            const x = b.startX + dx * t;
            const y = b.startY + dy * t - Math.sin(t * Math.PI) * arc;

            // Размер уменьшается с 340px до 17px
            drawSnowball(x, y, (340 + (17 - 340) * t) / 2);

            if (t >= 1) {
                snowballImpacts.push({
                    x: b.targetX,
                    y: b.targetY,
                    radius: 65 + Math.random() * 15,
                    createdAt: time
                });
                flyingSnowballs.splice(i, 1);
            }
        }

        for (let i = snowballImpacts.length - 1; i >= 0; i--) {
            const impact = snowballImpacts[i];
            const life = 1 - (time - impact.createdAt) / IMPACT_LIFETIME;

            if (life <= 0) {
                snowballImpacts.splice(i, 1);
                continue;
            }

            drawImpact(impact, life);
        }

        requestAnimationFrame(animateSnowballs);
    }

    requestAnimationFrame(animateSnowballs);

    // ==============================
    // SVG: HAT & ACTION ICONS
    // ==============================

    function hatSVG() {
        return `
        <svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 66 C20 40,43 12,76 8 C91 6,102 17,100 30 C98 40,92 48,91 61 Z" fill="#c62828"/>
            <path d="M20 61 C31 39,51 18,75 13 C86 11,94 18,91 30 C89 40,85 48,83 61" fill="#e53935" opacity=".55"/>
            <path d="M9 65 C25 57,48 57,70 60 C85 61,96 65,103 70 L99 81 C78 77,54 78,35 79 C22 80,13 77,8 73 Z" fill="#cceaff"/>
            <circle cx="18" cy="69" r="8" fill="#fff"/><circle cx="31" cy="65" r="8" fill="#fff"/>
            <circle cx="45" cy="64" r="8" fill="#fff"/><circle cx="59" cy="65" r="8" fill="#fff"/>
            <circle cx="73" cy="67" r="8" fill="#fff"/><circle cx="87" cy="69" r="8" fill="#fff"/>
            <circle cx="98" cy="72" r="7" fill="#fff"/>
            <circle cx="99" cy="17" r="12" fill="#fff"/><circle cx="95" cy="13" r="5" fill="#fff"/>
            <circle cx="104" cy="12" r="5" fill="#fff"/><circle cx="105" cy="21" r="5" fill="#fff"/>
            <circle cx="96" cy="22" r="5" fill="#fff"/>
        </svg>`;
    }

    // Иконки упрощены (контурные), цвет и состояние задаются CSS-классами.
    // Чтобы вернуть свои заливные иконки — подставь их разметку сюда,
    // сохранив классы winter-icon / winter-snowflake-icon / winter-gift-icon.
    const SNOWFLAKE_ARM = 'M12 2v20M9.3 4.6 12 7.3l2.7-2.7M9.3 19.4 12 16.7l2.7 2.7';

    function snowflakeSVG() {
        return `
        <svg class="winter-icon winter-snowflake-icon" viewBox="0 0 24 24"
             xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor"
             stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="${SNOWFLAKE_ARM}"/>
            <path d="${SNOWFLAKE_ARM}" transform="rotate(60 12 12)"/>
            <path d="${SNOWFLAKE_ARM}" transform="rotate(120 12 12)"/>
        </svg>`;
    }

    function giftSVG() {
        return `
        <svg class="winter-icon winter-gift-icon" viewBox="0 0 24 24"
             xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor"
             stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="8" width="18" height="4" rx="1"/>
            <path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8"/>
            <path d="M12 8v13"/>
            <path d="M12 8C10.5 8 8 7.6 8 5.8 8 4.5 9 4 10 4c1.6 0 2 2.4 2 4Zm0 0c1.5 0 4-.4 4-2.2C16 4.5 15 4 14 4c-1.6 0-2 2.4-2 4Z"/>
        </svg>`;
    }

    // Оригинальные иконки сайта НЕ заменяются (React держит на них ссылки),
    // а скрываются; наши вставляются рядом и синхронизируются с состоянием.
    function decorateActionIcons() {
        document.querySelectorAll('svg[viewBox="0 0 20 20"]').forEach(svg => {
            if (svg.classList.contains('winter-icon')) return;

            const path = svg.querySelector('path');
            if (!path) return;

            const d = path.getAttribute('d') || '';
            const kind = d.includes('M10 4.6') ? 'like' : d.includes('M4 9V8') ? 'repost' : null;
            if (!kind) return;

            let mine = svg.previousElementSibling;

            if (!mine || !mine.classList.contains('winter-icon')) {
                svg.insertAdjacentHTML('beforebegin', kind === 'like' ? snowflakeSVG() : giftSVG());
                mine = svg.previousElementSibling;
            }

            // Если React пересоздал оригинальную иконку — прячем и новую
            svg.classList.add('winter-orig-hidden');

            const activeClass = kind === 'like' ? 'winter-liked' : 'winter-reposted';
            const wasActive = mine.classList.contains(activeClass);
            let active;

            if (kind === 'like') {
                active = (path.getAttribute('fill') || '').toLowerCase() === '#f91880';
                mine.classList.toggle('winter-liked', active);
                mine.classList.toggle('winter-unliked', !active);
            } else {
                const button = svg.closest('button, [role="button"]');
                const cs = getComputedStyle(path);
                const cls = button?.className?.toString() || '';

                active =
                    button?.getAttribute('aria-pressed') === 'true' ||
                    button?.getAttribute('data-state') === 'active' ||
                    button?.getAttribute('data-state') === 'checked' ||
                    /\b(reposted|retweeted|shared|active)\b/i.test(cls) ||
                    cs.fill === 'rgb(0, 186, 124)' ||
                    cs.stroke === 'rgb(0, 186, 124)';

                mine.classList.toggle('winter-reposted', active);
                mine.classList.toggle('winter-unreposted', !active);
            }

            // Короткий «хлопок» только при переходе в активное состояние
            if (active && !wasActive && mine.dataset.winterReady) {
                mine.classList.remove('winter-pop');
                void mine.getBoundingClientRect();
                mine.classList.add('winter-pop');
            }

            mine.dataset.winterReady = '1';
        });
    }

    // ==============================
    // AVATARS
    // ==============================

    function decorateAvatars() {
        document.querySelectorAll(SEL.avatar).forEach(el => {
            if (el.closest(SEL.noHat)) return;
            if (el.querySelector(':scope > .winter-santa-hat')) return;

            const hat = document.createElement('div');
            hat.className = 'winter-santa-hat';
            hat.innerHTML = hatSVG();
            el.appendChild(hat);
        });
    }

    // ==============================
    // POST GARLAND
    // ==============================

    const GARLAND_COLORS = ['#ff3838', '#45ff83', '#ffe66b', '#45c8ff'];

    // Перегоревшая гирлянда: у части постов гаснет вся гирлянда, её чинят удержанием любой лампочки
    const SVG_NS = 'http://www.w3.org/2000/svg';

    const BURN = {
        CHANCE: 0.04,   // шанс, что у нового поста погаснет вся гирлянда
        MAX: 1,         // одновременно перегоревших лампочек на странице
        HOLD: 7000,    // сколько мс держать любую лампочку, чтобы починить гирлянду
        RING: 17        // радиус кольца вокруг лампочки
    };

    const garlandState = new WeakMap(); // пост -> { burnt, frac, repaired }
    const activeBurnt = new Set();

    function activeBurntCount() {
        activeBurnt.forEach(st => { if (!st.post.isConnected) activeBurnt.delete(st); });
        return activeBurnt.size;
    }

    function svgEl(tag, attrs) {
        const el = document.createElementNS(SVG_NS, tag);
        for (const k in attrs) el.setAttribute(k, attrs[k]);
        return el;
    }

    function createBulb(p, color) {
        const bulb = svgEl('circle', { cx: p.x, cy: p.y, r: '3.2', fill: color });

        bulb.classList.add('winter-garland-bulb');
        bulb.style.setProperty('--speed', (1.2 + Math.random() * 2) + 's');
        bulb.style.setProperty('--delay', (-Math.random() * 3) + 's');
        bulb.style.filter = `drop-shadow(0 0 4px ${color})`;

        return bulb;
    }

    function bulbSparkles(svg, p, color) {
        for (let i = 0; i < 10; i++) {
            const a = i / 10 * Math.PI * 2 + Math.random() * 0.4;
            const dist = rnd(14, 30);
            const s = svgEl('circle', { cx: p.x, cy: p.y, r: rnd(1.2, 2.2).toFixed(1), fill: i % 2 ? '#ffffff' : color });

            s.style.pointerEvents = 'none';
            svg.appendChild(s);

            s.animate([
                { transform: 'translate(0px,0px)', opacity: 1 },
                { transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist}px)`, opacity: 0 }
            ], { duration: 650, easing: 'ease-out' }).finished.then(() => s.remove()).catch(() => s.remove());
        }
    }

    // Погасшая гирлянда: все лампочки тёмные, зажать можно любую.
    // Кольцо прогресса рисуется вокруг той, которую держат; через HOLD мс загорается вся гирлянда.
    function makeDarkGarland(svg, points, state) {
        const R = BURN.RING;
        const C = 2 * Math.PI * R;

        const g = svgEl('g', {});
        g.classList.add('winter-burnt');

        const title = svgEl('title', {});
        title.textContent = `Гирлянда перегорела: зажми любую лампочку на ${Math.round(BURN.HOLD / 1000)} секунд, чтобы починить`;
        g.appendChild(title);

        const track = svgEl('circle', { r: R, class: 'winter-repair-track' });
        const ring = svgEl('circle', { r: R, class: 'winter-repair-ring', 'stroke-dasharray': C, 'stroke-dashoffset': C });

        let anim = null;
        let heldPoint = null;

        function cancelRepair() {
            if (!anim) return;

            anim.cancel();
            anim = null;
            ring.style.opacity = '0';
            track.style.opacity = '0';
            window.removeEventListener('scroll', cancelRepair, true);
        }

        function finishRepair() {
            window.removeEventListener('scroll', cancelRepair, true);
            anim = null;

            state.repaired = true;
            activeBurnt.delete(state);

            g.remove();

            // Свет волной расходится от лампочки, которую держали
            points.forEach((p, i) => {
                const color = GARLAND_COLORS[i % GARLAND_COLORS.length];
                const lit = createBulb(p, color);
                svg.appendChild(lit);

                lit.animate([
                    { opacity: 0.15, transform: 'scale(.5)' },
                    { opacity: 1, transform: 'scale(2.2)', offset: 0.35 },
                    { opacity: 1, transform: 'scale(1)' }
                ], {
                    duration: 600,
                    delay: Math.min(900, Math.hypot(p.x - heldPoint.x, p.y - heldPoint.y) * 2),
                    easing: 'ease-out',
                    fill: 'backwards'
                });
            });

            bulbSparkles(svg, heldPoint, '#ffd166');
        }

        points.forEach(p => {
            const bulb = svgEl('circle', { cx: p.x, cy: p.y, r: 3.6, class: 'winter-burnt-bulb' });
            bulb.style.animationDelay = (-Math.random() * 2.4) + 's';

            const hit = svgEl('circle', { cx: p.x, cy: p.y, r: 14, class: 'winter-burnt-hit' });

            hit.addEventListener('pointerdown', e => {
                if (e.pointerType === 'mouse' && e.button !== 0) return;

                e.preventDefault();
                e.stopPropagation();

                if (anim) return;

                try { hit.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }

                heldPoint = p;

                [track, ring].forEach(el => {
                    el.setAttribute('cx', p.x);
                    el.setAttribute('cy', p.y);
                    el.style.opacity = '1';
                });
                ring.setAttribute('transform', `rotate(-90 ${p.x} ${p.y})`);

                const mine = ring.animate(
                    [{ strokeDashoffset: C }, { strokeDashoffset: 0 }],
                    { duration: BURN.HOLD, easing: 'linear', fill: 'forwards' }
                );

                anim = mine;
                mine.finished.then(() => { if (anim === mine) finishRepair(); }).catch(() => {});

                // Прокрутка сдвигает лампочку из-под курсора, поэтому сбрасываем удержание
                window.addEventListener('scroll', cancelRepair, true);
            });

            // Ушли курсором от лампочки: начинаем заново
            hit.addEventListener('pointermove', e => {
                if (!anim) return;

                const r = hit.getBoundingClientRect();
                const cx = r.left + r.width / 2, cy = r.top + r.height / 2;

                if (Math.hypot(e.clientX - cx, e.clientY - cy) > 30) cancelRepair();
            });

            hit.addEventListener('pointerup', e => { e.stopPropagation(); cancelRepair(); });
            hit.addEventListener('pointercancel', cancelRepair);
            hit.addEventListener('lostpointercapture', cancelRepair);

            // Пост под лампочкой не должен реагировать на клики и касания
            ['click', 'dblclick', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'contextmenu'].forEach(type => {
                hit.addEventListener(type, e => {
                    e.stopPropagation();
                    if (e.cancelable) e.preventDefault();
                }, { passive: false });
            });

            g.append(bulb, hit);
        });

        g.append(track, ring); // кольцо поверх лампочек, но не ловит клики

        return g;
    }

    function makeGarland(post) {
        const svgNS = 'http://www.w3.org/2000/svg';

        // Состояние хранится на посте, поэтому пересозданная гирлянда не «чинится» и не ломается заново
        let state = garlandState.get(post);

        if (!state) {
            state = { post, burnt: false, frac: Math.random(), repaired: false };

            if (Math.random() < BURN.CHANCE && activeBurntCount() < BURN.MAX) {
                state.burnt = true;
                activeBurnt.add(state);
            }

            garlandState.set(post, state);
        }

        const garland = document.createElement('div');
        garland.className = 'winter-post-garland';

        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('preserveAspectRatio', 'none');
        svg._post = post;

        const wire = document.createElementNS(svgNS, 'path');
        wire.classList.add('winter-garland-wire');

        svg.appendChild(wire);
        garland.appendChild(svg);

        function layoutGarland() {
            const mode = S.get('garland');
            if (mode === 'off') return;

            const { width: w, height: h } = post.getBoundingClientRect();
            if (w < 50 || h < 50) return;

            svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

            const inset = 16;
            const spacing = 34;
            const corner = 20;
            const topSag = 7;
            const bottomSag = 24;
            const full = mode === 'all';

            const points = [];
            const span = w - inset * 2;

            // Верх: слева направо
            for (let x = inset + corner; x <= w - inset - corner; x += spacing) {
                points.push({ x, y: inset + Math.sin((x - inset) / span * Math.PI) * topSag });
            }

            if (full) {
                // Правый бок: сверху вниз
                for (let y = inset + corner; y <= h - inset - corner; y += spacing) {
                    points.push({ x: w - inset, y });
                }

                // Низ: справа налево
                for (let x = w - inset - corner; x >= inset + corner; x -= spacing) {
                    points.push({ x, y: h - inset + Math.sin((x - inset) / span * Math.PI) * bottomSag });
                }

                // Левый бок: снизу вверх
                for (let y = h - inset - corner; y >= inset + corner; y -= spacing) {
                    points.push({ x: inset, y });
                }
            }

            if (!points.length) return;

            let d = points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
            if (full) d += ' Z'; // замыкаем нить только для полной гирлянды

            wire.setAttribute('d', d);

            svg.querySelectorAll('.winter-garland-bulb, .winter-burnt').forEach(b => b.remove());

            if (state.burnt && !state.repaired) {
                svg.appendChild(makeDarkGarland(svg, points, state));
            } else {
                points.forEach((p, i) => {
                    svg.appendChild(createBulb(p, GARLAND_COLORS[i % GARLAND_COLORS.length]));
                });
            }
        }

        layoutGarland();

        let resizeObserver = null;
        let unsubscribe = null;

        function dispose() {
            resizeObserver?.disconnect();
            unsubscribe?.();
        }

        if (typeof ResizeObserver !== 'undefined') {
            resizeObserver = new ResizeObserver(() => {
                if (!post.isConnected) return dispose();
                layoutGarland();
            });
            resizeObserver.observe(post);
        }

        unsubscribe = S.subscribe(() => {
            if (!post.isConnected) return dispose();
            layoutGarland();
        });

        garland._winterDispose = dispose;
        return garland;
    }

    function fixPostSpacing(post) {
        const parent = post.parentElement;
        if (!parent) return;

        if (!parent.dataset.winterSpacingFixed) {
            parent.dataset.winterSpacingFixed = '1';
            parent.dataset.winterOldGap = parent.style.gap || '';
            parent.dataset.winterOldRowGap = parent.style.rowGap || '';
        }

        parent.style.setProperty('gap', '0px', 'important');
        parent.style.setProperty('row-gap', '0px', 'important');

        post.style.setProperty('margin-top', '0px', 'important');
        post.style.setProperty('margin-bottom', '0px', 'important');
    }

    function decoratePosts() {
        document.querySelectorAll(SEL.post).forEach(post => {
            if (post.querySelector(':scope > .winter-post-garland')) return;

            fixPostSpacing(post);

            if (getComputedStyle(post).position === 'static') {
                post.style.setProperty('position', 'relative', 'important');
            }

            post.appendChild(makeGarland(post));
        });
    }

    function decorateExpandedPosts() {
        document.querySelectorAll(SEL.expandedPost).forEach(post => {
            if (post.querySelector(':scope > .winter-post-garland')) return;

            if (post.dataset.winterOldPosition === undefined) {
                post.dataset.winterOldPosition = post.style.position || '';
            }

            if (getComputedStyle(post).position === 'static') {
                post.style.setProperty('position', 'relative', 'important');
            }

            const garland = makeGarland(post);
            garland.classList.add('winter-expanded-garland');
            post.appendChild(garland);
        });
    }

    // ==============================
    // PROFILE BANNERS (FROST)
    // ==============================

    function frostSVG() {
        // Уникальный id: на странице может быть несколько баннеров
        const gid = 'winterIce' + Math.random().toString(36).slice(2, 8);

        return `
        <svg viewBox="0 0 1000 300" preserveAspectRatio="none">
            <defs>
                <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#ffffff" stop-opacity=".95"/>
                    <stop offset="100%" stop-color="#d9f3ff" stop-opacity=".15"/>
                </linearGradient>
            </defs>
            <path d="M0 0 H1000 V18 L970 25 950 15 925 31 900 18 870 29 845 12 820 28 790 14
                760 32 730 16 700 28 670 13 640 30 610 17 580 27 550 12 520 30 490 16 460 28
                430 13 400 30 370 17 340 28 310 12 280 30 250 16 220 27 190 13 160 30 130 17
                100 28 70 13 40 30 20 16 0 25 Z" fill="url(#${gid})"/>
            <g stroke="#eafaff" stroke-width="2" fill="none" opacity=".85">
                <path d="M30 8 L30 48 M12 28 L48 28 M18 16 L42 40 M42 16 L18 40"/>
                <path d="M965 8 L965 48 M947 28 L983 28 M951 14 L979 42 M979 14 L951 42"/>
                <path d="M80 10 L80 35 M68 22 L92 22"/>
                <path d="M910 10 L910 35 M898 22 L922 22"/>
            </g>
            <g fill="#ffffff">
                <circle cx="60" cy="40" r="2"/><circle cx="115" cy="18" r="1.5"/><circle cx="180" cy="26" r="2"/>
                <circle cx="850" cy="20" r="2"/><circle cx="920" cy="45" r="1.5"/><circle cx="980" cy="38" r="2"/>
            </g>
        </svg>`;
    }

    function decorateBanners() {
        if (S.get('frost') === 'off') return;

        document.querySelectorAll(SEL.banner).forEach(el => {
            if (el.querySelector(':scope > .winter-banner-frost')) return;

            const rect = el.getBoundingClientRect();
            if (rect.width < 100 || rect.height < 50) return;

            el.classList.add('winter-frost');

            // Позиционируем баннер только если он статичный; overflow/isolation не трогаем
            if (getComputedStyle(el).position === 'static') {
                el.style.position = 'relative';
                el.dataset.winterFrostPos = '1';
            }

            const frost = document.createElement('div');
            frost.className = 'winter-banner-frost';
            frost.innerHTML = frostSVG();

            // Первым ребёнком: кнопки баннера идут в DOM позже и остаются над инеем
            el.prepend(frost);
        });
    }

    function removeFrost(el) {
        el.querySelector(':scope > .winter-banner-frost')?.remove();
        el.classList.remove('winter-frost');

        if (el.dataset.winterFrostPos) {
            el.style.position = '';
            delete el.dataset.winterFrostPos;
        }
    }

    function applyFrostSetting() {
        if (S.get('frost') === 'off') {
            document.querySelectorAll(SEL.banner).forEach(removeFrost);
        } else if (CONFIG.decorEnabled) {
            decorateBanners();
        }
    }

    S.subscribe(applyFrostSetting);

    // ==============================
    // EVENT TAB (вкладка «Ивент» в левом меню)
    // ==============================

    const EVENT_LABELS = /^(лента|главная|чаты?|сообщения|поиск|уведомления|профиль|закладки|избранное|настройки|подписки|друзья)(\s|$)/i;

    let eventPage = null;
    let eventPageHost = null;
    let eventPageHandlers = null;

    function modeClass(list) {
        const counts = new Map();

        list.forEach(el => {
            if (typeof el.className === 'string') counts.set(el.className, (counts.get(el.className) || 0) + 1);
        });

        let best = null, max = 0;
        counts.forEach((n, c) => { if (n > max) { best = c; max = n; } });

        return best;
    }

    function pathTo(root, el) {
        const path = [];

        while (el && el !== root) {
            const parent = el.parentElement;
            path.unshift(Array.prototype.indexOf.call(parent.children, el));
            el = parent;
        }

        return path;
    }

    const followPath = (root, path) => path.reduce((node, i) => node && node.children[i], root);

    // Ищем левое меню по подписям вкладок (лента, чаты, поиск...)
    function findNavGroup() {
        const skip = `#winter-event-tab, #winter-event-page, #winter-countdown, #winter-extension-settings, ${SEL.settingsNav}, ${SEL.settingsContent}`;
        const matches = [];

        document.querySelectorAll('a, button, [role="link"], [role="button"], [role="tab"]').forEach(el => {
            if (el.closest(skip)) return;

            const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
            if (!text || text.length > 40 || !EVENT_LABELS.test(text)) return;

            const r = el.getBoundingClientRect();
            if (r.width < 10 || r.height < 10) return;

            // Только слева (боковое меню) или внизу (мобильное меню)
            if (!(r.right < innerWidth * 0.4 || r.top > innerHeight * 0.8)) return;

            matches.push(el);
        });

        if (matches.length < 2) return null;

        // Берём самый маленький контейнер, в котором есть минимум 3 вкладки
        const counts = new Map();

        matches.forEach(m => {
            for (let a = m.parentElement; a && a !== document.body; a = a.parentElement) {
                counts.set(a, (counts.get(a) || 0) + 1);
            }
        });

        const need = Math.min(3, matches.length);
        let best = null, bestSize = Infinity;

        counts.forEach((n, a) => {
            if (n < need) return;
            const size = a.getElementsByTagName('*').length;
            if (size < bestSize) { best = a; bestSize = size; }
        });

        if (!best) return null;

        const group = matches.filter(m => best.contains(m));

        let host = group[0].parentElement;
        while (host && !group.every(m => host.contains(m))) host = host.parentElement;
        if (!host) return null;

        const items = [];

        group.forEach(m => {
            let item = m;
            while (item.parentElement && item.parentElement !== host) item = item.parentElement;
            if (item.parentElement === host && !items.includes(item)) items.push(item);
        });

        return items.length >= 2 ? { host, matches: group, items } : null;
    }

    function eventIconSVG() {
        return `
        <svg class="winter-event-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="none"
             stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="${SNOWFLAKE_ARM}"/>
            <path d="${SNOWFLAKE_ARM}" transform="rotate(60 12 12)"/>
            <path d="${SNOWFLAKE_ARM}" transform="rotate(120 12 12)"/>
        </svg>`;
    }

    function addEventTab() {
        const existing = document.getElementById('winter-event-tab');
        if (existing && existing.isConnected) return;

        const found = findNavGroup();
        if (!found) return;

        const { host, matches, items } = found;
        const lastItem = items[items.length - 1];
        const lastMatch = matches.filter(m => lastItem === m || lastItem.contains(m)).pop();

        // Копия последней вкладки: сохраняет оформление сайта
        const tab = lastItem.cloneNode(true);
        tab.id = 'winter-event-tab';
        tab.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));

        // Убираем «активное» состояние: берём самые частые классы среди вкладок
        const itemClass = modeClass(items);
        if (itemClass !== null) tab.className = itemClass;

        const inner = followPath(tab, pathTo(lastItem, lastMatch)) || tab;
        const matchClass = modeClass(matches);
        if (matchClass !== null) inner.className = matchClass;

        [tab, ...tab.querySelectorAll('*')].forEach(n => {
            n.removeAttribute('aria-current');
            n.removeAttribute('aria-selected');

            if (n.tagName === 'A') n.setAttribute('href', '#winter-event');
            if (n.hasAttribute('aria-label')) n.setAttribute('aria-label', 'Ивент');
            if (n.hasAttribute('title')) n.setAttribute('title', 'Ивент');
        });

        // Подпись: первая надпись становится «Ивент», остальные (счётчики) очищаются
        const walker = document.createTreeWalker(tab, NodeFilter.SHOW_TEXT);
        const textNodes = [];
        for (let n = walker.nextNode(); n; n = walker.nextNode()) textNodes.push(n);

        let labelSet = false;

        textNodes.forEach(n => {
            if (!n.nodeValue.trim()) return;

            if (!labelSet) {
                n.nodeValue = 'Ивент';
                labelSet = true;
            } else {
                n.nodeValue = '';
            }
        });

        // Иконка
        const oldSvg = tab.querySelector('svg');

        if (oldSvg) {
            const holder = document.createElement('span');
            holder.innerHTML = eventIconSVG();

            const icon = holder.firstElementChild;
            const cls = oldSvg.getAttribute('class');
            if (cls) icon.setAttribute('class', cls);

            const srcSvg = lastItem.querySelector('svg');
            const cs = srcSvg ? getComputedStyle(srcSvg) : null;

            icon.style.width = cs && parseFloat(cs.width) ? cs.width : '24px';
            icon.style.height = cs && parseFloat(cs.height) ? cs.height : '24px';
            icon.style.flex = 'none';

            oldSvg.replaceWith(icon);
        }

        tab.style.cursor = 'pointer';

        tab.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();

            if (eventPage) closeEventPage();
            else openEventPage(host);
        }, true);

        // Клик по любой другой вкладке закрывает страницу ивента
        if (!host._winterCloseBound) {
            host._winterCloseBound = true;

            host.addEventListener('click', e => {
                const t = document.getElementById('winter-event-tab');
                if (eventPage && t && !t.contains(e.target)) closeEventPage();
            }, true);
        }

        lastItem.after(tab);
    }

    // Границы колонки меню: ближайшие предки списка вкладок, которые лишь немного шире его
    function menuBox(host) {
        const r = host.getBoundingClientRect();
        let left = r.left, right = r.right, top = r.top, bottom = r.bottom;

        host.querySelectorAll('a, button, [role="link"], [role="button"]').forEach(el => {
            const b = el.getBoundingClientRect();
            if (!b.width || !b.height) return;

            left = Math.min(left, b.left);
            right = Math.max(right, b.right);
        });

        for (let el = host.parentElement; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
            const b = el.getBoundingClientRect();

            if (b.width > innerWidth * 0.45) break;
            if (b.left < left - 60 || b.right > right + 60) break;

            left = Math.min(left, b.left);
            right = Math.max(right, b.right);
            top = Math.min(top, b.top);
            bottom = Math.max(bottom, b.bottom);
        }

        return { left, right, top, bottom, horizontal: (right - left) >= (bottom - top) * 1.2 };
    }

    // Страница закрывает весь экран, кроме меню: оно вырезается из неё через clip-path,
    // поэтому остаётся видимым и кликабельным
    function layoutEventPage() {
        if (!eventPage || !eventPageHost || !eventPageHost.isConnected) return;

        const m = menuBox(eventPageHost);
        const H = innerHeight;

        let clip, padTop = 28, padBottom = 0, padLeft = 0;

        if (m.horizontal) {
            if (m.top > H / 2) {
                // меню снизу (мобильная версия)
                clip = `polygon(0 0, 100% 0, 100% ${m.top}px, 0 ${m.top}px)`;
                padBottom = H - m.top;
            } else {
                clip = `polygon(0 ${m.bottom}px, 100% ${m.bottom}px, 100% 100%, 0 100%)`;
                padTop = 28 + m.bottom;
            }
        } else {
            clip = `polygon(0 0, ${m.left}px 0, ${m.left}px 100%, ${m.right}px 100%, ${m.right}px 0, 100% 0, 100% 100%, 0 100%)`;
            padLeft = m.right;
        }

        // Окно с таймером лежит поверх страницы, поэтому оставляем для него место справа
        const cd = document.getElementById('winter-countdown');
        let padRight = 0;

        if (cd && cd.style.display !== 'none' && innerWidth - padLeft >= 900) {
            padRight = Math.max(0, innerWidth - cd.getBoundingClientRect().left + 12);
        }

        Object.assign(eventPage.style, {
            top: '0px', left: '0px', right: '0px', bottom: '0px',
            clipPath: clip,
            paddingTop: padTop + 'px',
            paddingBottom: padBottom + 'px',
            paddingLeft: padLeft + 'px',
            paddingRight: padRight + 'px'
        });
    }

    // ---------- фон: заснеженная деревня ----------

    function villageSVG() {
        const house = (x, y, w, h, wall, roof) => `
            <g transform="translate(${x} ${y})">
                <rect x="0" y="${-h}" width="${w}" height="${h}" fill="${wall}"/>
                <rect x="${w * 0.72}" y="${-h - w * 0.4}" width="14" height="${w * 0.34}" fill="${roof}"/>
                <polygon points="-10,${-h} ${w / 2},${-h - w * 0.5} ${w + 10},${-h}" fill="${roof}"/>
                <polygon points="-12,${-h + 4} ${w / 2},${-h - w * 0.5 - 5} ${w + 12},${-h + 4} ${w + 4},${-h + 4} ${w / 2},${-h - w * 0.5 + 15} -4,${-h + 4}" fill="#fff"/>
                <rect x="${w * 0.14}" y="${-h * 0.72}" width="${w * 0.26}" height="${h * 0.34}" fill="#ffd166"/>
                <rect x="${w * 0.6}" y="${-h * 0.72}" width="${w * 0.26}" height="${h * 0.34}" fill="#ffd166"/>
                <rect x="${w * 0.4}" y="${-h * 0.46}" width="${w * 0.2}" height="${h * 0.46}" fill="#4b2f26"/>
                <g fill="#fff" opacity=".4">
                    <circle cx="${w * 0.72 + 7}" cy="${-h - w * 0.5}" r="7"/>
                    <circle cx="${w * 0.72 + 14}" cy="${-h - w * 0.5 - 18}" r="9"/>
                    <circle cx="${w * 0.72 + 8}" cy="${-h - w * 0.5 - 40}" r="11"/>
                </g>
            </g>`;

        const pine = (x, y, k) => `
            <g transform="translate(${x} ${y}) scale(${k})">
                <rect x="-6" y="-14" width="12" height="18" fill="#4a3426"/>
                <polygon points="0,-130 -30,-82 30,-82" fill="#1f5240"/>
                <polygon points="0,-108 -40,-52 40,-52" fill="#1f5240"/>
                <polygon points="0,-82 -50,-14 50,-14" fill="#1f5240"/>
                <polygon points="0,-130 -13,-112 13,-112" fill="#fff" opacity=".95"/>
                <polygon points="0,-108 -17,-86 17,-86" fill="#fff" opacity=".95"/>
                <polygon points="0,-82 -21,-54 21,-54" fill="#fff" opacity=".95"/>
            </g>`;

        const stars = Array.from({ length: 80 }, (_, i) => {
            const x = (i * 173.7 + i * i * 13) % 1600;
            const y = (i * 97.3 + i * i * 7) % 430;
            return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(i % 3) * 0.6 + 0.9}" fill="#fff" opacity="${(0.3 + (i % 5) * 0.12).toFixed(2)}"/>`;
        }).join('');

        const houses = [
            [90, 790, 120, 84, '#8a5a3c', '#4b2f26'], [300, 762, 96, 70, '#a8584a', '#3f3a4d'],
            [520, 795, 130, 90, '#7d5b45', '#5a3a2e'], [880, 772, 110, 76, '#9b6a4a', '#3c3347'],
            [1090, 792, 140, 92, '#8a4f43', '#4b2f26'], [1330, 758, 100, 72, '#a0714f', '#3f3a4d']
        ].map(h => house(...h)).join('');

        const trees = [
            [40, 810, 1.1], [240, 790, 0.8], [460, 812, 0.9], [700, 792, 1], [790, 806, 0.7],
            [1010, 792, 0.9], [1270, 812, 1], [1500, 792, 1.2], [1565, 832, 0.8]
        ].map(t => pine(...t)).join('');

        return `
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="weSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="#0d1b36"/><stop offset=".55" stop-color="#2f4f86"/><stop offset="1" stop-color="#b9d3ea"/>
                </linearGradient>
                <radialGradient id="weMoon"><stop offset="0" stop-color="#fffbe6" stop-opacity=".9"/><stop offset="1" stop-color="#fffbe6" stop-opacity="0"/></radialGradient>
                <linearGradient id="weSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfeaf5"/></linearGradient>
            </defs>
            <rect width="1600" height="900" fill="url(#weSky)"/>
            ${stars}
            <circle cx="1250" cy="170" r="120" fill="url(#weMoon)"/>
            <circle cx="1250" cy="170" r="46" fill="#fffbe6"/>
            <path d="M0 600 C150 550 320 580 520 610 S900 550 1150 600 S1450 570 1600 600 V900 H0Z" fill="#b7cde3"/>
            <path d="M0 730 C220 680 420 720 700 700 S1150 660 1400 710 S1550 700 1600 710 V900 H0Z" fill="#e3eef8"/>
            ${houses}
            ${trees}
            <path d="M0 850 C200 812 380 862 600 836 S1000 790 1250 842 S1500 822 1600 838 V900 H0Z" fill="url(#weSnow)"/>
            ${pine(-5, 905, 1.9)}${pine(1585, 910, 2)}
            <path d="M0 882 C300 864 600 894 900 878 S1400 868 1600 882 V900 H0Z" fill="#fff"/>
        </svg>`;
    }

    // ---------- иллюстрации левой страницы ----------

    const weArtCover = () => `
        <svg viewBox="0 0 240 240" class="we-svg">
            <g fill="#4a9eed" opacity=".25"><circle cx="30" cy="40" r="5"/><circle cx="206" cy="60" r="4"/><circle cx="48" cy="196" r="3.5"/><circle cx="196" cy="188" r="6"/><circle cx="120" cy="22" r="3"/></g>
            <g transform="translate(120 120) scale(9) translate(-12 -12)" fill="none" stroke="#4a9eed" stroke-width=".85" stroke-linecap="round" stroke-linejoin="round">
                <path d="${SNOWFLAKE_ARM}"/><path d="${SNOWFLAKE_ARM}" transform="rotate(60 12 12)"/><path d="${SNOWFLAKE_ARM}" transform="rotate(120 12 12)"/>
            </g>
        </svg>`;

    const weArtTimer = () => `
        <div class="we-mini-timer">${['дней', 'часов', 'минут', 'секунд'].map(l => `<div><b>00</b><span>${l}</span></div>`).join('')}</div>
        <p class="we-caption">Этот таймер идёт прямо сейчас</p>`;

    const weArtGift = () => `
        <svg viewBox="0 0 96 96" class="we-svg we-gift">
            <rect x="14" y="40" width="68" height="50" rx="6" fill="#e5484d"/><rect x="43" y="40" width="10" height="50" fill="#f5c542"/>
            <rect x="8" y="28" width="80" height="16" rx="5" fill="#cf3a40"/><rect x="43" y="28" width="10" height="16" fill="#f5c542"/>
            <path d="M48 28C40 10 22 14 29 24c3 4 14 4 19 4Z" fill="#f5c542"/><path d="M48 28C56 10 74 14 67 24c-3 4-14 4-19 4Z" fill="#f5c542"/>
        </svg>
        <div class="we-toys">${TOYS.map(t => `<div class="we-toy" style="width:${Math.round(t.w * 0.8)}px">${t.svg()}</div>`).join('')}</div>`;

    const weArtSnowballs = () => `
        <svg viewBox="0 0 280 220" class="we-svg">
            <g fill="#fff" stroke="#c9dcec" stroke-width="2">
                <circle cx="58" cy="182" r="30"/><circle cx="104" cy="192" r="26"/><circle cx="82" cy="156" r="25"/>
                <circle cx="30" cy="196" r="20"/><circle cx="132" cy="200" r="18"/>
            </g>
            <path d="M100 150 Q168 14 228 66" fill="none" stroke="#7aa7c9" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>
            <g fill="#fff" stroke="#c9dcec" stroke-width="2">
                <circle cx="228" cy="66" r="22"/><circle cx="206" cy="58" r="9"/><circle cx="250" cy="52" r="8"/>
                <circle cx="252" cy="86" r="9"/><circle cx="214" cy="92" r="8"/>
            </g>
        </svg>`;

    const weArtDecor = () => {
        const wave = x => 12 + Math.sin(x / 240 * Math.PI * 4) * 8;
        let d = '';
        for (let x = 0; x <= 240; x += 6) d += `${x ? 'L' : 'M'}${x} ${wave(x).toFixed(1)} `;
        const bulbs = [];
        for (let x = 18, i = 0; x < 240; x += 30, i++) {
            bulbs.push(`<circle cx="${x}" cy="${wave(x).toFixed(1)}" r="4.5" fill="${WE_COLORS[i % WE_COLORS.length]}"/>`);
        }

        return `
        <div class="we-post">
            <svg class="we-garland" viewBox="0 0 240 34"><path d="${d}" fill="none" stroke="#2d4a31" stroke-width="2"/>${bulbs.join('')}</svg>
            <div class="we-avatar"><div class="we-hat">${hatSVG()}</div></div>
            <div class="we-lines"><i></i><i></i><i></i></div>
        </div>
        <p class="we-caption">Гирлянда, шапка и иней</p>`;
    };

    const weArtRepair = () => {
        const wave = x => 12 + Math.sin(x / 240 * Math.PI * 4) * 8;
        const C = 2 * Math.PI * 13;
        let d = '';
        for (let x = 0; x <= 240; x += 6) d += `${x ? 'L' : 'M'}${x} ${wave(x).toFixed(1)} `;

        const bulbs = [];

        for (let x = 18, i = 0; x < 240; x += 30, i++) {
            const y = wave(x).toFixed(1);

            bulbs.push(`<circle cx="${x}" cy="${y}" r="4.5" fill="#3b4048"/>`);

            if (i === 3) {
                bulbs.push(
                    `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#e3d9c3" stroke-width="3"/>` +
                    `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#f5a524" stroke-width="3" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * 0.35).toFixed(1)}" transform="rotate(-90 ${x} ${y})"/>`
                );
            }
        }

        return `
        <div class="we-post">
            <svg class="we-garland" viewBox="0 0 240 34"><path d="${d}" fill="none" stroke="#2d4a31" stroke-width="2"/>${bulbs.join('')}</svg>
            <div class="we-avatar"></div>
            <div class="we-lines"><i></i><i></i><i></i></div>
        </div>
        <p class="we-caption">Зажми любую лампочку и держи, пока круг не замкнётся</p>`;
    };

    const weArtLikes = () => `
        <div class="we-icons">
            <figure>${snowflakeSVG().replace('winter-snowflake-icon', 'winter-snowflake-icon winter-liked')}<figcaption>лайк</figcaption></figure>
            <figure>${giftSVG().replace('winter-gift-icon', 'winter-gift-icon winter-reposted')}<figcaption>репост</figcaption></figure>
        </div>`;

    const weArtFireworks = () => {
        const burst = (cx, cy, r, col) => Array.from({ length: 14 }, (_, i) => {
            const a = i / 14 * Math.PI * 2, c = Math.cos(a), si = Math.sin(a);
            return `<line x1="${(cx + c * r * 0.45).toFixed(1)}" y1="${(cy + si * r * 0.45).toFixed(1)}" x2="${(cx + c * r).toFixed(1)}" y2="${(cy + si * r).toFixed(1)}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>` +
                   `<circle cx="${(cx + c * (r + 9)).toFixed(1)}" cy="${(cy + si * (r + 9)).toFixed(1)}" r="2.4" fill="${col}"/>`;
        }).join('');

        return `
        <svg viewBox="0 0 280 220" class="we-svg">
            <rect width="280" height="220" rx="14" fill="#14233f"/>
            <g fill="#fff" opacity=".6"><circle cx="30" cy="30" r="1.5"/><circle cx="250" cy="24" r="1.5"/><circle cx="140" cy="16" r="1.5"/><circle cx="20" cy="120" r="1.5"/><circle cx="262" cy="140" r="1.5"/></g>
            ${burst(84, 78, 36, '#ff4d4f')}${burst(196, 62, 30, '#f5c542')}${burst(150, 140, 26, '#3ddc97')}
            <path d="M60 220 L60 150" stroke="#9fb6d8" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round"/>
            <path d="M230 220 L230 130" stroke="#9fb6d8" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round"/>
        </svg>`;
    };

    const weArtCover2 = () => `
        <svg viewBox="0 0 280 200" class="we-svg">
            <defs>
                <mask id="weMask"><rect width="280" height="200" fill="#fff"/>
                    <path d="M48 150 C90 54 152 168 226 66" stroke="#000" stroke-width="40" fill="none" stroke-linecap="round"/></mask>
            </defs>
            <rect width="280" height="200" rx="12" fill="#e9edf2"/>
            <g fill="#c4ccd6"><rect x="18" y="20" width="120" height="12" rx="6"/><rect x="18" y="44" width="200" height="10" rx="5"/><rect x="18" y="68" width="170" height="10" rx="5"/>
                <rect x="18" y="104" width="244" height="60" rx="10"/><rect x="18" y="176" width="90" height="10" rx="5"/></g>
            <g mask="url(#weMask)">
                <rect width="280" height="200" rx="12" fill="#f4f9fd"/>
                <g fill="#dbe9f4"><circle cx="40" cy="40" r="26"/><circle cx="150" cy="30" r="30"/><circle cx="240" cy="90" r="34"/><circle cx="70" cy="160" r="32"/><circle cx="190" cy="170" r="28"/></g>
                <g fill="#fff"><circle cx="100" cy="90" r="22"/><circle cx="210" cy="30" r="20"/><circle cx="30" cy="110" r="18"/></g>
            </g>
        </svg>
        <p class="we-caption">Протри снег, как запотевшее стекло</p>`;

    const weArtSettings = () => `
        <div class="we-toggles">
            ${[['Гирлянда', 1], ['Шапки', 1], ['Снег', 1], ['Иней', 0], ['Салют', 1], ['Заметание', 1]]
                .map(([l, on]) => `<div><span>${l}</span><i class="${on ? 'on' : ''}"></i></div>`).join('')}
        </div>`;

    const weArtSecrets = () => `
        <div class="we-keys">${'???????'.split('').map(k => `<span>${k}</span>`).join('')}</div>
        <p class="we-caption">Семь клавиш и одна тайна</p>`;

    const WE_COLORS = ['#ff4d4f', '#4a9eed', '#f5c542', '#3ddc97', '#ff7ac6', '#ff9f43'];

    // ---------- страницы книги ----------

    function eventBookPages() {
        const plural = (n, a, b, c) => {
            const m = n % 100, d = n % 10;
            return m > 10 && m < 20 ? c : d === 1 ? a : d > 1 && d < 5 ? b : c;
        };

        const days = Math.max(0, Math.ceil((CONFIG.targetDate - new Date()) / 86400000));
        const fadeSec = Math.round((COVER.LIMIT + 1500) / 1000);
        const donePct = Math.round(COVER.DONE * 100);

        return [
            {
                chapter: 'Книга зимних чудес', title: 'Зимний ивент 2027', art: weArtCover,
                text: `<p>${days > 0
                    ? `До Нового года осталось  всего ${days} ${plural(days, 'день', 'дня', 'дней')}.`
                    : 'С Новым годом!'} Хо-хо-хо, привет мой маленький друг. Рад тебя приветсвовать в Зимнем Ивенте, над ним очень старался <a href="https://итд.com/@vtfradan">vtfradan</a> и очень надеется что вам он очень понравится!</p>
                    <p>Что вообще происходит? Листай страницы и узнаешь!</p>`,
                tip: 'Страницы листаются стрелками на экране или клавишами ← и →.'
            },
            {
                chapter: 'Глава 1', title: 'Обратный отсчёт', art: weArtTimer,
                text: '<p>Посмтори вправо! Это же отсчсёт до нового года прямо на сайте! Он ведёт отсчёт до 1 января. Если он тебе мешает, не волнуйся, его можно скрыть!</p>',
                tip: 'Я не придумал что написать в этом окошке :3'
            },
            {
                chapter: 'Глава 2', title: 'Подарок с игрушками', art: weArtGift,
                text: '<p>Ой а что это ещё в окошке? Это же подарки! И кажется они живые! Нажми один раз на подарок и из него выберется случайная игрушка!</p>',
                tip: 'Не волнуйся, две одинаковые игрушки подрят выпасть не могу, а на экране могут быть максимум 8 игрушек.'
            },
            {
                chapter: 'Глава 3', title: 'Снежки', art: weArtSnowballs,
                text: '<p>Ну какая зима без игры в снежки! Над окном с обратным отсчётом лежит кучка снежков, ты можешь взять от туда сколько угодно снежков на левую кнопку мыши и кинуть куда угодно в экран! А там куда ты его кинул останется небольшой след, но если он тебе мешает, не волнуйся, он пропадёт через несколько секунд.</p>',
                tip: 'Кстати горка не может без поддержки, поэтому если ты закроешь окно с обратным отсчётом кучка упадёт, но вернётся когда ты вновь откроешь окно.'
            },
            {
                chapter: 'Глава 4', title: 'Украшения', art: weArtDecor,
                text: '<p>Украсили вы ёлку или нет - не важно! Я решил украсить посты новогодней гирляндой, которая красиво переливается! А все пользователи решили надеть новогодние шапочка!</p>',
                tip: 'Мешает гирлянда? Ты можешь оставить её только сверху или убрать полностью в настройках'
            },
            {
                chapter: 'Глава 5', title: 'Перегоревшая гирлянда', art: weArtRepair,
                text: `<p>Ой-ой! Кажется, в гирлянде что-то не так. Иногда, пока ты листаешь ленту, на каком-нибудь посте вся гирлянда вдруг гаснет. Новый год же не может быть с тёмной гирляндой!</p>
                    <p>Выбери любую лампочку, зажми её и держи несколько секунд. Вокруг лампочки будет заполняться кружок, а когда он замкнётся, вся гирлянда снова засияет!</p>`,
                tip: 'Не отпускай кнопку мыши и не уводи курсор в сторону, иначе придётся начинать заново. Зато чинить нужно только одну лампочку: свет побежит по всей гирлянде.'
            },
            {
                chapter: 'Глава 6', title: 'Снежинки и подарки', art: weArtLikes,
                text: '<p>Ну зачем нам этот ивент если у него не будет и другого интересного оформления? Я превратил лайки в снежинки, а репосты в подарки! Просто, но добавляет немного новогодней атмосферы</p>'
            },
            {
                chapter: 'Глава 7', title: 'Салют', art: weArtFireworks,
                text: `<p>Слышишь? Мне кажется это соседи снова запускают салют! Подожди, а в честь чего? Новый год не через 5 минут... А... это же в честь того что ты подписываешься на других пользователей! Попробуй нажать кнопку подписки и посмотри какой красивый салют!</p>`,
                tip: 'Если ты отпишешься салюта не будет, а от кого ты отписаля будет обидно, давайте на новый год порадуем и других и будем только подписываться! (Можете начать с меня :3 <a href="https://итд.com/@vtfradan">@vtfradan</a>)'
            },
            {
                chapter: 'Глава 8', title: 'Метель и заметание', art: weArtCover2,
                text: `<p>Подожди но снег же рано или подно заметёт все тропинки если его не очищать! Но в ИТД нету тропинок, а что тогда заметёт? Подожди получается он может замести твой экран! Да если ты будешь долго бездействовать, то твой экран заметёт снегом(если он включён), а при метели его заметёт ещё быстрее!</p>
                    <p>Не волнуйся, снег сам исчезнет через 45 секунд, или ты сам можешь себе очистить экран! Можно даже не полностью, но смотри сам!</p>`,
                tip: `Тут была очень умная подпись, теперь её тут нет`
            },
            {
                chapter: 'Глава 9', title: 'Настройки', art: weArtSettings,
                text: '<p>- Блин, я не хочу видеть снег, или гирлянду на постах. Что мне делать?</p> <p>Не волнуйся маленький Чечик, с этим тоже можешь не волноваться, в настройках появилась новая вкладка с настройками ивента! Там ты можешь убрать шапки с аватарок, гирлянду на постах, изменить силу снега и его наклон.</p>',
                tip: 'Чик-чирик'
            }
        ];
    }

    // ---------- открытие / закрытие ----------

    function openEventPage(host) {
        closeEventPage();

        const pages = eventBookPages();

        const page = document.createElement('div');
        page.id = 'winter-event-page';
        page.innerHTML = `
            <div class="we-scene">${villageSVG()}</div>
            <button type="button" class="we-close" title="Закрыть">✕</button>
            <div class="we-book">
                <div class="we-spread">
                    <div class="we-page we-left"><div class="we-art"></div></div>
                    <div class="we-page we-right"><div class="we-text"></div></div>
                </div>
                <div class="we-controls">
                    <button type="button" class="we-nav-btn we-prev" title="Назад">←</button>
                    <div class="we-dots">${pages.map((_, i) => `<button type="button" class="we-dot" data-i="${i}" title="Страница ${i + 1}"></button>`).join('')}</div>
                    <button type="button" class="we-nav-btn we-next" title="Дальше">→</button>
                </div>
            </div>`;

        document.body.appendChild(page);

        eventPage = page;
        eventPageHost = host;

        const leftEl = page.querySelector('.we-left');
        const rightEl = page.querySelector('.we-right');
        const artEl = page.querySelector('.we-art');
        const textEl = page.querySelector('.we-text');
        const prevBtn = page.querySelector('.we-prev');
        const nextBtn = page.querySelector('.we-next');
        const dots = [...page.querySelectorAll('.we-dot')];
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        let index = 0;
        let busy = false;

        function updateTimer() {
            const box = page.querySelector('.we-mini-timer');
            if (!box) return;

            const diff = Math.max(0, CONFIG.targetDate - new Date());
            const v = [Math.floor(diff / 86400000), Math.floor(diff / 3600000) % 24, Math.floor(diff / 60000) % 60, Math.floor(diff / 1000) % 60];

            box.querySelectorAll('b').forEach((b, i) => { b.textContent = pad(v[i]); });
        }

        function render(i) {
            index = i;
            const p = pages[i];

            artEl.innerHTML = p.art();
            textEl.innerHTML = `<div class="we-chapter">${p.chapter}</div><h2>${p.title}</h2>${p.text}${p.tip ? `<div class="we-tip">${p.tip}</div>` : ''}`;
            rightEl.scrollTop = 0;

            dots.forEach((d, k) => d.classList.toggle('on', k === i));
            prevBtn.disabled = i === 0;
            nextBtn.disabled = i === pages.length - 1;

            updateTimer();
        }

        // Перелистывание: страница «встаёт ребром», содержимое меняется, страница ложится обратно
        async function go(i) {
            if (busy || i < 0 || i >= pages.length || i === index) return;

            if (reduce) { render(i); return; }

            busy = true;

            const dir = i > index ? 1 : -1;
            const el = dir > 0 ? rightEl : leftEl;
            el.style.transformOrigin = dir > 0 ? 'left center' : 'right center';

            try {
                await el.animate(
                    [{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${dir > 0 ? -90 : 90}deg)` }],
                    { duration: 240, easing: 'ease-in', fill: 'forwards' }
                ).finished;

                render(i);

                await el.animate(
                    [{ transform: `rotateY(${dir > 0 ? 90 : -90}deg)` }, { transform: 'rotateY(0deg)' }],
                    { duration: 240, easing: 'ease-out', fill: 'forwards' }
                ).finished;
            } catch (e) {
                render(i);
            } finally {
                el.getAnimations().forEach(a => a.cancel());
                busy = false;
            }
        }

        prevBtn.addEventListener('click', () => go(index - 1));
        nextBtn.addEventListener('click', () => go(index + 1));
        dots.forEach(d => d.addEventListener('click', () => go(Number(d.dataset.i))));
        page.querySelector('.we-close').addEventListener('click', closeEventPage);

        const onKey = e => {
            if (e.key === 'Escape') closeEventPage();
            else if (e.key === 'ArrowRight') go(index + 1);
            else if (e.key === 'ArrowLeft') go(index - 1);
        };

        // Клик вне окна ивента (то есть по меню, которое осталось видимым) закрывает его
        const onDocClick = e => {
            if (!eventPage) return;
            if (e.target.closest && e.target.closest('#winter-event-page, #winter-event-tab, #winter-countdown, #winter-snowball-pile, #winter-toys')) return;

            closeEventPage();
        };

        // Переход на другую страницу сайта (смена адреса) тоже закрывает
        const href0 = location.href;
        const poll = setInterval(() => { if (location.href !== href0) closeEventPage(); }, 300);
        const timer = setInterval(() => { updateTimer(); layoutEventPage(); }, 1000);

        eventPageHandlers = { onKey, onDocClick, poll, timer };

        document.addEventListener('keydown', onKey, true);
        document.addEventListener('click', onDocClick, true);
        window.addEventListener('resize', layoutEventPage);
        window.addEventListener('popstate', closeEventPage);

        render(0);
        layoutEventPage();
    }

    function closeEventPage() {
        if (!eventPage) return;

        const h = eventPageHandlers;

        eventPage.remove();
        eventPage = null;
        eventPageHost = null;
        eventPageHandlers = null;

        if (h) {
            clearInterval(h.poll);
            clearInterval(h.timer);
            document.removeEventListener('keydown', h.onKey, true);
            document.removeEventListener('click', h.onDocClick, true);
        }

        window.removeEventListener('resize', layoutEventPage);
        window.removeEventListener('popstate', closeEventPage);
    }

    // ==============================
    // RUN DECOR + OBSERVER
    // ==============================

    function decorateAll() {
        if (!CONFIG.decorEnabled) return;

        decorateAvatars();
        decoratePosts();
        decorateExpandedPosts();
        decorateBanners();
        decorateActionIcons();
        addEventTab();
    }

    decorateAll();

    const OWN_SELECTOR = [
        '#winter-countdown', '#winter-snowball-pile', '#winter-snowball-canvas',
        '#winter-snow-canvas', '#winter-held-snowball', '#winter-extension-settings',
        '.winter-post-garland', '.winter-santa-hat', '.winter-banner-frost',
        '.winter-icon', '.winter-orig-hidden', '#winter-toys', '#winter-event-tab', '#winter-event-page'
    ].join(',');

    let scanTimer = 0;

    const observer = new MutationObserver(mutations => {
        // Игнорируем изменения, вызванные самим скриптом (в т.ч. таймер каждую секунду)
        const onlyOwn = mutations.every(m => {
            const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
            return el && el.closest(OWN_SELECTOR);
        });

        if (onlyOwn) return;

        // Иконки лайков/репостов обновляем сразу (до отрисовки кадра), без мигания
        if (CONFIG.decorEnabled) decorateActionIcons();

        clearTimeout(scanTimer);
        scanTimer = setTimeout(() => {
            decorateAll();
            addSettingsPanel();
        }, 150);
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        // Атрибуты нужны, чтобы наши иконки следили за лайками/репостами
        attributeFilter: ['fill', 'class', 'aria-pressed', 'data-state']
    });

    // ==============================
    // TOGGLE
    // ==============================

    function toggleDecor() {
        CONFIG.decorEnabled = !CONFIG.decorEnabled;
        document.documentElement.classList.toggle('winter-decor-on', CONFIG.decorEnabled);

        const display = CONFIG.decorEnabled ? '' : 'none';
        canvas.style.display = display;
        countdown.style.display = display;
        pile.style.display = display;
        snowballCanvas.style.display = display;
        toysLayer.style.display = display;
        fwCanvas.style.display = display;

        if (CONFIG.decorEnabled) {
            decorateAll();
            return;
        }

        cancelHold();
        toysLayer.replaceChildren();
        stopFireworks();
        endCover('off', true);
        closeEventPage();
        document.getElementById('winter-event-tab')?.remove();

        document.querySelectorAll('.winter-santa-hat, .winter-post-garland, .winter-banner-frost')
            .forEach(el => {
                el._winterDispose?.();
                el.remove();
            });

        document.querySelectorAll(SEL.banner).forEach(removeFrost);

        // Возвращаем оригинальные иконки сайта
        document.querySelectorAll('.winter-icon').forEach(el => el.remove());
        document.querySelectorAll('.winter-orig-hidden').forEach(el => el.classList.remove('winter-orig-hidden'));

        document.querySelectorAll('[data-winter-old-position]').forEach(post => {
            post.style.position = post.dataset.winterOldPosition || '';
            delete post.dataset.winterOldPosition;
        });

        document.querySelectorAll('[data-winter-spacing-fixed]').forEach(parent => {
            parent.style.gap = parent.dataset.winterOldGap || '';
            parent.style.rowGap = parent.dataset.winterOldRowGap || '';

            delete parent.dataset.winterSpacingFixed;
            delete parent.dataset.winterOldGap;
            delete parent.dataset.winterOldRowGap;
        });

        document.querySelectorAll(SEL.post).forEach(post => {
            post.style.removeProperty('margin-top');
            post.style.removeProperty('margin-bottom');
            post.style.removeProperty('position');
        });
    }

    if (typeof GM_registerMenuCommand === 'function') {
        GM_registerMenuCommand('❄ Winter 2027: Toggle decor', toggleDecor);
    }

    // ==============================
    // SETTINGS PANEL
    // ==============================

    function addSettingsPanel() {
        const nav = document.querySelector(SEL.settingsNav);
        const content = document.querySelector(SEL.settingsContent);

        if (!nav || !content || document.getElementById('winter-extension-settings')) return;

        const menuButton = document.createElement('button');
        menuButton.type = 'button';
        menuButton.className = 'AoOC';
        menuButton.id = 'winter-extension-settings-button';
        menuButton.innerHTML = `
            <span style="font-size:20px">❄️</span>
            <span>Настройка расширения</span>
        `;
        nav.appendChild(menuButton);

        const panel = document.createElement('div');
        panel.id = 'winter-extension-settings';
        panel.style.display = 'none';

        const row = (title, subtitle, setting, options, extra = '') => `
            <div class="BW1o">
                <div class="QM6c">
                    <div class="AhG6">
                        <span class="paMH">${title}</span>
                        <span class="rkH2">${subtitle}</span>
                    </div>
                </div>
                <select class="winter-setting-select" data-setting="${setting}">
                    ${options.map(([v, label]) => `<option value="${v}">${label}</option>`).join('')}
                </select>
                ${extra}
            </div>`;

        const angleDial = `
            <div id="winter-angle-setting">
                <span class="paMH">Угол падения снежинок: <b id="winter-angle-value">25°</b></span>
                <div class="winter-angle-dial" id="winter-angle-dial">
                    <svg viewBox="0 0 220 125" aria-hidden="true">
                        <path d="M 15 110 A 95 95 0 0 1 205 110" fill="none" stroke="currentColor" opacity=".18" stroke-width="8" stroke-linecap="round"/>
                        <path d="M 15 110 A 95 95 0 0 1 205 110" fill="none" stroke="#55aaff" stroke-width="3" stroke-linecap="round"/>
                        <line id="winter-angle-needle" x1="110" y1="110" x2="110" y2="28" stroke="#55aaff" stroke-width="4" stroke-linecap="round"/>
                        <circle cx="110" cy="110" r="7" fill="#55aaff"/>
                        <circle id="winter-angle-handle" cx="110" cy="15" r="9" fill="#55aaff" stroke="white" stroke-width="2"/>
                    </svg>
                </div>
                <div class="winter-angle-labels">
                    <span>← Влево</span><span>Вертикально</span><span>Вправо →</span>
                </div>
            </div>`;

        panel.innerHTML = `
            <h2 class="o4qq">Настройка расширения</h2>
            <div class="PIvO" style="display:flex;flex-direction:column;gap:22px">
                <div class="BW1o">
                    <div class="QM6c"><div class="AhG6">
                        <span class="paMH">Made by <a href="https://итд.com/@vtfradan">@vtfradan</a></span>
                    </div></div>
                </div>
                ${row('Гирлянда на постах', 'Выбери расположение гирлянды', 'garland',
                    [['all', 'Вся'], ['top', 'Только сверху'], ['off', 'Нет']])}
                ${row('Шапки на аватарках', 'Показывать праздничные шапки', 'hats',
                    [['on', 'Есть'], ['off', 'Нет']])}
                ${row('Снег', 'Выбери интенсивность снегопада', 'snow',
                    [['storm', 'Метель'], ['normal', 'Обычный'], ['off', 'Нет']], angleDial)}
                ${row('Иней на баннерах', 'Показывать зимний иней', 'frost',
                    [['on', 'Есть'], ['off', 'Нет']])}
                ${row('Салют при подписке', 'Запускать салют, когда ты подписываешься', 'fireworks',
                    [['on', 'Есть'], ['off', 'Нет']])}
                ${row('Заметание экрана', 'Если ты ничего не делаешь, снег заметает экран.', 'cover',
                    [['on', 'Есть'], ['off', 'Нет']])}
            </div>
        `;

        content.appendChild(panel);

        const dial = panel.querySelector('#winter-angle-dial');
        const needle = panel.querySelector('#winter-angle-needle');
        const handle = panel.querySelector('#winter-angle-handle');
        const angleValue = panel.querySelector('#winter-angle-value');
        const angleBox = panel.querySelector('#winter-angle-setting');

        // Единая функция отрисовки циферблата
        function renderAngle() {
            const angle = Number(S.get('snowAngle') ?? 25);
            const rad = angle * Math.PI / 180;

            angleValue.textContent = `${angle}°`;
            needle.setAttribute('transform', `rotate(${angle},110,110)`);
            handle.setAttribute('cx', 110 + 95 * Math.sin(rad));
            handle.setAttribute('cy', 110 - 95 * Math.cos(rad));
            angleBox.classList.toggle('hidden', S.get('snow') === 'off');
        }

        function syncSettingsUI() {
            panel.querySelectorAll('.winter-setting-select').forEach(select => {
                select.value = S.get(select.dataset.setting);
            });
            renderAngle();
        }

        let dragging = false;

        function updateAngleFromPointer(event) {
            const rect = dial.querySelector('svg').getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width * 220;
            const y = (event.clientY - rect.top) / rect.height * 125;

            let angle = Math.atan2(x - 110, 110 - y) * 180 / Math.PI;
            angle = Math.max(-80, Math.min(80, Math.round(angle)));

            S.set('snowAngle', angle, true); // снег читает значение каждый кадр
            renderAngle();
        }

        dial.addEventListener('pointerdown', e => {
            dragging = true;
            dial.setPointerCapture(e.pointerId);
            updateAngleFromPointer(e);
        });
        dial.addEventListener('pointermove', e => { if (dragging) updateAngleFromPointer(e); });
        dial.addEventListener('pointerup', () => { dragging = false; });
        dial.addEventListener('pointercancel', () => { dragging = false; });

        panel.addEventListener('change', e => {
            const select = e.target.closest('.winter-setting-select');
            if (!select) return;

            S.set(select.dataset.setting, select.value);
            syncSettingsUI();
        });

        const defaultPanes = () => content.querySelectorAll(SEL.settingsDefaultPane);

        menuButton.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();

            const isOpen = panel.style.display !== 'none';

            defaultPanes().forEach(el => { el.style.display = isOpen ? '' : 'none'; });
            panel.style.display = isOpen ? 'none' : '';

            nav.querySelectorAll('button').forEach(b => b.classList.remove('p6vs'));
            menuButton.classList.toggle('p6vs', !isOpen);
        }, true);

        // При переходе в другой раздел настроек закрываем нашу панель
        nav.querySelectorAll('button').forEach(button => {
            if (button === menuButton) return;

            button.addEventListener('click', () => {
                if (panel.style.display === 'none') return;

                panel.style.display = 'none';
                menuButton.classList.remove('p6vs');
                defaultPanes().forEach(el => { el.style.display = ''; });
            }, true);
        });

        syncSettingsUI();
    }

    addSettingsPanel();

    console.log('❄ Winter 2027 v4.3 loaded');
})();
