---
'@lh-ui/react': minor
---

新增 `LhImagePreview` 图片预览组件（新组件族批次 2）：`modelValue` 下标受控
（-1 / 不传 = 关闭，越界经 `resolveImagePreviewIndex` 归一），命令式句柄
`LhImagePreviewRef`（`open(index?)` 默认 0 归一打开、`close()` 置 -1 并触发
`onClose`），`onIndexChange` / `onClose` 双回调（翻页 / 打开 / 遮罩 / Esc /
关闭按钮 / 命令式全路径覆盖）。web 端自绘形态：createPortal 挂 body，根类名
`getImagePreviewClassNames({ visible })` 驱动 `--visible` 显隐过渡；手势合理子集
——`scale > 1` 拖拽平移（松手 `clampPan` 钳制）、`scale === 1` 水平滑动翻页
（50px 阈值）、滚轮缩放（`clampScale`，`minZoom` / `maxZoom` 边界）、双指缩放
（指针距离比例换算）、键盘 ←/→ 翻页与 Esc 关闭（打开即聚焦根元素）。
`__index` 下标文案（`getImagePreviewIndexText`）、`__close`（`showClose`）、
`__nav--prev/next`（`getPrevIndex` / `getNextIndex`，-1 隐藏，非循环边界与单图均隐藏）、
`closeOnPressOverlay` 遮罩点击关闭。无障碍：`role="dialog"` + `aria-modal`，
`aria-label` 走 `getImagePreviewAria`（`label` 覆盖「图片预览 第 i / N 张」兜底），
导航 / 关闭按钮均带 aria-label（`image.prev` / `image.next` / `image.close` 语言包键）。
下标 / 钳制 / 文案逻辑全部消费 `@lh-ui/share/core/image-preview` 纯函数，样式来自
share 唯一样式源（`lh-image-preview` / `__overlay` / `__wrapper` / `__image` /
`__index` / `__close` / `__nav--prev/next` / `--visible`）。【StrictMode 纪律】
指针表 / 拖拽基准 / pinch 快照挂 ref（事件回调免闭包 stale），wheel 监听
effect 成对挂摘且 `passive: false`（才能 preventDefault），下标变化即复位
缩放 / 平移。含 29 项组件测试 + demo + docs 主页 + 八语言 i18n 镜像 +
侧边栏条目 + 样式注入 + registry 登记。
