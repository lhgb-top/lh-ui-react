import type { KeyboardEvent, ReactNode } from 'react'
import type { LhSxProps, LhComponentSize } from '@lh-ui/share/core/shared'
import type {
  LhAutocompleteFilterOptions,
  LhAutocompleteOption,
} from '@lh-ui/share/core/autocomplete'

/** 透导 core 选项类型（与 select 的 LhSelectOption 同构） */
export type { LhAutocompleteOption }

/**
 * AutoComplete Props（与 lh-ui-plus 的 LhAutocompleteProps 同名同义同构）
 */
export interface LhAutoCompleteProps {
  /** 输入框占位文案 */
  placeholder?: string
  /** 建议选项 */
  options?: LhAutocompleteOption[]
  /** 输入值（受控） */
  value?: string
  /** 默认输入值（非受控） */
  defaultValue?: string
  /** 输入值变化回调 */
  onValueChange?: (value: string) => void
  /** 选中建议项回调 */
  onSelect?: (option: LhAutocompleteOption) => void
  /** 过滤行为定制（大小写 / trim / 自定义 matcher） */
  filter?: LhAutocompleteFilterOptions
  /** 展开触发：input 输入即过滤展开（默认），focus 聚焦即展开全部 */
  trigger?: 'input' | 'focus'
  /** 清空按钮 */
  clearable?: boolean
  /** 禁用 */
  disabled?: boolean
  /** 尺寸 */
  size?: LhAutoCompleteSize
  /** 弹层位置（透传 useLhPopper） */
  placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'
  /** 原生 name（隐藏 input 承接表单提交） */
  name?: string
  /** 无障碍标签 */
  ariaLabel?: string
  /** 前置图标 */
  prefixIcon?: ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** AutoComplete 实例方法（透传 ref） */
export interface LhAutoCompleteInstance {
  /** 聚焦输入框 */
  focus: () => void
  /** 失焦 */
  blur: () => void
}

export type LhAutoCompleteSize = LhComponentSize

/** 键盘事件的胶水类型（测试构造合成事件需要） */
export type LhAutoCompleteKeyboardEvent = KeyboardEvent<HTMLInputElement>
