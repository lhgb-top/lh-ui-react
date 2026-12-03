/**
 * CircleProgress 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 circle-progress/src/index.vue 一一对应：
 * span.lh-circle-progress > svg.__svg（viewBox 0 0 size size）
 *   > circle.__track（轨道）+ circle.__arc（进度弧，stroke-dasharray 驱动）
 * + span.__text（环内文案，children 覆盖默认文案）。
 *
 * 起笔角与逆时针由 svg 内联 transform 承载（rotate(startAngle - 90deg)，
 * clockwise=false 追加 scaleX(-1)）；渐变色由 defs > linearGradient 提供。
 */
import { useLhCircleProgress } from './use-circle-progress'
import type { LhCircleProgressProps } from './types'

export function LhCircleProgress(props: LhCircleProgressProps) {
  const {
    size,
    strokeWidth,
    linecap,
    radius,
    center,
    dashArray,
    svgTransform,
    isGradient,
    colors,
    gradientId,
    arcStroke,
    trackColor,
    showText,
    text,
    rootClasses,
    sxStyle,
    ariaAttrs,
    ariaValueText,
  } = useLhCircleProgress(props)
  const { children } = props

  return (
    <span
      className={rootClasses}
      style={sxStyle}
      {...ariaAttrs}
      aria-valuetext={ariaValueText}
    >
      <svg
        className="lh-circle-progress__svg"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ transform: svgTransform, transformOrigin: 'center' }}
      >
        {isGradient && (
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              {colors.map((stopColor, i) => (
                <stop
                  key={i}
                  offset={`${(i / (colors.length - 1)) * 100}%`}
                  stopColor={stopColor}
                />
              ))}
            </linearGradient>
          </defs>
        )}
        <circle
          className="lh-circle-progress__track"
          cx={center.cx}
          cy={center.cy}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          style={trackColor ? { stroke: trackColor } : undefined}
        />
        <circle
          className="lh-circle-progress__arc"
          cx={center.cx}
          cy={center.cy}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          stroke={arcStroke}
          strokeDasharray={dashArray.dasharray}
          strokeDashoffset={dashArray.dashoffset}
          strokeLinecap={linecap}
        />
      </svg>
      {showText && (
        <span className="lh-circle-progress__text">{children ?? text}</span>
      )}
    </span>
  )
}

LhCircleProgress.displayName = 'LhCircleProgress'
