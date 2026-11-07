/**
 * CollapseItem 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 collapse/item.vue 一一对应：
 * div.lh-collapse__item > h3.lh-collapse__header-wrap > button.lh-collapse__header
 * （aria-expanded / aria-controls / 原生 disabled）+ 箭头装饰 + 内容区
 * div.lh-collapse__wrap（role="region" / aria-labelledby / aria-hidden）。
 *
 * 展开动画由 share 样式源的 grid-template-rows 0fr/1fr 过渡驱动
 * （.lh-collapse__item--active 切换行高，无 JS 测高），本层只负责类名。
 */
import { useId } from 'react'
import { getCollapseItemClassNames } from '@lh-ui/share/core/collapse'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useLhCollapseItem } from './use-collapse'
import type { LhCollapseItemProps } from './types'

export function LhCollapseItem(props: LhCollapseItemProps) {
  const { name, title, disabled = false, children } = props
  const context = useLhCollapseItem()

  // 脱离 LhCollapse 单用兜底：视为始终收起（与 plus 的 inject null 兜底一致）
  const expanded = context ? context.activeKeys.includes(name) : false

  const rawId = useId()
  const headerId = `${rawId}-header`
  const contentId = `${rawId}-content`

  const handleToggle = () => {
    if (disabled) return
    context?.toggle(name)
  }

  const itemClasses = getCollapseItemClassNames({ active: expanded, disabled })
  const itemStyle = sxToStyle(props.sx ?? {})

  return (
    <div className={itemClasses.join(' ')} style={itemStyle}>
      <h3 className="lh-collapse__header-wrap">
        <button
          id={headerId}
          type="button"
          className="lh-collapse__header"
          aria-expanded={expanded}
          aria-controls={contentId}
          disabled={disabled || undefined}
          onClick={handleToggle}
        >
          {title}
          <span className="lh-collapse__arrow" aria-hidden="true">
            ▾
          </span>
        </button>
      </h3>
      <div
        id={contentId}
        className="lh-collapse__wrap"
        role="region"
        aria-labelledby={headerId}
        aria-hidden={!expanded}
      >
        <div className="lh-collapse__content">{children}</div>
      </div>
    </div>
  )
}

LhCollapseItem.displayName = 'LhCollapseItem'
