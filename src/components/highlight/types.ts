import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhHighlightSegment } from '@lh-ui/share/core/highlight'

/**
 * Highlight Props（与 plus 的 LhHighlightProps 同名同义同构）
 *
 * React 无插槽概念：plus 的 `highlight` slot 在本端对位为 `renderMark`
 * 渲染函数（传入时命中段由其渲染，默认 mark 不再渲染该段）。
 */
export interface LhHighlightProps {
  /** 文本内容（必填） */
  content: string
  /** 高亮关键词（单个或多个；多关键词同位置取最长匹配） */
  keywords?: string | string[]
  /** 大小写敏感（默认 false：大小写归一匹配，原样输出命中文本） */
  caseSensitive?: boolean
  /** 追加到 mark 的自定义类名 */
  highlightClass?: string
  /** mark 内联样式字符串（如 'color: #E4007E'） */
  highlightStyle?: string
  /** 内容最大长度（>0 时截断并追加 …，再切分） */
  maxLength?: number
  /** 无障碍名称（未传取内容前 40 字符摘要） */
  highlightLabel?: string
  /** 自定义命中段渲染（替代默认 mark） */
  renderMark?: (segment: LhHighlightSegment) => ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
}
