import type { LhCascaderItemConfig, LhCascaderNode } from '@lh-ui/share/core/cascader'
import type { LhPlacement } from '@lh-ui/share/core/shared/popper'
import type { LhSxProps } from '@lh-ui/share/core/shared'

export type LhCascaderSize = 'small' | 'medium' | 'large'

/**
 * Cascader Props（React 惯用命名：value/defaultValue/onChange；对应 plus 的 modelValue/emit）
 *
 * API 真源：lh-ui-plus packages/components/cascader/src/types.ts。
 * 多选模式下 value 为「每条路径的末级值」数组（与 plus 的 modelValue 一致）。
 */
export interface LhCascaderProps {
  /** 受控选中值（路径值数组；emitPath=false 时为末级值数组） */
  value?: (string | number)[]
  /** 非受控默认选中值 */
  defaultValue?: (string | number)[]
  /** 级联选项树 */
  options?: LhCascaderNode[]
  size?: LhCascaderSize
  disabled?: boolean
  /** 可清空（plus 默认 true） */
  clearable?: boolean
  placeholder?: string
  /** 只读：不可展开、不可输入 */
  readonly?: boolean
  /** 输入框是否显示完整层级路径（false 只显示末级文案） */
  showAllLevels?: boolean
  /** 任意节点均可选中（不限叶节点） */
  checkStrictly?: boolean
  /** 选中值是否携带完整路径（false 只回传末级值） */
  emitPath?: boolean
  /** 多选 */
  multiple?: boolean
  /** 悬停即展开下级（false 需点击展开） */
  cascading?: boolean
  /** 路径展示分隔符 */
  separator?: string
  /** 多选标签折叠（只显示一个 +N） */
  collapseTags?: boolean
  /** 可搜索（输入关键字过滤路径） */
  filterable?: boolean
  /** 自定义字段别名（value/label/children/disabled/leaf） */
  itemConfig?: LhCascaderItemConfig
  /** 无障碍标签 */
  ariaLabel?: string
  /** 下拉面板方位，默认 bottom-start（溢出视口时自动翻转） */
  placement?: LhPlacement
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 选中变化（值 + 完整节点路径；多选 / 清空时路径为 null） */
  onChange?: (value: (string | number)[], path: LhCascaderNode[] | null) => void
  /** 清除时触发 */
  onClear?: () => void
}

/** LhCascader 通过 ref 暴露的命令式 API（对应 plus 的 defineExpose） */
export interface LhCascaderInstance {
  open: () => void
  close: () => void
  toggle: () => void
  clear: () => void
  isOpen: boolean
}

export { type LhCascaderNode, type LhCascaderItemConfig }
