/* نوتیف بات — ویجت گفتگوی فروشگاه نوتیف (Shadow DOM، بدون وابستگی) */
(function () {
  'use strict';
  if (window.NotifBot && window.NotifBot.__loaded) { return; }
  var cfg = window.NotifBotConfig || {};
  if (!cfg.api) { return; }

  var C = {
    api: cfg.api,
    title: cfg.title || 'نوتیف بات',
    subtitle: cfg.subtitle || 'دستیار هوشمند فروشگاه نوتیف',
    botName: cfg.botName || 'نوتیف بات',
    color: /^#[0-9a-f]{6}$/i.test(cfg.color || '') ? cfg.color : '#008B72',
    icon: (cfg.icon || 'bot').toLowerCase(),
    welcome: cfg.welcome || 'سلام 💜 من نوتیف بات هستم. چطور می‌تونم کمکت کنم؟',
    position: cfg.position === 'left' ? 'left' : 'right',
    ox: +cfg.offsetX >= 0 ? +cfg.offsetX : 22,
    oy: +cfg.offsetY >= 0 ? +cfg.offsetY : 22,
    hideMobile: !!cfg.hideMobile,
    tip: cfg.tip !== false,
    phone: cfg.phone || '',
    wa: cfg.whatsapp || '',
    userName: cfg.userName || '',
    live: !!cfg.live,
    liveOnline: !!cfg.liveOnline,
    liveOffline: cfg.liveOffline || ''
  };
  if (C.hideMobile && window.matchMedia && window.matchMedia('(max-width:640px)').matches) { return; }

  /* ---------- ذخیره‌سازی امن ---------- */
  var mem = {};
  var store = {
    get: function (k) { try { return window.localStorage.getItem('nb_' + k); } catch (e) { return mem[k] || null; } },
    set: function (k, v) { try { window.localStorage.setItem('nb_' + k, v); } catch (e) { mem[k] = v; } },
    del: function (k) { try { window.localStorage.removeItem('nb_' + k); } catch (e) { delete mem[k]; } }
  };
  var sess = {
    get: function (k) { try { return window.sessionStorage.getItem('nb_' + k); } catch (e) { return mem['s' + k] || null; } },
    set: function (k, v) { try { window.sessionStorage.setItem('nb_' + k, v); } catch (e) { mem['s' + k] = v; } }
  };

  /* ---------- رنگ‌ها ---------- */
  function hex2rgb(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function rgb2hex(r) { return '#' + r.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function mix(h, to, t) { var a = hex2rgb(h), b = hex2rgb(to); return rgb2hex([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); }
  var A = C.color, AD = mix(A, '#1b0f3a', 0.38), AL = mix(A, '#ffffff', 0.92), AM = mix(A, '#ffffff', 0.72), AS = mix(A, '#ffffff', 0.45);

  /* ---------- ماسکوت/آیکون (قابل انتخاب از پنل مدیریت) ---------- */
  var ICONS = {
    bot: '<rect x="4" y="9.5" width="16" height="10.5" rx="4"/><path d="M12 9.5V6.5"/><circle cx="12" cy="4.6" r="1.1"/><circle cx="9.6" cy="13.6" r=".55" fill="#fff" stroke="none"/><circle cx="14.4" cy="13.6" r=".55" fill="#fff" stroke="none"/><path d="M10.2 16.6h3.6"/>',
    bell: '<path d="M18 8.5a6 6 0 0 0-12 0c0 6.5-2.8 8.5-2.8 8.5h17.6S18 15 18 8.5"/><path d="M13.7 20a2 2 0 0 1-3.4 0"/>',
    message: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 6 8.38 8.38 0 0 1-3.8-.9L3 21l1.6-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 6-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    headset: '<path d="M4 16v-3a8 8 0 0 1 16 0v3"/><path d="M20 18.5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-2.5a2 2 0 0 1 2-2h3zM4 18.5a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-2.5a2 2 0 0 0-2-2H4z"/>',
    bag: '<path d="M6.2 8h11.6l1.3 12.2a2 2 0 0 1-2 2.1H6.9a2 2 0 0 1-2-2.1L6.2 8z"/><path d="M9 11.5V6.5a3 3 0 0 1 6 0v5"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 11.91a16 16 0 0 0 6 6l3.27-1.27a2 2 0 0 1 2.11.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    star: '<path d="M12 2.5l2.95 5.97 6.55.95-4.75 4.63 1.12 6.55L12 17.9l-5.87 3.1 1.12-6.55L2.5 9.42l6.55-.95L12 2.5z"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 4.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.2s1.4 1.8 3.5 1.8 3.5-1.8 3.5-1.8"/><path d="M9.2 9.3h.01M14.8 9.3h.01" stroke-width="2.4"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    send: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>',
    gift: '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/><path d="M12 8v14"/><path d="M12 8s-1.5-4.5-5-4.5a2.6 2.6 0 0 0 0 5.2h5M12 8s1.5-4.5 5-4.5a2.6 2.6 0 0 1 0 5.2h-5"/>',
    crown: '<path d="M4 17h16"/><path d="M5 16 3.5 7.5 9.5 12 12 4.5 14.5 12 20.5 7.5 19 16z"/>',
    sparkles: '<path d="M11 4l1.75 5.35L18.1 11.1l-5.35 1.75L11 18.2l-1.75-5.35L3.9 11.1l5.35-1.75L11 4z"/><path d="M19 3l.6 1.8 1.8.6-1.8.6L19 7.8l-.6-1.8-1.8-.6 1.8-.6L19 3z" stroke-width="1.3"/>',
    cart: '<circle cx="9.5" cy="20" r="1.5"/><circle cx="16.5" cy="20" r="1.5"/><path d="M2.5 4h2.6l2.3 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L20.9 8H6"/>'
  };
  function icon(cls) {
    var body = ICONS[C.icon] || ICONS.bot;
    return '<svg class="' + (cls || 'mc') + '" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>';
  }
  function mascot(cls) { return icon(cls); }

  /* ---------- استایل ---------- */
  var CSS = ':host{all:initial;font-family:inherit;--a:' + A + ';--ad:' + AD + ';--al:' + AL + ';--am:' + AM + ';--as:' + AS + ';--ink:#2a2140;--muted:#7d7596}' +
    '*{box-sizing:border-box;font-family:inherit}' +
    '.w{direction:rtl;font-size:14px;line-height:1.85;color:var(--ink);--ox:' + C.ox + 'px;--oy:' + C.oy + 'px}' +
    '.w.l .launch,.w.l .panel,.w.l .tip{left:var(--ox)}.w.r .launch,.w.r .panel,.w.r .tip{right:var(--ox)}' +
    '.launch{position:fixed;bottom:var(--oy);width:64px;height:64px;border:0;border-radius:22px;cursor:pointer;padding:9px;z-index:2147483000;background:linear-gradient(145deg,var(--a),var(--ad));box-shadow:0 14px 32px rgba(76,42,154,.38),0 3px 10px rgba(0,0,0,.12);transition:transform .25s cubic-bezier(.2,.9,.3,1.25),box-shadow .2s}' +
    '.launch:hover{transform:translateY(-3px) scale(1.05)}.launch:focus-visible,.btn:focus-visible,.chip:focus-visible{outline:3px solid var(--as);outline-offset:2px}' +
    '.launch:after{content:"";position:absolute;inset:0;border-radius:inherit;border:2px solid var(--a);animation:ring 2.8s ease-out infinite;pointer-events:none}' +
    '.launch.open:after{display:none}' +
    '@keyframes ring{0%{transform:scale(.92);opacity:.55}70%,100%{transform:scale(1.35);opacity:0}}' +
    '.mc{width:100%;height:100%;display:block;overflow:visible;animation:fl 3.4s ease-in-out infinite}' +
        '@keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}@keyframes bl{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}@keyframes sp{0%,100%{transform:scale(.7) rotate(0);opacity:.6}50%{transform:scale(1.15) rotate(20deg);opacity:1}}' +
    '.tip{position:fixed;bottom:calc(var(--oy) + 76px);max-width:230px;background:#fff;color:var(--ink);padding:11px 14px;border-radius:16px 16px 4px 16px;box-shadow:0 10px 30px rgba(76,42,154,.22);border:1px solid var(--am);cursor:pointer;z-index:2147483000;font-size:13px;animation:tp .5s ease both}' +
    '.w.l .tip{border-radius:16px 16px 16px 4px}.tip[hidden]{display:none}.tip b{color:var(--ad)}' +
    '.tip i{position:absolute;top:-8px;left:-8px;width:22px;height:22px;border-radius:50%;background:var(--ad);color:#fff;font-style:normal;font-size:13px;line-height:22px;text-align:center}' +
    '@keyframes tp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
    '.panel{position:fixed;bottom:calc(var(--oy) + 78px);width:392px;max-width:calc(100vw - 24px);height:620px;max-height:calc(100vh - var(--oy) - 100px);background:#fff;border-radius:24px;overflow:hidden;display:flex;flex-direction:column;z-index:2147483001;box-shadow:0 24px 70px rgba(50,25,110,.35),0 4px 16px rgba(0,0,0,.1);opacity:0;transform:translateY(18px) scale(.97);pointer-events:none;visibility:hidden;transition:opacity .22s,transform .26s cubic-bezier(.2,.9,.3,1.15),visibility .22s}' +
    '.panel.open{opacity:1;transform:none;pointer-events:auto;visibility:visible}' +
    '.head{position:relative;background:linear-gradient(135deg,var(--a) 0%,var(--ad) 100%);color:#fff;padding:14px 16px 12px;display:flex;align-items:center;gap:12px;flex:none}' +
    '.head:before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 15% 0,rgba(255,255,255,.22),transparent 55%);pointer-events:none}' +
    '.av{width:46px;height:46px;border-radius:16px;background:rgba(255,255,255,.18);padding:5px;flex:none;position:relative}' +
    '.av .mc{animation:none}.ht{flex:1;min-width:0;position:relative}.ht b{display:block;font-size:16px;font-weight:800;line-height:1.5}' +
    '.ht small{display:flex;align-items:center;gap:6px;font-size:12px;opacity:.92;line-height:1.5}.dot{width:8px;height:8px;border-radius:50%;background:#7dffb2;box-shadow:0 0 0 3px rgba(125,255,178,.28);flex:none}' +
    '.hb{display:flex;gap:6px;position:relative}.btn{width:34px;height:34px;border-radius:12px;border:0;background:rgba(255,255,255,.16);color:#fff;cursor:pointer;font-size:16px;display:grid;place-items:center;transition:background .15s}.btn:hover{background:rgba(255,255,255,.3)}' +
    '.acts{display:flex;gap:8px;padding:10px 12px;background:var(--al);border-bottom:1px solid var(--am);flex:none;overflow-x:auto;scrollbar-width:none}.acts::-webkit-scrollbar{display:none}' +
    '.act{white-space:nowrap;text-decoration:none;font-size:12.5px;font-weight:700;color:var(--ad);background:#fff;border:1px solid var(--am);padding:6px 12px;border-radius:999px;cursor:pointer;transition:all .15s;display:inline-flex;gap:5px;align-items:center}.act:hover{background:var(--a);color:#fff;border-color:var(--a)}' +
    '.body{flex:1;overflow-y:auto;padding:16px 14px 6px;background:linear-gradient(180deg,#fbf9ff,#f4effd);scroll-behavior:smooth}' +
    '.body::-webkit-scrollbar{width:6px}.body::-webkit-scrollbar-thumb{background:var(--am);border-radius:6px}' +
    '.row{display:flex;gap:8px;margin:0 0 12px;align-items:flex-end;animation:in .28s ease both}.row.u{flex-direction:row-reverse}' +
    '@keyframes in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    '.mini{width:30px;height:30px;border-radius:11px;background:linear-gradient(145deg,var(--a),var(--ad));padding:4px;flex:none}.mini .mc{animation:none}' +
    '.col{max-width:84%;display:flex;flex-direction:column;gap:6px}.row.u .col{align-items:flex-end}' +
    '.b{padding:10px 14px;border-radius:18px;word-wrap:break-word;overflow-wrap:anywhere;white-space:pre-wrap;font-size:14px}' +
    '.row.b .b,.row.bot .b{background:#fff;border:1px solid var(--am);border-bottom-right-radius:6px;box-shadow:0 2px 8px rgba(76,42,154,.06)}' +
    '.row.u .b{background:linear-gradient(135deg,var(--a),var(--ad));color:#fff;border-bottom-left-radius:6px;box-shadow:0 4px 12px rgba(76,42,154,.25)}' +
    '.b a{color:var(--ad);font-weight:700;text-decoration:underline}.row.u .b a{color:#fff}' +
    '.tm{font-size:11px;color:var(--muted);padding:0 4px}' +
    '.src{display:flex;flex-direction:column;gap:5px}.src span{font-size:11.5px;color:var(--muted);padding:0 4px}' +
    '.sl{display:flex;align-items:center;gap:8px;text-decoration:none;background:var(--al);border:1px solid var(--am);color:var(--ad);padding:7px 11px;border-radius:12px;font-size:12.5px;font-weight:700;transition:background .15s}.sl:hover{background:var(--am)}.sl i{font-style:normal}' +
    '.tk{background:#fff;border:1px dashed var(--as);border-radius:16px;padding:12px 14px;position:relative;overflow:hidden}' +
    '.tk:before{content:"";position:absolute;inset:0 auto 0 0;width:5px;background:linear-gradient(180deg,var(--a),var(--ad))}' +
    '.tk h4{margin:0 0 6px;font-size:13.5px;color:var(--ad)}.tk div{font-size:13px;display:flex;justify-content:space-between;gap:10px;padding:2px 0}.tk div span:first-child{color:var(--muted)}' +
    '.tk .cd{margin-top:6px;text-align:center;background:var(--al);border-radius:10px;font-weight:800;letter-spacing:1px;color:var(--ad);direction:ltr;padding:3px}' +
    '.tk-p{display:flex;flex-direction:column;gap:6px}.tk-name{font-size:13.5px;font-weight:800;color:#1f2937;line-height:1.7}.tk-btn{display:block;text-align:center;background:linear-gradient(135deg,var(--a),var(--ad));color:#fff !important;text-decoration:none !important;border-radius:12px;padding:8px 12px;font-size:12.5px !important;font-weight:800;margin-top:2px}.tk-btn:hover{filter:brightness(1.05)}' +
    '.chips{display:flex;flex-wrap:wrap;gap:7px;padding:2px 14px 12px;animation:in .3s ease both}' +
    '.chip{border:1.5px solid var(--as);background:#fff;color:var(--ad);padding:6px 13px;border-radius:999px;font-size:13px;font-weight:700;cursor:pointer;text-decoration:none;transition:all .15s;display:inline-block;line-height:1.7}.chip:hover{background:var(--a);border-color:var(--a);color:#fff;transform:translateY(-1px)}' +
    '.fb{display:flex;gap:6px;padding:0 4px}.fb button{border:0;background:transparent;cursor:pointer;font-size:14px;opacity:.55;padding:2px 4px;border-radius:8px}.fb button:hover{opacity:1;background:var(--al)}' +
    '.typing{display:flex;gap:4px;padding:12px 15px;background:#fff;border:1px solid var(--am);border-radius:18px;border-bottom-right-radius:6px;width:fit-content}.typing i{width:7px;height:7px;border-radius:50%;background:var(--as);animation:ty 1.2s infinite}.typing i:nth-child(2){animation-delay:.18s}.typing i:nth-child(3){animation-delay:.36s}' +
    '@keyframes ty{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-5px);opacity:1}}' +
    '.foot{flex:none;display:flex;align-items:flex-end;gap:8px;padding:10px 12px 8px;background:#fff;border-top:1px solid var(--am)}' +
    '.foot textarea{flex:1;resize:none;border:1.5px solid var(--am);border-radius:16px;padding:10px 14px;font-size:14px;line-height:1.7;max-height:110px;min-height:44px;outline:none;color:var(--ink);background:var(--al);transition:border-color .15s,background .15s}' +
    '.foot textarea:focus{border-color:var(--a);background:#fff}.foot textarea::placeholder{color:#a79fc0}' +
    '.send{flex:none;width:44px;height:44px;border-radius:15px;border:0;background:linear-gradient(145deg,var(--a),var(--ad));color:#fff;cursor:pointer;display:grid;place-items:center;transition:transform .15s,opacity .15s;box-shadow:0 6px 14px rgba(76,42,154,.3)}.send:hover{transform:scale(1.06)}.send:disabled{opacity:.5;cursor:default;transform:none}.send svg{width:20px;height:20px;transform:scaleX(-1)}' +
    '.note{flex:none;text-align:center;font-size:10.5px;color:var(--muted);padding:0 12px 9px;background:#fff;line-height:1.6}' +
    '[hidden]{display:none!important}' +
    '.tabs{display:flex;flex:none;background:#fff;border-bottom:1px solid var(--am)}.tabb{flex:1;border:0;background:transparent;padding:10px 6px;font-size:13px;font-weight:800;color:var(--muted);cursor:pointer;position:relative;border-bottom:3px solid transparent}.tabb.on{color:var(--ad);border-bottom-color:var(--a);background:var(--al)}' +
    '.badge{display:inline-block;min-width:18px;height:18px;border-radius:9px;background:#ef4444;color:#fff;font-size:11px;line-height:18px;margin-right:5px;padding:0 5px}' +
    '.lamp{display:inline-block;width:8px;height:8px;border-radius:50%;background:#bbb;margin-left:5px}.lamp.on{background:#22c55e}' +
    '.ld{position:absolute;top:-4px;left:-4px;width:18px;height:18px;border-radius:50%;background:#ef4444;color:#fff;font-size:11px;line-height:18px;text-align:center;font-weight:800;z-index:2}' +
    '.pre{background:#fff;border:1px solid var(--am);border-radius:18px;padding:16px;margin-bottom:12px}.pre h4{margin:0 0 4px;color:var(--ad);font-size:15px}.pre p{margin:0 0 10px;font-size:12.5px;color:var(--muted)}' +
    '.pre input{width:100%;border:1.5px solid var(--am);border-radius:12px;padding:9px 12px;font-size:14px;margin-bottom:8px;background:var(--al);outline:none;direction:rtl}.pre input:focus{border-color:var(--a);background:#fff}' +
    '.pre button{width:100%;border:0;border-radius:12px;padding:11px;background:linear-gradient(135deg,var(--a),var(--ad));color:#fff;font-weight:800;font-size:14px;cursor:pointer}.pre .er{color:#b91c1c;font-size:12px;margin:0 0 6px}' +
    '.row.adm .b{background:var(--al);border:1px solid var(--as)}.who{font-size:11px;color:var(--ad);font-weight:800;padding:0 4px}' +
    '@media (max-width:520px){.panel{inset:0!important;width:100%!important;max-width:none;height:100%;max-height:none;border-radius:0;bottom:0}.w.r .panel,.w.l .panel{left:0;right:0}.launch.open{display:none}.tip{max-width:200px}}' +
    '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}';

  /* ---------- ساخت DOM ---------- */
  var host = document.createElement('div');
  host.setAttribute('id', 'notifbot-root');
  var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
  var style = document.createElement('style');
  style.textContent = CSS;
  root.appendChild(style);

  var wrap = document.createElement('div');
  wrap.className = 'w ' + (C.position === 'left' ? 'l' : 'r');
  wrap.innerHTML =
    '<button class="launch" type="button" aria-label="باز کردن گفتگو با ' + C.botName + '">' + mascot() + '</button>' +
    '<div class="tip" hidden role="status"><i data-x>×</i><span data-tipt></span></div>' +
    '<section class="panel" role="dialog" aria-label="' + C.title + '" aria-modal="false">' +
      '<header class="head"><div class="av">' + mascot() + '</div><div class="ht"><b></b><small><span class="dot"></span><span data-sub></span></small></div>' +
      '<div class="hb"><button class="btn" data-reset type="button" title="گفتگوی جدید" aria-label="گفتگوی جدید">↺</button><button class="btn" data-close type="button" title="بستن" aria-label="بستن">✕</button></div></header>' +
      '<div class="acts" data-acts></div>' +
      '<div class="tabs" data-tabs hidden><button type="button" class="tabb on" data-t="bot">🤖 ' + C.botName + '</button><button type="button" class="tabb" data-t="live"><i class="lamp" data-lamp></i>گفتگو با ادمین<span class="badge" data-badge hidden>0</span></button></div>' +
      '<div class="body" data-body aria-live="polite"></div>' +
      '<div class="body" data-lbody aria-live="polite" hidden></div>' +
      '<form class="foot" data-form><textarea rows="1" maxlength="800" placeholder="سوالت رو بنویس..." aria-label="پیام شما"></textarea>' +
      '<button class="send" type="submit" aria-label="ارسال"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg></button></form>' +
      '<div class="note">پاسخ‌ها از اطلاعات عمومی سایت هستند و ممکن است کامل نباشند.</div>' +
    '</section>';
  root.appendChild(wrap);
  document.body.appendChild(host);

  var $ = function (s) { return wrap.querySelector(s); };
  var launcher = $('.launch'), panel = $('.panel'), body = $('[data-body]'), form = $('[data-form]'),
      ta = form.querySelector('textarea'), sendBtn = form.querySelector('.send'), tipEl = $('.tip');
  $('.ht b').textContent = C.title;
  $('[data-sub]').textContent = C.subtitle;

  /* دکمه‌های سریع بالای پنل */
  var acts = $('[data-acts]');
  function act(label, fn, href) {
    var el = document.createElement(href ? 'a' : 'button');
    el.className = 'act'; el.textContent = label;
    if (href) { el.href = href; if (/^https?:/.test(href)) { el.target = '_blank'; el.rel = 'noopener'; } } else { el.type = 'button'; el.addEventListener('click', fn); }
    acts.appendChild(el);
  }
  act('🛍 چی بخرم؟', function () { sendText('چی بخرم؟'); });
  act('🛒 محصولات', null, '/products');
  if (C.phone) { act('📞 تماس', null, 'tel:' + C.phone); }
  if (C.wa) { act('💬 واتساپ', null, 'https://wa.me/' + C.wa); }
  act('📍 آدرس', function () { sendText('آدرس و تماس'); });

  /* ---------- ابزار ---------- */
  var HKEY = 'hist2', SKEY = 'sid';
  function faD(v) { return String(v).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.charAt(+d); }); }
  function nowT() { try { return new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function scrollDown() { setTimeout(function () { body.scrollTop = body.scrollHeight; }, 40); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) { n.className = cls; } if (text != null) { n.textContent = text; } return n; }

  function linkify(text, parent) {
    var re = /(https?:\/\/[^\s<>"')]+)/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) { parent.appendChild(document.createTextNode(text.slice(last, m.index))); }
      var a = document.createElement('a'); a.href = m[1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = m[1].length > 40 ? 'باز کردن لینک' : m[1];
      parent.appendChild(a); last = m.index + m[1].length;
    }
    if (last < text.length) { parent.appendChild(document.createTextNode(text.slice(last))); }
  }

  var hist = [];       // {r:'u'|'b', t, q, s, c}
  var busy = false;

  function persist() { try { store.set(HKEY, JSON.stringify({ ts: Date.now(), msgs: hist.slice(-40) })); } catch (e) {} }
  function loadHist() {
    try {
      var h = JSON.parse(store.get(HKEY) || 'null');
      if (!h || !h.msgs || Date.now() - (h.ts || 0) > 3 * 24 * 3600 * 1000) { return null; }
      return h.msgs;
    } catch (e) { return null; }
  }

  function clearChips() { Array.prototype.forEach.call(body.querySelectorAll('.chips,.fb'), function (n) { n.remove(); }); }

  function addBot(m, opts) {
    opts = opts || {};
    var row = el('div', 'row bot');
    var mini = el('div', 'mini'); mini.innerHTML = mascot(); row.appendChild(mini);
    var col = el('div', 'col');
    var b = el('div', 'b'); linkify(m.t || '', b); col.appendChild(b);
    if (m.c && m.c.type === 'product') {
      var tk = el('div', 'tk tk-p'); tk.appendChild(el('h4', null, '🛍 پیشنهاد اختصاصی برای تو'));
      tk.appendChild(el('div', 'tk-name', m.c.name || 'محصول پیشنهادی'));
      var pa = el('a', 'tk-btn', 'مشاهده و خرید ←');
      pa.href = m.c.url || '/products';
      if (!/^https?:/.test(pa.href)) { /* مسیر نسبی سایت خودمون */ } else { pa.target = '_blank'; pa.rel = 'noopener'; }
      tk.appendChild(pa); col.appendChild(tk);
    }
    if (m.s && m.s.length) {
      var s = el('div', 'src'); s.appendChild(el('span', null, 'برای مطالعهٔ بیشتر:'));
      m.s.slice(0, 3).forEach(function (x) {
        var a = el('a', 'sl'); a.href = x.url; a.target = '_blank'; a.rel = 'noopener'; a.appendChild(el('i', null, '📄')); a.appendChild(el('span', null, x.title)); s.appendChild(a);
      });
      col.appendChild(s);
    }
    if (!opts.silent) { col.appendChild(el('div', 'tm', nowT())); }
    row.appendChild(col); body.appendChild(row);
    return row;
  }
  function addUser(t) {
    var row = el('div', 'row u'); var col = el('div', 'col'); var b = el('div', 'b'); b.textContent = t; col.appendChild(b); col.appendChild(el('div', 'tm', nowT()));
    row.appendChild(col); body.appendChild(row);
  }
  function showChips(list) {
    clearChips();
    if (!list || !list.length) { return; }
    var box = el('div', 'chips');
    list.slice(0, 12).forEach(function (q) {
      if (typeof q === 'string') {
        var b = el('button', 'chip', q); b.type = 'button'; b.addEventListener('click', function () { sendText(q); }); box.appendChild(b);
      } else if (q && q.url && /^(https?:|tel:|\/)/.test(q.url)) {
        var a = el('a', 'chip', q.label || 'باز کردن'); a.href = q.url; if (/^https?:/.test(q.url)) { a.target = '_blank'; a.rel = 'noopener'; } box.appendChild(a);
      }
    });
    body.appendChild(box);
  }
  function showFeedback() {
    var f = el('div', 'fb');
    [['👍', 'up'], ['👎', 'down']].forEach(function (x) {
      var b = el('button', null, x[0]); b.type = 'button'; b.setAttribute('aria-label', x[1] === 'up' ? 'پاسخ مفید بود' : 'پاسخ مفید نبود');
      b.addEventListener('click', function () {
        try { fetch(C.api + '/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rating: x[1], session_id: store.get(SKEY) || '' }) }); } catch (e) {}
        f.textContent = 'ممنون از بازخوردت 💜';
      });
      f.appendChild(b);
    });
    body.appendChild(f);
  }
  function typing(on) {
    var t = body.querySelector('[data-typing]');
    if (on && !t) { t = el('div', 'row bot'); t.setAttribute('data-typing', '1'); var mini = el('div', 'mini'); mini.innerHTML = mascot(); t.appendChild(mini); var ty = el('div', 'typing'); ty.innerHTML = '<i></i><i></i><i></i>'; t.appendChild(ty); body.appendChild(t); scrollDown(); }
    if (!on && t) { t.remove(); }
  }

  function defaultChips() {
    var c = ['🛍 چی بخرم؟', '📍 آدرس و تماس', '📞 درخواست تماس'];
    if (C.live) { c.push('👤 گفتگو با ادمین'); }
    return c;
  }

  function welcome() {
    var t = C.userName ? C.welcome.replace(/^سلام/, 'سلام ' + C.userName) : C.welcome;
    var m = { r: 'b', t: t, q: defaultChips() };
    hist.push(m); addBot(m, { silent: true }); showChips(m.q); persist();
  }

  function restore(msgs) {
    hist = msgs;
    msgs.forEach(function (m, i) {
      if (m.r === 'u') { addUser(m.t); } else { addBot(m, { silent: true }); }
    });
    var last = msgs[msgs.length - 1];
    if (last && last.r === 'b' && last.q) { showChips(last.q); }
    scrollDown();
  }

  /* ---------- ارسال ---------- */
  function sendText(text) {
    text = String(text || '').trim();
    if (!text || busy) { return; }
    if (!panel.classList.contains('open')) { open(); }
    if (text === '👤 گفتگو با ادمین') { setMode('live'); return; }
    if (text === '❓ سوال دارم') {
      clearChips(); addUser(text); hist.push({ r: 'u', t: text });
      var m = { r: 'b', t: 'حتماً! سوالت رو بنویس؛ از محصولات، خدمات و مقاله‌های فروشگاه جواب می‌دم 💜', q: [] };
      hist.push(m); addBot(m); persist(); scrollDown(); ta.focus(); return;
    }
    text = text.replace(/^[^\wآ-ی۰-۹]+\s*/, function (x) { return /[🗓🛍️📍✅✏❌📞👤❓]/.test(x) ? '' : x; });
    busy = true; sendBtn.disabled = true;
    clearChips(); addUser(text); hist.push({ r: 'u', t: text }); persist();
    ta.value = ''; autosize(); typing(true); scrollDown();

    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) { ctrl.abort(); } }, 40000);
    fetch(C.api + '/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
      body: JSON.stringify({ message: text, session_id: store.get(SKEY) || '' }), signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, d: j }; }); })
      .then(function (res) {
        clearTimeout(timer); typing(false);
        var d = res.d || {};
        if (d.session_id) { store.set(SKEY, d.session_id); }
        var reply = d.reply || d.error || 'ببخشید، پاسخی دریافت نشد.';
        var m = { r: 'b', t: reply, q: d.quick_replies || [], s: d.sources || [], c: d.card || null };
        hist.push(m); addBot(m); showChips(m.q);
        if (d.intent === 'qa' || d.intent === 'unanswered') { showFeedback(); }
        if (d.action === 'live' && C.live) { setTimeout(function () { setMode('live'); }, 600); }
        persist(); scrollDown();
      })
      .catch(function () {
        clearTimeout(timer); typing(false);
        var m = { r: 'b', t: 'ارتباط با سرور برقرار نشد 😔 اینترنتت رو چک کن و دوباره امتحان کن.', q: ['دوباره امتحان کن'].concat(C.phone ? [{ label: '📞 تماس با فروشگاه', url: 'tel:' + C.phone }] : []) };
        hist.push(m); addBot(m); showChips(m.q); persist(); scrollDown();
        lastFailed = text;
      })
      .then(function () { busy = false; sendBtn.disabled = false; if (!/Mobi|Android/i.test(navigator.userAgent)) { ta.focus(); } });
  }
  var lastFailed = '';
  var _sendText = sendText;
  sendText = function (t) { if (mode === 'live' && C.live && t !== '👤 گفتگو با ادمین') { setMode('bot'); } if (t === 'دوباره امتحان کن' && lastFailed) { t = lastFailed; lastFailed = ''; } _sendText(t); };

  function autosize() { ta.style.height = 'auto'; ta.style.height = Math.min(110, ta.scrollHeight) + 'px'; }
  ta.addEventListener('input', autosize);
  function submitInput() { var v = ta.value; if (mode === 'live') { liveSend(v); } else { sendText(v); } }
  ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); submitInput(); } });
  form.addEventListener('submit', function (e) { e.preventDefault(); submitInput(); });

  /* ---------- باز و بسته ---------- */
  function hideTip() { tipEl.hidden = true; }
  function open() {
    panel.classList.add('open'); launcher.classList.add('open'); hideTip(); sess.set('tipdone', '1');
    if (!hist.length) { var h = loadHist(); if (h && h.length) { restore(h); } else { welcome(); } }
    scrollDown();
    setTimeout(function () { if (!/Mobi|Android/i.test(navigator.userAgent)) { ta.focus(); } }, 280);
  }
  function close() { panel.classList.remove('open'); launcher.classList.remove('open'); }
  function toggle() { panel.classList.contains('open') ? close() : open(); }

  launcher.addEventListener('click', toggle);
  $('[data-close]').addEventListener('click', close);
  $('[data-reset]').addEventListener('click', function () {
    if (busy) { return; }
    store.del(HKEY); store.del(SKEY); hist = []; body.innerHTML = ''; welcome();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) { close(); } });
  tipEl.addEventListener('click', function (e) { if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-x')) { hideTip(); sess.set('tipdone', '1'); } else { open(); } });

  if (C.tip && !sess.get('tipdone')) {
    setTimeout(function () {
      if (panel.classList.contains('open') || sess.get('tipdone')) { return; }
      $('[data-tipt]').innerHTML = '';
      var b = el('b', null, 'سوالی داری؟'); $('[data-tipt]').appendChild(b);
      $('[data-tipt]').appendChild(document.createTextNode(' من ' + C.botName + 'م؛ برای خرید هر چیزی اینجام 💜'));
      tipEl.hidden = false;
      setTimeout(hideTip, 14000);
    }, 6000);
  }


  /* ---------- گفتگوی زنده با ادمین (تلگرام) ---------- */
  var mode = 'bot', lbody = $('[data-lbody]'), tabsEl = $('[data-tabs]'), badge = $('[data-badge]'), lamp = $('[data-lamp]');
  var LT = 'ltoken', LS = 'lsince', LH = 'lhist';
  var lhist = [], lsince = 0, lonline = C.liveOnline, unread = 0, pollTimer = null, ldot = null;
  try { lhist = JSON.parse(store.get(LH) || '[]') || []; lsince = parseInt(store.get(LS) || '0', 10) || 0; } catch (e) { lhist = []; }
  function lsave() { try { store.set(LH, JSON.stringify(lhist.slice(-60))); store.set(LS, String(lsince)); } catch (e) {} }
  function setLamp(on) { lonline = on; lamp.className = 'lamp' + (on ? ' on' : ''); }
  function setUnread(n) {
    unread = n; badge.hidden = !n; badge.textContent = faD(n);
    if (n && !ldot) { ldot = el('span', 'ld'); launcher.appendChild(ldot); }
    if (ldot) { ldot.textContent = faD(n); ldot.hidden = !n; }
  }
  function lrow(m, quiet) {
    var adm = m.r === 'a', row = el('div', 'row ' + (adm ? 'bot adm' : 'u'));
    if (adm) { var mini = el('div', 'mini'); mini.innerHTML = mascot(); row.appendChild(mini); }
    var col = el('div', 'col');
    if (adm) { col.appendChild(el('div', 'who', 'ادمین فروشگاه')); }
    var b = el('div', 'b'); linkify(m.t, b); col.appendChild(b);
    col.appendChild(el('div', 'tm', m.ts ? new Date(m.ts * 1000).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }) : nowT()));
    row.appendChild(col); lbody.appendChild(row);
  }
  function lscroll() { setTimeout(function () { lbody.scrollTop = lbody.scrollHeight; }, 40); }
  function lnote(t) { var n = el('div', 'tm', t); n.style.textAlign = 'center'; n.style.margin = '4px 0 10px'; lbody.appendChild(n); }

  function renderLive() {
    lbody.innerHTML = '';
    if (!store.get(LT)) { renderPre(); return; }
    if (!lhist.length) { lnote(lonline ? 'ادمین آنلاینه 🟢 سوالت رو بنویس.' : C.liveOffline); }
    lhist.forEach(function (m) { lrow(m, true); });
    lscroll();
  }
  function renderPre(errMsg) {
    var box = el('div', 'pre');
    box.appendChild(el('h4', null, 'گفتگو با ادمین فروشگاه 👤'));
    box.appendChild(el('p', null, lonline ? 'ادمین آنلاینه 🟢 اطلاعاتت رو بنویس تا گفتگو شروع بشه.' : C.liveOffline));
    var n = el('input'); n.type = 'text'; n.placeholder = 'نام و نام خانوادگی'; n.maxLength = 60; n.value = C.userName || store.get('lname') || '';
    var p = el('input'); p.type = 'tel'; p.placeholder = 'شمارهٔ موبایل (اختیاری)'; p.setAttribute('dir', 'ltr'); p.style.textAlign = 'right';
    var er = el('div', 'er'); if (errMsg) { er.textContent = errMsg; }
    var bt = el('button', null, 'شروع گفتگو'); bt.type = 'button';
    bt.addEventListener('click', function () {
      if (n.value.trim().length < 2) { er.textContent = 'لطفاً نام را بنویس.'; return; }
      bt.disabled = true; bt.textContent = 'کمی صبر کن...';
      fetch(C.api + '/live/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: n.value.trim(), phone: p.value.trim() }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, d: j }; }); })
        .then(function (res) {
          if (!res.ok || !res.d.token) { bt.disabled = false; bt.textContent = 'شروع گفتگو'; er.textContent = res.d.error || 'خطا؛ دوباره تلاش کن.'; return; }
          ta.disabled = false; sendBtn.disabled = false; store.set(LT, res.d.token); store.set('lname', n.value.trim()); lhist = []; lsince = 0; lsave(); setLamp(!!res.d.online); renderLive(); ta.focus(); schedulePoll(2500);
        }).catch(function () { bt.disabled = false; bt.textContent = 'شروع گفتگو'; er.textContent = 'ارتباط برقرار نشد.'; });
    });
    [n, p, er, bt].forEach(function (x) { box.appendChild(x); });
    lbody.appendChild(box);
  }

  var lbusy = false;
  function liveSend(text) {
    text = String(text || '').trim();
    var tok = store.get(LT);
    if (!text || lbusy || !tok) { return; }
    lbusy = true; sendBtn.disabled = true; ta.value = ''; autosize();
    var m = { r: 'u', t: text, ts: Math.floor(Date.now() / 1000) }; lhist.push(m); lrow(m); lscroll(); lsave();
    fetch(C.api + '/live/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: tok, text: text }) })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, d: j }; }); })
      .then(function (res) {
        if (res.s === 401) { store.del(LT); lhist = []; lsave(); renderLive(); return; }
        if (res.s !== 200) { lnote('⚠️ ' + (res.d.error || 'ارسال نشد')); return; }
        setLamp(!!res.d.online);
        if (!res.d.delivered) { lnote('⚠️ پیام به ادمین نرسید؛ لطفاً با فروشگاه تماس بگیر.'); }
        else if (!res.d.online && lhist.filter(function (x) { return x.r === 'u'; }).length === 1) { lnote(C.liveOffline); }
        schedulePoll(1800);
      }).catch(function () { lnote('⚠️ ارتباط برقرار نشد؛ دوباره بفرست.'); })
      .then(function () { lbusy = false; sendBtn.disabled = false; });
    lscroll();
  }

  function poll() {
    var tok = store.get(LT);
    if (!tok || !C.live) { return; }
    fetch(C.api + '/live/poll?token=' + encodeURIComponent(tok) + '&since=' + lsince, { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, d: j }; }); })
      .then(function (res) {
        if (res.s === 401) { store.del(LT); return; }
        var d = res.d || {};
        if (d.disabled) { return; }
        if (typeof d.online === 'boolean') { setLamp(d.online); }
        (d.messages || []).forEach(function (x) {
          lsince = Math.max(lsince, x.id);
          var m = { r: 'a', t: x.text, ts: x.ts }; lhist.push(m);
          if (mode === 'live' && panel.classList.contains('open')) { lrow(m); lscroll(); } else { setUnread(unread + 1); beep(); }
        });
        if ((d.messages || []).length) { lsave(); }
      }).catch(function () {}).then(function () { schedulePoll(); });
  }
  function schedulePoll(ms) {
    if (!C.live || !store.get(LT)) { return; }
    clearTimeout(pollTimer);
    var active = panel.classList.contains('open') && mode === 'live';
    pollTimer = setTimeout(poll, ms || (document.hidden ? 30000 : (active ? 3500 : 12000)));
  }
  function beep() {
    try { var c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 760; g.gain.value = 0.05; o.start(); setTimeout(function () { o.stop(); c.close(); }, 160); } catch (e) {}
  }

  function setMode(m) {
    mode = m;
    var live = m === 'live';
    body.hidden = live; lbody.hidden = !live;
    Array.prototype.forEach.call(tabsEl.querySelectorAll('.tabb'), function (b) { b.classList.toggle('on', b.getAttribute('data-t') === m); });
    ta.placeholder = live ? 'پیامت رو برای ادمین بنویس...' : 'سوالت رو بنویس...';
    if (!panel.classList.contains('open')) { open(); }
    if (live) { setUnread(0); renderLive(); schedulePoll(800); if (store.get(LT)) { ta.focus(); } } else { scrollDown(); }
    ta.disabled = live && !store.get(LT); sendBtn.disabled = ta.disabled;
  }
  if (C.live) {
    tabsEl.hidden = false; setLamp(lonline);
    Array.prototype.forEach.call(tabsEl.querySelectorAll('.tabb'), function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-t')); }); });
    if (store.get(LT)) { schedulePoll(4000); }
    act('👤 ادمین', function () { setMode('live'); });
  }

  window.NotifBot = {
    __loaded: true,
    open: open, close: close, toggle: toggle,
    live: function () { open(); if (C.live) { setMode('live'); } },
    send: function (t) { open(); setTimeout(function () { sendText(t); }, 350); }
  };
})();
