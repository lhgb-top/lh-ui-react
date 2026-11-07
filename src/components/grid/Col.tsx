/**
 * Col 栅格列组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 col.vue 模板一一对应：
 * - 根元素固定 lh-col，span / offset 修饰类挂根元素
 * - 定位（grid-column）由 useLhCol 按当前断点解析后内联下发
 */
import { forwardRef } from 'react'
import { useLhCol } from './use-grid'
import type { LhColProps } from './types'

export const LhCol = forwardRef<HTMLDivElement, LhColProps>((props, ref) => {
  const { children } = props
  const { colClasses, colStyle } = useLhCol(props)

  return (
    <div ref={ref} className={colClasses.join(' ')} style={colStyle}>
      {children}
    </div>
  )
})

LhCol.displayName = 'LhCol'
