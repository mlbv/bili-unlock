import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const load = (files, exportsExpr, globals = {}) => {
    const src = files.map(f => readFileSync(new URL('../' + f, import.meta.url), 'utf8')).join('\n')
    const names = Object.keys(globals)
    return new Function('__BU_DEV__', '__BU_VERSION__', ...names, src + `\nreturn ${exportsExpr}`)(false, 'test', ...names.map(n => globals[n]))
}

test('md5 matches node crypto', () => {
    const md5 = load(['src/md5.js'], 'md5')
    for (const s of ['', 'abc', '中文', 'x'.repeat(55), 'x'.repeat(64), 'y'.repeat(999)]) {
        assert.equal(md5(s), createHash('md5').update(s).digest('hex'))
    }
})

test('signParams sorts keys and appends md5 sign', () => {
    const { signParams, md5 } = load(['src/md5.js', 'src/base.js'], '{ signParams, md5 }', { localStorage: { getItem: () => null } })
    const q = signParams({ ts: '1', appkey: 'k', local_id: '0' }, 'sec')
    assert.equal(q, 'appkey=k&local_id=0&ts=1&sign=' + md5('appkey=k&local_id=0&ts=1sec'))
})

const BASE = ['src/md5.js', 'src/base.js', 'src/auth.js', 'src/unlock.js']
const noStorage = { localStorage: { getItem: () => null } }
const fakeSession = (m = new Map()) => ({ getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) })
const blockedData = () => ({
    play_video_type: 'none',
    arc: { biz_type: 2, aid: 867288412, cid: 1091578122, bvid: 'BV1A54y1F7v6' },
    supplement: { ogv_episode_info: { episode_id: 744327 }, ogv_season_info: { season_id: 44847 } },
    plugins: [{ name: 'AreaLimitPanel', config: { is_block: true } }, { name: 'Other', config: {} }],
    video_info: { clip_info_list: [] },
})

test('blocked playview is rewritten with the proxy stream', () => {
    const { isAreaBlocked, playInfo, unlockedPlayview } = load(BASE, '{ isAreaBlocked, playInfo, unlockedPlayview }', noStorage)
    const d = blockedData()
    assert.equal(isAreaBlocked(d), true)
    assert.deepEqual(playInfo(d, '3'), { epId: 744327, cid: 1091578122, aid: 867288412, isDrm: false, drmTechType: '3' })
    const u = unlockedPlayview(d, { quality: 80, dash: { video: [], audio: [] }, is_preview: 0 })
    assert.equal(u.play_video_type, 'whole')
    assert.equal(isAreaBlocked(u), false)
    assert.deepEqual(u.plugins.map(p => p.name), ['Other'])
    assert.deepEqual(u.video_info, { clip_info_list: [], quality: 80, dash: { video: [], audio: [] }, is_preview: 0 })
    assert.equal(unlockedPlayview(d, { is_preview: 1 }).play_video_type, 'preview')
})

test('episode badges are restored and cids mapped to episodes', () => {
    const { scanEpisodes, playurlQuery } = load(BASE, '{ scanEpisodes, playurlQuery }', noStorage)
    const grey = { bg_color: '#999999', bg_color_night: '#727272', text: '受限' }
    const body = { code: 0, result: { sections: [{ pages: [{ episodes: [
        { ep_id: 11, cid: 101, badge: '', badge_info: { ...grey } },
        { ep_id: 12, cid: 102, badge: '会员', badge_info: { ...grey } },
        { ep_id: 13, cid: 103, badge: '独家', badge_info: { bg_color: '#00C0FF', bg_color_night: '#0B91BE', text: '独家' } },
    ] }] }] } }
    const epByCid = new Map()
    const eps = scanEpisodes(body, epByCid).result.sections[0].pages[0].episodes
    assert.deepEqual(eps.map(e => e.badge_info.text), ['', '会员', '独家'])
    assert.equal(eps[1].badge_info.bg_color, '#FB7299')
    assert.equal(eps[2].badge_info.bg_color, '#00C0FF')
    assert.deepEqual([...epByCid], [['101', 11], ['102', 12], ['103', 13]])
    assert.deepEqual(playurlQuery({ aid: 1, cid: 2, epId: 3 }), { avid: 1, cid: 2, ep_id: 3, qn: 127, fnver: 0, fnval: 4048, fourk: 1 })
})

test('hooks route blocked pages to playview and rewrite matching fetch and XHR responses', async () => {
    const blocked = { code: 0, message: '0', data: blockedData() }
    const win = { fetch: async () => new Response(JSON.stringify(blocked), { headers: { 'content-type': 'application/json' } }) }
    class FakeXHR extends EventTarget {
        open() {}
        send() { this.sentNatively = true }
    }
    const { installHooks } = load([...BASE, 'src/hook.js'], '{ installHooks }', { window: win, XMLHttpRequest: FakeXHR, sessionStorage: fakeSession(), ...noStorage })
    installHooks([[/\/\/api\.bilibili\.com\/ogv\/player\/playview\?/, async (body, url) => ({ code: 0, data: { aid: body.data.arc.aid, url } })]])

    const hydrate = { code: 0, result: blockedData() }
    win.__PLAYURL_HYDRATE_DATA__ = hydrate
    assert.equal(hydrate.result, undefined, 'hidden from the inline bootstrap')
    await Promise.resolve()
    assert.deepEqual(hydrate.result, blockedData(), 'restored before React hydrates')
    win.__PLAYURL_HYDRATE_DATA__ = { code: 0, result: { plugins: [] } }
    assert.deepEqual(win.__PLAYURL_HYDRATE_DATA__.result, { plugins: [] })

    let config
    win.nano = { createPlayer: c => { config = c; return 'player' } }
    assert.equal(win.nano.createPlayer({ kind: 1, prefetch: { playUrl: hydrate } }), 'player')
    assert.deepEqual(config, { kind: 1 })
    win.nano.createPlayer({ prefetch: { playUrl: { result: { plugins: [] } } } })
    assert.ok(config.prefetch)

    const pvUrl = '//api.bilibili.com/ogv/player/playview?biz_type=ogv&ep_id=744327'
    assert.deepEqual((await (await win.fetch(pvUrl)).json()).data, { aid: 867288412, url: pvUrl })
    assert.deepEqual(await (await win.fetch('https://api.bilibili.com/pgc/view/web/ep/page?ep_id=1')).json(), blocked)

    const xhr = new FakeXHR()
    xhr.responseType = 'json'
    xhr.open('GET', pvUrl)
    const loaded = new Promise(resolve => xhr.addEventListener('load', resolve))
    xhr.send()
    await loaded
    assert.equal(xhr.readyState, 4)
    assert.deepEqual(xhr.response.data, { aid: 867288412, url: pvUrl })
    const other = new FakeXHR()
    other.open('GET', 'https://api.bilibili.com/x/web-interface/nav')
    other.send()
    assert.equal(other.sentNatively, true)
})

test('blocked DRM playview is unlocked with the DRM type the player asked for', async () => {
    const blocked = blockedData()
    blocked.arc.is_drm = true
    const stream = { is_drm: true, drm_tech_type: 3, dash: { video: [{ bilidrm_uri: 'uri' }], audio: [] } }
    const proxied = []
    const win = {
        fetch: async url => {
            if (!url.startsWith('https://bili.nepnep.moe/')) return new Response(JSON.stringify({ code: 0, data: blocked }))
            proxied.push(new URL(url).searchParams.get('drm_tech_type'))
            return new Response(JSON.stringify({ code: 0, result: stream }))
        },
    }
    win.top = win
    load([...BASE, 'src/hook.js', 'src/ui.js', 'src/settings.js', 'src/main.js'], 'null', {
        window: win, fetch: (...args) => win.fetch(...args), XMLHttpRequest: class {}, sessionStorage: fakeSession(),
        localStorage: fakeSession(new Map([['bu_auth', '{"access_key":"key"}']])),
        location: { href: 'https://www.bilibili.com/bangumi/play/ep744327', pathname: '/bangumi/play/ep744327' },
        document: { cookie: 'DedeUserID=1', title: '', querySelector: () => null },
    })

    const playview = async query => (await (await win.fetch('//api.bilibili.com/ogv/player/playview?ep_id=744327' + query)).json()).data
    const d = await playview('&drm_tech_type=3')
    assert.equal(d.play_video_type, 'whole')
    assert.deepEqual(d.video_info, { clip_info_list: [], ...stream })
    await playview('')
    assert.deepEqual(proxied, ['3', null])
})

test('late injection keeps page globals and reloads a blocked page once', async () => {
    const hydrate = { code: 0, result: blockedData() }
    let created, reloads = 0
    const nano = { createPlayer: c => { created = c } }
    const win = { fetch: async () => new Response('{}'), __PLAYURL_HYDRATE_DATA__: hydrate, nano }
    const globals = {
        window: win, XMLHttpRequest: class extends EventTarget {}, ...noStorage,
        location: { href: 'https://www.bilibili.com/bangumi/play/ep1', reload: () => { reloads++ } },
        sessionStorage: fakeSession(),
    }
    const { installHooks } = load([...BASE, 'src/hook.js'], '{ installHooks }', globals)
    installHooks([])
    assert.equal(win.__PLAYURL_HYDRATE_DATA__, hydrate)
    assert.deepEqual(hydrate.result, blockedData())
    assert.equal(win.nano, nano)
    win.nano.createPlayer({ prefetch: { playUrl: hydrate } })
    assert.deepEqual(created, {})
    assert.equal(reloads, 1)

    const again = load([...BASE, 'src/hook.js'], '{ installHooks }', { ...globals, window: { ...win, nano: { createPlayer() {} } } })
    again.installHooks([])
    assert.equal(reloads, 1, 'no reload loop')
})
