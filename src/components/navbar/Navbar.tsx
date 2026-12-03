/**
 * Navbar 组件（薄渲染层）
 *
 * 渲染规则与各端 navbar 契约一一对应：
 * nav.lh-navbar（aria-label）> __left（按钮 / 图标 + 文案）/ __title / __right；
 * fixed + placeholder 时前置 __placeholder 占位防塌陷。
 * 左右区有点击事件时渲染 button（键盘可达），否则渲染纯内容容器。
 */
import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { LhIcon } from '../icon'
import { useLhNavbar } from './use-navbar'
import type { LhIconName } from '@lh-ui/share/core/icon'
import type { LhNavbarProps } from './types'

export function LhNavbar(props: LhNavbarProps) {
  const { resolved, showLeft, showRight, showPlaceholder, rootClasses, sxStyle, ariaLabel } =
    useLhNavbar(props)
  const { onLeftClick, onRightClick, renderLeft, renderRight } = props

  /** 左侧默认内容：图标 + 文案（图标名按 LhIconName 断言，与 Avatar 同款口径） */
  const leftContent = useMemo(() => {
    if (renderLeft) return renderLeft()
    return (
      <>
        {resolved.leftIcon ? (
          <LhIcon name={resolved.leftIcon as LhIconName} className="lh-navbar__icon" />
        ) : null}
        {resolved.leftText ? <span className="lh-navbar__text">{resolved.leftText}</span> : null}
      </>
    )
  }, [renderLeft, resolved.leftIcon, resolved.leftText])

  const rightContent = useMemo(() => {
    if (renderRight) return renderRight()
    return (
      <>
        {resolved.rightIcon ? (
          <LhIcon name={resolved.rightIcon as LhIconName} className="lh-navbar__icon" />
        ) : null}
        {resolved.rightText ? <span className="lh-navbar__text">{resolved.rightText}</span> : null}
      </>
    )
  }, [renderRight, resolved.rightIcon, resolved.rightText])

  const renderSide = (
    content: ReactNode,
    onClick: (() => void) | undefined,
    side: 'left' | 'right',
  ) => {
    if (onClick) {
      return (
        <button
          type="button"
          className={['lh-navbar__btn', `lh-navbar__${side}`].join(' ')}
          onClick={onClick}
        >
          {content}
        </button>
      )
    }
    return (
      <div className={`lh-navbar__${side}`}>{content}</div>
    )
  }

  return (
    <>
      {showPlaceholder ? <div className="lh-navbar__placeholder" /> : null}
      <nav className={rootClasses} style={sxStyle} aria-label={ariaLabel}>
        {showLeft ? renderSide(leftContent, onLeftClick, 'left') : null}
        <div className="lh-navbar__title">{props.children ?? resolved.title}</div>
        {showRight ? renderSide(rightContent, onRightClick, 'right') : null}
      </nav>
    </>
  )
}

LhNavbar.displayName = 'LhNavbar'
