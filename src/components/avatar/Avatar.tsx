/**
 * Avatar 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 avatar 模板一一对应：
 * - 根元素固定 lh-avatar，尺寸/形状修饰类挂根元素
 * - 分支顺序：src 图片 → icon 图标 → text 首字 → 自定义兜底
 * - 图片分支由 <img alt> 自身命名；其余分支输出 role="img" 并取 alt 为无障碍名称
 * - 无过渡动画、无 vue-router 跳转
 */
import { forwardRef } from 'react'
import { LhIcon } from '../icon'
import { useLhAvatar } from './use-avatar'
import type { LhAvatarProps } from './types'
import type { LhIconName } from '@lh-ui/share/core/icon'

export const LhAvatar = forwardRef<HTMLSpanElement, LhAvatarProps>((props, ref) => {
  const { children, icon, src, alt, text } = props
  const { avatarClasses, sxStyle, avatarText, showImage, avatarRole, imgStyle, handleError } =
    useLhAvatar(props)

  return (
    <span
      ref={ref}
      className={avatarClasses.join(' ')}
      style={sxStyle}
      role={avatarRole}
      aria-label={avatarRole ? alt : undefined}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt || text || 'avatar'}
          className="lh-avatar__img"
          style={imgStyle}
          onError={handleError}
        />
      ) : icon ? (
        typeof icon === 'string' ? (
          <LhIcon name={icon as LhIconName} className="lh-avatar__icon" />
        ) : (
          <span className="lh-avatar__icon" aria-hidden>
            {icon}
          </span>
        )
      ) : avatarText ? (
        <span className="lh-avatar__text">{avatarText}</span>
      ) : (
        children
      )}
    </span>
  )
})

LhAvatar.displayName = 'LhAvatar'
