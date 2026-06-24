# 随手记 Android 项目

这是一个基于 `Capacitor` 打包的安卓记事本应用，网页资源位于 `web/`，原生安卓工程位于 `android/`。

## 功能

- 新建、编辑、删除笔记
- 搜索标题和内容
- 置顶笔记
- 本地离线存储
- 支持打包为真正的 Android APK

## 本地网页预览

```bash
npm install
npm run serve
```

打开：

```text
http://127.0.0.1:4173/
```

## 本地构建 APK

需要先准备：

- Node.js
- JDK 17 或更高版本
- Android SDK

推荐安装：

```bash
brew install --cask temurin@17 android-commandlinetools android-platform-tools
```

如果已经安装了 Android Studio，通常 SDK 会在：

```text
~/Library/Android/sdk
```

构建命令：

```bash
npm run build:apk
```

成功后 APK 默认在：

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

## GitHub Actions 云端构建

项目已经附带工作流：

```text
.github/workflows/android-apk.yml
```

把项目推到 GitHub 后，你可以在 `Actions` 里手动触发 `Build Android APK`，构建完成后直接下载产物 `suishouji-debug-apk`。
