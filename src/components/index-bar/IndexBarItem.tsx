/**
 * IndexBarItem 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 index-bar/src/item.vue 一一对应：
 * .lh-index-bar__item（+ --disabled 修饰）。
 */
import { useMemo } from 'react'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhIndexBarItemProps } from './types'

export function LhIndexBarItem(props: LhIndexBarItemProps) {
  const { disabled, sx, children } = props

  const itemClasses = useMemo(
    () => ['lh-index-bar__item', ...(disabled ? ['lh-index-bar__item--disabled'] : [])].join(' '),
    [disabled],
  )
  const itemStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])

  return (
    <div className={itemClasses} style={itemStyle}>
      {children}
    </div>
  )
}

LhIndexBarItem.displayName = 'LhIndexBarItem'
