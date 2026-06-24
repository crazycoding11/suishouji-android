#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ANDROID_DIR="$ROOT_DIR/android"
ANDROID_SDK_ROOT_DEFAULT="$HOME/Library/Android/sdk"
LOCAL_SDK_ROOT="$ROOT_DIR/.local-toolchain/android-sdk"

if ! command -v java >/dev/null 2>&1; then
  echo "未找到 Java。请先安装 JDK 17 或更高版本。"
  echo "推荐命令：brew install --cask temurin@17"
  exit 1
fi

if [ ! -d "$ANDROID_DIR" ]; then
  echo "未找到 android 工程目录，请先在项目根目录运行：npx cap add android"
  exit 1
fi

if [ -d "$ANDROID_SDK_ROOT_DEFAULT" ]; then
  export ANDROID_SDK_ROOT="$ANDROID_SDK_ROOT_DEFAULT"
elif [ -d "$LOCAL_SDK_ROOT" ]; then
  export ANDROID_SDK_ROOT="$LOCAL_SDK_ROOT"
else
  echo "未找到 Android SDK。"
  echo "请安装 Android Studio，或安装命令行工具后设置 ANDROID_SDK_ROOT。"
  exit 1
fi

export JAVA_HOME="${JAVA_HOME:-$(
  /usr/libexec/java_home 2>/dev/null || true
)}"

if [ -z "${JAVA_HOME:-}" ]; then
  echo "无法解析 JAVA_HOME，请确认 Java 已正确安装。"
  exit 1
fi

cd "$ROOT_DIR"
npx cap sync android

cd "$ANDROID_DIR"
./gradlew assembleDebug

APK_PATH="$ANDROID_DIR/app/build/outputs/apk/debug/app-debug.apk"

if [ -f "$APK_PATH" ]; then
  echo
  echo "APK 构建成功："
  echo "$APK_PATH"
else
  echo "构建完成，但未找到预期的 APK 文件。"
  exit 1
fi
