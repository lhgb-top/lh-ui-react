/**
 * Badge 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 badge 模板一一对应：
 * - 根元素固定 lh-badge，修饰类（type/size/dot…）挂根元素
 * - 徽标内容固定元素 lh-badge__content（<sup>），样式由 `.lh-badge--x .lh-badge__content` 生效
 * - isDot 时渲染无文本的圆点（aria-hidden，纯装饰）
 * - 无过渡动画（与 alert 的非受控卸载纪律一致）
 */
import { forwardRef } from 'react'
import { useLhBadge } from './use-badge'
import type { LhBadgeProps } from './types'

export const LhBadge = forwardRef<HTMLSpanElement, LhBadgeProps>((props, ref) => {
  const { children, isDot } = props
  const { badgeClasses, sxStyle, shouldShow, displayValue, badgeStyle } = useLhBadge(props)

  return (
    <span ref={ref} className={['lh-badge', ...badgeClasses].join(' ')} style={sxStyle}>
      {children}
      {shouldShow && (
        <sup className="lh-badge__content" style={badgeStyle} aria-hidden={isDot || undefined}>
          {!isDot && <span>{displayValue}</span>}
        </sup>
      )}
    </span>
  )
})

LhBadge.displayName = 'LhBadge'
