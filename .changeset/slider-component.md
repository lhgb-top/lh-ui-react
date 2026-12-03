---
'@lh-ui/react': minor
---

新增 Slider 滑块组件（LhSlider）：对齐 lh-ui-plus 的 LhSlider API（value/defaultValue/min/max/step/disabled/range/showInput/size/marks），消费 `@lh-ui/share/core/slider` 纯函数（钳制取刻度、值 ⇄ 位置换算、类名与 aria 组装）；Pointer Events 拖拽（监听器随拖拽挂卸，拖拽中受控也跟随指针、抬起才提交）+ WAI-ARIA 键盘导航（方向键按 step、PageUp/Down 大步进、Home/End 直达极值，range 不越过另一端）；thumb 为 role="slider" + aria-valuemin/max/now；附九语言文档、demo 文案与单测。
