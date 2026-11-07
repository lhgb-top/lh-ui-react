import type { LhSxProps } from '@lh-ui/share/core/shared'
import type {
  LhSegmentedInput,
  LhSegmentedOption,
  LhSegmentedValue,
} from '@lh-ui/share/core/segmented'

/**
 * Segmented Props（React 惯用命名：value/defaultValue/onChange；对应 plus 的 modelValue/emit）
 */
export interface LhSegmentedProps {
  /** 受控当前值（对应 plus 的 modelValue） */
  value?: LhSegmentedValue
  /** 非受控默认值 */
  defaultValue?: LhSegmentedValue
  /** 选项（字符串快捷写法或对象） */
  options: LhSegmentedInput[]
  disabled?: boolean
  /** 撑满容器 */
  block?: boolean
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 选中项变化（点击与方向键均触发；对应 plus 的 update:modelValue / change） */
  onChange?: (value: LhSegmentedValue) => void
}

export type { LhSegmentedInput, LhSegmentedOption, LhSegmentedValue }
