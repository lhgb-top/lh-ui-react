/**
 * Layout 胶水层：方向推断 + Aside 登记 + sx 求值
 *
 * 对应 plus 的 packages/components/layout/src/index.vue 与 aside.vue 的 <script setup> 部分。
 * 方向推断规则与 plus 一致：direction 显式 vertical，或后代出现 LhLayoutAside
 * （Aside 挂载时向最近父级登记、卸载时注销）→ lh-layout--vertical，否则 --horizontal。
 * share 暂无 core/layout 纯函数模块，推断逻辑在本库内与 plus 的 index.vue 保持同构；
 * sx 求值仍复用 @lh-ui/share/core/shared 的 sxToStyle。
 */
import { useContext, useEffect, useMemo, useState } from 'react'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { LhLayoutContext } from './context'
import type {
  LhLayoutContextValue,
  LhLayoutProps,
  LhLayoutSectionProps,
} from './types'

export function useLhLayout(props: LhLayoutProps) {
  const { direction = 'horizontal' } = props
  /** 是否存在已挂载的 Aside 子代（与 plus 的 hasAside ref 同义） */
  const [hasAside, setHasAside] = useState(false)

  const contextValue = useMemo<LhLayoutContextValue>(
    () => ({
      registerAside: () => setHasAside(true),
      unregisterAside: () => setHasAside(false),
    }),
    [],
  )

  const layoutClasses = useMemo(
    () => [
      'lh-layout',
      direction === 'vertical' || hasAside ? 'lh-layout--vertical' : 'lh-layout--horizontal',
    ],
    [direction, hasAside],
  )

  const layoutStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  return { direction, hasAside, contextValue, layoutClasses, layoutStyle }
}

/** Aside 挂载即向最近父级 Layout 登记、卸载即注销（onMounted / onUnmounted 语义） */
export function useLhLayoutAsideRegistration(): void {
  const ctx = useContext(LhLayoutContext)
  useEffect(() => {
    ctx?.registerAside()
    return () => ctx?.unregisterAside()
  }, [ctx])
}

/** Header / Main / Footer 共用：仅 sx 求值 */
export function useLhLayoutSection(props: LhLayoutSectionProps) {
  const sectionStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])
  return { sectionStyle }
}
