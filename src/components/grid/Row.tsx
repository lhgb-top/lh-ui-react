/**
 * Row 栅格行组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 row.vue 模板一一对应：
 * - 根元素固定 lh-row，justify / align / wrap 修饰类挂根元素
 * - gutter 通过负外边距（marginInline）抵消子列，间距细节由 styles/grid 承载
 * - 纯布局容器，无交互语义（不加 role）
 */
import { forwardRef } from 'react'
import { useLhRow } from './use-grid'
import type { LhRowProps } from './types'

export const LhRow = forwardRef<HTMLDivElement, LhRowProps>((props, ref) => {
  const { children } = props
  const { rowClasses, rowStyle } = useLhRow(props)

  return (
    <div ref={ref} className={rowClasses.join(' ')} style={rowStyle}>
      {children}
    </div>
  )
})

LhRow.displayName = 'LhRow'
