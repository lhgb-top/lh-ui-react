---
'@lh-ui/react': minor
---

新增 `LhWatermark` 水印组件（新组件族批次 2 首件）：

- **能力**：文字水印（多行 `\n` 分隔）/ 图片水印（image 优先于 content）、
  单元 tile canvas 离屏生成 dataURL 背景图平铺、`gapX/gapY` 平铺换算
  （gapY 未传取 gapX）、`rotate` 旋转、`opacity` 不透明度、`zIndex` 层级、
  `fullscreen` 全屏覆盖、`disabled` 关闭、H5 端 MutationObserver 防篡改
  自愈（effect 清理统一 disconnect，重入守卫防循环）
- tile 平铺换算（`computeWatermarkTile`）与渲染判定消费
  `@lh-ui/share/core/watermark` 纯逻辑；tile / layerStyle 经 useMemo 稳定
  引用（StrictSafe）
- docs 页（docusaurus）+ 8 语言镜像 + demo 同步登记；单测 10 例
