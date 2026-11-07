/**
 * Link 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 link 模板一一对应：
 * a.lh-link > 前置图标位 + 文案 + 后置图标位
 * 禁用时渲染为无 href 的 a（保留 role=link 语义供读屏播报，aria-disabled 标记）
 */
import { forwardRef } from 'react'
import { useLhLink } from './use-link'
import type { LhLinkProps } from './types'

export const LhLink = forwardRef<HTMLAnchorElement, LhLinkProps>((props, ref) => {
  // 已由胶水层 / 组件内部处理的 prop 不进 rest，避免覆盖禁用拦截与 href 归一
  // （前缀下划线变量仅为占位，保留 rest 纯净度）
  const {
    children,
    prefixIcon,
    suffixIcon,
    type: _type,
    underline: _underline,
    disabled: _disabled,
    href: _href,
    onClick: _onClick,
    sx: _sx,
    ...rest
  } = props
  const { linkClasses, linkAria, sxStyle, resolvedHref, handleClick } = useLhLink(props)

  return (
    <a
      ref={ref}
      className={linkClasses.join(' ')}
      style={sxStyle}
      href={resolvedHref}
      onClick={handleClick}
      {...rest}
      {...linkAria}
    >
      {prefixIcon ? <span className="lh-link__icon lh-link__icon--prefix">{prefixIcon}</span> : null}
      {children}
      {suffixIcon ? <span className="lh-link__icon lh-link__icon--suffix">{suffixIcon}</span> : null}
    </a>
  )
})

LhLink.displayName = 'LhLink'
