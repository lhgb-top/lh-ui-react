/**
 * Layout 内容区（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 layout/main.vue 一一对应：
 * 语义 main.lh-layout-main，landmark role 由标签天然获得，无额外 ARIA。
 */
import { forwardRef } from 'react'
import { useLhLayoutSection } from './use-layout'
import type { LhLayoutSectionProps } from './types'

export const LhLayoutMain = forwardRef<HTMLElement, LhLayoutSectionProps>((props, ref) => {
  const { children } = props
  const { sectionStyle } = useLhLayoutSection(props)

  return (
    <main ref={ref} className="lh-layout-main" style={sectionStyle}>
      {children}
    </main>
  )
})

LhLayoutMain.displayName = 'LhLayoutMain'
