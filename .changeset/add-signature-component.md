---
'@lh-ui/react': minor
---

新增 `LhSignature` 签名组件（新组件族批次 3）：canvas 2d 形态，pointer 事件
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
