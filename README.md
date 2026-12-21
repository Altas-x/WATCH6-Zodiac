# 腕上生肖符石 1.0.1 · WATCH 6

[下载 1.0.1 未签名 HAP](https://github.com/Altas-x/WATCH6-Zodiac/releases/download/v1.0.1/WATCH6-Zodiac-1.0.1-unsigned.hap) · [1.0.0 原版及 HAP](https://github.com/Altas-x/WATCH6-Zodiac/releases/tag/v1.0.0)

**合璧页音效较响，首次试听请先降低手表媒体音量。** 真机安装前需要为目标设备配置调试签名。

适用于华为 WATCH 6 的 ArkTS 互动符石。十二生肖各有一页，第 13 页为合璧。每页配有明暗两种图案和独立的循环音效。

<img src="entry/src/main/resources/base/media/stone_00_off.webp" width="132" alt="鼠符石熄灭"> <img src="entry/src/main/resources/base/media/stone_00_on.webp" width="132" alt="鼠符石点亮"> <img src="entry/src/main/resources/base/media/stone_12_on.webp" width="132" alt="合璧点亮">

## 操作

- 隔空划一划换页，敲一敲或轻点屏幕切换亮灭。长按中间约半秒可静音或重新开启声呐。
- 合璧在第 13 页。打开后从鼠符石向前翻一页，就能直接看到十二枚符石。敲一敲同时点亮，再敲一次同时熄灭。
- 1.0.1 仅更换合璧的声音。合璧点亮后循环播放约 3.20 秒的高频音效，SoundPool 左右声道增益均为 1.0。长按中央约半秒静音，再长按恢复。静音设置会保留。
- 前 12 页沿用原始声音及 0.48 的声道增益。应用不修改系统音量。
- 切换页面或回到后台时会停声并熄灭。
- 表冠可双向翻页。长按屏幕顶部约半秒进入手势检测，划一划和敲一敲会分别计数。轻点退出检测，长按重新监听。

## 开发和构建

工程使用 ArkTS 和 Stage 模型，设备类型为 `wearable`，包名为 `com.wristzodiac.stones`。用 DevEco Studio 直接打开包含 `build-profile.json5` 的仓库根目录，等待同步后选择 `entry` 模块。

兼容版本和目标版本均保留为 HarmonyOS 26.0.0。编译时使用 DevEco 自带的 SDK，以适配 26.0.x 补丁版本。本工程已在 Windows、DevEco Studio 26.0.1.450 和 SDK 26.0.1.130 下通过调试构建。

在已配置 OHPM 和 Hvigor 的终端中执行以下命令。

```sh
ohpm install
hvigorw --mode module -p product=default -p module=entry@default -p buildMode=debug assembleHap
```

默认输出为 `entry/build/default/outputs/default/entry-default-unsigned.hap`。未签名包不能直接安装到真机。

## 签名和真机测试

1. 将手表连接到 DevEco Studio，完成调试授权，在设备列表中选中手表。
2. 打开 File → Project Structure → Project → Signing Configs，给 default 配置调试签名。使用自动签名时勾选 Automatically generate signature，按提示登录开发者账号并保存。
3. 运行 entry 模块。签名成功后可在构建输出目录查看 `entry-default-signed.hap`。覆盖安装时请沿用原包名和原签名身份。
4. 在手表上分别检查冷启动、收到通知后和返回前台时的手势计数与页面动作。再检查表冠、声音和轻震。音频功能依赖设备的 SoundPool 能力。

仓库不含个人证书和密钥。签名设置可能写入已跟踪的 `build-profile.json5`，提交前请检查差异，避免提交签名配置、密码或本机路径。

## 输入测试

使用 Node.js 24 在仓库根目录运行 `node check-input.cjs`。脚本会模拟第一次获取手势控制器失败，随后检查重试、重复回调、翻页、手势检测和后台资源释放。预期最终输出 `PASS`。模拟测试通过后，仍需在 WATCH 6 上检查实际的手势识别、音频和振动。
