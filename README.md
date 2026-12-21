# 腕上生肖符石 1.0.0 · WATCH 6

## 签名和安装

1. 解压后用 DevEco Studio 打开包含 build-profile.json5 的 Zodiac 文件夹，等待同步。工程使用 HarmonyOS 26.0.0 SDK。
2. 连接手表，确认调试授权。在 DevEco Studio 的设备列表中选中手表。
3. 打开 File → Project Structure → Project → Signing Configs，为 default 配置自己的签名。使用自动签名时勾选 Automatically generate signature，按提示登录自己的开发者账号并保存。
4. 选中 entry 模块并点击 Run，重新构建、签名和部署。签名成功后可在 entry/build/default/outputs/default 下查找 entry-default-signed.hap。

工程不含个人签名和证书。另附的 HAP 是未签名调试包。用工程签名会生成新包。

## 操作

- 隔空划一划换页，敲一敲或轻点屏幕切换亮灭。长按中间约半秒可静音或重新开启声呐。
- 合璧在第 13 页。打开后从鼠符石向前翻一页，就能直接看到十二枚符石。敲一敲同时点亮，再敲一次同时熄灭。
- 切换页面或回到后台时会停声并熄灭。
- 表冠可双向翻页。长按屏幕顶部约半秒进入手势检测，划一划和敲一敲会分别计数。轻点退出检测，长按重新监听。

## 验证信息

工程面向 wearable 设备。应用标识为 com.wristzodiac.stones。当前未做 WATCH 6 实机测试，请在手表上确认手势、震动和媒体音量。可选开发测试使用 Node.js 24 在本目录运行 node check-input.cjs，模拟启动时控制器暂不可用以及后续重试。

配套未签名 HAP 的 SHA-256 为 `64b3b6f4d01cfdbd5e675a8ba73e53f9fa84b3230389748cd3090abe0e206e6c`。
