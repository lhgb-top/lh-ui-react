import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhSearchShape } from '@lh-ui/share/core/search'

/**
 * Search Props（与 lh-ui-plus 的 LhSearchProps 同名同义同构）
 *
 * React 无插槽概念：plus 的 #prefix 具名插槽映射为 prefix ReactNode prop。
 * 防抖触发（窗口内多次输入合并为一次 onChange）、搜索键判定（Enter）与
 * 类名 / 清除显隐全部消费 @lh-ui/share/core/search 纯函数。
 */
export interface LhSearchProps {
  /** 搜索词（受控，v-model 语义） */
  modelValue?: string
  /** 占位文案 */
  placeholder?: string
  /** 形状：round 圆角胶囊（默认）/ square 方角 */
  shape?: LhSearchShape
  /** 有值时显示清除按钮（默认 true） */
  clearable?: boolean
  /** 禁用 */
  disabled?: boolean
  /** 只读（可聚焦不可输入） */
  readonly?: boolean
  /** 最大输入长度 */
  maxLength?: number
  /** 取消按钮文案（不传 / 空串 = 不渲染取消按钮） */
  cancelText?: string
  /** 无障碍名称（未传取 placeholder / 值兜底） */
  ariaLabel?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 前缀区（plus #prefix；默认搜索图标 ⌕） */
  prefix?: ReactNode
  /** 搜索词变化（防抖合并后回调；modelValue 回写路径） */
  onChange?: (value: string) => void
  /** 提交搜索（Enter 键 / 搜索图标点击） */
  onSearch?: (value: string) => void
  /** 取消按钮点击 */
  onCancel?: () => void
  /** 清除按钮点击（清除后回写空串） */
  onClear?: () => void
  /** 聚焦 */
  onFocus?: () => void
  /** 失焦（失焦前 flush 防抖待发值） */
  onBlur?: () => void
}
