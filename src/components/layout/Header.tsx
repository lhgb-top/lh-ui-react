/**
 * Layout 页头（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 layout/header.vue 一一对应：
 * 语义 header.lh-layout-header，landmark role 由标签天然获得，无额外 ARIA。
 */
import { forwardRef } from 'react'
import { useLhLayoutSection } from './use-layout'
import type { LhLayoutSectionProps } from './types'

export const LhLayoutHeader = forwardRef<HTMLElement, LhLayoutSectionProps>((props, ref) => {
  const { children } = props
  const { sectionStyle } = useLhLayoutSection(props)

  return (
    <header ref={ref} className="lh-layout-header" style={sectionStyle}>
      {children}
    </header>
  )
})

LhLayoutHeader.displayName = 'LhLayoutHeader'
