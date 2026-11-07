/**
 * Layout 侧栏（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 layout/aside.vue 一一对应：
 * 语义 aside.lh-layout-aside；挂载即向最近父级 LhLayout 登记（父级自动切垂直）、
 * 卸载即注销；width 数字转 px、字符串原样透传；ariaLabel 命名 landmark。
 */
import { forwardRef, useMemo } from 'react'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useLhLayoutAsideRegistration } from './use-layout'
import type { LhLayoutAsideProps } from './types'

export const LhLayoutAside = forwardRef<HTMLElement, LhLayoutAsideProps>((props, ref) => {
  const { children, width, ariaLabel } = props

  useLhLayoutAsideRegistration()

  const asideStyle = useMemo(() => {
    const style = { ...sxToStyle(props.sx ?? {}) }
    if (width != null) style.width = typeof width === 'number' ? `${width}px` : width
    return style
  }, [width, props.sx])

  return (
    <aside ref={ref} className="lh-layout-aside" style={asideStyle} aria-label={ariaLabel}>
      {children}
    </aside>
  )
})

LhLayoutAside.displayName = 'LhLayoutAside'
