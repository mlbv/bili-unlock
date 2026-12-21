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
