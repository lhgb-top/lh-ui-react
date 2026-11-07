import type { ReactNode, SyntheticEvent } from 'react'
import type { LhSxProps, LhComponentSize } from '@lh-ui/share/core/shared'
import type { LhAvatarShape } from '@lh-ui/share/core/avatar'

/**
 * Avatar Props（与 lh-ui-plus 的 LhAvatarProps 同名同义同构）
 *
 * React 无插槽概念：plus 的 #default 兜底插槽映射为 children；
 * #icon 插槽与 icon prop 合并为一个 ReactNode prop
 * （字符串按内置 LhIcon 图标名解析，其余 ReactNode 原样渲染）。
 */
export interface LhAvatarProps {
  /** 自定义兜底内容（src/icon/text 都未命中时展示，对应 plus 的 #default 插槽） */
  children?: ReactNode
  /** 图片地址；为空时依次回退到图标、文字、自定义内容 */
  src?: string
  /** 图片加载失败的替代文本，同时作为图标/文字分支的无障碍名称 */
  alt?: string
  /** 图标回退：字符串取内置 LhIcon 图标名，也可传任意 ReactNode 自定义图标 */
  icon?: ReactNode
  /** 文字头像内容（src 与 icon 都缺省时取首字展示） */
  text?: string
  /** 头像形状 */
  shape?: LhAvatarShape
  /** 头像大小 */
  size?: LhAvatarSize
  /** 图片填充模式 */
  fit?: LhAvatarFit
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 图片加载失败时触发 */
  onError?: (e: SyntheticEvent<HTMLImageElement>) => void
}

export type LhAvatarSize = LhComponentSize
export type LhAvatarFit = 'fill' | 'contain' | 'cover' | 'none' | 'scale-down'

export type { LhAvatarShape }
