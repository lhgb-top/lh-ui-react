---
'@lh-ui/react': minor
---

新增 `LhQrcode` 二维码组件（新组件族批次 2 末件）：消费 `@lh-ui/share/core/qrcode`
自研纯 JS 编码器（ISO/IEC 18004 全链路：UTF-8 字节模式、Reed-Solomon 纠错、
8 掩码惩罚择优、版本 1-40），以行内 SVG 形态渲染（`span.lh-qrcode > svg.__svg`，
每个深色模块为单一 `<path>` 内的 1×1 矩形，`qrcodeToSvgPath` 生成）。
`viewBox = 0 0 (size + 2*margin) (size + 2*margin)` 含静默区，任意 `size` 均保持
可扫描。Props：`value`（默认 ''，空值空态）/ `level`（默认 M）/ `version`
（0 = 自动选最小可容纳版本）/ `margin`（默认 4）/ `color` / `bgColor`（传入时
渲染背景 rect）/ `size`（默认 120）/ `sx`。编码在 `useMemo`（依赖
`[value, level, version, margin]`）内 `try/catch` 守护——超容量（超出 v40
对应级别容量）或空文本降级为空态：根节点 `role="img"` + `aria-label`（非空时
为编码文本本身）保留、不渲染 svg。无事件、纯受控、无副作用（StrictMode 安全）。
含 16 项组件测试（默认渲染、value 重算、level/version/margin 透传、超容量空态、
空值空态、size/color/bgColor、aria、幂等、sx）+ demo + docs 主页 + 八语言
i18n 镜像 + 侧边栏条目 + 样式注入（`@lh-ui/share/styles/qrcode`）+ registry
登记。
