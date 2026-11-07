/**
 * MenuItemGroup 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 menu/item-group.vue 一一对应：
 * li.lh-menu-item-group（role="presentation"）> div.__title（分组标题）+
 * ul.__list（role="group"，组内子项容器）。
 */
import { useMemo } from 'react'
import { getMenuItemGroupClassNames } from '@lh-ui/share/core/menu'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhMenuItemGroupProps } from './types'

export function LhMenuItemGroup(props: LhMenuItemGroupProps) {
  const { title, children, sx } = props

  const groupClasses = useMemo(() => getMenuItemGroupClassNames(), [])
  const groupStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])

  return (
    <li className={groupClasses.join(' ')} style={groupStyle} role="presentation">
      <div className="lh-menu-item-group__title">{title}</div>
      <ul className="lh-menu-item-group__list" role="group">
        {children}
      </ul>
    </li>
  )
}

LhMenuItemGroup.displayName = 'LhMenuItemGroup'
