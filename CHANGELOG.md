# @lh-ui/react

## 0.2.0

### Minor Changes

- 73f6510: 新增 Carousel 轮播组件（新组件族批次 1）：items 数组分页（每元素一页）、触摸拖拽
  （位移 / 速度双阈值翻页）、自动轮播（hover 与拖拽期间暂停，非 loop 到末页自停）、
  dots 指示器（bottom / overlay）与桌面箭头；方向键 ←/→ 翻页。页序数学在
  `@lh-ui/share/core/carousel`。【StrictMode 纪律】autoplay interval 挂 ref、挂载
  effect 单跑、commit 同步镜像 ref（同批多 tick 防重复提交）。附带 demo + docs MDX +
  八语言 i18n 镜像 + 侧边栏条目 + 样式注入。
- 73f6510: 新增 `LhCircleProgress` 进度环组件（新组件族批次 2）：纯受控 `modelValue`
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
- 73f6510: # 新增 ColorPicker / InputTag / Result 三组件（react 追平 plus 全量）

  - **ColorPicker 颜色选择器**：HSV 面板（饱和度/明度板 + 色相/透明度滑杆）+ hex/rgb 输入 +
    预设色板 + clearable；转换/解析/格式化全走 `@lh-ui/share/core/color-picker`。
    面板经 createPortal 挂 body、useLhPopper 定位（翻转/夹回），拖拽走「算 next →
    落 ref → setState → 上抛」防 stale state；APG slider 键盘（方向键步进、Shift 大步长）；
    **面板内 keydown 显式 stopPropagation**——React Portal 事件沿 React 树冒泡，否则
    面板内 Enter 会冒到触发器误关面板（Vue Teleport 无此问题，React 特化差异已注释登记）
  - **InputTag 标签输入**：Enter/space/comma 触发提交、Backspace 空输入删末位、失焦兜底提交；
    插入/删除逻辑全在 core（不可变更新）；useControlled 双绑 + onAdd/onRemove 独立事件；
    ref 句柄 focus()/commit()
  - **Result 结果页**：四状态（success/warning/info/error，非法值 core 兜底 info）+ 自定义
    图标（空串=不要图标）+ ReactNode 化的 title/subTitle/extra（对应 plus 三插槽）；role="status"
  - 文档：3 份 MDX + demo + sidebars 条目 + custom.scss @use + 八语言 i18n 镜像；
    demo 文案键（docs.result/inputTag/colorPicker.*）已同步九份 demo-messages 语言包

- 73f6510: 新增 Countdown 倒计时组件（新组件族批次 3 打样）：墙钟差值驱动（后台切换不漂移），
  受控直显（value，不自驱动）与非受控自走（time + autoStart）双模式；格式化令牌
  `DD/HH/mm/ss/S`；ref 句柄 start/pause/reset；纯逻辑在 `@lh-ui/share/core/countdown`。
  【StrictMode 纪律】ticker interval 挂 ref、effect 建立与 cleanup 完整摘除；
  附带 demo + docs MDX + 八语言 i18n 镜像 + 侧边栏条目 + 样式注入。
- 73f6510: 新增 `LhEllipsis` 组件：多行 CSS line-clamp（`--lh-ellipsis-rows` 变量）+ middle 位置 JS 截断（`truncateMiddle`），支持 expandable 展开/收起（受控/非受控）、自定义 actionText、aria 无障碍标签与键盘操作（Enter / Space）。截断与状态逻辑消费 `@lh-ui/share/core/ellipsis` 纯函数，样式来自 share 唯一样式源。含 docs 主页 + 八语言镜像 + registry spec。
- 73f6510: 新增 `LhFloatingPanel` 悬浮面板组件（新组件族批次 3）：fixed 底部面板，锚点
  `anchors`（数值 px 或 `'百分比'` 字符串，默认 `[60, '40%']`）经
  `normalizeAnchors` 按视口高度换算并升序去重；档位 `modelValue` 受控
  （未传时内部态从 0 起步，越界值钳制到锚点区间），`onIndexChange(index)` 仅在
  档位真正变化时触发（对齐各端 change 事件），`onHeightChange(height)` 回报每次
  高度（拖拽跟手值 + 松手吸附终值）。拖拽：头部（或 `contentDraggable` 默认
  开启时的内容区）pointerdown 记录基准，document 监听 move 期间走
  `computeDragHeight` 钳制跟手（根类叠加 `--dragging` 关闭高度过渡），松手经
  `resolveSnapIndex` 吸附最近锚点并提交档位。props：`contentDraggable`（true）、
  `safeAreaInsetBottom`（true，加 `--safe-area` 安全区留白）、`disabled`（加
  `--disabled` 拦截指针，非主键不起拖）、`renderHeader`（对齐 header slot，未传
  渲染默认 `__handle` 把手条）、`label` 无障碍名称、`sx`。锚点换算 / 钳制 / 吸附
  全部消费 `@lh-ui/share/core/floating-panel` 纯函数，视口 resize 时百分比锚点
  重新换算；样式来自 share 唯一样式源（`lh-floating-panel` / `__header` /
  `__handle` / `__content` / `--safe-area` / `--content-draggable` / `--dragging`
  / `--disabled`）。【StrictMode 纪律】拖拽基准挂 ref（事件回调免闭包 stale），
  档位走 `useControlled`（受控优先，混用 defaultValue 告警同款守卫），视口高度
  与 document 指针监听 effect 成对挂摘。无障碍：`role="region"` + `aria-label`
  走 `getFloatingPanelAria`（`label` 覆盖「悬浮面板 第 i / N 档」兜底）。含 19 项
  组件测试 + demo + docs 主页 + 八语言 i18n 镜像 + 侧边栏条目 + 样式注入 +
  registry 登记。
- 73f6510: 新增 `LhHighlight` 高亮组件（新组件族批次 2）：`splitByKeywords` 关键词切分
  （大小写归一默认 / caseSensitive、重叠词最长匹配、正则元字符转义），命中段渲染为
  原生 `<mark class="lh-highlight__mark">`；支持 `highlightClass` /
  `highlightStyle` 透传、`maxLength` 截断追加 `…`、`renderMark` 自定义命中段渲染
  （替代默认 mark）、`highlightLabel` 无障碍标签与 `sx`。切分与类名逻辑全部消费
  `@lh-ui/share/core/highlight` 纯函数，样式来自 share 唯一样式源
  （`lh-highlight` / `__mark` / `--plain`）。【StrictMode 纪律】纯视图化组件，
  派生值一律 useMemo 稳定返回；`highlightStyle` 样式字符串经 RefCallback 写
  cssText（React 18/19 style prop 只吃对象）。含 13 项组件测试 + demo + docs 主页 +
  八语言 i18n 镜像 + 侧边栏条目 + 样式注入 + registry 登记。
- 73f6510: 新增 `LhImagePreview` 图片预览组件（新组件族批次 2）：`modelValue` 下标受控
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
- 73f6510: 新增 `LhIndexBar` 索引栏组件（新组件族批次 1 收尾件，三件套）：

  - **组件**：`LhIndexBar`（侧栏 + 内容滚动区）+ `LhIndexBarGroup`（锚点分组，
    prop `index`）+ `LhIndexBarItem`（普通条目，`disabled`）+ `LhIndexBarContext`
    - `useLhIndexBar` 胶水 hook
  - **能力**：点击 / 触摸侧栏定位分组（scrollTo）、scroll-spy 激活联动、
    分组头吸顶（`stickyOffsetTop` 计入偏移）、激活索引高亮
    （`highlightColor` 经 Context 注入子件）、`itemSlot` 自定义渲染、
    触摸提示气泡
  - scroll-spy 换算（`resolveActiveIndex`）与触摸换算（`hitIndexBar`）消费
    `@lh-ui/share/core/index-bar` 纯逻辑；手势态与回调挂 ref（StrictSafe）
  - docs 页（docusaurus）+ 8 语言镜像 + demo（demo-messages 九语言）同步登记；
    单测 12 例（act() 包裹派发 + jsdom 桩 getBoundingClientRect 模拟布局）

- 73f6510: 新增 `LhList` 滚动列表组件（新组件族批次 1）：

  - **形态**：触底自动加载（分页流式），触底判定（scrollTop + clientHeight ≥
    scrollHeight - offset）与状态机（idle → loading → finished / error）消费
    `@lh-ui/share/core/list` 纯逻辑；最近可滚动祖先自动探测（回退 window），
    rAF 每帧一检防抖
  - **Slots**：plus 的 `#loading` / `#finished` / `#error` / `#empty` 具名插槽
    对应 `loadingSlot` / `finishedSlot` / `errorSlot` / `emptySlot` ReactNode
    props（布尔 props 加 Slot 后缀避免命名冲突）
  - **事件**：`onLoad`（触底）+ `onErrorChange`（error 态重试点按回写清零）
  - loading 指示复用 Spinner；aria-busy 无障碍；九语言文档镜像 + 单测

- 73f6510: 新增 `LhPullRefresh` 下拉刷新组件（新组件族批次 1）：

  - **形态**：touch 手势状态机（pulling → loosing → loading → success），
    阻尼换算与顶判定全部消费 `@lh-ui/share/core/pull-refresh` 纯逻辑
  - **Props**：modelValue / headHeight（默认 50）/ pullingText / loosingText /
    loadingText / successText / disabled / sx / children / headSlot
    （ReactNode，plus #head 映射）
  - **Events**：onChange（刷新态回写）+ onRefresh（过阈值释放触发）；外部置
    modelValue=false 进入 success 提示（500ms）后自动复位
  - StrictMode 纪律：手势态与回调挂 ref、distance 驱动渲染、success 定时器
    effect 内 cleanup；九语言文档镜像 + demo 文案包 + 单测 10 例

- 73f6510: 新增 `LhQrcode` 二维码组件（新组件族批次 2 末件）：消费 `@lh-ui/share/core/qrcode`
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
- 73f6510: 新增 `LhSearch` 搜索框组件（新组件族批次 1）：

  - **形态**：input 的搜索语义壳（形状 + 搜索键 + 取消），防抖触发
    （窗口内多次输入合并为一次 `onChange`）、搜索键判定、类名与清除显隐
    全部消费 `@lh-ui/share/core/search` 纯逻辑
  - **Props**：modelValue / placeholder / shape（round 默认、square）/
    clearable（默认 true）/ disabled / readonly / maxLength / cancelText /
    ariaLabel / sx / prefix（ReactNode，plus #prefix 映射）
  - **Events**：onChange（防抖合并回写）/ onSearch（Enter 提交）/ onCancel /
    onClear / onFocus / onBlur
  - StrictMode 纪律：防抖器挂 ref 跨 render 复用、卸载 cancel；modelValue
    外部变化经 effect 同步本地镜像；IME 组合态双取 synthetic + nativeEvent
  - 九语言文档镜像 + 单测 14 例

- 73f6510: 新增 `LhSignature` 签名组件（新组件族批次 3）：canvas 2d 形态，pointer 事件
  （pointerdown / move / up / leave，鼠标 / 触摸 / 手写笔统一）经 `toSignaturePoint`
  归一为画布坐标（layout 偏移取 `getBoundingClientRect`，scale 取物理像素 / css
  像素比），逐段调 `drawSmoothSegment` 增量绘制（二次贝塞尔中点平滑）；落笔即绘
  单点圆点（`drawStroke` 兜底），收笔 `dedupePoints` 去重后入快照。命令式句柄
  `LhSignatureRef`（forwardRef + useImperativeHandle）：`toDataURL(type?, quality?)`
  透传 canvas 原生参数、`clear()` 清空并重绘底态、`undo()` 快照出栈
  （`undoStroke`）+ `redrawSnapshot` / `drawStroke` 整体重绘、`isEmpty()` 快照口径
  空态。props：`penColor` / `lineWidth`（3）/ `backgroundColor` / `guideline`
  （2/3 高度虚线基准）/ `height`（200）/ `eraser`（destination-out 合成擦除路径
  像素）/ `disabled`（加 `--disabled` 拦截指针）/ `onStart(point)` / `onSigning(point)`
  / `onEnd` 三段回调（对齐各端 start / signing / end 事件）/ `label` 无障碍名称 /
  `sx`。画布物理像素随 `devicePixelRatio` 缩放（retina 导出清晰），视口变化重设
  画布并重绘。绘制 / 去重 / 快照 / 空态 / 重绘逻辑全部消费
  `@lh-ui/share/core/signature` 纯函数，样式来自 share 唯一样式源
  （`lh-signature` / `__canvas` / `__placeholder` / `--disabled` / `--eraser`）。
  【StrictMode 纪律】ctx / 快照 / 当前笔迹 / 绘制标记挂 ref，render 期只做幂等
  镜像；绘制中用 `drawing` 状态驱动 document 指针监听挂摘（与 slider 同款接线，
  指针移出画布仍跟手），画布尺寸设置与重绘走 layout effect 幂等重入。含 22 项
  组件测试 + demo + docs 主页 + 八语言 i18n 镜像 + 侧边栏条目 + 样式注入 +
  registry 登记。
- 73f6510: 新增 `LhWatermark` 水印组件（新组件族批次 2 首件）：

  - **能力**：文字水印（多行 `\n` 分隔）/ 图片水印（image 优先于 content）、
    单元 tile canvas 离屏生成 dataURL 背景图平铺、`gapX/gapY` 平铺换算
    （gapY 未传取 gapX）、`rotate` 旋转、`opacity` 不透明度、`zIndex` 层级、
    `fullscreen` 全屏覆盖、`disabled` 关闭、H5 端 MutationObserver 防篡改
    自愈（effect 清理统一 disconnect，重入守卫防循环）
  - tile 平铺换算（`computeWatermarkTile`）与渲染判定消费
    `@lh-ui/share/core/watermark` 纯逻辑；tile / layerStyle 经 useMemo 稳定
    引用（StrictSafe）
  - docs 页（docusaurus）+ 8 语言镜像 + demo 同步登记；单测 10 例

- 73f6510: 新增 Affix 固钉组件：滚动吸顶 / 吸底（`offsetBottom` 优先于 `offsetTop`），IntersectionObserver 检测占位越界（无 IO 环境自动回退 scroll 监听），固定态以占位元素撑高防布局跳动；消费 `@lh-ui/share/core/affix` 纯逻辑（固定态判定、偏移与类名计算）；plus 的 `@change` 对应 `onChange`，默认插槽合并为 `children`，API 与 `@lh-ui/vue3` 的 `LhAffix` 同名同义；附九语言文档与单测。
- 73f6510: 新增 Anchor 锚点组件：`items` 数据驱动（支持 `children` 子级、深度优先扁平化渲染），scroll + resize 监听实现滚动联动高亮（镜像 ref 读最新数据与回调，cleanup 完整摘除监听），点击平滑滚动走原生 `scrollIntoView`（`prefers-reduced-motion` 自动降级、点击先抛 `onLinkClick` 再跳转）；消费 `@lh-ui/share/core/anchor` 纯逻辑（扁平化、激活判定、类名计算）；plus 的 `@change` 对应 `onChange`、`@click`（锚点链接点击）对应 `onLinkClick`，API 与 `@lh-ui/vue3` 的 `LhAnchor` 同名同义；附九语言文档、demo 与单测。
- 73f6510: 新增 Backtop 返回顶部组件：滚动超过 `visibilityHeight` 阈值出现、点击回顶（平滑滚动走原生 `scrollTo({ behavior: 'smooth' })`，`prefers-reduced-motion` 自动降级），消费 `@lh-ui/share/core/backtop` 纯逻辑（可见性判定、滚动目标解析、类名计算）；`onScrollend` 原生 scrollend 事件优先、旧浏览器退回 scroll + 150ms 防抖；plus 的 `#default` 插槽合并为 `children`，API 与 `@lh-ui/vue3` 的 `LhBackTop` 同名同义；附九语言文档与单测。
- 73f6510: 新增批次 4 新组件族五件：`LhNavbar` 顶部导航栏 / `LhTabbar` 底部标签栏 /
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
    > `showText` 时渲染 `__text` 可读数字（EAN13 为补校验位的 13 位数字）。编码在
    > `useMemo` 内 `try/catch` 守护——EAN13 校验位不匹配 / CODE128 超 ASCII / 空文本
    > 降级为空态：根节点与无障碍属性保留、不渲染 svg。另透出 `drawToCanvas`
    > （core `drawBarcodeToCanvas` 的 canvas 形态入口）。

  每件含组件单测（navbar 13 / tabbar 11 / action-sheet 11 / notice-bar 10 /
  barcode 13，含 role / aria 无障碍断言）+ `docs/demos/<name>/basic.tsx` demo，
  五项已登记到 `dev/regression.tsx`（样式导入 + demo 导入 + sections 数组均按
  字母序，回归页计数 85 → 90）与 `tests/unit/components-registry.spec.tsx` 期望名单。

- 73f6510: 新增 Calendar 日历面板组件：消费 `@lh-ui/share/core/calendar` 纯函数（月网格生成走 date-picker 的 `generateCalendarDays`，含前后月补位与 today 判定；月份平移、范围钳制、range 起止归一、多选增删排序均复用 core），受控 / 非受控双模（React 惯用命名 `value` / `defaultValue` / `onChange`，对应 plus 的 `modelValue` / `update:modelValue`），`selection` 支持 single / range / multiple 三种模式，`range` 可选范围约束外原生禁用，`mode="input"` 折叠为 combobox 触发输入框（点击外部收起、`closeOnSelect` 控制选中后自动收起），`panels` 多月面板并排；键盘网格导航（方向键 ±1 / ±7 天、Home / End 行首尾、PageUp / PageDown 翻月，落点立即选中）与 roving tabindex 对齐 APG grid pattern；plus 的 `#header` / `#cell` 作用域插槽对应 `renderHeader` / `renderCell` 渲染函数，月名 / 周名文案走语言包 `datepicker.months`（tm 数组）/ `datepicker.weeks`；API 与 `@lh-ui/vue3` 的 `LhCalendar` 同名同义；附九语言文档、demo 与单测。
- 73f6510: 新增 Cascader 级联选择器：消费 `@lh-ui/share/core/cascader` 纯逻辑（列展开、路径解析、搜索过滤、aria 属性包），面板定位复用本仓 useLhPopper（溢出翻转，替代 plus 的手写 fixed 坐标）；支持单选 / 多选、checkStrictly 任意级选中、emitPath 路径回显、showAllLevels / separator 展示控制、filterable 搜索、itemConfig 字段别名与 roving tabindex 键盘导航；plus 的 `modelValue` / `@change` 对应 `value` / `onChange`，API 与 `@lh-ui/vue3` 的 `LhCascader` 同名同义；附九语言文档与单测。
- 73f6510: 新增 Chart 统计图组件：柱状 / 折线 / 面积 / 饼 / 环五种类型，纯 SVG 渲染、零第三方依赖；引擎薄封装对接 `@lh-ui/share/core/chart`（几何 / 刻度 / 命中检测纯函数 + createChart 命令式渲染引擎），useEffect 管理生命周期（StrictMode 幂等：create → destroy → create 无残留），props 变化走 setOption、`onLegendChange` 转发引擎 legend-change 事件（回调经 ref 稳定化，父组件换回调身份不漏调），locale 文案（chart.empty / chart.loading）随 `useLhLocale` 响应式更新；支持 themeVars / sx；附英、繁、日、韩、西、阿、法、俄八语言文档镜像、demo 与单测。
- 73f6510: 新增 Collapse 折叠面板组件（`LhCollapse` + `LhCollapseItem`，对齐 `@lh-ui/vue3` 的同名组件）：消费 `@lh-ui/share/core/collapse` 纯逻辑（`normalizeActiveKeys` 归一激活键、`toggleCollapseKey` 切换展开态、`getCollapseItemClassNames` 面板类名）；受控 / 非受控双模式（plus 的 `modelValue` v-model 映射为 `value` / `defaultValue` / `onChange` 三件套），`accordion` 手风琴单开（再次点击允许零开），`disabled` 禁用项原生移出交互；plus 的 `#title` 插槽合并为 ReactNode 类型的 `title` prop。展开动画复用 share 样式源的 `grid-template-rows: 0fr/1fr` 过渡（无 JS 测高，尊重 `prefers-reduced-motion`），React 层只切换类名；aria 对齐 APG accordion pattern（`aria-expanded` / `aria-controls` / `role="region"` / `aria-labelledby`）。附九语言文档与单测。
- 73f6510: 新增 DatePicker 日期选择器组件（`LhDatePicker`，对齐 `@lh-ui/vue3` 的 `LhDatePicker`）：消费 `@lh-ui/share/core/date-picker` 纯函数（`generateCalendarDays` / `generateMonths` / `generateYears` 出日历与月份、年份网格，`formatDate` 展示格式化，`isDateDisabled` 禁用判定，`getDatePickerTriggerAria` / `getDatePickerPanelAria` 无障碍属性包）。`modelValue` / `update:modelValue` 映射为 `value` / `defaultValue` / `onChange` 三件套；date / month / year 三类面板视图与 plus 逐条对齐（点标题逐级下钻、相邻月填充格跳月、今天 / 确定快捷操作、数组区间值确认不覆盖）；键盘对齐 plus：触发器 Enter / Space / 方向键打开，日期网格方向键移动（横向溢出翻月）、PageUp / PageDown 翻月保列位、roving tabindex，月份 / 年份网格循环移动；`mode` 的 datetime / range 沿用 plus 现状（专属 UI 未实现，行为等同 date）。定位复用 `useLhPopper`（差异：plus 手写 fixed 定位无翻转），面板 teleport 到 body，过渡类名与 share 样式源 `lh-fade-in-*` 一致。附九语言文档与单测。
- 73f6510: # 新增 Descriptions 描述列表组件

  对齐 lh-ui-plus 的 `LhDescriptions`，消费 `@lh-ui/share` 的 `core/descriptions` 纯函数：

  - plus 的 `items` 数据数组 + per-item 作用域插槽在 React 特化为 `LhDescriptionsItem`
    子组件形态：`label`（同 plus 的 label）、`span`（同 plus 的 span）、children
    （合并 plus 的 items[].value 与 `item-*` 作用域插槽）；`#title` 具名插槽合并为
    ReactNode 类型的 `title` prop
  - 分行走 share core 的 `buildDescriptionRows`（span 缺省 1 / 非法按 1 / 超剩余列宽钳制 /
    满行换行 / 末行 filler 补位），与 plus 完全同源；类名经 `getDescriptionsClassNames`
    输出 `lh-descriptions`（border 追加 `--border`）
  - 类名与 plus 模板一致：`lh-descriptions__header` / `__body` / `__row` / `__label` /
    `__content` / `__filler`，语义化 dl / dt/dd 结构，filler 带 `aria-hidden`
  - 条目经 `React.Children` 收集（Fragment / 条件渲染可拍平，非条目子元素忽略）；
    `LhDescriptionsItem` 为描述符组件，自身不渲染 DOM
  - 随附 docs demo + 九语言 demo 文案、九份组件文档（根中文 + 八语种译本）、
    侧边栏「基础组件」分组（statistic 之后）与组件单测

- 848c48d: # Divider 竖向支持文案

  此前 `useLhDivider` 的 `hasContent` 锁死为 `direction === 'horizontal' && !!props.children`，
  导致 share 的 `needsAriaOrientation(direction, hasContent)` 要求的「有文案且竖向」恒不可达，
  `aria-orientation="vertical"` 从未输出。本次放开横向门控：

  - 竖向分割线传入子节点时渲染文案，升级为 `role="separator"` 并声明 `aria-orientation="vertical"`
    （横向是 separator 的默认方向，仍不声明）
  - 竖向文案恒居中——`labelPosition` 是横向语义，不产出 `--label-*` 修饰类
  - 竖向文案的纵向布局（线段排在文案上下）由 `@lh-ui/share` 的 scss 承载
  - 文档 demo 补「垂直带文案」示例（固定高度 flex 行，线段靠 align-self: stretch 撑开）

  依赖 `@lh-ui/share` 的 divider scss 与 `getDividerClassNames` 同步改动。

- 848c48d: # docs 站点国际化与多主题支持

  - **英文站全量翻译**：37 篇正文页（29 组件 + 8 指南）从此前的空壳占位补齐为完整英文内容，Props / Events 表格、`<DemoBlock>` 标题与示例代码全部英译。
  - **demo 文案随站点语言切换**：31 个 demo 的硬编码文案改走库内 `useLhLocale`（`docs.*` 命名空间文案包经 `lhlocale.add()` 深合并进内置语言包，不覆盖 share 内置键）；Docusaurus locale 到 share locale 的桥接用构建期 `DefinePlugin` 注入 `__LH_DOCS_LOCALE__` + 模块级 `setLocale`，SSR 期即为正确语言，无首屏闪烁。
  - **首页 i18n**：Hero 与特性卡片文案改用 `@docusaurus/Translator` 的 `translate()`，条目收于 `homepage.*` 命名空间；补齐 `zh-CN/code.json`。
  - **navbar 主题预设切换器**：新增自定义 NavbarItem `PresetThemeSwitcher`，与防闪烁脚本共用 `localStorage` 键 `lh-docs-preset`，五套预设色板下拉切换、刷新无闪烁；标签跟随站点语言。
  - **主题定制台**：新增指南页《主题定制台》及交互组件 `ThemeStudio`（移植自 lh-ui-plus），预设选择 → 分组令牌编辑 → 局部 CSS 变量实时预览（明 / 暗切换与导出文本同源走 `buildPresetDarkVars`）→ 复制 / 下载 SCSS。
  - **收尾**：修正 `zh-CN/navbar.json` 的死 key；`docs/content/guide/themes.md` 过时的 VitePress 路径修正为 `docusaurus.config.ts`。

- 4a75d9e: 新增 LhBadge 组件（导出 LhBadge / useLhBadge / LhBadgeProps / LhBadgeType），与其他端的 badge 能力对齐。
- 848c48d: # 缺陷修复 D-03 / D-04 / D-05 / D-06 / D-10

  - **D-03 Tag 关闭即卸载**：`closable` Tag 点击关闭后立即从 DOM 卸载再抛 `onClose`
    （对齐 Alert 的「内部非受控」语义；plus 只抛事件、由外部 `v-if` 移除，React 无指令，
    纯展示场景的外部 state 管理过重）。
  - **D-04 Input 清空回写**：`handleClear` 在 `onClear` 前补抛 `onChange('', event)`，
    受控模式下清空按钮现在能正确同步外部状态（此前 `setInputValue('')` 在受控模式是 no-op，
    外部值不变化）。
  - **D-05 FormItem change 校验**：内容区 `onChange` 冒泡捕获，仅对
    `trigger === 'change'` 的规则子集触发校验；未标注 trigger 的规则仍只在失焦 / `validate()` 时运行，
    输入过程中不会反复报错。share 的 `validateFormField` 不解释 trigger，过滤在本层完成。
  - **D-06 form 重置清错误**：`resetFields()` 自增内部 `resetVersion` 并入 Form 上下文，
    各 FormItem 监听版本变化清空错误态（外部 model 的还原仍由用户负责）。
  - **D-10 Input 密码显隐**：新增 `showPassword` prop（React 首创，plus / vue2 无此能力），
    `type="password"` 时后缀渲染眼睛按钮切换 password ↔ text，`aria-pressed` 标记显隐态，
    Enter / Space 键盘可用；share 仅有 `eye` 图标，两态同图形靠 aria 区分。

- 73f6510: 新增 LhRow / LhCol 栅格组件（导出 LhRow / LhCol / useLhRow / useLhCol / useLhBreakpoint 与相关类型），消费 @lh-ui/share/core/grid 纯函数，断点监听走 matchMedia 且卸载时全量摘除，与其他端的 grid 能力对齐。
- 73f6510: 新增 Image 图片组件：消费 `@lh-ui/share/core/image` 纯逻辑（类名计算、预览列表规范化、缩放 / 旋转 / 切图算法、预览器 aria 包），`src` / `alt` / `fit` / `preview` / `previewSrcList` / `lazy` / `sx` 与 `@lh-ui/vue3` 的 `LhImage` 同名同义；`img` 事件透传 `onLoad` / `onError`，失败占位（`error` prop，对应 plus 的 `#error` 插槽）在 `src` 变化时自动重置（plus 无此重置，与 avatar 纪律对齐）；懒加载走原生 `loading="lazy"` + `decoding="async"`；全屏预览器 `LhImageViewer` 独立导出，`createPortal` 到 body（对应 plus 的 teleport），渲染即打开、Esc 关闭、方向键切图、焦点圈 + 全命名工具按钮；附九语言文档与单测。
- 848c48d: # 新建 React 组件库：脚手架 + 基建层 + P0 十二组件 + 测试层 + docs 站骨架

  家族 web 血脉的 React UI 层（`@lh-ui/react`），与 `@lh-ui/vue3`（plus）、`@lh-ui/vue2`
  同源同构：组件逻辑、样式、主题、文案全部来自 `@lh-ui/share`，本库只写响应式胶水与 JSX。

  ## 首期交付
  - **脚手架**：package.json（唯一运行时依赖 `@lh-ui/share ^0.3.0`；peer react/react-dom
    `^18 || ^19`）、tsconfig 矩阵、eslint（含 react-hooks 插件）、prettier、vitest、changesets、
    pnpm workspace、仓库 AGENTS.md
  - **构建链**（照 vue2）：vite lib mode 按 mode 分五步（esm preserveModules / cjs / umd /
    build-styles 编译 share SCSS / tsc 镜像 d.ts），verify-dts 校验外置引用
  - **基建层**：ConfigProvider（Context + useMemo 纪律）、locale 适配（useSyncExternalStore
    订阅 share 单例）、16 个 hooks（useControlled / useTransition / 弹层四件套 + z-index /
    overlayStack / breakpoint / 主题切换）、imperative 服务（单例容器 + message 完整实现，
    notification / loading 留骨架）
  - **P0 十二组件**：config-provider / button / icon / input / select / checkbox / radio /
    switch / dialog / tooltip / tag / form，每组件四件套（types / 胶水 / tsx / index）
  - **测试层**：12 个组件 RTL spec + components-registry 反向扫描（防漏导出）+ hooks +
    locale + message；core 单测仍在 share 仓（家族红线）
  - **docs 站骨架**：VitePress（zh-CN 为主 + en 二级目录）、**ReactDemo.vue**（Vue 应用内
    createRoot 桥接 React demo）、DemoBlock、12 组件页 + 8 个 guide 页（含 Vue↔React
    迁移指南，登记 11 条实现差异）、dev 沙箱
  - **样式策略**：按需注入（对齐 vue2，非 plus 的全量注入），用户引 `theme.css` + `style/<name>`

  ## 相对 Vue 版的有意差异

  详见 `docs/guide/migration.md`。要点：Dialog 纯受控（去掉 plus 的 isVisible 中间态）、
  form validateField 修正异步 validator 等待（plus 同源缺陷，已在 bugfix-log R-01 登记
  待回填）、tooltip 受控简化（去掉 manual 开关）、select 定位统一走 useLhPopper。

  ## 验证

  2026-10-11 由 AI 代跑（用户授权）实跑全部门槛，结果：

  - **通过**：`pnpm install`、`pnpm typecheck`（0 错误）、`pnpm lint`（0 错误，4 个有意保留的
    warning）、`pnpm test`（16 文件 172 用例全过）、`build:esm` / `build:cjs` / `build:umd` /
    `build:styles`、`node scripts/verify-dts.mjs`（67 源文件 ↔ 67 声明文件，无越界导入）、
    dev 沙箱浏览器实跑（十二组件真实渲染，Dialog / Message / Tooltip 交互正常）
  - **阻塞（非本仓缺陷，见 bugfix-log 六-C 节）**：`build:dts` 残留 17 处 TS2724、
    `docs:build` 在 vitepress config 加载阶段失败——两者同源，都是 share 的
    `lh-prefix-naming` 改名 changeset 未发版、npm `@lh-ui/share@0.3.0` 仍是旧名所致
    （plus 仓 `docs:build` 实跑同样失败）。share 发版后随 `pnpm up` 自动收敛。
  - 实跑暴露并已修正的缺陷见 `docs/bugfix-log.md` 六-B 节（R-07 ~ R-20），含 locale 单例
    丢 this（R-07，首轮 72 用例失败的根因）、message duration 透传（R-08）等 14 项。

  ## 浏览器全面回归批次（2026-10-11，AI 代跑用户授权）

  在 ZCode 内嵌浏览器里逐组件、逐场景执行用户视角交互回归（新建 `dev/regression.html` +
  `dev/regression.tsx`，把 `docs/demos/` 全部 14 个 demo 同页铺开），14 个测试区两两覆盖：

  - **全部通过**：button（6 语义色 / 三档尺寸 / loading / disabled）、icon、tag（closable 真删除）、
    input（受控 / maxlength / password / clearable + R-17 修复后 autosize 随内容 40→56→76→80px）、
    select（aria 契约 / 键盘导航 / 选中回显 / 点击外部关闭 + R-19/R-20 修复后定位与宽度）、
    checkbox / radio（互斥 / 禁用守卫 / role 契约）、switch（Space 激活 / disabled / loading）、
    form（空提交 2 条 role=alert + aria-invalid / 提交 / 重置）、dialog（aria 契约 / 滚动锁 /
    四种关闭路径 / 焦点圈不逃逸）、tooltip（hover / focus / click / Esc / aria-describedby）、
    message（四类型 / 堆叠 / 按时消失）、config-provider（large 尺寸 + themeVars 主色精确到 #722ed1）
  - **本批次新发现并已修正**：R-17 textarea autosize 被 share 的 `min-height:100px` 架空、
    R-18 Input 未传 size 时类名拼出 `lh-input--undefined`、R-19 useLhPopper 与 useTransition
    时序缺陷导致弹出层定位永不计算、R-20 下拉面板 teleport 后宽度塌缩
  - **环境假象（非缺陷）**：该内嵌浏览器 `requestAnimationFrame` 一次不触发、
    `window.innerWidth/innerHeight` 恒为 0，均已在六-B 节登记说明；真实浏览器不受影响

- 5436562: # Input 新增 labelPosition / labelWidth，Form labelPosition 支持 bottom

  Input 新增两个 label 相关 prop：

  - `labelPosition`（`'float' | 'top' | 'left' | 'right' | 'bottom'`，默认 `'float'`）：label 从单一浮动形态扩展为五档位置。float 为浮动标签（聚焦 / 有值浮到左上缺口，有值失焦不回落）；top / bottom 为静态上下；left / right 与控件同行内联。
  - `labelWidth`（`string | number`，仅 left / right 位置生效）：label 定宽，数字按 px、字符串原样。

  同时 Form 的 `labelPosition` 类型扩为 `'left' | 'right' | 'top' | 'bottom'`，新增 bottom 档（label 位于控件下方），left / right 沿 Element Plus 口径 = 控件左侧 label 的文字对齐方式。

  同步补齐 label-position demo 与九语言文档（input / form Props 表 + label 位置示例）。

- 73f6510: 新增 InputNumber 计数器组件：仅输入数字，支持范围限制（min / max 钳制）、步长（step / stepStrictly 步长网格吸附）与精度（precision 取整）控制，上下按钮与键盘方向键步进，受控 / 非受控走 value / defaultValue / onChange（null 表示空值）；消费 `@lh-ui/share/core/input-number` 纯逻辑（incrementValue / decrementValue / clampValue / safePrecision / getInputNumberAria），并接上 core 的 `role="spinbutton"` 值域语义，API 与 `@lh-ui/vue3` 的 `LhInputNumber` 同名同义；附九语言文档与单测。
- 73f6510: # 新增 Layout 布局组件族

  对齐 lh-ui-plus 的 `LhLayout` 系，补齐 React 端页面级骨架组件：

  - 五件套 `LhLayout` / `LhLayoutHeader` / `LhLayoutAside` / `LhLayoutMain` / `LhLayoutFooter`，
    全部使用语义标签（`section` / `header` / `aside` / `main` / `footer`），landmark role
    由标签天然获得，类名 BEM 同 plus（`lh-layout` / `lh-layout-header` …）
  - 方向推断与 plus 同构：`direction` 显式控制（默认 `horizontal`），后代出现 `LhLayoutAside`
    时经 Context 登记自动切换为 `--vertical`（挂载即登记、卸载即注销），嵌套 Layout 只响应
    最近父级；share 暂无 core/layout 纯函数模块，推断逻辑在本库 `use-layout.ts` 内与 plus
    的 index.vue 保持一致，sx 求值仍复用 `@lh-ui/share/core/shared` 的 `sxToStyle`
  - props 与 plus 同名同义：Layout 收 `direction` / `sx`，Aside 收 `width`（数字转 px、
    字符串原样透传）/ `ariaLabel` / `sx`，Header / Main / Footer 共用 `sx`
  - 文档站补齐：demo（`docs/demos/layout/basic.tsx`，文案走 `docs.layout.*` 九语言包）、
    九份 mdx（根中文 + en/zh-TW/ja/ko/es/fr/ar/ru 译本，样式
    `import '@lh-ui/react/style/layout'`）、侧边栏「基础组件」组（grid 之后）
  - 单测 `tests/components/layout.spec.tsx`：语义标签 / 方向类名 / Aside 登记与注销 /
    嵌套就近响应 / width 与 ariaLabel / sx 透传

- 73f6510: 新增 Menu 导航菜单组件（`LhMenu` + `LhMenuItem` + `LhSubMenu` + `LhMenuItemGroup`，对齐 `@lh-ui/vue3` 的同名组件）：消费 `@lh-ui/share/core/menu` 纯逻辑（容器 / 叶子项 / 子菜单 / 分组类名、`toggleMenuOpen` 展开态切换、`moveMenuFocus` 焦点遍历、`getMenuItemAria` / `getSubMenuAria` 无障碍属性包）；`mode` 支持 horizontal（根节点 `role="menubar"`，子菜单悬停 / 点击经 useLhPopper 飞出，嵌套子菜单向右展开）与 vertical（子菜单内联展开，高度过渡复用 share 样式源的 `grid-template-rows: 0fr/1fr`，无 JS 测高）；`collapse` 折叠为图标条（子菜单改为飞出面板），`uniqueOpened` 手风琴单开（再次点击允许零开）；受控 / 非受控双模式——plus 的 `modelValue` v-model 映射为 `value` / `defaultValue` / `onSelect`，`openeds` v-model 映射为 `openeds` / `defaultOpeneds` / `onOpenedsChange`，`select` / `open` / `close` 事件对应 `onSelect` / `onOpen` / `onClose`（嵌套子菜单的 indexPath 逐级前置累计）；垂直模式根节点委托 ↑/↓ 跨边界焦点遍历（跳过禁用项与收起面板内项），叶子项 Enter / Space 激活，子菜单标题 Enter / Space / → 展开、← / Escape 收起；面板无障碍名取 share 语言包 `menu.submenuLabel`；plus 的 `#title` 插槽合并为 ReactNode 类型的 `title` prop，默认插槽合并为 `children`。附九语言文档与单测。
- 73f6510: # 新增四个组件：AutoComplete / Mentions / Text / Link

  - **LhLink**：文字超链接（类型 / 下划线三态 / 禁用拦截 / 前后置图标 / 原生锚点属性透传）
  - **LhText**：排版文本（h1~h6 / p / caption 八级 + 语义色 + strong/italic/underline/mark/code + 单行与多行省略 + copyable 剪贴板降级）
  - **LhAutoComplete**：输入补全（combobox 语义 / 过滤定制 / trigger 聚焦态 / clearable / 键盘导航 / FormItem 校验接入）
  - **LhMentions**：@ 提及（光标上下文识别、邮箱伪前缀排除、CJK 不误判、选中写回 + 光标重置）
  - 共享层（@lh-ui/share）同步新增四处 core 纯函数 + BEM 样式 + 十语言词条 + core 单测
  - 4 份组件 spec（46 例）、registry 名单 55→59、docs 页 + 4 组 demo、九语言文档镜像、changeset

- 73f6510: 新增 Progress 进度条组件：线形与圆形两种形态，消费 `@lh-ui/share/core/progress` 纯逻辑（百分比钳制、normal 达 100 自动转 success、颜色解析、圆形周长换算），API 与 `@lh-ui/vue3` 的 `LhProgress` 同名同义；附九语言文档与单测。
- 73f6510: 新增 Rate 评分组件：只读展示 / 交互打分 / 半星 / 自定义字符与数量，消费 `@lh-ui/share/core/rate` 纯逻辑（评分钳制、星级填充档位、步进、aria 文案），API 与 `@lh-ui/vue3` 的 `LhRate` 同名同义（受控/非受控走 value / defaultValue / onChange），键盘方向键调分、Home/End 归零打满；附九语言文档与单测。
- 73f6510: # 新增 Avatar 头像组件

  对齐 lh-ui-plus 的 `LhAvatar`，补齐 React 端头像组件：

  - 四件套 `src/components/avatar/`（Avatar / use-avatar / types / index），消费
    `@lh-ui/share` 的 `getAvatarClassNames` / `getAvatarText` / `isImageSource` 纯函数，
    props 与 plus 同名同义（`src` / `alt` / `icon` / `text` / `shape` / `size` / `fit` / `sx`）
  - React 无插槽：plus 的 `#icon` 与 `icon` prop 合并为一个 ReactNode prop
    （字符串按内置 LhIcon 图标名解析），`#default` 兜底插槽映射为 `children`
  - 回退顺序与 plus 一致：图片 → 图标 → 文字首字 → 自定义兜底；图片加载失败触发
    `onError` 并走回退（src 变化时重置失败标记）
  - 文档站补齐：demo（`docs/demos/avatar/basic.tsx`，文案走 `docs.avatar.*` 九语言包）、
    九份 mdx（根中文 + en/zh-TW/ja/ko/es/fr/ar/ru 译本）、侧边栏「基础组件」组
    （badge 之后）
  - 单测 `tests/components/avatar.spec.tsx`：类名/默认值/回退顺序/onError/无障碍属性

- 73f6510: 新增 Segmented 分段选择器组件（对齐 lh-ui-plus 的 `LhSegmented`）：消费 `@lh-ui/share/core/segmented` 纯逻辑（`normalizeSegmentedOptions` 选项规范化、`getSegmentedClassNames` 类名计算）；受控 / 非受控双模式（plus 的 `modelValue` v-model 映射为 `value` / `defaultValue` / `onChange` 三件套），`options` 支持字符串快捷写法与 `{ label, value, disabled }` 对象，`disabled` 整组禁用、单项 `disabled` 原生禁用，`block` 撑满容器；键盘方向键四向移动与 plus 逐键对齐（`ArrowRight` / `ArrowDown` 前进、`ArrowLeft` / `ArrowUp` 后退，跳过禁用项、首尾循环，复用 core 的 `getNextListIndex`）；无障碍与 plus 一致（根 `role="radiogroup"`、选项 `role="radio"` + `aria-checked`，roving tabindex 选中项 / 首个启用项持有焦点位）。附九语言文档与单测。
- 848c48d: # notification / loading 命令式服务完整实现

  - **notification**：`notification.info/success/warning/error/danger(options)` → `{ close }`，
    支持 `title` / `content` / `duration`（默认 4500）/ `position`（四角，默认 top-right）/
    `showClose` / `onClick` / `onClose`；字符串简写只渲染标题行。条目自管退场动画
    （`lh-notification-slide-*`，280ms），`closeAll()` 一次清空。对象式 API 对齐 plus 的
    `Notification(options)`。**FLIP 让位动画未实现**（React 无 transition-group 等价原语）。
  - **loading**：`loading.show({ target?, text?, background?, lock? })` → `{ close }`。
    与 message / notification 不同：需挂到任意目标元素（全屏或局部），走 per-instance
    `createRoot`；`lock` 锁定目标滚动并对非全屏目标设 `inert`，`static` 定位自动补
    `relative`，关闭时全部还原。文案默认取语言包 `loading.text`。
  - 文档：新增 message / notification / loading 三个组件页（反馈组件组），
    更新 quickstart / faq / migration 中「首期占位」的过时描述。

- 73f6510: 新增 Slider 滑块组件（LhSlider）：对齐 lh-ui-plus 的 LhSlider API（value/defaultValue/min/max/step/disabled/range/showInput/size/marks），消费 `@lh-ui/share/core/slider` 纯函数（钳制取刻度、值 ⇄ 位置换算、类名与 aria 组装）；Pointer Events 拖拽（监听器随拖拽挂卸，拖拽中受控也跟随指针、抬起才提交）+ WAI-ARIA 键盘导航（方向键按 step、PageUp/Down 大步进、Home/End 直达极值，range 不越过另一端）；thumb 为 role="slider" + aria-valuemin/max/now；附九语言文档、demo 文案与单测。
- 73f6510: 新增 LhSpinner 组件（导出 LhSpinner / useLhSpinner / LhSpinnerProps / LhSpinnerSize），与其他端的 spinner 能力对齐。
- 73f6510: # 新增 Statistic 统计数值组件

  对齐 lh-ui-plus 的 `LhStatistic`，消费 `@lh-ui/share` 的 `core/statistic` 纯函数：

  - props 与 plus 同名同义：`value`（数值或超大数字符串）、`title`、`prefix`、`suffix`、
    `precision`（小数精度，内部经 `safePrecision` 净化）、`separator`（千位分隔符，默认 `,`，空串关闭分组）
  - React 无插槽：plus 的 `#title` / `#prefix` / `#suffix` 合并为同名 ReactNode props
  - 类名与 plus 模板一致：`lh-statistic` / `lh-statistic__title` / `__content` / `__prefix`
    / `__value` / `__suffix`，数值元素带 `aria-live="polite"`
  - 超大数字符串走 share 的全字符串格式化路径，精度与千位分组不丢失
  - 随附 docs demo + 九语言 demo 文案、九份组件文档（根中文 + 八语种译本）、
    侧边栏「基础组件」分组（badge 之后）与组件单测

- 73f6510: # 新增 Table 表格组件

  对齐 lh-ui-plus 的 `LhTable`，消费 `@lh-ui/share` 的 `core/table` 纯函数
  （列归一化 / 排序 / 筛选 / 虚拟滚动区间全部与 plus 同源）：

  - Props 与 plus 同名同义：`data` / `columns` / `height` / `maxHeight` / `rowHeight` /
    `stripe` / `border` / `size` / `rowKey` / `defaultSortProp` / `defaultSortOrder` /
    `sorter` / `resizable` / `defaultFilteredValues` / `filteredValues` / `sx`
  - plus 的具名插槽在 React 合并：`<column.slot>` 作用域插槽 → 列配置的
    `render(row, value, index)` 渲染函数；`#empty` 具名插槽 → `empty` prop；
    `update:filteredValues`（v-model）→ `onFilteredValuesChange` 回调（受控 /
    非受控双模式）；事件按本仓约定加 `on` 前缀（onSortChange / onRowClick /
    onFilterChange / onColumnResize）
  - 能力全覆盖：排序（asc → desc → 取消循环，`aria-sort` 同步）、固定列
    （CSS sticky + 投影）、斑马纹、边框、尺寸、多级表头（children 嵌套 + colspan /
    rowspan 补齐）、列筛选（飞出面板 + 多选 / 单选 + 受控）、列宽拖拽（鼠标 +
    键盘 ←/→ ±10px，下限 40px）、虚拟滚动（height 即启用，`computeRange` 共享内核）
  - DOM 语义升级为原生 `table / thead / tbody / th / td`（plus 为 div + role）：
    列头 `th` + `aria-sort` + `scope`，组列头 `colspan` / `rowspan`；类名 BEM 与 plus
    一致，样式仍取自 `@lh-ui/share/styles/table` 唯一源；虚拟滚动的 phantom/window
    div 结构等价改写为上下 spacer 行（语义 tbody 不允许 div 子级），行内
    `display` 归一化已注释说明
  - 随附 docs demo（含与 `LhPagination` 的分页联动示例）+ 九语言 demo 文案、
    九份组件文档（根中文 + 八语种译本）、侧边栏「反馈组件」分组（plus 归属照搬）
    与组件单测

- 73f6510: 新增 TimePicker 时间选择器组件（`LhTimePicker`，对齐 `@lh-ui/vue3` 的 `LhTimePicker`）：消费 `@lh-ui/share/core/time-picker` 纯函数（`generateTimeColumn` / `filterTimeColumnByRange` / `getHourRange` 出时 / 分 / 秒列选项，`formatTime` 展示格式化，`extractTime` / `createDateTime` 值同步与提交，`isValidTime` 合法性判定，`wrapTimeValueInRange` / `clampTimeValue` 范围回绕与收敛，`getTimePickerTriggerAria` / `getTimePickerPanelAria` / `getTimePickerColumnAria` 无障碍属性包）。`modelValue` / `update:modelValue` 映射为 `value` / `defaultValue` / `onChange` 三件套；`format` 不含 `ss` 时只出时 / 分两列，`start` / `end` 与 0~23 求交集划定小时列范围，`stepHour` / `stepMinute` / `stepSecond` 控制步长，`arrowControl` 显示列头上下箭头按钮；键盘逐条对齐 plus：触发器 Enter / Space / ↓ 开面板并把焦点放进小时列，列内 ↑ / ↓ 按 step 步进（含回绕与范围收敛）、← / → 跨列跳焦、Enter / Space 确认、Escape 关闭并归还焦点；滚轮步进改挂非 passive 原生监听（React 根节点 wheel 为 passive，preventDefault 失效）。定位复用 `useLhPopper`（差异：plus 手写 fixed 定位无翻转），面板 teleport 到 body，过渡类名与 share 样式源 `lh-fade-in-*` 一致；面板 `aria-controls` 指向真实面板 id（plus 指向 class 落空），打开面板时补上各列激活项的滚动定位。附九语言文档、demo 与单测。
- 73f6510: 新增 Timeline 时间线组件（`LhTimeline` + `LhTimelineItem`）：纵向事件流，语义 `<ol>` 列表；`mode="alternate"` 左右交替布局、`type` 语义着色圆点、`hollow` 空心节点；消费 `@lh-ui/share/core/timeline` 纯逻辑（容器 / 条目类名、交替侧计算）；plus 的 #default / #timestamp / #dot 三个插槽分别合并为 `children` / `timestamp` / `dot`（ReactNode props），索引与末项标记由父组件 `cloneElement` 同步注入（替代 plus 的 setup 注册，首帧即正确）；API 与 `@lh-ui/vue3` 的 `LhTimeline` 同名同义；附九语言文档与单测。
- 73f6510: 新增 Transfer 穿梭框组件（对齐 lh-ui-plus 的 `LhTransfer`）：消费 `@lh-ui/share/core/transfer` 纯逻辑（`partitionTransferData` 分区、`moveTransferKeys` 迁移、`toggleTransferCheckAll` 全选、`getTransferCheckAllState` 半选判定、`filterTransferItems` 搜索过滤）；受控 / 非受控双模式（plus 的 `modelValue` v-model 映射为 `value` / `defaultValue` / `onChange` 三件套，值语义与 plus 一致——value 为左侧（源）保留的键列表），`onChange` 回传新源侧键列表与迁移方向（`left-to-right` / `right-to-left`），迁移后自动清空勾选；双栏均为 `role="listbox"` + `aria-multiselectable`（APG listbox pattern），头部全选框支持 `indeterminate` 半选态，面板内搜索框按大小写不敏感过滤，`label` 缺失时按 core 契约回退显示 `key`；键盘逐键对齐 plus（上下键在过滤后列表内移动并跳过禁用项、`Enter` / `Space` 勾选、左右键跨栏跳焦、`Escape` 重置回锚点，roving tabindex 焦点锚定最近勾选项、锚点禁用时回落首个可用项）；类名 BEM 与 plus 同名（`lh-transfer` / `lh-transfer-panel__*` / `lh-transfer__button`），样式由 `@lh-ui/share/styles/transfer` 单一来源提供。附九语言文档、demo 文案与单测。
- 73f6510: 新增 Tree 树形控件组件：消费 `@lh-ui/share/core/tree` 纯函数（拍平 flattenTree、勾选级联 toggleCheckKeys、半选 getNodeCheckState、懒加载合并 mergeLoadedChildren / isNodeLoadable、键盘导航 moveTreeFocus 全部复用 core，不复制逻辑），三组键态（展开 / 选中 / 勾选）各自独立受控 / 非受控双模——plus 的 `v-model:expanded-keys` 等受控 v-model 映射为 React 惯用的「受控 prop（expandedKeys / selectedKeys / checkedKeys）+ default 值 + onXxxChange 回调」三件套，传键组即受控；`showCheckbox` 级联勾选与半选回溯、`checkStrictly` 父子不联动、`multiple` 多选、`expandOnClickNode` 点击展开（默认开启与 plus 显式缺省一致）、`lazy` + `load` 懒加载（resolve 提交子节点并自动展开、reject 或抛错取消、加载中箭头旋转）；键盘对齐 APG tree pattern（↑/↓ 循环跳禁用、→ 展开进首子、← 收起回父级、Home/End 首末、Enter 激活、Space 勾选或激活，roving tabindex + 焦点查询限定组件根内避免多实例串扰）；plus 的 `#node` / `#empty` 作用域插槽对应 `renderNode` / `renderEmpty` 渲染函数；类名 BEM 与 aria 属性全量对齐 plus（role="tree"/treeitem/checkbox，半选 aria-checked="mixed"）；API 与 `@lh-ui/vue3` 的 `LhTree` 同名同义；附九语言文档、demo 与单测。
- 73f6510: 新增 TreeSelect 树形选择器：下拉触发器 + LhTree 面板组合（share core 无 tree-select 模块，按 plus / vue2 的组合方式实现，展开 / 勾选联动经 LhTree 的受控键组接口消费 core/tree 纯函数）；单选返回 `string`、多选（勾选框，父子级联、禁用子树跳过）返回 `string[]`，回显按「、」连接；面板定位走 useLhPopper、显隐走 useTransition（lh-fade-in 过渡类），`teleported` 控制是否挂到 body；行为取 vue2 修正为准——多选勾选态从 value 受控回灌（面板重开不丢勾选）、非叶子节点首次点击只展开不选中；plus 的 `modelValue` / `update:modelValue` 对应 `value` / `onChange`，ref 补齐 `open()` / `close()` / `toggle()` / `clear()`（对齐本库 LhSelect 惯例）；附九语言文档、demo 与单测。
- 73f6510: 新增 Upload 上传组件：隐藏 `input[type=file]` 触发（aria-label 命名）+ 拖拽区（dragover / dragleave / drop 均 preventDefault，对齐 plus），文件列表含名称 / 大小 / 进度（role=progressbar）/ 失败原因 / 移除按钮；校验链（maxCount → maxSize → accept）与状态机（ready / uploading / success / fail）全部复用 `@lh-ui/share/core/upload` 纯函数（归一 accept、uid、不可变 patch / remove）；上传请求由使用方经 `request` prop 提供（库不内置 HTTP 客户端，进度经 onProgress 回调驱动，真实 XHR 在使用方 onprogress 里调用）；plus 的 `@change` / `@success` / `@error` / `@remove` 对应 `onChange` / `onSuccess` / `onError` / `onRemove`，default 插槽合并为 `children`；附九语言文档与单测。
- 73f6510: 新增 VirtualList 虚拟列表组件：只渲染可视窗口切片（phantom 撑出全量高度 + window 平移定位，DOM 结构与 plus 同构），支持定高（共享内核 computeRange）与动态高度（itemSize 预计算偏移 + 二分查找）两种模式；plus 的 `#default` 作用域插槽（`{ item, index }`）对应 `renderItem` 渲染函数；消费 `@lh-ui/share/core/virtual-list` 纯逻辑，API 与 `@lh-ui/vue3` 的 `LhVirtualList` 同名同义；附九语言文档与单测。
- 848c48d: # 新增 Wave A 六组件：Divider / Space / Card / Empty / Skeleton / Alert

  按 plus 扩充计划的第一批（布局 + 反馈基础件）补齐六个组件，全部与
  `@lh-ui/vue3`（plus）同名同义同构：逻辑复用 `@lh-ui/share/core` 纯函数，
  样式复用 `@lh-ui/share/styles`，React 侧只写薄渲染与响应式胶水。

  ## 新增组件
  - **LhDivider 分割线** —— 水平/垂直、虚线、文案对齐；带文案 `role="separator"`，
    纯装饰 `role="presentation"`
  - **LhSpace 间距** —— 预设档位 / 数字 / `[水平, 垂直]` 三种 size，间距交原生 CSS `gap`，
    不包裹子项
  - **LhCard 卡片** —— 封面/头部/正文/底部四区，`shadow` 三档，`clickable` 时整卡承担
    button 键盘语义，`loading` 时正文区换骨架占位
  - **LhEmpty 空状态** —— 内置水墨内联插画（主题变量着色），自定义图片/描述/动作区，
    `role="status"` 温和播报
  - **LhSkeleton 骨架屏** + **LhSkeletonItem** —— 文本行数与末行收窄算法、头像占位、
    `aria-busy` + 占位块 `aria-hidden`
  - **LhAlert 警告提示** —— 四种类型、标题、朴素样式、类型图标、可关闭（内部非受控）；
    `warning`/`danger` 走 `role="alert"`，`info`/`success` 走 `role="status"`

  ## 同步更新
  - `src/index.ts` 追加六个组件的命名导出（`LhSkeleton` / `LhSkeletonItem` 成对导出）
  - 组件注册表测试期望名单更新为 18 个目录
  - 六个组件的 RTL 测试 + VitePress 文档页与 sidebar 条目

- 848c48d: # 新增 Wave B 四组件：Breadcrumb / Pagination / Tabs / Steps

  按 plus 扩充计划的第二批（导航骨架）补齐四个组件，全部与
  `@lh-ui/vue3`（plus）同名同义同构：逻辑复用 `@lh-ui/share/core` 纯函数，
  样式复用 `@lh-ui/share/styles`，React 侧只写薄渲染与响应式胶水。

  ## 新增组件
  - **LhBreadcrumb 面包屑** + **LhBreadcrumbItem** —— 自定义分隔符、`maxItems` 折叠
    （首项 + 省略号 + 末项）与点击展开；末项 `aria-current="page"`
  - **LhPagination 分页** —— 受控 / 非受控双模式、`siblingCount` 页码区间、
    `showTotal` / `showSizeChanger` / `showJumper`、`simple` 紧凑模式、总页数缩小时
    自动钳制回末页
  - **LhTabs 标签页** + **LhTabPane** —— `line` / `card` 两种外观、`closable` / `addable`、
    APG tabs pattern 完整键盘导航（方向键 / Home / End / Delete 关闭、roving tabindex）、
    tab 与 panel 双向 aria 关联
  - **LhSteps 步骤条** + **LhStep** —— 横向 / 纵向、`clickable` 可点击导航
    （未来步骤不可点）、`status` 整体覆盖、横向折行连接线自动隐藏、
    `themeVars` 组件级主题变量

  ## 同步更新
  - `src/index.ts` 追加「Wave B：导航组件」分组与四个组件的命名导出
    （`LhBreadcrumb` / `LhBreadcrumbItem`、`LhTabs` / `LhTabPane`、
    `LhSteps` / `LhStep` 成对导出）
  - 组件注册表测试期望名单更新为 22 个目录，复合组件成对导出断言补齐
  - 四个组件的 RTL 测试（59 例）+ VitePress 文档页、demo 与 sidebar 新增「导航组件」分组
  - `docs/.vitepress/theme/index.ts` 补齐 Wave A + Wave B 共十个组件的样式注入
    （此前 Wave A 六个样式仅缺注入，文档页无样式）

- 848c48d: # Wave C：popover / popconfirm / drawer / dropdown 四组件

  - **popover 气泡卡片**：`trigger` 默认 click；`title` / `content` 双区结构；`visible` 受控
    （`useControlled`）；复用 `useLhPopper` / `useLhTrigger` / `useLhClickOutside` 基建，
    溢出视口自动翻转、滚出收起；click 触发按 `role="dialog"` 圈焦（对齐 plus 的 isModal）；
    `lh-popover-fade-*` 自研过渡。
  - **popconfirm 气泡确认框**：`role="alertdialog"`，打开即圈焦；`type`（info / warning / danger，
    默认 warning）切换图标；确认 / 取消按钮文案走语言包（`popconfirm.confirm` / `popconfirm.cancel`）；
    确认 / 取消 / Esc 均先回调后关闭。
  - **drawer 抽屉**：clone dialog 的弹层栈 + 滚动锁 + `beforeClose` 拦截；方向 `right` / `left` /
    `top` / `bottom`，`size` 经 core 的 `normalizeDrawerSize` / `getDrawerPanelStyle` 按方向落到
    width / height；`maskClosable` 默认 false（core 的 `canDrawerClose`）；焦点圈只在 `lockScroll`
    打开时启用（`shouldDrawerTrapFocus`）；`onCloseStart` 生命周期。
  - **dropdown 下拉菜单（复合）**：`LhDropdown` + `LhDropdownItem` + Context；菜单 `role="menu"`、
    菜单项 `role="menuitem"`；trigger 支持 hover / click / contextmenu；APG menu pattern 键盘导航
    （`getNextListIndex` 循环跳禁用、Home / End、Enter / Space 激活、Esc 关闭并归还焦点）；
    roving tabindex（Context 注册 DOM + `activeEl` 锚点）；`onCommand` 命令式编程 +
    `hideOnClick` 自动关闭。菜单内容由 `dropdown` prop 传入（对应 plus 的 `#dropdown` 插槽）。
  - 注册：`src/index.ts` 新增 4 个导出块（复合组件成对导出 `LhDropdown` / `LhDropdownItem`），
    registry 测试组件清单 22 → 26。
  - 文档：4 个组件页 + demo + en i18n 骨架，反馈 / 导航组件组各增条目，
    `docs/src/css/custom.scss` 追加 4 条样式 `@use`。
  - 测试：popover 10 / popconfirm 11 / drawer 16 / dropdown 17 用例。

### Patch Changes

- 0fac0d3: # dev 沙箱端口让开 share 文档站

  dev 沙箱（`dev/vite.config.ts`）端口 5180 → **5175**：share 文档站固定占 5180，
  两者同时启动会互抢。调整后家族端口表为：沙箱组 plus 5173 / vue2 5174 / react 5175 /
  uniapp-h5 5176，文档站组 5177-5187。仅 dev 体验调整，不影响构建产物。

- 8f13acb: 文档站页脚接入家族统一备案/版权方案（机制见家族 docs/备案资源同步方案.md）：

  - 页脚新增备案行（中文界面展示「版权 | 宁ICP备2024006574号 | [公安图标]苏公网安备32040002010537」，非中文仅版权），数据由工作区根 `scripts/sync-beian.mjs` 从 `lh-feng-mo-workspace` 真源同步到 `docs/.beian/beian.json`，结束年份动态取当前年。
  - 站点差异化入口 `docs/.beian/beian.local.json`（深合并，未覆盖项继续随真源）。locale 差异由 src/theme/Footer/Copyright 覆写组件处理（原 i18n footer.json 的 copyright 键经构建产物验证不生效，已清理）。

- 8f13acb: 文档站搜索结果图标（favicon）与社交分享图补齐（家族统一整改，机制见家族 docs/SEO提交与曝光指南.md「搜索结果图标」一节）：

  - 品牌图标统一为家族 logo（靛蓝印章 + lh 字标，源 lh-ui-plus/docs/public/logo.svg），栅格化产物（favicon.ico 16/32/48、apple-touch-icon 180、og.png 512）分发到本站静态目录。
  - head 补齐 icon 声明：SVG 主链接 + ICO fallback（供 Bing/Google 等搜索引擎与老浏览器）+ apple-touch-icon；社交卡片补 og:image / twitter:image。

- 8f13acb: 文档站语言切换体验改进：

  - 切换语言由整页 `<a target="_self">` 跳转（push）改为拦截后 `location.replace()`：语言切换被视为「同一页换语言」而非新页面，浏览器回退不再逐语言回退堆积历史条目，back 直达切换前页面。拦截器挂在 swizzle 的 `Root.tsx` 上，限定在 `.navbar` / `.navbar-sidebar` 内的同源链接且目标 URL 首段（去 baseUrl）与当前 locale 不同时才替换；修饰键（ctrl/meta/shift/alt）与 `target="_blank"` 不拦截，保留原行为。
  - `i18n.locales` 加内容门禁：目标语言内容目录 `i18n/<locale>/docusaurus-plugin-content-docs/current/` 尚不存在时不注册该语言（切换器不展示空内容语言，避免点击后整站回退中文），目录出现后守卫自动失效，无需手工撤销。默认语言 zh-CN 始终保留。

- 73f6510: 文档站换用家族新品牌 logo（AIGC 新标，母版存 docs/部署/favicon-src/masters/，机制见家族 docs/SEO提交与曝光指南.md「搜索结果图标」一节）：

  - 旧品牌标（靛蓝印章 + lh 字标 SVG）废止，改用新品牌 logo 的 PNG 栅格体系：logo.png（浅底主标，真透明）/ logo-dark.png（暗底主标，浅色字标透明）/ logo-banner.png（首页横幅）/ favicon.ico 16/32/48 / apple-touch-icon 180 / og.png 512。
  - 导航栏新增品牌 logo 展示（明暗双图自动切换）；favicon head 声明改指 logo.png；og:image / apple-touch-icon 换用新品牌深色方版。
  - 首页 hero 区新增家族统一横幅。
  - empty 组件文档 demo 的占位图随品牌资产迁移（logo.svg → logo.png）。

- 848c48d: 文档站站点互链与 homepage 统一到家族部署域名 `www.lhgb.top/lhui/{库名}/`：

  - `docs/.vitepress/config.ts` 中英文 nav 的「Vue3 版 / Vue2 版」互链原指向
    `lh-ui-plus.lhgb.top` / `lh-ui.lhgb.top`（旧规划域名，Nginx 未配置），改为
    `https://www.lhgb.top/lhui/plus/` 与 `https://www.lhgb.top/lhui/vue2/`
  - `package.json` 的 `homepage` 同步改为 `https://www.lhgb.top/lhui/react/`

- 8f13acb: 文档站 SEO 增强（家族统一整改，机制见家族 docs/SEO提交与曝光指南.md）：

  - docusaurus headTags 补齐 JSON-LD SoftwareApplication 结构化数据（文案与家族 docs/部署/seo-meta.json 同源）。

- 848c48d: 修复文档站从未成功构建过的三处阻断性 bug（本次首次 `pnpm docs:build` 暴露）：

  - **`docs/demos/dialog/basic` 对应页 `docs/components/dialog.md`**：Props 表格「说明」列里
    `Promise<false>` 裸写未加反引号，markdown-it 把 `<false>` 当作 HTML 开始标签，
    Vue 编译报「Element is missing end tag」。改为 `` `Promise<false>` `` 行内代码。
  - **`docs/guide/theme-customization.md`**：`::: tip` 容器内的内联代码
    `` `style={{ '--lh-primary-color': x }}` `` 里双花括号逃逸出 markdown-it（只转义
    `& < > " '`，不转义 `{`），被 Vue 模板编译器当成插值表达式，报「Did not expect a
    type annotation here」。改为 `{ { ... } }`（中间留空格打断双花括号）。
  - **`docs/.vitepress/components/ReactDemo.vue`**：`createRoot` 误从 `'react'` 导入，
    React 18/19 的该 API 实际在 `react-dom/client`；SSR 阶段 Node 的 ESM 加载器对 CJS 包
    做命名导出检查，`react` 无此导出直接报「Named export 'createRoot' not found」。
    拆为 `createElement` from `react` + `createRoot` from `react-dom/client`。

- 300c209: 修复文档站（Docusaurus）从未成功构建过的四处阻断性 bug（本次批量构建十站时首次暴露）：

  - **`docs/docusaurus.config.ts` 导航栏自定义类型未带 `custom-` 前缀**：
    `navbar.items` 里的 `{ type: 'PresetThemeSwitcher' }` 未通过配置校验
    （`@docusaurus/theme-classic` 的 `CustomNavbarItemRegexp` 要求自定义类型以
    `custom-` 开头），报「Bad navbar item type PresetThemeSwitcher」。改为
    `custom-presetThemeSwitcher`。
  - **`docs/src/theme/NavbarItem/ComponentTypes.ts` 缺失**：运行时按 type 查
    `ComponentTypes[type]` 取组件，未注册会抛「No NavbarItem component found for type」。
    补上 swizzle 版注册表。注意不能 `import ... from '@theme/NavbarItem/ComponentTypes'`
    再展开——该别名会被 `createThemeAliases` 解析回本文件自身形成自引用，SSR 抛
    `Cannot access '__WEBPACK_DEFAULT_EXPORT__' before initialization`；
    需逐个引入 `@theme/NavbarItem/*` 各原始子组件再组装。
  - **`docs/docusaurus.config.ts` 的 `DefinePlugin` 未定义**：`import webpack from 'webpack'`
    的默认导入在 ESM interop 下取不到命名导出，SSR 时 `__LH_DOCS_LOCALE__` 未注入。
    改为 `import { DefinePlugin } from 'webpack'`。
  - **`translate()` 导入路径笔误**：`docs/src/pages/index.tsx` 从 `@docusaurus/Translator`
    导入（多了 r），Docusaurus 用细粒度别名 `@docusaurus/<文件名>` 指向
    `core/lib/client/exports/<文件名>`，正确来源是 `@docusaurus/Translate`。
  - **`theme-studio.mdx` 容器标题里的 `<style>` 未转义**（中英两份）： admonition 标题
    `:::warning[只能写 <style> 元素]` 里的 `<style>` 被 MDX 当作未闭合 JSX 标签，
    报「Expected a closing tag for `<style>`」。改为 `&lt;style&gt;`。

- 5436562: # loading 服务滚动锁竞态修复【P1】

  两条锁死路径：① 同一 target 连续 `show()`：旧实例只 unmount 不还原 overflow/inert，新实例的原始值快照读到 `'hidden'`；② `show → close → 200ms 内再 show`：close 的还原延迟到退场动画结束才执行，新实例同样把残留的 `'hidden'` 当原始值快照，二次 close 后 body/target 永久 `overflow: hidden`。修正：锁（overflow/inert/position）在 close 时**同步还原**，退场动画只延迟 `root.unmount()`（提前 200ms 还原滚动无视觉影响）；`show` 的 existing 分支先 `restoreInstance` 再卸载。

- 73f6510: 修复 `LhWatermark` 水印层样式键未做端边界转换的问题：share core 返回的 `layerStyle` 为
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

- 848c48d: 修复 trigger: 'change' 规则的两处缺陷：

  - **LhSelect 选中选项不触发 change 校验**：选项点击只产生 click 事件，没有原生 change
    事件冒泡到 FormItem 内容区，`trigger: 'change'` 的规则在自定义控件上完全不生效。
    现把 `validateChange(value)` 挂到 `LhFormItemContext`，LhSelect 在选中 / 清空时
    主动带着新值触发，与原生控件的冒泡路径对齐。
  - **change 校验滞后一拍**：React 的状态更新与事件派发不在同一拍，校验回头读 model
    会拿到旧值，错误态总是慢一拍清除。FormItem 现在取事件目标的新值参与校验
    （勾选类控件仍走 model，其 value 不代表选中态）。

- 5436562: # 命令式服务健壮性 + 弹层族修复批次

  ## message / notification 定时器整体重建【P1】

  timer effect 此前依赖 `[items]`：每入队 / 移除 / 退场一条都 `clearTimeout` **全部**已有定时器再重排，持续消息流下旧消息的倒计时被反复重置、永不自动消失。改为 **per-record 定时器表**（`timersRef`）：入队各启各的，移除 / 清空 / 卸载时清理对应 timer；对齐 Vue 两端「每条 record 各设一个定时器」的口径。补回归测试：连续入队不重置既有倒计时。

  ## destroyAll 不触发 onClose【P1】

  `dispatch({type:'clear'})` 后紧接着同步 `unmountHost`，`setItems` 的更新函数随 `root.unmount` 被丢弃、onClose 永不执行。队列与定时器改用同步 ref 镜像（listener 由 dispatchAction 同步调用）：clear 分支同步遍历触发 onClose 再卸载。补 destroyAll onClose 回归测试。

  ## 滚动锁引用计数

  Dialog / Drawer / Loading 改用 share 新模块 `lockScrollTarget` / `unlockScrollTarget`（body 锁单源，多弹层叠加互不覆盖）；loading 的 close→show 竞态同步解（锁同步还原、existing 分支先还原旧锁）。

  ## select / cascader 清除按钮文案统一

  `t('select.clear', ...)` 的 fallback 由「清除选择」统一为「清空」（与 share 语言包值一致）。

  ## time-picker 回显未提交态【P1】

  `formatDisplay` 改为对绑定值 `extractTime` 后格式化（范围外小时按 hourRange 收敛）；`open()` 补 `syncColumnsFromModel` 打开即重置内部列（与 plus / vue2 同款修复）。

- 848c48d: # 开源化与 GitHub 发包链路接入

  - 新增 Apache License 2.0（LICENSE），`package.json` 的 `repository` / `bugs` 修正为家族组织 `lhgb-top`（原误写 `lh-ui`）
  - 新增 `scripts/push-release.mjs`：推 master + `@lh-ui/react@<版本>` tag 到 GitHub，触发 release.yml 自动留档（支持 `--dry-run` 自检）
  - 新增 `scripts/release-notes.mjs`：从 CHANGELOG.md 提取指定版本发行版说明
  - 新增 `.github/workflows/ci.yml`（lint / typecheck / test / build / verify:dts / docs:build 全量门禁）
  - 新增 `.github/workflows/release.yml`：tag 触发，从 npm 拉原版 tarball 建 GitHub Release 并同步 Gitee
  - `package.json` 补 `release`（= changeset publish）与 `release:push` 脚本
  - `.changeset/config.json` 的 `baseBranch` 由 `main` 改为 `master`（家族默认分支统一）

- 8f13acb: 优化文档站首页、演示区及长表格和代码块的移动端布局。
- 73f6510: share 0.5.0 发版跟进：`@lh-ui/share` 依赖范围 `^0.4.0` → `^0.5.0`（share 0.5.0 含 input labelPosition core、link/text/autocomplete/mentions core、RTL 逻辑属性等新能力；0.x 的 caret 锁 minor，旧范围不覆盖）。回归：typecheck + 全量 849 测试全绿，本地联动走 alias 源码不受影响。
- 6709613: 升级 `@lh-ui/share` 至 ^0.6.0——消费 share 0.6.0 新增的 core 子路径；同时移除 pnpm-workspace.yaml 里的 `link:../lh-ui-share` override（CI 单仓 clone 找不到该路径导致 install 必挂，本地联动本就由 vite alias + 存在性守卫兜底）
- 5436562: 在途组件补量批次的收尾 bug 修复（58 个预存测试失败清零，803/803 全绿 + typecheck 全绿）：

  **实现侧**
  - upload：`addFiles` 的局部累加器在 `startUpload` 同步改 filesRef 镜像后仍用旧副本，并发上传时先加入文件的 `uploading` 状态被覆盖回 pending（进度条丢失）；每轮改为从镜像重读。另外触发器 `children` 改从 props 取（此前解构自 hook 返回值导致类型缺失）
  - cascader：面板经 createPortal 挂 body，React 合成事件按组件树冒泡，点击面板项会触发根容器的 handleClick 重开面板（选中叶节点后面板不收起）——面板根加合成 stopPropagation。`separator` 默认值对齐 share core 的 `' / '`；搜索结果项的分隔符改用 hook 返回值（未传时渲染空字串）
  - date-picker：`anchorDayIndex`/`dayTabIndex`/`gridFocusIndex` 与 `isDayDisabled` 的 TDZ 引用顺序整理；`defaultValue: props.defaultValue ?? null` 让仅传 value 的受控用法误报「混用警告」，改为显式 undefined
  - calendar：非受控且无 defaultValue 时 `useControlled` 返回 undefined 导致网格渲染崩溃，兜底空数组
  - slider：`onChange` 未接进 `useControlled`（拖拽提交不通知父组件）；table：`bodyRef`/`headerRef` 收窄为 `HTMLTableSectionElement` 并给 thead 补 `ref` 绑定（表头滚动同步此前取的是 null）；loading：`ActiveInstance` 类型补 `lock` 字段；timeline：`LhTimelineItemProps` 补 `children` 类型；grid：`LhRowAlign` 补 `'center'` 兼容别名（与 core `getGridRowClassNames` 运行时契约一致）
  - time-picker / rate / input-number：清理未使用的解构与 import

  **测试侧**
  - date-picker spec 时间炸弹（写死历史月份的「今天格」、区间值 getByText 不匹配 DOM 结构）；anchor spec 补渲染锚点目标元素、`scrollIntoView` jsdom 补桩、`removeEventListener` spy 改挂 window（jsdom 特性）；descriptions/timeline/progress/upload/table 等断言对齐家族契约（sx 缩写 key、core level 0 起、单列场景的首列文本等）
