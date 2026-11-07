/**
 * Spinner 胶水层：share/core/spinner 纯函数组合
 *
 * 对应 plus 的 packages/components/spinner/src/index.vue 的 <script setup> 部分。
 * 计算规则与 plus 一致：类名 = lh-spinner + 尺寸修饰类；直径取 LH_SPINNER_SIZE_PX 映射；
 * color 未传时不落 style（继承 currentColor），sx 最后合并可覆盖全部行内样式。
 */
import { useMemo } from 'react'
import { getSpinnerClassNames, LH_SPINNER_SIZE_PX } from '@lh-ui/share/core/spinner'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhSpinnerProps } from './types'

export function useLhSpinner(props: LhSpinnerProps) {
  const { size = 'medium', color } = props

  /** 修饰类挂根元素（与 plus 的 spinnerClasses 一致） */
  const spinnerClasses = useMemo(() => getSpinnerClassNames({ size }), [size])

  /** 尺寸 → 直径 px */
  const diameter = useMemo(() => LH_SPINNER_SIZE_PX[size], [size])

  /** 根元素行内样式：直径 + 可选颜色，sx 兜底（与 plus 的 :style 合并顺序一致） */
  const spinnerStyle = useMemo(
    () => ({
      width: `${diameter}px`,
      height: `${diameter}px`,
      color,
      ...sxToStyle(props.sx ?? {}),
    }),
    [diameter, color, props.sx],
  )

  return { spinnerClasses, spinnerStyle }
}
