/**
 * Progress 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 progress 模板一一对应：
 * - 根元素固定 lh-progress，修饰类（type/status/no-text）挂根元素
 * - line 形态：lh-progress__bar 轨道 + lh-progress__bar-inner 填充，轨道高度由 strokeWidth 决定
 * - circle 形态：内联 SVG（viewBox 100x100），轨道圈 lh-progress__circle-track、
 *   进度圈 lh-progress__circle-value（rotate(-90deg) 从十二点钟方向起笔），
 *   文字绝对定位叠在圆心（lh-progress__circle-text）
 * - 无过渡类名：宽度/描边的过渡动画由 share 样式表的 CSS transition 承载
 */
import { forwardRef } from 'react'
import { useLhProgress } from './use-progress'
import type { LhProgressProps } from './types'

export const LhProgress = forwardRef<HTMLDivElement, LhProgressProps>((props, ref) => {
  const {
    progressClasses,
    sxStyle,
    ariaAttrs,
    ariaValueText,
    type,
    strokeWidth,
    width,
    showText,
    barStyle,
    circleRadius,
    relativeStroke,
    dasharray,
    trackColor,
    text,
  } = useLhProgress(props)

  return (
    <div
      ref={ref}
      className={progressClasses.join(' ')}
      style={sxStyle}
      {...ariaAttrs}
      aria-valuetext={ariaValueText}
    >
      {type === 'circle' ? (
        <div
          className="lh-progress__circle"
          style={{ width: `${width}px`, height: `${width}px` }}
        >
          <svg viewBox="0 0 100 100">
            <circle
              className="lh-progress__circle-track"
              cx="50"
              cy="50"
              r={circleRadius}
              fill="none"
              strokeWidth={relativeStroke}
            />
            <circle
              className="lh-progress__circle-value"
              cx="50"
              cy="50"
              r={circleRadius}
              fill="none"
              strokeWidth={relativeStroke}
              stroke={trackColor}
              strokeDasharray={dasharray}
              strokeLinecap="round"
              style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
            />
          </svg>
          {showText && <div className="lh-progress__text lh-progress__circle-text">{text}</div>}
        </div>
      ) : (
        <>
          <div className="lh-progress__bar" style={{ height: `${strokeWidth}px` }}>
            <div className="lh-progress__bar-inner" style={barStyle} />
          </div>
          {showText && <div className="lh-progress__text">{text}</div>}
        </>
      )}
    </div>
  )
})

LhProgress.displayName = 'LhProgress'
