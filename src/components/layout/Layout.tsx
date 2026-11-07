/**
 * Layout 布局容器（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 layout/index.vue 一一对应：
 * - 根元素 section.lh-layout，direction 或后代 Aside 决定 --vertical / --horizontal
 * - Aside 经上下文登记（挂载即登记、卸载即注销），父级自动切换为垂直排列
 */
import { forwardRef } from 'react'
import { LhLayoutContext } from './context'
import { useLhLayout } from './use-layout'
import type { LhLayoutProps } from './types'

export const LhLayout = forwardRef<HTMLElement, LhLayoutProps>((props, ref) => {
  const { children } = props
  const { contextValue, layoutClasses, layoutStyle } = useLhLayout(props)

  return (
    <section ref={ref} className={layoutClasses.join(' ')} style={layoutStyle}>
      <LhLayoutContext.Provider value={contextValue}>{children}</LhLayoutContext.Provider>
    </section>
  )
})

LhLayout.displayName = 'LhLayout'
