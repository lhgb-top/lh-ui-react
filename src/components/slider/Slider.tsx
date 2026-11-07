/**
 * Slider 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 slider 模板一一对应：
 * 根 div.lh-slider（aria-invalid 来自表单上下文）
 *   > (marks 刻度层) + div.lh-slider__track > 进度条 + thumb（role="slider"）×1~2
 *   > (showInput 数值列)
 *
 * 交互由 Pointer Events 拖拽（监听器在胶水层 effect 中挂载 / 清理）与
 * WAI-ARIA 键盘导航（方向键 / PageUp/Down / Home/End）承载。
 */
import { forwardRef } from 'react'
import { useLhSlider } from './use-slider'
import type { LhSliderProps } from './types'

export const LhSlider = forwardRef<HTMLDivElement, LhSliderProps>((props, ref) => {
  const { range = false, showInput = false } = props
  const {
    wrapperClasses,
    sxStyle,
    marksList,
    displayValue,
    barStyle,
    buttonStyleOf,
    markPositionOf,
    thumbAriaOf,
    thumbLabelOf,
    handleThumbKeydown,
    startDrag,
    trackRef,
    ariaInvalid,
  } = useLhSlider(props)

  /** thumb 槽位 0 / 1；range 才渲染第二个 */
  const thumbIndexes = (range ? [0, 1] : [0]) as (0 | 1)[]

  return (
    <div ref={ref} className={wrapperClasses} style={sxStyle} aria-invalid={ariaInvalid}>
      {marksList.length > 0 && (
        <div className="lh-slider__marks">
          {marksList.map((mark) => (
            <span
              key={mark.value}
              className="lh-slider__mark"
              style={{ left: markPositionOf(mark.value) }}
            >
              {mark.label}
            </span>
          ))}
        </div>
      )}
      <div className="lh-slider__track" ref={trackRef}>
        <div className="lh-slider__bar" style={barStyle} />
        {thumbIndexes.map((index) => (
          <div
            key={index}
            className="lh-slider__button-wrapper"
            {...thumbAriaOf(index)}
            aria-orientation="horizontal"
            aria-label={thumbLabelOf(index)}
            tabIndex={props.disabled ? -1 : 0}
            style={buttonStyleOf(index)}
            onPointerDown={(event) => startDrag(event, index)}
            onKeyDown={(event) => handleThumbKeydown(event, index)}
          >
            <div className="lh-slider__button" />
          </div>
        ))}
      </div>
      {showInput && (
        <div className="lh-slider__input">
          <span className="lh-slider__input-text">{displayValue}</span>
        </div>
      )}
    </div>
  )
})

LhSlider.displayName = 'LhSlider'
