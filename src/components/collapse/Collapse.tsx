/**
 * Collapse 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 collapse/index.vue 一一对应：
 * div.lh-collapse > LhCollapseItem 列表；手风琴模式追加 lh-collapse--accordion。
 * 展开键组经 Context 下发，子项自身消费（不要求 children 是直接子级）。
 */
import { forwardRef } from 'react'
import { useLhCollapse, LhCollapseContext } from './use-collapse'
import type { LhCollapseProps } from './types'

export const LhCollapse = forwardRef<HTMLDivElement, LhCollapseProps>((props, ref) => {
  const { contextValue, collapseClasses, collapseStyle } = useLhCollapse(props)

  return (
    <div ref={ref} className={collapseClasses.join(' ')} style={collapseStyle}>
      <LhCollapseContext.Provider value={contextValue}>{props.children}</LhCollapseContext.Provider>
    </div>
  )
})

LhCollapse.displayName = 'LhCollapse'
