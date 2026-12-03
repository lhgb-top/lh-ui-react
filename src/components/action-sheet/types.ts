import type { LhActionSheetItem } from '@lh-ui/share/core/action-sheet'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * ActionSheet Props（与各端 LhActionSheetProps 同名同义同构）
 *
 * 移动端底部动作菜单：列表型 items（相邻同 group 划分一组、禁用、
 * 取消语义）。显隐走受控 / 非受控双形态（useControlled 范式，
 * 对齐 Vue 的 modelValue + update:modelValue）；遮罩与弹层栈
 * 复用本仓 overlay 体系（同 dialog 的 portal 栈）。
 */
export interface LhActionSheetProps {
  /** 显隐（受控；未传时内部态默认隐藏） */
  modelValue?: boolean
  /** 动作项列表（相邻同 group 项划分为一组，组间画分隔线） */
  items?: LhActionSheetItem[]
  /** 顶部标题（传入时渲染 __header） */
  title?: string
  /** 取消按钮文案（空串隐藏；未传走locales 取消） */
  cancelText?: string
  /** 点遮罩关闭（默认 true） */
  closeOnClickMask?: boolean
  /** 底部安全区留白（默认 true，追加 --safe-area 修饰） */
  safeAreaInsetBottom?: boolean
  /** 选中启用项时触发（禁用项不触发，附带原项与全局下标） */
  onSelect?: (index: number, item: LhActionSheetItem) => void
  /** 取消按钮点击时触发（随后自动关闭） */
  onCancel?: () => void
  /** modelValue 变化时触发（受控回写口，对齐各端 update:modelValue） */
  'onUpdate:modelValue'?: (visible: boolean) => void
  /** 无障碍名称（未传走标题 / 固定标识兜底） */
  label?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

export type { LhActionSheetItem }
