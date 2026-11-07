import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhSpinnerSize } from '@lh-ui/share/core/spinner'

/**
 * Spinner Props（与 lh-ui-plus 的 LhSpinnerProps 同名同义同构）
 *
 * Spinner 是纯装饰旋转图形：size 决定直径，color 覆盖 currentColor；
 * 图形输出 aria-hidden 移出无障碍树，进行中语义由外层容器（如 role="status"）承担。
 */
export interface LhSpinnerProps {
  /** 尺寸 */
  size?: LhSpinnerSize
  /** 旋转颜色（CSS color 值，未传时继承 currentColor） */
  color?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

export type { LhSpinnerSize }
