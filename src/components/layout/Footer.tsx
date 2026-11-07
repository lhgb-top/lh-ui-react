/**
 * Layout 页脚（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 layout/footer.vue 一一对应：
 * 语义 footer.lh-layout-footer，landmark role 由标签天然获得，无额外 ARIA。
 */
import { forwardRef } from 'react'
import { useLhLayoutSection } from './use-layout'
import type { LhLayoutSectionProps } from './types'

export const LhLayoutFooter = forwardRef<HTMLElement, LhLayoutSectionProps>((props, ref) => {
  const { children } = props
  const { sectionStyle } = useLhLayoutSection(props)

  return (
    <footer ref={ref} className="lh-layout-footer" style={sectionStyle}>
      {children}
    </footer>
  )
})

LhLayoutFooter.displayName = 'LhLayoutFooter'
