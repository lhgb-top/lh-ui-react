/**
 * Menu 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 menu/index.vue 一一对应：
 * ul.lh-menu（垂直 role="menu"，水平 role="menubar"）> LhMenuItem / LhSubMenu /
 * LhMenuItemGroup 列表；展开态与激活态经 Context 下发，垂直模式的 ↑/↓ 跨边界
 * 焦点遍历委托到根节点 keydown。
 */
import { forwardRef, useCallback } from 'react'
import { useLhMenu } from './use-menu'
import { LhMenuContext } from './context'
import type { LhMenuProps } from './types'

export const LhMenu = forwardRef<HTMLUListElement, LhMenuProps>((props, ref) => {
  const { rootRef, contextValue, menuClasses, menuStyle, onKeydown, menuRole } = useLhMenu(props)

  // 根列表元素同时供键盘委托（rootRef）与外部 ref 使用
  const setRootRef = useCallback(
    (el: HTMLUListElement | null) => {
      rootRef.current = el
      if (typeof ref === 'function') ref(el)
      else if (ref) ref.current = el
    },
    [rootRef, ref],
  )

  return (
    <LhMenuContext.Provider value={contextValue}>
      <ul
        ref={setRootRef}
        className={menuClasses.join(' ')}
        style={menuStyle}
        role={menuRole}
        onKeyDown={onKeydown}
      >
        {props.children}
      </ul>
    </LhMenuContext.Provider>
  )
})

LhMenu.displayName = 'LhMenu'
