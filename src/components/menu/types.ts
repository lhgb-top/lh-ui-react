import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhMenuMode } from '@lh-ui/share/core/menu'

/**
 * Menu Props（与 lh-ui-plus 的 LhMenuProps 同名同义）
 *
 * plus 的 `modelValue` 受控 v-model 映射为 React 惯例的 `value` / `defaultValue` /
 * `onSelect` 三件套；`openeds` 受控 v-model 映射为 `openeds` / `defaultOpeneds` /
 * `onOpenedsChange` 三件套：传受控值即受控，传默认值走非受控内部态。
 */
export interface LhMenuProps {
  /** 子节点（LhMenuItem / LhSubMenu / LhMenuItemGroup 的组合，可嵌套） */
  children?: ReactNode
  /** 当前激活项（受控；对应 plus 的 modelValue） */
  value?: string
  /** 当前激活项（非受控默认值） */
  defaultValue?: string
  /** 布局模式 */
  mode?: LhMenuMode
  /** 垂直模式折叠为图标条（子菜单改为飞出面板） */
  collapse?: boolean
  /** 默认展开的子菜单键（非受控） */
  defaultOpeneds?: string[]
  /** 受控展开的子菜单键（对应 plus 的 openeds v-model） */
  openeds?: string[]
  /** 手风琴：同时只展开一个子菜单 */
  uniqueOpened?: boolean
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 选中叶子项时触发（对应 plus 的 select 事件；indexPath 为子菜单键链路） */
  onSelect?: (index: string, indexPath: string[]) => void
  /** 子菜单展开时触发（对应 plus 的 open 事件） */
  onOpen?: (index: string, indexPath: string[]) => void
  /** 子菜单收起时触发（对应 plus 的 close 事件） */
  onClose?: (index: string, indexPath: string[]) => void
  /** 展开的子菜单键组变化时触发（对应 plus 的 update:openeds） */
  onOpenedsChange?: (openeds: string[]) => void
}

/**
 * MenuItem Props（与 lh-ui-plus 的 LhMenuItemProps 同名同义）
 */
export interface LhMenuItemProps {
  /** 唯一标识（必填，作为激活态的键） */
  index: string
  /** 是否禁用（tabindex -1 + aria-disabled，点击与键盘激活均被拦截） */
  disabled?: boolean
  /** 项内容（对齐 plus 的默认插槽） */
  children?: ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 点击该项时触发（禁用态不触发；对应 plus 的 item click 事件） */
  onClick?: (index: string) => void
}

/**
 * LhSubMenu Props（与 lh-ui-plus 的 LhSubMenuProps 同名同义，可递归嵌套）
 *
 * plus 的 `#title` 插槽合并为 ReactNode 类型的 `title` prop。
 */
export interface LhSubMenuProps {
  /** 唯一标识（必填，作为展开态的键） */
  index: string
  /** 标题（ReactNode，对齐 plus 的 #title 插槽） */
  title?: ReactNode
  /** 是否禁用（禁用后点击 / 悬停 / 键盘均无法展开） */
  disabled?: boolean
  /** 子级内容（LhMenuItem / LhSubMenu 的组合） */
  children?: ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 子级内选中项冒泡经过本层时触发（indexPath 以自身 index 开头；对齐 plus 的 select 事件） */
  onSelect?: (index: string, indexPath: string[]) => void
}

/**
 * MenuItemGroup Props（与 lh-ui-plus 的 LhMenuItemGroupProps 同名同义）
 *
 * plus 的 `#title` 插槽合并为 ReactNode 类型的 `title` prop。
 */
export interface LhMenuItemGroupProps {
  /** 分组标题（ReactNode，对齐 plus 的 #title 插槽） */
  title?: ReactNode
  /** 组内子项 */
  children?: ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/**
 * Menu 父子组件上下文（对齐 plus 的 LH_MENU_KEY 注入）
 *
 * LhMenu 在根上提供；LhSubMenu 会向自己的后代再提供一份
 * 「深度 +1、handleSelect 前置自身 index」的上下文（嵌套链路由此逐级累计）。
 */
export interface LhMenuContextValue {
  /** 布局模式 */
  mode: LhMenuMode
  /** 是否折叠（垂直模式折叠为图标条，子菜单改为飞出） */
  collapse: boolean
  /** 当前激活项键（受控或内部兜底） */
  activeKey: string
  /** 已展开的子菜单键 */
  openeds: string[]
  /** 该子菜单是否需要飞出面板（水平 或 折叠态） */
  isPopperMode: () => boolean
  /** 激活某项（内部维护 + 抛 onSelect；indexPath 为子菜单键链路） */
  handleSelect: (key: string, indexPath: string[]) => void
  /** 切换子菜单展开（uniqueOpened 手风琴 + 抛 onOpen / onClose） */
  handleToggleOpen: (key: string) => void
  /** 该子菜单是否展开 */
  isOpen: (key: string) => boolean
  /** 该键是否激活 */
  isActive: (key: string) => boolean
  /** 深度（顶层为 0，嵌套子菜单递增；用于飞出方向判定） */
  depth: () => number
}

export type { LhMenuMode }
