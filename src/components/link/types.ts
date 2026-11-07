import type { ReactNode, MouseEvent, AnchorHTMLAttributes } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhLinkType, LhLinkUnderline } from '@lh-ui/share/core/link'

/**
 * Link Props（与 lh-ui-plus 的 LhLinkProps 同名同义同构）
 */
export interface LhLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'color'> {
  /** 链接文案 */
  children?: ReactNode
  /** 语义类型 */
  type?: LhLinkType
  /** 下划线形态：always 常驻 / hover 悬停（默认）/ none 无 */
  underline?: LhLinkUnderline
  /** 禁用状态（渲染为无 href 的 a，移除交互语义） */
  disabled?: boolean
  /** 跳转地址（disabled 时强制忽略） */
  href?: string
  /** 前置图标节点 */
  prefixIcon?: ReactNode
  /** 后置图标节点 */
  suffixIcon?: ReactNode
  /** 点击事件 */
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void
  /** sx 快速布局属性 */
  sx?: LhSxProps
}
