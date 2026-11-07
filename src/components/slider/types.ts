import type { LhComponentSize, LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Slider 值类型：单滑块为标量，range 双滑块为 [起始, 结束] 二元组
 */
export type LhSliderValue = number | [number, number]

/**
 * Slider Props（React 惯用命名：value/defaultValue/onChange；对应 plus 的 modelValue/emit，
 * 与 lh-ui-plus 的 LhSliderProps 同名同义同构）
 */
export interface LhSliderProps {
  /** 受控值（对应 plus 的 modelValue；单滑块传数字，range 传二元组） */
  value?: LhSliderValue
  /** 非受控默认值；缺省时单滑块为 min，range 为 [min, (min + max) / 2] */
  defaultValue?: LhSliderValue
  /** 最小值 */
  min?: number
  /** 最大值 */
  max?: number
  /** 步长 */
  step?: number
  disabled?: boolean
  /** 双滑块区间模式 */
  range?: boolean
  /** 在滑块右侧显示当前值文本 */
  showInput?: boolean
  /** 尺寸 */
  size?: LhComponentSize
  /** 刻度标记（键为刻度数值，值为展示文案） */
  marks?: Record<number, string>
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /**
   * 值变化（对应 plus 的 update:modelValue / change）：键盘每键触发，
   * 拖拽在指针抬起时提交（拖拽过程中不逐帧回调）
   */
  onChange?: (value: LhSliderValue) => void
}

export type { LhComponentSize }
