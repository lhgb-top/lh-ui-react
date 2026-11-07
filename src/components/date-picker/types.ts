import type { LhComponentSize, LhSxProps } from '@lh-ui/share/core/shared'
import type { LhDatePickerMode } from '@lh-ui/share/core/date-picker'

/**
 * DatePicker Props（React 惯用命名：value/defaultValue/onChange；对应 plus 的 modelValue/emit）
 *
 * 与 lh-ui-plus 的 LhDatePickerProps 同名同义同构：date / month / year 三类视图已实现；
 * datetime / range 沿用 plus 现状（类型保留、专属 UI 未实现，见 plus 台账 P-08——
 * 传数组区间值时确认只关面板不覆盖，防止静默丢失区间数据）。
 */
export interface LhDatePickerProps {
  /** 受控选中值（range 形态为 [起, 止] 数组） */
  value?: Date | [Date, Date] | null
  /** 非受控默认值 */
  defaultValue?: Date | [Date, Date] | null
  /** 面板模式（datetime / range 尚无专属 UI，行为等同 date，见 plus 台账 P-08） */
  mode?: LhDatePickerMode
  /** 尺寸 */
  size?: LhComponentSize
  /** 是否禁用 */
  disabled?: boolean
  /** 是否显示清除按钮 */
  clearable?: boolean
  /** 占位文案，缺省由 format 结合语言包推导 */
  placeholder?: string
  /** 展示格式（定宽 token yyyy / MM / dd / HH / mm / ss） */
  format?: string
  /** 内部输入框是否只读 */
  readonly?: boolean
  /** 区间值的展示分隔符 */
  rangeSeparator?: string
  /** 给日期单元格追加自定义类（回调返回空值时安全跳过） */
  cellClassName?: (date: Date) => string
  /** 面板追加类名 */
  popperClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 值变化（确认选中 / 清除时触发；对齐 plus 的 update:modelValue + change） */
  onChange?: (value: Date | [Date, Date] | null) => void
}
