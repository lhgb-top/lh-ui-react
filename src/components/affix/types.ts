import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Affix Props（与 lh-ui-plus 的 LhAffixProps 同名同义同构）
 *
 * Affix 是滚动吸顶 / 吸底固钉：占位元素常驻文档流，翻转时内容切 fixed 定位、
 * 占位以显式高度撑住防布局跳动。固定态判定 / 偏移计算 / 类名全部消费
 * @lh-ui/share/core/affix 纯函数。
 * React 适配：plus 的默认插槽合并为 children，`@change` 对应 onChange。
 */
export interface LhAffixProps {
  /** 距视口顶部多少像素触发吸顶 */
  offsetTop?: number
  /** 距视口底部多少像素触发吸底（优先于 offsetTop） */
  offsetBottom?: number
  /** 滚动监听容器（选择器或元素，默认视口） */
  target?: string | HTMLElement
  /** 固钉内容（对应 plus 的默认插槽） */
  children?: ReactNode
  /** 固定态切换时触发（进入或离开吸顶 / 吸底） */
  onChange?: (fixed: boolean) => void
  /** sx 快速布局属性 */
  sx?: LhSxProps
}
