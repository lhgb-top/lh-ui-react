---
'@lh-ui/react': minor
---

新增批次 4 新组件族五件：`LhNavbar` 顶部导航栏 / `LhTabbar` 底部标签栏 /
`LhActionSheet` 动作面板 / `LhNoticeBar` 公告栏 / `LhBarcode` 条形码，
全部消费 `@lh-ui/share/core/{navbar,tabbar,action-sheet,notice-bar,barcode}`
纯函数契约，样式来自 share 唯一样式源（`@lh-ui/share/styles/<name>`）。

- **LhNavbar**：`title` / `leftText` + `leftIcon` / `rightText` + `rightIcon`
  / `bordered`（默认 true）/ `fixed` / `placeholder`（默认同 fixed，fixed 时前置
  `__placeholder` 占位防塌陷）；事件 `onLeftClick` / `onRightClick`；左右区支持
  `renderLeft` / `renderRight` 具名 render（对齐 plus 的 left / right slot），
  `children` 覆盖标题（default slot）。有点击事件时渲染 `button.lh-navbar__btn`
  （键盘可达），否则渲染纯内容容器；`nav` 语义标签 + `aria-label` 走
  `getNavbarAria`。
- **LhTabbar**：`modelValue` 受控激活下标（useControlled 范式，未传时内部态从 0
  起步，越界经 `clampTabbarIndex` 钳制）/ `items[{text,icon,activeIcon,dot,badge,
  disabled}]` / `fixed`（默认 true）/ `placeholder`（默认 true）/ `safeAreaInsetBottom`
  （默认 true）；事件 `onSelect` + `onUpdate:modelValue`（vue 端 update:modelValue
  对齐）。角标经 `formatTabbarBadge` 格式化（>99 → 99+、badge=true / dot → 圆点、
  badge 优先），激活态图标自动切换 `activeIcon`；`role=tablist` + 项级 `role=tab` /
  `aria-selected` / `aria-label`（「文案，第 n 项」，激活项追加「当前」）。
- **LhActionSheet**：`modelValue` 受控显隐 / `items[{name,subname,disabled,color,
  group}]`（相邻同 group 经 `groupActionSheetItems` 划分 `__group`，组间分隔线由
  share 样式承载）/ `title` / `cancelText`（空串隐藏，未传走 locales 取消）
  / `closeOnClickMask`（默认 true）/ `safeAreaInsetBottom`；事件 `onSelect` /
  `onCancel` / `onUpdate:modelValue`。遮罩与弹层栈复用本仓 overlay 体系（同 dialog
  的 portal 栈：`createPortal` 到 body、`useLhOverlayStack` 注册栈、Esc 仅栈顶响应、
  `lockScrollTarget` 引用计数滚动锁），面板常驻 + `--visible` 修饰驱动滑入滑出
  （share SCSS 的 transform 过渡），禁用项不触发 select。
- **LhNoticeBar**：`text`（`\n` 分隔多行逐条轮播）/ `mode`（默认 roll）
  / `speed`（px/s）/ `delay` / `closeable` / `leftIcon`；事件 `onClose` / `onReplay`
  （点击内容区重播并重置滚动起点）。滚动几何全部走 core 纯函数
  （`shouldRollNotice` / `noticeRollDurationMs` / `noticeLoopText` /
  `splitNoticeLines`），渲染层 `useIsomorphicLayoutEffect` 测量 + resize 重测，
  rAF 驱动 `__content` 无缝循环位移（share 样式未声明 notice-bar keyframes，
  web 端 rAF 为主、无 rAF 环境退化为静态）；rAF 与轮播定时器 effect 成对清理
  （StrictMode 双渲染纪律）。
- **LhBarcode**：`value` / `type`（`CODE128` | `EAN13`，默认 CODE128）/ `height`
  （默认 64）/ `margin`（默认 10）/ `color` / `bgColor` / `showText`；纯受控无事件。
  web 端 SVG path 形态（对齐本仓 qrcode 收口）：`span.lh-barcode[role=img] >
  svg.__svg`（viewBox `0 0 modules 1` + `preserveAspectRatio=none` 按条高自由拉伸）
  > 背景矩形（bgColor 传入时）+ path（`barcodeToSvgPath` 每条一个 1×1 矩形），
  `showText` 时渲染 `__text` 可读数字（EAN13 为补校验位的 13 位数字）。编码在
  `useMemo` 内 `try/catch` 守护——EAN13 校验位不匹配 / CODE128 超 ASCII / 空文本
  降级为空态：根节点与无障碍属性保留、不渲染 svg。另透出 `drawToCanvas`
  （core `drawBarcodeToCanvas` 的 canvas 形态入口）。

每件含组件单测（navbar 13 / tabbar 11 / action-sheet 11 / notice-bar 10 /
barcode 13，含 role / aria 无障碍断言）+ `docs/demos/<name>/basic.tsx` demo，
五项已登记到 `dev/regression.tsx`（样式导入 + demo 导入 + sections 数组均按
字母序，回归页计数 85 → 90）与 `tests/unit/components-registry.spec.tsx` 期望名单。
