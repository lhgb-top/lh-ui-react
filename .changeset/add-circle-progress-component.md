---
'@lh-ui/react': minor
---

新增 `LhCircleProgress` 进度环组件（新组件族批次 2）：纯受控 `modelValue`
（0-100，越界自动钳制），行内 SVG 形态（`viewBox 0 0 size size` + 轨道圈
`lh-circle-progress__track` + 进度弧 `lh-circle-progress__arc`，填充比例由
`stroke-dasharray` 驱动）。支持 `size` / `strokeWidth` / `linecap` 几何配置、
`color` 单色或渐变数组（≥2 渲染 `defs > linearGradient`，id 走 `React.useId()`
实例间唯一）、`trackColor` 轨道色透传、`clockwise=false` 时 svg 内联变换追加
`scaleX(-1)`、`startAngle` 时钟口径起始角（0 = 12 点钟，顺时针为正，经
`getCircleRotation` 换算 rotate 补偿）、`showText` / `format` / `children`
文案三态（children 覆盖默认文案，对齐默认插槽语义）、`label` 无障碍名称与 `sx`。
几何 / 钳制 / 颜色归一 / 文案逻辑全部消费 `@lh-ui/share/core/circle-progress`
纯函数，样式来自 share 唯一样式源（`lh-circle-progress` / `__svg` / `__track` /
`__arc` / `__text` / `--no-text`）。【StrictMode 纪律】纯受控无状态组件，
派生值一律 useMemo 稳定返回；无事件、无副作用。含 20 项组件测试 + demo +
docs 主页 + 八语言 i18n 镜像 + 侧边栏条目 + 样式注入 + registry 登记。
