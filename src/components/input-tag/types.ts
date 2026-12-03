import type { LhInputTagTrigger } from '@lh-ui/share/core/input-tag'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * InputTag Props（与 lh-ui-plus 的 LhInputTagProps 同名同义同构；
 * plus 的 v-model 在 React 侧映射为 value / defaultValue + onChange）
 */
export interface LhInputTagProps {
  /** 标签列表（受控；defaultValue 支持非受控） */
  value?: string[]
  /** 非受控初始标签列表 */
  defaultValue?: string[]
  /** 标签列表变化 */
  onChange?: (value: string[]) => void
  /** 提交单个标签 */
  onAdd?: (tag: string) => void
  /** 移除单个标签 */
  onRemove?: (tag: string) => void
  /** 提交标签的触发键（默认 Enter） */
  trigger?: LhInputTagTrigger
  /** 占位提示 */
  placeholder?: string
  /** 标签上限（非正数表示不限） */
  max?: number
  /** 允许重复标签 */
  allowDuplicate?: boolean
  /** 只读：不生成标签、不响应删除键 */
  readonly?: boolean
  /** 禁用 */
  disabled?: boolean
  /** 无障碍名称（未传时取语言包 inputTag.label） */
  ariaLabel?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** ref 转发的实例句柄 */
export interface LhInputTagInstance {
  /** 聚焦输入框 */
  focus: () => void
  /** 提交当前输入 */
  commit: () => void
}
