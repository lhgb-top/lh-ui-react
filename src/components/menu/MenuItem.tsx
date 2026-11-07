/**
 * MenuItem 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 menu/item.vue 一一对应：
 * li.lh-menu-item（role="menuitem"），禁用时 tabindex -1 + aria-disabled，
 * Enter / Space 键激活（isActivationKey 判定来自 share core 的 shared/keyboard）。
 * 点击先抛自身 onClick，再经 Context 上抛 select（indexPath 以自身 index 开头）。
 */
import { useCallback, useContext, useMemo } from 'react'
import type { KeyboardEvent } from 'react'
import { getMenuItemAria, getMenuItemClassNames } from '@lh-ui/share/core/menu'
import { isActivationKey, sxToStyle } from '@lh-ui/share/core/shared'
import { LhMenuContext } from './context'
import type { LhMenuItemProps } from './types'

export function LhMenuItem(props: LhMenuItemProps) {
  const { index, disabled = false, children, onClick, sx } = props
  const context = useContext(LhMenuContext)

  const itemClasses = useMemo(
    () =>
      getMenuItemClassNames({
        active: context ? context.isActive(index) : false,
        disabled,
      }),
    [context, index, disabled],
  )
  const itemStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])

  const handleClick = useCallback(() => {
    if (disabled) return
    onClick?.(index)
    context?.handleSelect(index, [index])
  }, [disabled, onClick, index, context])

  const handleKeydown = useCallback(
    (event: KeyboardEvent<HTMLLIElement>) => {
      if (disabled) return
      if (isActivationKey(event)) {
        event.preventDefault()
        handleClick()
      }
    },
    [disabled, handleClick],
  )

  return (
    <li
      className={itemClasses.join(' ')}
      style={itemStyle}
      tabIndex={disabled ? -1 : 0}
      onClick={handleClick}
      onKeyDown={handleKeydown}
      {...getMenuItemAria({ disabled })}
    >
      {children}
    </li>
  )
}

LhMenuItem.displayName = 'LhMenuItem'
