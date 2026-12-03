/**
 * Countdown 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 countdown 模板一一对应：
 * span.lh-countdown > 令牌段（__value）与字面量段（__sep）交替。
 */
import { forwardRef, useImperativeHandle } from 'react'
import { useLhCountdown } from './use-countdown'
import type { LhCountdownInstance, LhCountdownProps } from './types'

export const LhCountdown = forwardRef<LhCountdownInstance, LhCountdownProps>((props, ref) => {
  const {
    segments,
    isToken,
    values,
    sxStyle,
    countdownClasses,
    countdownAria,
    start,
    pause,
    reset,
  } = useLhCountdown(props)

  useImperativeHandle(ref, () => ({ start, pause, reset }), [start, pause, reset])

  return (
    <span className={countdownClasses} style={sxStyle} {...countdownAria}>
      {segments.map((seg, index) =>
        isToken(seg) ? (
          <span key={`${seg}-${index}`} className="lh-countdown__value">
            {values[seg as keyof typeof values]}
          </span>
        ) : (
          <span key={`sep-${index}`} className="lh-countdown__sep">
            {seg}
          </span>
        ),
      )}
    </span>
  )
})

LhCountdown.displayName = 'LhCountdown'
