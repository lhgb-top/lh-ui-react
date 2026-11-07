/**
 * Statistic 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 statistic 模板一一对应：
 * - 根元素固定 lh-statistic
 * - 标题元素 lh-statistic__title（title 为空时不渲染）
 * - 内容容器 lh-statistic__content，内含 lh-statistic__prefix / __value / __suffix
 * - value 元素带 aria-live="polite"，数值变化时读屏器会播报
 * - 无过渡动画（与各组件的非受控卸载纪律一致）
 */
import { forwardRef } from 'react'
import { useLhStatistic } from './use-statistic'
import type { LhStatisticProps } from './types'

export const LhStatistic = forwardRef<HTMLDivElement, LhStatisticProps>((props, ref) => {
  const { title, prefix, suffix } = props
  const { displayValue, statisticClasses, sxStyle } = useLhStatistic(props)

  return (
    <div ref={ref} className={statisticClasses.join(' ')} style={sxStyle}>
      {title && <div className="lh-statistic__title">{title}</div>}
      <div className="lh-statistic__content">
        {prefix && <span className="lh-statistic__prefix">{prefix}</span>}
        <span className="lh-statistic__value" aria-live="polite">
          {displayValue}
        </span>
        {suffix && <span className="lh-statistic__suffix">{suffix}</span>}
      </div>
    </div>
  )
})

LhStatistic.displayName = 'LhStatistic'
