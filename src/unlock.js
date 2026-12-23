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
