<div align="center">

# bili-unlock

**Watch region-locked Bilibili anime and films from abroad, in Bilibili's own player. One userscript.**

[![version](https://img.shields.io/github/v/release/LucasYanzy/bili-unlock?label=version&color=00aeec)](https://github.com/LucasYanzy/bili-unlock/releases)
[![license](https://img.shields.io/github/license/LucasYanzy/bili-unlock?color=fb7299)](./LICENSE)
[![stars](https://img.shields.io/github/stars/LucasYanzy/bili-unlock?style=flat&color=ffb800)](https://github.com/LucasYanzy/bili-unlock/stargazers)

[中文](./README.md)

<img src="docs/unlock-card.png" alt="The unlock panel shown in place of the player the first time a show is region-locked" width="820">

</div>

> Opened a Bilibili show abroad and got *"Sorry, this content is not available in your region"*?
> Install bili-unlock, click **Authorize & Play** once, and Bilibili's own player just plays it.

## Features

- 🔓 **Region unlock** for bangumi, movies and documentaries, via proxies speaking the [BiliRoaming](https://github.com/yujincheng08/BiliRoaming) protocol. Mainland / HK / TW areas are tried automatically.
- 🎬 **Native player**: unlocked videos play in Bilibili's own player, with its quality menu, speed, danmaku, fullscreen and shortcuts; switching episodes on the page unlocks them too, and the episode list drops its "受限" (restricted) badges.
- 📥 **Works with downloaders**: video downloads from scripts such as Bilibili-Evolved get the unlocked streams as well.
- ⚡ **Works with accelerators**: since playback goes through Bilibili's player, [Bilibili Thread Ripper](https://github.com/MrTangLuyao/Bilibili-thread-ripper) can speed up unlocked videos abroad.
- 🧭 **Built for the 2026 bangumi page**: only rewrites the page's own playback-data request; the player and the page rendering stay untouched.
- 🔐 **No password involved**: authorization reuses your current Bilibili session; the token stays in your browser and renews itself silently.
- ⚙️ **Visual settings**: add / reorder proxies, test which proxy can play the current video, see your auth status.
- 🧩 **Single file, zero dependencies**: Safari (Userscripts), Chrome / Edge / Firefox (Tampermonkey, Violentmonkey).

## Install

1. Install a userscript manager:
   - **Safari (macOS)**: [Userscripts](https://apps.apple.com/app/userscripts/id1463298887) from the App Store; enable it and allow `bilibili.com`.
   - **Chrome / Edge / Firefox**: [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/). On recent Chrome / Edge, also turn on **Allow user scripts** in the extension details.
2. Open 👉 **[bili-unlock.user.js](https://raw.githubusercontent.com/LucasYanzy/bili-unlock/main/dist/bili-unlock.user.js)** and click Install.
3. Reload any open Bilibili tab.

> Disable the old **解除B站区域限制** script if you have it; it conflicts with the new page.

## Usage

1. Log in to Bilibili. VIP-only content needs a VIP account; paid content must be purchased.
2. Open a region-locked show. The first time, an unlock panel replaces the "not available" message.
3. Click **授权并播放 (Authorize & Play)**. You only authorize once; after that, region-locked shows play directly in Bilibili's player.

The panel only appears when you need to act (log in, authorize, or after a failed unlock); settings open from it.

## Privacy

- Authorization uses Bilibili's TV QR-login endpoints, confirmed with your existing session, to obtain an `access_key`. **Your password is never needed or touched.**
- The key is stored only in your browser's `localStorage` (bilibili.com) and sent only to **the proxies you configure**.
- ⚠️ **A proxy can see that key** and act as you on parts of Bilibili's API. Use proxies you trust, [host your own](https://github.com/yujincheng08/BiliRoaming/wiki/%E8%87%AA%E5%BB%BA%E8%A7%A3%E6%9E%90%E6%9C%8D%E5%8A%A1%E5%99%A8), or authorize with a secondary account.
- The script collects nothing and sends no analytics.

## Proxies

Default: the community server `https://bili.nepnep.moe`. Add more in Settings; they're tried in order. See the BiliRoaming wiki for [public servers](https://github.com/yujincheng08/BiliRoaming/wiki/%E5%85%AC%E5%85%B1%E8%A7%A3%E6%9E%90%E6%9C%8D%E5%8A%A1%E5%99%A8). Public servers may change or disappear; this project is not affiliated with them.

## Credits

[BiliRoaming](https://github.com/yujincheng08/BiliRoaming) · [ipcjs/bilibili-helper](https://github.com/ipcjs/oh-my-userscripts)

## License

[MIT](./LICENSE). For learning and personal use; respect local laws and Bilibili's terms, and support official releases.
