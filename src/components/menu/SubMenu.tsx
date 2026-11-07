/**
 * SubMenu 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 menu/sub-menu.vue 一一对应：
 * li.lh-sub-menu > div.lh-sub-menu__title（触发器，aria-expanded / aria-haspopup /
 * aria-controls）+ 两种子级呈现：
 * - 飞出面板（水平 或 折叠态）：ul.lh-sub-menu__popper createPortal 到 body，
 *   显隐由 useTransition 驱动（类名与 SCSS 的 lh-sub-menu-fade-* 一致），
 *   定位走 useLhPopper（顶层从触发器下方展开，嵌套层级从右侧展开）
 * - 内联展开（垂直非折叠）：div.lh-sub-menu__inline 恒渲染（收起仅 aria-hidden），
 *   高度过渡由 share 样式源的 grid-template-rows 0fr/1fr 驱动（无 JS 测高）
 *
 * 子级上下文：向后代提供「深度 +1、handleSelect 前置自身 index」的 Context
 * （对齐 plus 的嵌套 re-provide，indexPath 由此逐级累计成完整链路）。
 */
import { useCallback, useContext, useId, useMemo, useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { getSubMenuAria, getSubMenuClassNames } from '@lh-ui/share/core/menu'
import { LH_KEYS, sxToStyle } from '@lh-ui/share/core/shared'
import { useLhLocale } from '../../locale'
import { useLhPopper, useTransition, useLhZIndex } from '../../hooks'
import { LhMenuContext } from './context'
import type { LhMenuContextValue, LhSubMenuProps } from './types'

/** 与 SCSS 的 lh-sub-menu-fade 过渡时长对齐（--lh-transition-duration-fast，0.25s） */
export const SUBMENU_TRANSITION_DURATION = 250

export function LhSubMenu(props: LhSubMenuProps) {
  const { index, title, disabled = false, children, onSelect, sx } = props
  const parent = useContext(LhMenuContext)
  const { t } = useLhLocale()

  // 飞出判定与展开态均读父级上下文（脱离 LhMenu 单用时兜底为收起的内联形态）
  const isPopper = parent ? parent.isPopperMode() : false
  const opened = parent ? parent.isOpen(index) : false
  // 飞出方位按父级深度判（顶层从下方展开、嵌套层级从右侧展开）；
  // 子菜单提供给后代的深度再 +1
  const parentDepth = parent ? parent.depth() : 0
  const childDepth = parentDepth + 1

  const rawId = useId()
  const panelId = `${rawId}-panel`
  const titleRef = useRef<HTMLDivElement | null>(null)
  const popperRef = useRef<HTMLUListElement | null>(null)
  const { zIndex } = useLhZIndex()

  const popperVisible = isPopper && opened
  const { mounted, phase } = useTransition(popperVisible, SUBMENU_TRANSITION_DURATION)
  const { popperStyle: positionStyle } = useLhPopper({
    triggerRef: titleRef,
    popperRef,
    visible: popperVisible,
    placement: parentDepth > 0 ? 'right-start' : 'bottom-start',
  })

  // 子级面板的无障碍名（share 语言包 menu.submenuLabel；title 为字符串时才可插值）
  const submenuLabel = useMemo(
    () => (typeof title === 'string' ? t('menu.submenuLabel', { title }) : undefined),
    [title, t],
  )

  // 子级上下文：深度 +1，select 链路前置自身 index（Context value 必须 useMemo）
  const childContextValue = useMemo<LhMenuContextValue>(
    () => ({
      mode: parent?.mode ?? 'vertical',
      collapse: parent?.collapse ?? false,
      activeKey: parent?.activeKey ?? '',
      openeds: parent?.openeds ?? [],
      isPopperMode: () => parent?.isPopperMode() ?? false,
      handleSelect: (key, path) => {
        const nextPath = [index, ...path]
        onSelect?.(key, nextPath)
        parent?.handleSelect(key, nextPath)
      },
      handleToggleOpen: (key) => parent?.handleToggleOpen(key),
      isOpen: (key) => (parent ? parent.isOpen(key) : false),
      isActive: (key) => (parent ? parent.isActive(key) : false),
      depth: () => childDepth,
    }),
    [parent, index, onSelect, childDepth],
  )

  const handleTitleClick = useCallback(() => {
    if (disabled) return
    parent?.handleToggleOpen(index)
  }, [disabled, parent, index])

  const handleTitleMouseenter = useCallback(() => {
    if (disabled || !isPopper) return
    // 飞出模式悬停标题即切换展开（对齐 plus：内联模式不因悬停开合）
    parent?.handleToggleOpen(index)
  }, [disabled, isPopper, parent, index])

  const handlePanelMouseenter = useCallback(() => {
    // 悬停面板保持打开（对齐 plus 的空实现，收起只由面板 mouseleave 触发）
  }, [])

  const handlePanelMouseleave = useCallback(() => {
    // 飞出模式由面板的 mouseleave 收起；标题侧不主动收起避免焦点误关
    if (disabled || !isPopper) return
    if (opened) parent?.handleToggleOpen(index)
  }, [disabled, isPopper, opened, parent, index])

  const focusFirstPanelItem = useCallback(() => {
    // 飞出面板读 portal 的 ul；内联读 li（title 的父元素，面板项都在其中）
    const panel = isPopper ? popperRef.current : titleRef.current?.parentElement
    if (!panel) return
    const items = panel.querySelectorAll<HTMLElement>('[role="menuitem"]')
    const first = Array.from(items).find((el) => el.tabIndex !== -1)
    first?.focus()
  }, [isPopper])

  const handleTitleKeydown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return
      switch (event.key) {
        case LH_KEYS.Enter:
        case LH_KEYS.Space:
        case LH_KEYS.ArrowRight: {
          event.preventDefault()
          if (!opened) parent?.handleToggleOpen(index)
          focusFirstPanelItem()
          break
        }
        case LH_KEYS.ArrowLeft: {
          if (opened) {
            event.preventDefault()
            parent?.handleToggleOpen(index)
          }
          break
        }
        case LH_KEYS.Escape: {
          if (opened) {
            event.preventDefault()
            parent?.handleToggleOpen(index)
          }
          break
        }
      }
    },
    [disabled, opened, parent, index, focusFirstPanelItem],
  )

  const subMenuClasses = useMemo(
    () =>
      getSubMenuClassNames({
        active: parent ? parent.isActive(index) : false,
        disabled,
        opened,
      }),
    [parent, index, disabled, opened],
  )

  const subMenuStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])

  const panelStyle = useMemo(
    () => ({
      ...positionStyle,
      zIndex: String(zIndex),
    }),
    [positionStyle, zIndex],
  )

  return (
    <LhMenuContext.Provider value={childContextValue}>
      <li className={subMenuClasses.join(' ')} style={subMenuStyle}>
        {/* 标题（触发器） */}
        <div
          ref={titleRef}
          className="lh-sub-menu__title"
          tabIndex={disabled ? -1 : 0}
          onClick={handleTitleClick}
          onMouseEnter={handleTitleMouseenter}
          onKeyDown={handleTitleKeydown}
          {...getSubMenuAria({ opened, disabled, menuId: panelId })}
          aria-haspopup={true}
        >
          {title}
          <span className="lh-sub-menu__arrow" aria-hidden="true">
            ▾
          </span>
        </div>

        {/* 飞出面板（水平 / 折叠模式）：createPortal 到 body，显隐走 useTransition */}
        {mounted && typeof document !== 'undefined'
          ? createPortal(
              <ul
                ref={popperRef}
                id={panelId}
                className={['lh-sub-menu__popper', `lh-sub-menu-fade-${phase}`].join(' ')}
                style={panelStyle}
                role="menu"
                aria-label={submenuLabel}
                onMouseEnter={handlePanelMouseenter}
                onMouseLeave={handlePanelMouseleave}
              >
                {children}
              </ul>,
              document.body,
            )
          : null}

        {/* 内联展开（垂直非折叠模式）：恒渲染，收起仅 aria-hidden（grid 0fr/1fr 过渡） */}
        {!isPopper ? (
          <div
            id={panelId}
            className="lh-sub-menu__inline"
            role="menu"
            aria-hidden={!opened}
            aria-label={submenuLabel}
          >
            {/* ul 包裹 MenuItem 的 li：li 的合法父元素只能是 ul/ol（li 直接进 div 会触发
                validateDOMNesting：<li> 不能作为 <li> 的后代） */}
            <ul className="lh-sub-menu__inline-content">{children}</ul>
          </div>
        ) : null}
      </li>
    </LhMenuContext.Provider>
  )
}

LhSubMenu.displayName = 'LhSubMenu'
