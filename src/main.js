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

async function onPlayview(body) {
    const d = body.code === 0 && body.data
    if (!isAreaBlocked(d)) return clearCard()
    const info = lastInfo = playInfo(d)
    log('blocked', JSON.stringify(info), 'auth=' + (auth.accessKey ? 1 : 0))
    if (info.isDrm) return showCard(createLayer(), { title: '这部内容使用了 DRM 加密', text: 'bili-unlock 无法播放加密内容。' })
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
