import type { LhTabbarItem } from '@lh-ui/share/core/tabbar'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Tabbar Props（与各端 LhTabbarProps 同名同义同构）
 *
 * 应用级底部导航：激活项下标走受控 / 非受控双形态（useControlled 范式，
 * 对齐 Vue 的 modelValue + update:modelValue）。切换抛 select 与
 * update:modelValue；不集成路由（按 DEV-F1 先例，文档给导航写法）。
 */
export interface LhTabbarProps {
  /** 激活项下标（受控；未传时内部态从 0 起步，越界钳制） */
  modelValue?: number
  /** 标签项列表（空数组渲染空壳） */
  items?: LhTabbarItem[]
  /** 固定底部（默认 true） */
  fixed?: boolean
  /** fixed 时占位防塌陷（默认 true） */
  placeholder?: boolean
  /** 底部安全区留白（默认 true，追加 --safe-area 修饰） */
  safeAreaInsetBottom?: boolean
  /** 选中项变化时触发（越界 / 禁用项不触发） */
  onSelect?: (index: number) => void
  /** modelValue 变化时触发（受控回写口，对齐各端 update:modelValue） */
  'onUpdate:modelValue'?: (index: number) => void
  /** 无障碍名称（未传走「底部标签栏」兜底） */
  label?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

export type { LhTabbarItem }
