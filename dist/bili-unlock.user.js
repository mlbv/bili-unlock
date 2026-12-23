// ==UserScript==
// @name         bili-unlock · B站解锁
// @name:en      bili-unlock
// @namespace    https://github.com/LucasYanzy/bili-unlock
// @version      1.0.0
// @description  B站 海外看番：通过代理解除地区限制，用 B站 自己的播放器播放
// @description:en Watch region-locked Bilibili shows from abroad via a proxy, in Bilibili's own player.
// @author       LucasYanzy
// @license      MIT
// @homepageURL  https://github.com/LucasYanzy/bili-unlock
// @supportURL   https://github.com/LucasYanzy/bili-unlock/issues
// @match        https://www.bilibili.com/*
// @run-at       document-start
// @grant        none
// @inject-into  page
// @updateURL    https://raw.githubusercontent.com/LucasYanzy/bili-unlock/main/dist/bili-unlock.user.js
// @downloadURL  https://raw.githubusercontent.com/LucasYanzy/bili-unlock/main/dist/bili-unlock.user.js
// ==/UserScript==

;(function biliUnlock() {
'use strict'
const __BU_DEV__ = false
const __BU_VERSION__ = '1.0.0'

// ===== src/md5.js =====
// 精简版 MD5（RFC 1321），只用于 B站 TV 登录接口的签名。
const md5 = (() => {
    function add(x, y) {
        const l = (x & 0xffff) + (y & 0xffff)
        return (((x >> 16) + (y >> 16) + (l >> 16)) << 16) | (l & 0xffff)
    }
    const rol = (n, c) => (n << c) | (n >>> (32 - c))
    const cmn = (q, a, b, x, s, t) => add(rol(add(add(a, q), add(x, t)), s), b)
    const ff = (a, b, c, d, x, s, t) => cmn((b & c) | (~b & d), a, b, x, s, t)
    const gg = (a, b, c, d, x, s, t) => cmn((b & d) | (c & ~d), a, b, x, s, t)
    const hh = (a, b, c, d, x, s, t) => cmn(b ^ c ^ d, a, b, x, s, t)
    const ii = (a, b, c, d, x, s, t) => cmn(c ^ (b | ~d), a, b, x, s, t)

    function blocks(bytes) {
        const n = ((bytes.length + 8) >> 6) + 1
        const w = new Array(n * 16).fill(0)
        for (let i = 0; i < bytes.length; i++) w[i >> 2] |= bytes[i] << ((i % 4) * 8)
        w[bytes.length >> 2] |= 0x80 << ((bytes.length % 4) * 8)
        w[n * 16 - 2] = bytes.length * 8
        return w
    }

    return function md5(str) {
        const x = blocks(new TextEncoder().encode(str))
        let a = 1732584193, b = -271733879, c = -1732584194, d = 271733878
        for (let i = 0; i < x.length; i += 16) {
            const oa = a, ob = b, oc = c, od = d
            a = ff(a, b, c, d, x[i], 7, -680876936); d = ff(d, a, b, c, x[i + 1], 12, -389564586)
            c = ff(c, d, a, b, x[i + 2], 17, 606105819); b = ff(b, c, d, a, x[i + 3], 22, -1044525330)
            a = ff(a, b, c, d, x[i + 4], 7, -176418897); d = ff(d, a, b, c, x[i + 5], 12, 1200080426)
            c = ff(c, d, a, b, x[i + 6], 17, -1473231341); b = ff(b, c, d, a, x[i + 7], 22, -45705983)
            a = ff(a, b, c, d, x[i + 8], 7, 1770035416); d = ff(d, a, b, c, x[i + 9], 12, -1958414417)
            c = ff(c, d, a, b, x[i + 10], 17, -42063); b = ff(b, c, d, a, x[i + 11], 22, -1990404162)
            a = ff(a, b, c, d, x[i + 12], 7, 1804603682); d = ff(d, a, b, c, x[i + 13], 12, -40341101)
            c = ff(c, d, a, b, x[i + 14], 17, -1502002290); b = ff(b, c, d, a, x[i + 15], 22, 1236535329)
            a = gg(a, b, c, d, x[i + 1], 5, -165796510); d = gg(d, a, b, c, x[i + 6], 9, -1069501632)
            c = gg(c, d, a, b, x[i + 11], 14, 643717713); b = gg(b, c, d, a, x[i], 20, -373897302)
            a = gg(a, b, c, d, x[i + 5], 5, -701558691); d = gg(d, a, b, c, x[i + 10], 9, 38016083)
            c = gg(c, d, a, b, x[i + 15], 14, -660478335); b = gg(b, c, d, a, x[i + 4], 20, -405537848)
            a = gg(a, b, c, d, x[i + 9], 5, 568446438); d = gg(d, a, b, c, x[i + 14], 9, -1019803690)
            c = gg(c, d, a, b, x[i + 3], 14, -187363961); b = gg(b, c, d, a, x[i + 8], 20, 1163531501)
            a = gg(a, b, c, d, x[i + 13], 5, -1444681467); d = gg(d, a, b, c, x[i + 2], 9, -51403784)
            c = gg(c, d, a, b, x[i + 7], 14, 1735328473); b = gg(b, c, d, a, x[i + 12], 20, -1926607734)
            a = hh(a, b, c, d, x[i + 5], 4, -378558); d = hh(d, a, b, c, x[i + 8], 11, -2022574463)
            c = hh(c, d, a, b, x[i + 11], 16, 1839030562); b = hh(b, c, d, a, x[i + 14], 23, -35309556)
            a = hh(a, b, c, d, x[i + 1], 4, -1530992060); d = hh(d, a, b, c, x[i + 4], 11, 1272893353)
            c = hh(c, d, a, b, x[i + 7], 16, -155497632); b = hh(b, c, d, a, x[i + 10], 23, -1094730640)
            a = hh(a, b, c, d, x[i + 13], 4, 681279174); d = hh(d, a, b, c, x[i], 11, -358537222)
            c = hh(c, d, a, b, x[i + 3], 16, -722521979); b = hh(b, c, d, a, x[i + 6], 23, 76029189)
            a = hh(a, b, c, d, x[i + 9], 4, -640364487); d = hh(d, a, b, c, x[i + 12], 11, -421815835)
            c = hh(c, d, a, b, x[i + 15], 16, 530742520); b = hh(b, c, d, a, x[i + 2], 23, -995338651)
            a = ii(a, b, c, d, x[i], 6, -198630844); d = ii(d, a, b, c, x[i + 7], 10, 1126891415)
            c = ii(c, d, a, b, x[i + 14], 15, -1416354905); b = ii(b, c, d, a, x[i + 5], 21, -57434055)
            a = ii(a, b, c, d, x[i + 12], 6, 1700485571); d = ii(d, a, b, c, x[i + 3], 10, -1894986606)
            c = ii(c, d, a, b, x[i + 10], 15, -1051523); b = ii(b, c, d, a, x[i + 1], 21, -2054922799)
            a = ii(a, b, c, d, x[i + 8], 6, 1873313359); d = ii(d, a, b, c, x[i + 15], 10, -30611744)
            c = ii(c, d, a, b, x[i + 6], 15, -1560198380); b = ii(b, c, d, a, x[i + 13], 21, 1309151649)
            a = ii(a, b, c, d, x[i + 4], 6, -145523070); d = ii(d, a, b, c, x[i + 11], 10, -1120210379)
            c = ii(c, d, a, b, x[i + 2], 15, 718787259); b = ii(b, c, d, a, x[i + 9], 21, -343485551)
            a = add(a, oa); b = add(b, ob); c = add(c, oc); d = add(d, od)
        }
        return [a, b, c, d].map(v => {
            let s = ''
            for (let j = 0; j < 4; j++) s += ((v >> (j * 8)) & 0xff).toString(16).padStart(2, '0')
            return s
        }).join('')
    }
})()


// ===== src/base.js =====
// ---- 基础：日志、存储、配置 ----
// __BU_DEV__ / __BU_VERSION__ 由构建脚本注入

const TAG = '[bili-unlock]'
const SECRET_RE = /(access_key|access_token|refresh_token|SESSDATA|bili_jct|csrf|sign)=[^&\s"']+/gi
const redact = s => String(s).replace(SECRET_RE, '$1=***')

const debugLines = []
let debugBox = null
function renderDebug() {
    // 诊断小窗默认关闭；需要时在控制台执行 localStorage.bu_debug_box = 'true' 再刷新
    if (!__BU_DEV__ || window.top !== window || store.get('debug_box', false) !== true) return
    if (!document.body) return void setTimeout(renderDebug, 200)
    if (!debugBox) {
        debugBox = document.createElement('pre')
        debugBox.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:2147483647;max-width:46vw;max-height:40vh;overflow:hidden;margin:0;padding:6px 8px;background:rgba(0,0,0,.82);color:#7CFC9A;font:11px/1.35 Menlo,monospace;white-space:pre-wrap;word-break:break-all;border-radius:6px;pointer-events:none'
        document.body.appendChild(debugBox)
    }
    debugBox.textContent = `[bili-unlock ${__BU_VERSION__} dev]\n` + debugLines.slice(-20).join('\n')
}
function beacon(line) {
    if (!__BU_DEV__) return
    try { new Image().src = 'http://127.0.0.1:17865/beacon?' + encodeURIComponent(line.slice(0, 600)) } catch (_) { }
}
function log(...args) {
    const line = redact(args.map(a => typeof a === 'string' ? a : (() => { try { return JSON.stringify(a) } catch (_) { return String(a) } })()).join(' '))
    console.log(TAG, line)
    if (__BU_DEV__) { debugLines.push(line.slice(0, 300)); beacon(line); renderDebug() }
}

const store = {
    get(k, d) { try { const v = localStorage.getItem('bu_' + k); return v == null ? d : JSON.parse(v) } catch (_) { return d } },
    set(k, v) { try { localStorage.setItem('bu_' + k, JSON.stringify(v)) } catch (_) { } },
    del(k) { try { localStorage.removeItem('bu_' + k) } catch (_) { } },
}

const DEFAULT_SERVERS = ['https://bili.nepnep.moe']
const config = {
    get servers() {
        const s = store.get('servers', null)
        return Array.isArray(s) && s.length ? s : DEFAULT_SERVERS
    },
    set servers(v) { store.set('servers', v) },
}

function getCookie(name) {
    const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'))
    return m ? decodeURIComponent(m[1]) : ''
}

async function fetchJSON(url, opts = {}) {
    const res = await fetch(url, opts)
    const text = await res.text()
    try { return JSON.parse(text) } catch (_) { throw new Error(`非 JSON 响应 (${res.status}): ${text.slice(0, 120)}`) }
}

function signParams(params, appsec) {
    const q = Object.keys(params).sort().map(k => k + '=' + encodeURIComponent(params[k])).join('&')
    return q + '&sign=' + md5(q + appsec)
}


// ===== src/auth.js =====
// ---- 授权：用当前已登录的 B站 账号，走 TV 扫码登录接口自己确认，拿到 access_key ----
// 令牌只保存在本浏览器的 localStorage（bilibili.com 域），只在请求代理服务器时带上。

const TV_APPKEY = '27eb53fc9058f8c3'
const TV_APPSEC = 'c2ed53a74eeefe3cf99fbd01d8c9c375'
const PASSPORT = 'https://passport.bilibili.com/x/passport-tv-login'

const auth = {
    get token() {
        const t = store.get('auth', null)
        if (!t || !t.access_key) return null
        if (t.expires_at && Date.now() > t.expires_at) return null
        return t
    },
    get accessKey() { return this.token ? this.token.access_key : '' },
    clear() { store.del('auth'); store.del('authorized_once') },

    async login() {
        if (!getCookie('DedeUserID')) throw new Error('请先登录 B站')
        const ts = () => String(Math.floor(Date.now() / 1000))

        const r1 = await fetchJSON(`${PASSPORT}/qrcode/auth_code?` + signParams({ appkey: TV_APPKEY, local_id: '0', ts: ts() }, TV_APPSEC), { method: 'POST' })
        if (r1.code !== 0 || !r1.data || !r1.data.auth_code) throw new Error('获取授权码失败: ' + (r1.message || r1.code))
        const authCode = r1.data.auth_code
        log('auth: got auth_code')

        const confirmQuery = ['auth_code=' + encodeURIComponent(authCode), 'build=7082000', 'csrf=' + encodeURIComponent(getCookie('bili_jct'))].join('&')
        const r2 = await fetchJSON(`${PASSPORT}/h5/qrcode/confirm?` + confirmQuery, {
            method: 'POST', credentials: 'include',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        })
        if (r2.code !== 0) throw new Error('确认授权失败: ' + (r2.message || r2.code))
        log('auth: confirmed')

        let r3
        for (let i = 0; i < 5; i++) {
            r3 = await fetchJSON(`${PASSPORT}/qrcode/poll?` + signParams({ appkey: TV_APPKEY, auth_code: authCode, local_id: '0', ts: ts() }, TV_APPSEC), { method: 'POST' })
            if (r3.code === 0 && r3.data) break
            await new Promise(r => setTimeout(r, 1000))
        }
        if (!r3 || r3.code !== 0 || !r3.data) throw new Error('获取令牌失败: ' + (r3 && (r3.message || r3.code)))
        const info = r3.data.token_info || r3.data
        const token = {
            access_key: info.access_token,
            refresh_token: info.refresh_token,
            expires_at: Date.now() + (info.expires_in || 0) * 1000,
            mid: info.mid,
        }
        if (!token.access_key) throw new Error('令牌为空')
        store.set('auth', token)
        store.set('authorized_once', true)
        log('auth: ok, expires', new Date(token.expires_at).toLocaleDateString())
        return token
    },
}


// ===== src/unlock.js =====
// ---- 识别被地区限制的剧集，向代理要播放地址，改写成可播放的 playview ----

// d：playview 接口返回的 data，或页面内嵌数据里的 result
const isAreaBlocked = d => !!d && (d.plugins || []).some(p => p && p.name === 'AreaLimitPanel' && p.config && p.config.is_block)

// drmTechType：播放器按浏览器能力选的 DRM（1 FairPlay、2 Widevine、3 BiliDRM），原样转给代理；许可证由播放器自己请求
const playInfo = (d, drmTechType) => ({
    epId: d.supplement.ogv_episode_info.episode_id,
    cid: d.arc.cid,
    aid: d.arc.aid,
    isDrm: !!d.arc.is_drm,
    drmTechType,
})

const playurlQuery = info => ({
    avid: info.aid, cid: info.cid, ep_id: info.epId, qn: 127, fnver: 0, fnval: 4048, fourk: 1,
    ...(info.drmTechType && { drm_tech_type: info.drmTechType }),
})

// 代理给的是 /pgc/player/web/playurl 的 result，和 playview 的 video_info 同构
const unlockedPlayview = (d, result) => ({
    ...d,
    play_video_type: result.is_preview ? 'preview' : 'whole',
    plugins: d.plugins.filter(p => p.name !== 'AreaLimitPanel'),
    video_info: { ...d.video_info, ...result },
})

// 从页面的番剧信息里推断地区，决定先用哪个 area 参数
function guessAreas() {
    let names = ''
    try {
        const qs = window.__NEXT_DATA__.props.pageProps.dehydratedState.queries
        for (const q of qs) {
            const d = q && q.state && q.state.data
            if (d && d.areas) { names = d.areas.map(a => a.name).join(','); break }
        }
    } catch (_) { }
    const title = document.title
    if (/台湾|臺灣/.test(names + title)) return ['tw', 'hk', 'cn']
    if (/香港|港澳/.test(names + title)) return ['hk', 'tw', 'cn']
    if (/东南亚|泰国/.test(names + title)) return ['th', 'cn', 'hk']
    return ['cn', 'hk', 'tw']
}

const AREA_NAME = { cn: '大陆', hk: '香港', tw: '台湾', th: '东南亚' }

// 代理/B站 常见错误码 → 人话
function explainCode(code, message) {
    const m = {
        '-101': '未授权或授权已过期',
        '401': '未授权或授权已过期',
        '-10403': '该地区的服务器也看不了',
        '-404': '服务器不支持这个接口，或地址填错了',
        '-403': '没有权限（会员内容需要大会员，付费内容需要已购买）',
        '-412': '请求被拦截，稍后再试',
        '6002003': '该内容需要大会员',
        '-3': '服务器校验失败',
    }[String(code)]
    return m ? `${m}（${code}${message ? ' ' + message : ''}）` : `${code} ${message || ''}`.trim()
}

// 代理（如 BiliRoaming-Rust-Server）必须有 ep_id
function playurlUrl(server, query, area) {
    const q = new URLSearchParams(query)
    q.set('area', area)
    if (auth.accessKey) q.set('access_key', auth.accessKey)
    return `${server.replace(/\/+$/, '')}/pgc/player/web/playurl?${q}`
}

async function requestPlayurl(query) {
    const errors = []
    let needAuth = !auth.accessKey
    for (const server of config.servers) {
        for (const area of guessAreas()) {
            try {
                const j = await fetchJSON(playurlUrl(server, query, area), { credentials: 'omit' })
                const result = j.result || j.data
                log('playurl', server, area, 'code=' + j.code, j.message || '', result && result.dash ? 'dash' : (result && result.durl ? 'durl' : ''))
                if (j.code === 0 && result && (result.dash || result.durl)) return { result, server, area }
                errors.push(`${server} · ${AREA_NAME[area] || area}：${explainCode(j.code, j.message)}`)
                if (j.code === -101 || j.code === 401) { needAuth = true; break } // 未授权，换地区也没用
                if (j.code === -404 || j.code === -3) break                       // 这台服务器不行，换下一台
            } catch (e) {
                log('playurl error', server, area, e.message)
                errors.push(`${server}：连不上（${e.message}）`)
                break
            }
        }
    }
    const err = new Error(errors.join('\n') || '没有可用的代理服务器')
    err.needAuth = needAuth
    throw err
}

// 设置面板里的“测试”：只测当前视频在这台服务器上能不能拿到地址
async function probeServer(server, query) {
    const t0 = performance.now()
    for (const area of guessAreas()) {
        try {
            const j = await fetchJSON(playurlUrl(server, query, area), { credentials: 'omit' })
            const ms = Math.round(performance.now() - t0)
            const r = j.result || j.data
            if (j.code === 0 && r && (r.dash || r.durl)) return { ok: true, text: `可用 · ${AREA_NAME[area]} · ${ms}ms` }
            if (j.code === -101 || j.code === 401 || j.code === -404) return { ok: false, text: explainCode(j.code).split('（')[0], title: explainCode(j.code, j.message) }
        } catch (e) {
            return { ok: false, text: '连不上', title: e.message }
        }
    }
    return { ok: false, text: '各地区都不行' }
}

// 选集接口把被地区限制的剧集角标换成灰色的“受限”，原来的角标文字（如“会员”）还在 badge 里。
// 顺便记下 cid → ep_id：其它脚本请求旧版 playurl 时只带 cid
function scanEpisodes(v, epByCid) {
    if (Array.isArray(v)) v.forEach(x => scanEpisodes(x, epByCid))
    else if (v && typeof v === 'object') {
        if (v.badge_info && v.badge_info.text === '受限') v.badge_info = { bg_color: '#FB7299', bg_color_night: '#D44E7D', text: v.badge || '' }
        if (v.ep_id && v.cid) epByCid.set(String(v.cid), v.ep_id)
        for (const x of Object.values(v)) scanEpisodes(x, epByCid)
    }
    return v
}


// ===== src/hook.js =====
// ---- 接入 B站 页面：让原生播放器请求 playview，并改写匹配的接口返回 ----
// 番剧页的内联脚本用内嵌的 __PLAYURL_HYDRATE_DATA__ 建播放器；没有 result 时，页面在 React 里自己建播放器、
// 请求 /ogv/player/playview（页内切集也走这条路）。被地区限制时让页面走后一条路，再改写 playview 的返回。

// 页面对 window[name] 的赋值交给 fn(v, late)；脚本注入晚于赋值时（如浏览器恢复标签页），直接处理已有的值
function onAssign(name, fn) {
    if (window[name] !== undefined) return fn(window[name], true)
    let value
    Object.defineProperty(window, name, {
        configurable: true,
        enumerable: true,
        get: () => value,
        set(v) { value = v; fn(v, false) },
    })
}

// 注入晚了，内联脚本已经按被限制的数据建好播放器，只能刷新；每页只刷一次，避免循环
const LATE_KEY = 'bu_late_reload'
function reloadOnce() {
    if (sessionStorage.getItem(LATE_KEY) === location.href) return log('injected late again, not reloading')
    sessionStorage.setItem(LATE_KEY, location.href)
    log('injected late, reloading')
    location.reload()
}

// routes：[[正则, async (body, url) => 替换后的 body，或空值保留原样]]
function installHooks(routes) {
    // 只在内联脚本执行期间藏起被限制的 result；随后放回，React 注水时和服务端渲染一致
    onAssign('__PLAYURL_HYDRATE_DATA__', (v, late) => {
        const r = v && v.result
        if (!isAreaBlocked(r)) return
        if (late) return reloadOnce()
        sessionStorage.removeItem(LATE_KEY)
        delete v.result
        queueMicrotask(() => { v.result = r })
        log('deferred blocked SSR playurl')
    })

    // 页面自己建播放器时把内嵌数据当 prefetch 传入；去掉被限制的，播放器才会请求 playview
    onAssign('nano', nano => {
        const create = nano.createPlayer
        nano.createPlayer = function (config) {
            if (config.prefetch && isAreaBlocked(config.prefetch.playUrl.result)) delete config.prefetch
            return create.apply(this, arguments)
        }
    })

    const route = url => routes.find(([re]) => re.test(url))
    const pageFetch = window.fetch
    window.fetch = async function (input) {
        const res = await pageFetch.apply(this, arguments)
        const url = String(input.url || input)
        const r = res.ok && route(url)
        if (!r) return res
        const body = await r[1](await res.clone().json(), url)
        return body ? new Response(JSON.stringify(body), { status: res.status, statusText: res.statusText, headers: res.headers }) : res
    }

    // 页面用 fetch；其它脚本（如 Bilibili-Evolved 的下载）用 XHR：匹配的 XHR 改由上面的 fetch 发出，再把结果交回
    const { open, send } = XMLHttpRequest.prototype
    const xhrUrls = new WeakMap()
    XMLHttpRequest.prototype.open = function (method, url) {
        xhrUrls.set(this, String(url))
        return open.apply(this, arguments)
    }
    XMLHttpRequest.prototype.send = function () {
        const url = xhrUrls.get(this)
        if (!route(url)) return send.apply(this, arguments)
        const done = (...types) => types.forEach(t => this.dispatchEvent(new Event(t)))
        window.fetch(url, { credentials: this.withCredentials ? 'include' : 'same-origin' }).then(async res => {
            const text = await res.text()
            Object.defineProperties(this, {
                readyState: { value: 4 },
                status: { value: res.status },
                statusText: { value: res.statusText },
                responseURL: { value: url },
                responseText: { value: text },
                response: { value: this.responseType === 'json' ? JSON.parse(text) : text },
            })
            done('readystatechange', 'load', 'loadend')
        }, () => done('error', 'loadend'))
    }
}


// ===== src/ui.js =====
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


// ===== src/settings.js =====
// ---- 设置面板 ----

function openSettings(layer, { onChange } = {}) {
    layer.querySelector('.bu-modal')?.remove()
    const changed = { servers: false, auth: false }
    const close = () => {
        modal.remove()
        layer.focus()
        if (onChange && (changed.servers || changed.auth)) onChange(changed)
    }
    const modal = el('div', { class: 'bu-modal', on: { click: (e) => { if (e.target === modal) close() } } })
    const sheet = el('div', { class: 'bu-sheet', role: 'dialog', 'aria-label': 'bili-unlock 设置' })
    modal.appendChild(sheet)

    sheet.appendChild(el('div', { class: 'bu-head' }, [
        iconEl('gear'),
        el('h4', { text: 'bili-unlock 设置' }),
        el('button', { class: 'bu-iconbtn', title: '关闭 (Esc)', html: ICON.close, on: { click: close } }),
    ]))

    // 授权
    const authSec = el('div', { class: 'bu-sec' })
    const renderAuth = () => {
        const t = auth.token
        authSec.replaceChildren(
            el('h5', { text: '账号授权' }),
            el('div', { class: 'bu-row' }, [
                el('div', { class: 'bu-grow' }, [
                    t ? `已授权 · 有效期至 ${new Date(t.expires_at).toLocaleDateString()}` : '未授权',
                    el('span', { class: 'bu-hint', text: '令牌只保存在本浏览器，只发给你设置的代理服务器。' }),
                ]),
                el('button', {
                    class: 'bu-btn sm', text: t ? '重新授权' : '授权', on: {
                        click: async (e) => {
                            e.target.disabled = true; e.target.textContent = '授权中…'
                            try { await auth.login(); changed.auth = true } catch (err) { alert('授权失败：' + redact(err.message)) }
                            renderAuth()
                        }
                    }
                }),
                t ? el('button', { class: 'bu-btn sm danger', text: '退出', on: { click: () => { auth.clear(); changed.auth = true; renderAuth() } } }) : null,
            ]),
        )
    }
    renderAuth()
    sheet.appendChild(authSec)

    // 代理服务器
    const srvSec = el('div', { class: 'bu-sec' })
    const status = {}
    const renderServers = () => {
        const list = config.servers
        const input = el('input', { class: 'bu-input', placeholder: 'https://example.com', spellcheck: 'false' })
        const add = () => {
            const v = input.value.trim().replace(/\/+$/, '')
            if (!/^https?:\/\/[^/\s]+$/.test(v)) { input.focus(); input.style.boxShadow = 'inset 0 0 0 1px #ff6b6b'; return }
            if (!list.includes(v)) { config.servers = list.concat(v); changed.servers = true }
            renderServers()
        }
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); e.stopPropagation() })
        const move = (i, d) => { const l = list.slice(); const [x] = l.splice(i, 1); l.splice(i + d, 0, x); config.servers = l; changed.servers = true; renderServers() }
        srvSec.replaceChildren(
            el('h5', { text: '代理服务器（按顺序尝试）' }),
            ...list.map((s, i) => el('div', { class: 'bu-srv' }, [
                el('code', { text: s, title: s }),
                status[s] ? el('span', { class: 'bu-pill ' + (status[s].ok ? 'ok' : 'bad'), text: status[s].text, title: status[s].title || '' }) : null,
                el('button', { class: 'bu-iconbtn', title: '上移', html: ICON.up, disabled: i === 0, on: { click: () => move(i, -1) } }),
                el('button', { class: 'bu-iconbtn', title: '下移', html: ICON.down, disabled: i === list.length - 1, on: { click: () => move(i, 1) } }),
                el('button', {
                    class: 'bu-iconbtn', title: '删除', html: ICON.close, on: {
                        click: () => { config.servers = list.filter(x => x !== s); changed.servers = true; renderServers() }
                    }
                }),
            ])),
            el('div', { class: 'bu-row' }, [input, el('button', { class: 'bu-btn sm', text: '添加', on: { click: add } })]),
            el('div', { class: 'bu-row' }, [
                el('button', {
                    class: 'bu-btn sm ghost', text: '测试当前视频', on: {
                        click: async (e) => {
                            e.target.disabled = true; e.target.textContent = '测试中…'
                            for (const s of config.servers) { status[s] = { text: '…' }; renderServers(); status[s] = await probeServer(s, playurlQuery(lastInfo)) }
                            renderServers()
                        }
                    }
                }),
                el('button', { class: 'bu-btn sm ghost', text: '恢复默认', on: { click: () => { config.servers = DEFAULT_SERVERS; changed.servers = true; renderServers() } } }),
            ]),
            el('span', { class: 'bu-hint', style: 'margin-top:8px', html: '兼容 <a href="https://github.com/yujincheng08/BiliRoaming/wiki/%E5%85%AC%E5%85%B1%E8%A7%A3%E6%9E%90%E6%9C%8D%E5%8A%A1%E5%99%A8" target="_blank" rel="noopener" style="color:#7cc8ff">哔哩漫游公共解析服务器</a>。代理能看到你的授权令牌，只用信任的服务器。' }),
        )
    }
    renderServers()
    sheet.appendChild(srvSec)

    sheet.appendChild(el('div', { class: 'bu-sec' }, [
        el('div', { class: 'bu-row' }, [
            el('div', { class: 'bu-grow' }, [`bili-unlock ${__BU_VERSION__}`, el('span', { class: 'bu-hint', text: 'MIT 开源 · 遇到问题欢迎反馈' })]),
            el('a', { class: 'bu-btn sm ghost', href: 'https://github.com/LucasYanzy/bili-unlock', target: '_blank', rel: 'noopener', text: 'GitHub ★' }),
            el('a', { class: 'bu-btn sm ghost', href: 'https://github.com/LucasYanzy/bili-unlock/issues/new', target: '_blank', rel: 'noopener', text: '反馈' }),
        ]),
    ]))

    modal.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); e.stopPropagation() })
    layer.appendChild(modal)
    sheet.tabIndex = -1
    sheet.focus()
}


// ===== src/main.js =====
// ---- 入口：解锁流程和提示卡片 ----

let lastInfo = null // 最近一次被限制的剧集，设置面板里“测试当前视频”用
const epByCid = new Map() // 见 scanEpisodes

const reload = () => location.reload()
const settingsAction = layer => () => openSettings(layer, { onChange: reload })
const clearCard = () => document.querySelector('.bu-layer')?.remove()

function loginCard() {
    const layer = createLayer()
    showCard(layer, {
        title: '需要先登录 B站',
        text: '解锁会用你的账号向代理请求播放地址。\n登录后刷新本页即可。',
        buttons: [
            { label: '去登录', onClick: () => { location.href = 'https://passport.bilibili.com/login?gourl=' + encodeURIComponent(location.href) } },
            { label: '设置', kind: 'ghost', onClick: settingsAction(layer) },
        ],
    })
}

function authCard() {
    const layer = createLayer()
    showCard(layer, {
        icon: 'globe',
        title: '这部内容在你所在的地区不可播放',
        text: 'bili-unlock 可以通过代理服务器帮你播放。\n\n第一次使用需要授权一次：用当前登录的账号生成令牌，只保存在本浏览器，只发给代理服务器。',
        buttons: [
            { label: '授权并播放', onClick: () => doAuth(layer) },
            { label: '设置', kind: 'ghost', onClick: settingsAction(layer) },
        ],
    })
}

function errorCard(e) {
    const layer = createLayer()
    showCard(layer, {
        icon: 'globe',
        title: '解锁失败',
        text: e.needAuth ? '代理说没有授权。可以重新授权试试。' : '代理服务器没有返回可用的播放地址。可以换一个代理再试。',
        error: redact(e.message),
        buttons: [
            { label: '重试', onClick: reload },
            e.needAuth ? { label: '重新授权', kind: 'ghost', onClick: () => doAuth(layer) } : null,
            { label: '更换代理', kind: 'ghost', onClick: settingsAction(layer) },
        ].filter(Boolean),
    })
}

async function doAuth(layer) {
    showCard(layer, { title: '正在授权…', text: '使用当前登录的账号生成令牌', loading: true })
    try {
        await auth.login()
        reload()
    } catch (e) {
        log('auth failed', e.message)
        showCard(layer, {
            title: '授权失败', error: redact(e.message),
            buttons: [{ label: '再试一次', onClick: () => doAuth(layer) }, { label: '设置', kind: 'ghost', onClick: settingsAction(layer) }],
        })
    }
}

// 代理给的播放地址；没有可用授权时为 null
async function unlock(query) {
    if (!auth.accessKey && store.get('authorized_once', false)) {
        // 授权过期且以前授权过：静默续期
        try { await auth.login() } catch (e) { log('silent re-auth failed', e.message) }
    }
    if (!auth.accessKey) return null
    try {
        return await requestPlayurl(query)
    } catch (e) {
        if (!e.needAuth) throw e
        try { await auth.login() } catch (e2) { log('re-auth failed', e2.message); throw e }
        return requestPlayurl(query)
    }
}

async function onPlayview(body, url) {
    const d = body.code === 0 && body.data
    if (!isAreaBlocked(d)) return clearCard()
    const info = lastInfo = playInfo(d, new URL(url, location.href).searchParams.get('drm_tech_type'))
    log('blocked', JSON.stringify(info), 'auth=' + (auth.accessKey ? 1 : 0))
    if (!getCookie('DedeUserID')) return loginCard()
    let got
    try {
        got = await unlock(playurlQuery(info))
    } catch (e) {
        log('unlock failed', e.message)
        return errorCard(e)
    }
    if (!got) return authCard()
    clearCard()
    log('unlocked', got.server, got.area)
    const unlocked = { ...body, data: unlockedPlayview(d, got.result) }
    window.__playinfo__ = unlocked // 加速脚本（如线程撕裂者）从这里读播放地址
    return unlocked
}

// 其它脚本（如 Bilibili-Evolved 的下载）直接请求旧版 playurl
async function onPlayurl(body, url) {
    if (body.code !== -10403) return
    const query = Object.fromEntries(new URL(url, location.href).searchParams)
    query.ep_id = query.ep_id || epByCid.get(query.cid)
    if (!query.ep_id) return log('playurl: no ep_id for cid', query.cid)
    try {
        const got = await unlock(query)
        if (got) return { code: 0, message: 'success', result: got.result }
    } catch (e) {
        log('playurl unlock failed', e.message)
    }
}

if (window.top === window) {
    log('loaded', __BU_VERSION__, location.pathname)
    installHooks([
        [/\/\/api\.bilibili\.com\/ogv\/player\/playview\?/, onPlayview],
        [/\/\/api\.bilibili\.com\/pgc\/player\/web\/playurl\?/, onPlayurl],
        [/\/\/api\.bilibili\.com\/pgc\/view\/web\/ep\/page\?/, body => scanEpisodes(body, epByCid)],
    ])
}

})();
