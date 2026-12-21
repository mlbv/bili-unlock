<div align="center">

# bili-unlock

**在海外看 B站 番剧和影视：解除地区限制，直接用 B站 自己的播放器播放。**

[![version](https://img.shields.io/github/v/release/LucasYanzy/bili-unlock?label=version&color=00aeec)](https://github.com/LucasYanzy/bili-unlock/releases)
[![license](https://img.shields.io/github/license/LucasYanzy/bili-unlock?color=fb7299)](./LICENSE)
[![stars](https://img.shields.io/github/stars/LucasYanzy/bili-unlock?style=flat&color=ffb800)](https://github.com/LucasYanzy/bili-unlock/stargazers)
![Safari](https://img.shields.io/badge/Safari-Userscripts-0fb5ee?logo=safari&logoColor=white)
![Chrome](https://img.shields.io/badge/Chrome%20%2F%20Edge%20%2F%20Firefox-Tampermonkey-4285F4?logo=googlechrome&logoColor=white)

[安装](#-安装) · [使用](#-使用) · [常见问题](#-常见问题) · [English](./README.en.md)

<img src="docs/unlock-card.png" alt="第一次遇到地区限制时，原播放器位置出现的解锁面板" width="820">

</div>

> 人在海外，打开番剧却只看到“根据版权方要求，您所在的地区无法观看本片”？
> 装上 bili-unlock，点一次「授权并播放」，B站 自己的播放器就能直接开播。

## ✨ 特性

- 🔓 **解除地区限制**：被限制的番剧、电影、纪录片，通过兼容 [哔哩漫游](https://github.com/yujincheng08/BiliRoaming) 协议的代理服务器取得播放地址，大陆、港、台区自动依次尝试。
- 🎬 **原生播放器**：解锁后在 B站 自己的播放器里播放，画质、倍速、弹幕、全屏、快捷键都和平时一样；页内切换剧集也会自动解锁，选集里不再显示“受限”。
- 📥 **兼容下载脚本**：Bilibili-Evolved 等脚本的视频下载也能拿到解锁后的地址。
- ⚡ **兼容加速脚本**：解锁后的视频走的就是 B站 播放器，海外卡顿可以搭配 [Bilibili 线程撕裂者](https://github.com/MrTangLuyao/Bilibili-thread-ripper)。
- 🧭 **适配 2026 新版番剧页**：只改写页面自己的播放数据请求，不替换播放器，也不改动页面渲染。
- 🔐 **授权不碰密码**：沿用你当前的 B站 登录状态，令牌只存在本浏览器；过期后自动静默续期。
- ⚙️ **可视化设置**：代理列表可增删、排序，能一键测试“当前视频在哪台服务器能播”；授权状态一目了然。
- 🧩 **零依赖、单文件**：Safari（Userscripts）、Chrome / Edge / Firefox（Tampermonkey、Violentmonkey）都能用。

## 📦 安装

1. **装一个脚本管理器**
   - **Safari（macOS；iOS 理论可用，尚未测试）**：App Store 安装 [Userscripts](https://apps.apple.com/app/userscripts/id1463298887)，在 Safari 设置 → 扩展里启用，并允许访问 `bilibili.com`。
   - **Chrome / Edge / Firefox**：安装 [Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)。
     新版 Chrome / Edge 还需要在扩展详情里打开「**允许用户脚本**」。
2. **安装脚本**：打开 👉 **[bili-unlock.user.js](https://raw.githubusercontent.com/LucasYanzy/bili-unlock/main/dist/bili-unlock.user.js)**，在弹出的页面点「安装」。
   Safari 用户在打开的页面上点地址栏旁的 Userscripts 图标，再点 Install。
3. 刷新已经打开的 B站 页面。

> 如果你之前装过 **解除B站区域限制**，请先停用它：旧的区域限制脚本和新版页面冲突。

## 🚀 使用

1. 在 B站 登录你的账号。看会员内容时，账号本身需要有大会员；付费内容需要已经购买。
2. 打开一个被地区限制的番剧或影视页面。第一次使用时，播放器位置会出现解锁面板。
3. 点「**授权并播放**」。只需要授权一次，之后打开被限制的页面会直接在 B站 播放器里播放。

只有需要你操作时（登录、授权、解锁失败）才会出现面板，设置也从面板上打开。

## 🔍 工作原理

```mermaid
flowchart LR
    A[打开番剧页] --> B{内嵌播放数据<br/>被地区限制?}
    B -- 否 --> Z[不介入]
    B -- 是 --> C[让页面改为<br/>自己请求 playview]
    C --> D[用 access_key 向代理请求播放地址<br/>大陆 → 港 → 台]
    D --> E[把播放地址填回<br/>playview 的返回]
    E --> F[B站 播放器照常播放]
```

- 2026 版番剧页由服务端渲染：内联脚本用内嵌的 `__PLAYURL_HYDRATE_DATA__` 创建播放器，被限制时这份数据带着 `AreaLimitPanel`，没有播放地址。没有可用的内嵌数据时，页面会自己创建播放器并请求 `/ogv/player/playview`，页内切换剧集也走这条路。
- bili-unlock 让被限制的页面走后一条路，再把 playview 的返回换成代理 `/pgc/player/web/playurl`（哔哩漫游协议）给出的播放地址。播放器和加速脚本看到的都是一份正常可播放的数据。
- 选集接口给被限制的剧集换上的“受限”角标会恢复成原来的样子；其它脚本直接请求 `/pgc/player/web/playurl`（如 Bilibili-Evolved 的下载）被拒时，同样改由代理回答。

## 🔐 授权与隐私（请先读）

- 授权时，脚本借用你当前的 B站 登录状态，调用 B站 TV 端扫码登录接口自己完成确认，得到一个 `access_key`。**全程不需要、也不会接触你的密码。**
- `access_key` 只保存在你浏览器的 `localStorage`（bilibili.com 域），只在向**你设置的代理服务器**请求播放地址时发送。
- ⚠️ **代理服务器能看到这个令牌**，相当于能以你的身份调用 B站 的部分接口。请只用你信任的服务器，或者[自己搭一个](https://github.com/yujincheng08/BiliRoaming/wiki/%E8%87%AA%E5%BB%BA%E8%A7%A3%E6%9E%90%E6%9C%8D%E5%8A%A1%E5%99%A8)；介意的话可以用小号授权。
- 想撤销授权：在设置里点「退出」，再到 B站「账号安全 → 登录设备」里移除对应设备。
- 脚本本身不收集任何数据，不发任何统计。

## 🌐 代理服务器

默认使用社区公共解析服务器 `https://bili.nepnep.moe`。在设置里可以添加多台，按顺序尝试，并可以一键测试当前视频在每台服务器上能不能播。

可用的公共服务器见哔哩漫游 wiki：[公共解析服务器](https://github.com/yujincheng08/BiliRoaming/wiki/%E5%85%AC%E5%85%B1%E8%A7%A3%E6%9E%90%E6%9C%8D%E5%8A%A1%E5%99%A8)。公共服务器随时可能失效或变更规则，本项目与它们没有任何关系。

## ❓ 常见问题

<details>
<summary><b>页面还是显示地区限制？</b></summary>

- 确认脚本管理器已启用，并允许访问 bilibili.com。Chrome / Edge 需要打开「允许用户脚本」。
- 停用旧的「解除B站区域限制」脚本后再刷新页面。
</details>

<details>
<summary><b>提示“未授权或授权已过期”？</b></summary>

点「重新授权」。授权前需要先在 B站 登录。
</details>

<details>
<summary><b>提示“该内容需要大会员”或只能看几分钟？</b></summary>

代理是用你授权的账号去请求的：会员内容需要这个账号本身有大会员，付费内容需要已经购买。
</details>

<details>
<summary><b>“该地区的服务器也看不了”？</b></summary>

当前代理没有对应地区的线路。在设置里添加其他服务器，用「测试当前视频」找一台能用的。
</details>

<details>
<summary><b>播放卡顿？</b></summary>

代理只负责给出播放地址，视频本身是从 B站 CDN 直接下载的。海外卡顿可以装 [Bilibili 线程撕裂者](https://github.com/MrTangLuyao/Bilibili-thread-ripper)，它接管 B站 播放器的下载，解锁后的视频同样有效。
</details>

<details>
<summary><b>会不会封号？</b></summary>

脚本只调用 B站 官方接口和你设置的代理，行为和哔哩漫游一致。但任何第三方工具都有风险，介意的话请用小号。
</details>

## 🗺️ 路线图

- [ ] 字幕（含东南亚区）
- [ ] 发布到 Greasy Fork

欢迎提 [Issue](https://github.com/LucasYanzy/bili-unlock/issues) 和 PR。如果这个项目帮到了你，点个 ⭐ 是对作者最大的鼓励。

## 🛠️ 开发

```sh
npm run build   # 生成 dist/bili-unlock.user.js
npm test        # 单元测试（零依赖）
```

源码在 `src/`：`unlock.js` 负责识别和取地址，`hook.js` 接入 B站 原生播放器，`auth.js` 负责授权，`ui.js`、`settings.js` 是界面，`main.js` 负责解锁流程。`scripts/build.mjs` 把它们拼成一个用户脚本。

## 🙏 致谢

- [yujincheng08/BiliRoaming](https://github.com/yujincheng08/BiliRoaming)：解析服务器协议和公共服务器生态。
- [ipcjs/bilibili-helper](https://github.com/ipcjs/oh-my-userscripts)（解除B站区域限制）：授权流程参考。

## ⚖️ 声明

本项目以 [MIT](./LICENSE) 许可开源，仅供学习交流。请遵守你所在地的法律法规和 B站 用户协议，支持正版。
