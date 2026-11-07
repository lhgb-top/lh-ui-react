import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Rate Props（React 惯用命名：value/defaultValue/onChange；对应 plus 的 modelValue/emit）
 */
export interface LhRateProps {
  /** 受控评分（对应 plus 的 modelValue） */
  value?: number
  /** 非受控默认评分 */
  defaultValue?: number
  /** 星数上限 */
  max?: number
  /** 允许半星 */
  allowHalf?: boolean
  /** 只读（输出星级文本供屏读，不渲染交互按钮） */
  readonly?: boolean
  disabled?: boolean
  /** 自定义字符（默认 ★） */
  character?: string
  /** 显示分数文本 */
  showScore?: boolean
  /** 分数模板（{n} 占位；缺省用 locale 的 rate.stars） */
  scoreTemplate?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 评分变化（点击与键盘操作均触发；对应 plus 的 update:modelValue / change） */
  onChange?: (value: number) => void
}
