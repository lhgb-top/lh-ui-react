/**
 * Statistic 胶水层：share/core/statistic 纯函数组合
 *
 * 对应 plus 的 packages/components/statistic/src/index.vue 的 <script setup> 部分。
 * 格式化规则与 plus 一致：precision 固定小数位（经 safePrecision 净化），
 * separator 千位分组（空串关闭）；非有限数值原样返回 String；超大数字符串
 * 全程字符串处理，不丢精度。
 */
import { useMemo } from 'react'
import { formatStatisticValue, getStatisticClassNames } from '@lh-ui/share/core/statistic'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhStatisticProps } from './types'

export function useLhStatistic(props: LhStatisticProps) {
  const { value, precision = 0, separator = ',' } = props

  /** 格式化后的显示文本（title/prefix/suffix 不参与格式化） */
  const displayValue = useMemo(
    () =>
      formatStatisticValue(value, {
        precision,
        separator,
      }),
    [value, precision, separator],
  )

  /** 根元素类名（固定 lh-statistic，与 plus 模板一致） */
  const statisticClasses = useMemo(() => getStatisticClassNames(), [])

  /** sx 快速布局属性：转内联样式作用于根元素 */
  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  return {
    displayValue,
    statisticClasses,
    sxStyle,
  }
}
