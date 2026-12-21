// ---- 界面：盖在播放器上的提示卡片 ----

const ICON = {
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
}

const CSS = `
.bu-layer{--bu-accent:#00aeec;position:absolute;inset:0;z-index:1000;background:#0b0d10;color:#e9edf1;font:14px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;overflow:hidden;user-select:none;-webkit-user-select:none}
.bu-layer *{box-sizing:border-box}
.bu-layer:focus{outline:none}
.bu-layer svg{width:16px;height:16px;display:block;flex:none}
.bu-center{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;background:radial-gradient(120% 90% at 50% 0%,#1a2230 0%,#0b0d10 60%)}
.bu-card{width:min(440px,100%);text-align:center}
.bu-card .bu-ico{width:52px;height:52px;margin:0 auto 14px;border-radius:16px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,var(--bu-accent),#5b8cff);box-shadow:0 10px 30px rgba(0,174,236,.35)}
.bu-card .bu-ico svg{width:26px;height:26px}
.bu-card h3{margin:0 0 8px;font-size:18px;font-weight:650;color:#fff;letter-spacing:.2px}
.bu-card p{margin:0 0 18px;color:#9aa6b2;font-size:13px;white-space:pre-wrap}
.bu-card pre{margin:0 0 16px;max-height:110px;overflow:auto;text-align:left;font:11px/1.45 ui-monospace,Menlo,monospace;color:#ffb4b4;background:rgba(255,80,80,.08);border:1px solid rgba(255,80,80,.18);border-radius:8px;padding:8px 10px;white-space:pre-wrap;user-select:text;-webkit-user-select:text}
.bu-card .bu-foot{margin-top:18px;font-size:11px;color:#5d6873}
.bu-card .bu-foot a{color:#7c8b99;text-decoration:none}
.bu-spin{width:30px;height:30px;margin:0 auto 16px;border-radius:50%;border:3px solid rgba(255,255,255,.12);border-top-color:var(--bu-accent);animation:bu-rot .8s linear infinite}
@keyframes bu-rot{to{transform:rotate(360deg)}}
.bu-btn{display:inline-flex;align-items:center;gap:6px;margin:4px;padding:8px 18px;border:0;border-radius:9px;background:var(--bu-accent);color:#fff;font:600 13px/1 inherit;cursor:pointer;transition:filter .15s,transform .1s}
.bu-btn:hover{filter:brightness(1.1)}.bu-btn:active{transform:scale(.97)}
.bu-btn.ghost{background:rgba(255,255,255,.07);color:#cfd6dd;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
.bu-btn.danger{background:rgba(255,90,90,.12);color:#ff9b9b;box-shadow:inset 0 0 0 1px rgba(255,90,90,.25)}
.bu-btn.sm{padding:6px 11px;font-size:12px;border-radius:7px;margin:0}
.bu-grow{flex:1;min-width:0}
.bu-modal{position:absolute;inset:0;z-index:10;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,7,10,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.bu-sheet{outline:none;width:min(560px,100%);max-height:100%;overflow:auto;border-radius:16px;background:#151a20;box-shadow:0 24px 80px rgba(0,0,0,.6),inset 0 0 0 1px rgba(255,255,255,.07);user-select:text;-webkit-user-select:text}
.bu-sheet .bu-head{position:sticky;top:0;display:flex;align-items:center;gap:10px;padding:14px 16px;background:#151a20;border-bottom:1px solid rgba(255,255,255,.06);z-index:1}
.bu-sheet .bu-head h4{margin:0;flex:1;font-size:15px;color:#fff}
.bu-sec{padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.05)}
.bu-sec:last-child{border-bottom:0}
.bu-sec h5{margin:0 0 10px;font-size:12px;font-weight:650;letter-spacing:.6px;color:#7d8893;text-transform:uppercase}
.bu-row{display:flex;align-items:center;gap:8px;margin:6px 0}
.bu-row .bu-grow{font-size:13px;color:#dfe5ea}
.bu-hint{display:block;font-size:11.5px;line-height:1.5;color:#7d8893;font-weight:400}
.bu-srv{display:flex;align-items:center;gap:6px;padding:7px 8px;margin:4px 0;border-radius:9px;background:rgba(255,255,255,.04)}
.bu-srv code{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:12px ui-monospace,Menlo,monospace;color:#dfe5ea}
.bu-pill{font-size:11px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,.08);color:#9aa6b2;white-space:nowrap}
.bu-pill.ok{background:rgba(46,204,113,.15);color:#7ee2a8}.bu-pill.bad{background:rgba(255,90,90,.14);color:#ff9b9b}
.bu-iconbtn{display:grid;place-items:center;width:26px;height:26px;border:0;border-radius:7px;background:none;color:#9aa6b2;cursor:pointer}
.bu-iconbtn:hover{background:rgba(255,255,255,.08);color:#fff}
.bu-input{height:32px;padding:0 10px;border:0;border-radius:8px;background:rgba(255,255,255,.07);color:#fff;font:13px inherit;outline:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}
.bu-input{flex:1;min-width:0}.bu-input:focus{box-shadow:inset 0 0 0 1px var(--bu-accent)}
`

function ensureStyle() {
    if (document.getElementById('bu-style')) return
    const st = document.createElement('style')
    st.id = 'bu-style'
    st.textContent = CSS
    ;(document.head || document.documentElement).appendChild(st)
}

function createLayer() {
    ensureStyle()
    const box = document.getElementById('bilibili-player')
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative'
    let layer = box.querySelector(':scope > .bu-layer')
    if (!layer) {
        layer = document.createElement('div')
        layer.className = 'bu-layer'
        layer.tabIndex = -1
        box.appendChild(layer)
    }
    return layer
}

// 小型 DOM 构造器
function el(tag, attrs = {}, children = []) {
    const e = document.createElement(tag)
    for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue
        if (k === 'on') for (const [ev, fn] of Object.entries(v)) e.addEventListener(ev, fn)
        else if (k === 'text') e.textContent = v
        else if (k === 'html') e.innerHTML = v // 只用于内置的 SVG 图标
        else if (k === 'class') e.className = v
        else e.setAttribute(k, v === true ? '' : v)
    }
    for (const c of [].concat(children)) if (c != null && c !== false) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c)
    return e
}
const iconEl = (name, cls = '') => el('span', { class: cls, html: ICON[name] })

const FOOT = () => el('div', { class: 'bu-foot' }, [
    `bili-unlock ${__BU_VERSION__} · `,
    el('a', { href: 'https://github.com/LucasYanzy/bili-unlock', target: '_blank', rel: 'noopener', text: 'GitHub' }),
])

// 提示卡片
function showCard(layer, { title, text, error, buttons = [], icon = 'lock', loading = false }) {
    log('card:', title)
    layer.replaceChildren(el('div', { class: 'bu-center' }, el('div', { class: 'bu-card' }, [
        loading ? el('div', { class: 'bu-spin' }) : el('div', { class: 'bu-ico', html: ICON[icon] }),
        el('h3', { text: title }),
        text ? el('p', { text }) : null,
        error ? el('pre', { text: error }) : null,
        buttons.length ? el('div', {}, buttons.map(b => el('button', { class: 'bu-btn' + (b.kind ? ' ' + b.kind : ''), text: b.label, on: { click: b.onClick } }))) : null,
        FOOT(),
    ])))
}
