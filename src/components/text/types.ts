import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhTextLevel, LhTextType } from '@lh-ui/share/core/text'

/**
 * Text Props（与 lh-ui-plus 的 LhTextProps 同名同义同构）
 */
export interface LhTextProps {
  /** 文本内容 */
  children?: ReactNode
  /** 排版级别：h1~h6 标题 / p 正文 / caption 辅助小字 */
  level?: LhTextLevel
  /** 语义颜色 */
  type?: LhTextType
  /** 加粗 */
  strong?: boolean
  /** 斜体 */
  italic?: boolean
  /** 下划线 */
  underline?: boolean
  /** 标记高亮（浅色底） */
  mark?: boolean
  /** 行内代码样式（等宽字体 + 浅底） */
  code?: boolean
  /** 省略：true 单行省略，数值为多行省略的行数 */
  ellipsis?: boolean | number
  /** 禁用态（文字降色且不可选中） */
  disabled?: boolean
  /** 可复制：文案后渲染复制按钮 */
  copyable?: boolean
  /** sx 快速布局属性 */
  sx?: LhSxProps
}
