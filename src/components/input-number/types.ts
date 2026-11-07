import type { LhSxProps, LhComponentSize } from '@lh-ui/share/core/shared'

/**
 * InputNumber 尺寸
 */
export type LhInputNumberSize = LhComponentSize

/**
 * InputNumber Props（React 惯用命名：value/defaultValue/onChange；对应 plus 的 modelValue/emit）
 */
export interface LhInputNumberProps {
  /** 受控值（对应 plus 的 modelValue；null 表示空值） */
  value?: number | null
  /** 非受控默认值（缺省为 null 空值） */
  defaultValue?: number | null
  /** 最小值 */
  min?: number
  /** 最大值 */
  max?: number
  /** 步长（参与计算时取绝对值） */
  step?: number
  /** 输入值必须落在以 min 为基准的 step 网格上（四舍五入吸附） */
  stepStrictly?: boolean
  /** 数值精度（小数位数；输入提交与步进结果统一 toFixed） */
  precision?: number
  /** 禁用 */
  disabled?: boolean
  /** 尺寸 */
  size?: LhInputNumberSize
  /** 是否显示增减控制按钮 */
  controls?: boolean
  /** 占位文本 */
  placeholder?: string
  /** 原生表单名称 */
  name?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 值变化（按钮 / 键盘步进、失焦或回车提交均触发；对应 plus 的 update:modelValue / change） */
  onChange?: (value: number | null) => void
}
