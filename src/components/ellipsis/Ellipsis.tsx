/**
 * Ellipsis 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 ellipsis/src/index.vue 一一对应：
 * span.lh-ellipsis > span.__text（line-clamp / middle JS 截断）
 * + span.__action（role=button，Enter / Space 触发）。
 */
import { useLhEllipsis } from './use-ellipsis'
import type { LhEllipsisProps } from './types'

export function LhEllipsis(props: LhEllipsisProps) {
  const {
    rootClasses,
    clampStyle,
    sxStyle,
    displayText,
    actionLabel,
    ariaLabel,
    isExpanded,
    onActionClick,
    expandable,
  } = useLhEllipsis(props)

  return (
    <span className={rootClasses} style={sxStyle} aria-label={ariaLabel}>
      <span className="lh-ellipsis__text" style={clampStyle as React.CSSProperties}>
        {displayText}
      </span>
      {expandable && (
        <span
          className="lh-ellipsis__action"
          role="button"
          tabIndex={0}
          aria-expanded={isExpanded}
          onClick={onActionClick}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              onActionClick()
            }
          }}
        >
          {actionLabel}
        </span>
      )}
    </span>
  )
}

LhEllipsis.displayName = 'LhEllipsis'
