import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhCalendarRange, LhCalendarSelection } from '@lh-ui/share/core/calendar'

/** 展示形态：panel 常驻面板（默认）/ input 点击输入框展开的折叠面板 */
export type LhCalendarMode = 'panel' | 'input'

/** 受控值的形态随 selection 变化：单选 Date / 一段时间（起止）或多选 Date[]（对应 plus 的 modelValue） */
export type LhCalendarValue = Date | Date[]

/**
 * Calendar Props（与 lh-ui-plus 的 LhCalendarProps 同名同义）
 *
 * React 惯用命名：value/defaultValue/onChange；对应 plus 的 modelValue / update:modelValue。
 */
export interface LhCalendarProps {
  /** 当前选中（受控；未传走非受控内部态。单选传 Date，range / multiple 传 Date[]） */
  value?: LhCalendarValue
  /** 非受控默认选中 */
  defaultValue?: LhCalendarValue
  /** 选择模式：单选（默认）/ 一段时间（起止日期）/ 多选 */
  selection?: LhCalendarSelection
  /** 可选日期范围约束 */
  range?: LhCalendarRange
  /** 展示形态：panel 常驻面板（默认）/ input 点击输入框展开的折叠面板 */
  mode?: LhCalendarMode
  /** 同时展示的月面板数（flex 换行排列） */
  panels?: number
  /** input 模式的占位文本 */
  placeholder?: string
  /** input 模式选中后是否自动收起面板 */
  closeOnSelect?: boolean
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 选中值变化（点击与键盘导航均触发；对应 plus 的 update:modelValue / change） */
  onChange?: (value: LhCalendarValue) => void
  /** 某个日期被选中（对应 plus 的 select 事件，回调参数是原始 Date） */
  onSelect?: (date: Date) => void
  /** 自定义面板头（对应 plus 的 #header 作用域插槽） */
  renderHeader?: (scope: { year: number; month: number }) => ReactNode
  /** 自定义日期单元格内容（对应 plus 的 #cell 作用域插槽） */
  renderCell?: (date: Date) => ReactNode
}

export type { LhCalendarRange, LhCalendarSelection }
