/**
 * Menu 胶水层：share/core/menu 纯函数组合
 *
 * 对应 plus 的 packages/components/menu/src/index.vue 的 <script setup> 部分：
 * - 激活态：受控（传了 value）走 props；未传时内部维护
 * - 展开态：受控（传了 openeds）走 props；未传时内部维护（初值取 defaultOpeneds）
 * - 切换展开走 toggleMenuOpen（uniqueOpened 手风琴单开、再次切换允许零开）
 * - 垂直内联模式的 ↑/↓ 跨边界焦点遍历：事件委托到根节点，可见项 = 叶子项 +
 *   子菜单标题（DOM 序即视觉序），跳过禁用项（tabindex -1）与收起面板内的项
 *   （aria-hidden）；水平模式不走此逻辑（标题自身的 ←/→ 语义保留在 SubMenu）
 */
import { useCallback, useMemo, useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { getMenuClassNames, isMenuOpen, moveMenuFocus, toggleMenuOpen } from '@lh-ui/share/core/menu'
import { LH_KEYS, sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import type { LhMenuContextValue, LhMenuProps } from './types'

export function useLhMenu(props: LhMenuProps) {
  const {
    mode = 'vertical',
    collapse = false,
    uniqueOpened = false,
    onSelect,
    onOpen,
    onClose,
    onOpenedsChange,
  } = props

  // 激活态：受控（传了 value）走 props；未传时内部维护（初值取 defaultValue）
  const [innerActive, setActive] = useControlled<string | undefined>({
    value: props.value,
    defaultValue: props.value === undefined ? props.defaultValue : undefined,
  })
  const activeKey = innerActive ?? ''

  // 展开态：受控（传了 openeds）走 props；未传时内部维护（初值取 defaultOpeneds）
  const [innerOpeneds, setOpeneds] = useControlled<string[] | undefined>({
    value: props.openeds,
    defaultValue: props.openeds === undefined ? props.defaultOpeneds : undefined,
  })
  const openeds = useMemo(() => innerOpeneds ?? [], [innerOpeneds])

  /** 激活某项（内部维护 + 抛 onSelect） */
  const handleSelect = useCallback(
    (key: string, indexPath: string[]) => {
      setActive(key)
      onSelect?.(key, indexPath)
    },
    [setActive, onSelect],
  )

  /** 切换子菜单展开（手风琴逻辑在 core 的 toggleMenuOpen 内；open / close 二选一抛出） */
  const handleToggleOpen = useCallback(
    (key: string) => {
      const next = toggleMenuOpen(openeds, key, uniqueOpened)
      setOpeneds(next)
      onOpenedsChange?.([...next])
      if (next.includes(key)) onOpen?.(key, [key])
      else onClose?.(key, [key])
    },
    [openeds, uniqueOpened, setOpeneds, onOpenedsChange, onOpen, onClose],
  )

  const isOpen = useCallback((key: string) => isMenuOpen(openeds, key), [openeds])

  const isActive = useCallback((key: string) => activeKey === key, [activeKey])

  const isPopperMode = useCallback(() => mode === 'horizontal' || !!collapse, [mode, collapse])

  // Context value 必须 useMemo（家族红线 #7：否则每次 render 新对象导致全子树重渲染）
  const contextValue = useMemo<LhMenuContextValue>(
    () => ({
      mode,
      collapse,
      activeKey,
      openeds,
      isPopperMode,
      handleSelect,
      handleToggleOpen,
      isOpen,
      isActive,
      depth: () => 0,
    }),
    [mode, collapse, activeKey, openeds, isPopperMode, handleSelect, handleToggleOpen, isOpen, isActive],
  )

  const menuClasses = useMemo(() => getMenuClassNames({ mode, collapse }), [mode, collapse])

  const menuStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  // ── 垂直内联模式的 ↑/↓ 跨边界遍历（对齐 plus 的根节点 keydown 委托）──
  const rootRef = useRef<HTMLUListElement | null>(null)

  /** 可见项 = 叶子项 + 子菜单标题（DOM 序即视觉序）；跳过禁用（tabindex -1）与收起面板（aria-hidden） */
  const collectFocusable = useCallback((): HTMLElement[] => {
    const root = rootRef.current
    if (!root) return []
    return Array.from(root.querySelectorAll<HTMLElement>('[role="menuitem"]')).filter((el) => {
      if (el.tabIndex === -1) return false
      return el.closest('[aria-hidden="true"]') == null
    })
  }, [])

  const onKeydown = useCallback(
    (event: KeyboardEvent<HTMLUListElement>) => {
      if (mode !== 'vertical') return
      const target = event.target as HTMLElement | null
      let direction: 1 | -1 | null = null
      if (event.key === LH_KEYS.ArrowDown) direction = 1
      else if (event.key === LH_KEYS.ArrowUp) direction = -1

      if (direction != null) {
        const next = moveMenuFocus(collectFocusable(), target, direction)
        if (next) {
          event.preventDefault()
          next.focus()
        }
        return
      }

      if (event.key === LH_KEYS.Home || event.key === LH_KEYS.End) {
        const items = collectFocusable()
        if (items.length === 0) return
        event.preventDefault()
        ;(event.key === LH_KEYS.Home ? items[0] : items[items.length - 1]).focus()
      }
    },
    [mode, collectFocusable],
  )

  return {
    rootRef,
    contextValue,
    menuClasses,
    menuStyle,
    onKeydown,
    /** 水平模式根节点是 menubar 语义，垂直是 menu（对齐 plus 模板） */
    menuRole: mode === 'horizontal' ? ('menubar' as const) : ('menu' as const),
  }
}
