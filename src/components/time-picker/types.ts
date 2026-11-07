import type { LhComponentSize, LhSxProps } from '@lh-ui/share/core/shared'

/**
 * TimePicker Props（React 惯用命名：value/defaultValue/onChange；对应 plus 的 modelValue/emit）
 *
 * 与 lh-ui-plus 的 LhTimePickerProps 同名同义同构：format 只含定宽 token（HH / mm / ss），
 * 不含 ss 时面板只出时 / 分两列；start / end 与 0~23 求交集划定小时列有效范围。
 */
export interface LhTimePickerProps {
  /** 受控值 */
  value?: Date | null
  /** 非受控默认值 */
  defaultValue?: Date | null
  /** 尺寸 */
  size?: LhComponentSize
  /** 是否禁用 */
  disabled?: boolean
  /** 是否显示清除按钮 */
  clearable?: boolean
  /** 占位文案，缺省由 format 结合语言包推导 */
  placeholder?: string
  /** 展示格式（定宽 token HH / mm / ss） */
  format?: string
  /** 内部输入框是否只读 */
  readonly?: boolean
  /** 是否在列头显示上下箭头按钮（滚轮 / 方向键之外的第三种步进方式） */
  arrowControl?: boolean
  /** 小时列起始值（与 end 一起和 0~23 求交集） */
  start?: number
  /** 小时列结束值 */
  end?: number
  /** 小时步长 */
  stepHour?: number
  /** 分钟步长 */
  stepMinute?: number
  /** 秒步长 */
  stepSecond?: number
  /** 面板追加类名 */
  popperClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 值变化（确认选中 / 清除时触发；对齐 plus 的 update:modelValue + change） */
  onChange?: (value: Date | null) => void
}
