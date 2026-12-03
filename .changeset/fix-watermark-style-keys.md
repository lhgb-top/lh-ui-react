---
'@lh-ui/react': patch
---

修复 `LhWatermark` 水印层样式键未做端边界转换的问题：share core 返回的 `layerStyle` 为
kebab-case 键（`z-index` / `background-size` / `background-position` / `background-image` /
`background-repeat`，供各端 `setProperty` 直收），直接传入 React `style` 对象会触发
「Unsupported style property」开发期告警且样式不生效。`use-watermark` 新增
`layerStyleReact`（kebab → camelCase 转换，防篡改自愈 effect 仍用 kebab 键 + `setProperty`），
`Watermark.tsx` 改用 `layerStyleReact` 渲染。

同时把回归测试区（`dev/regression.tsx`）补齐到 85 项：此前仅登记 68 个 demo，
新组件族 13 件（carousel / circle-progress / countdown / ellipsis / floating-panel /
highlight / image-preview / index-bar / list / pull-refresh / qrcode / signature /
watermark）与 color-picker / input-tag / result 的 demo 未铺页，`window.__errs` 收集
对它们是盲区；现已按字母序补齐 demo 导入、sections 登记与 share 样式导入。
