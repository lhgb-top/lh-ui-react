/**
 * Spinner 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 spinner 模板一一对应：
 * - 根元素固定 lh-spinner + 尺寸修饰类，行内样式承载直径与颜色
 * - 内部固定 svg.lh-spinner__circle（viewBox 0 0 50 50）+ circle 圆环，
 *   stroke 取 currentColor，旋转 / 描边动画由 share 样式源驱动
 * - 纯装饰图形：根元素输出 aria-hidden="true"，读屏器不播报
 */
import { forwardRef } from 'react'
import { useLhSpinner } from './use-spinner'
import type { LhSpinnerProps } from './types'

export const LhSpinner = forwardRef<HTMLSpanElement, LhSpinnerProps>((props, ref) => {
  const { spinnerClasses, spinnerStyle } = useLhSpinner(props)

  return (
    <span ref={ref} className={spinnerClasses.join(' ')} style={spinnerStyle} aria-hidden="true">
      <svg className="lh-spinner__circle" viewBox="0 0 50 50">
        <circle
          cx="25"
          cy="25"
          r="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
})

LhSpinner.displayName = 'LhSpinner'
