import type { ReactNode } from 'react'
import type { LhResultStatus } from '@lh-ui/share/core/result'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Result Props（与 lh-ui-plus 的 LhResultProps 同名同义同构；
 * plus 的 title / subTitle / extra 插槽在 React 侧收敛为 ReactNode props）
 */
export interface LhResultProps {
  /** 结果状态（决定图标与配色） */
  status?: LhResultStatus
  /** 自定义图标名（覆盖状态默认图标，消费 LhIcon 图标集；空串=不要图标） */
  icon?: string
  /** 图标尺寸（传给 LhIcon） */
  iconSize?: string | number
  /** 标题 */
  title?: ReactNode
  /** 副标题 */
  subTitle?: ReactNode
  /** 底部操作区（按钮等） */
  extra?: ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
}
