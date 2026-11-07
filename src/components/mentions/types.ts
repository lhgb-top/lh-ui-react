import type { RefObject } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhMentionOption } from '@lh-ui/share/core/mentions'

/** 透导 core 选项类型 */
export type { LhMentionOption }

/**
 * Mentions Props（与 lh-ui-plus 的 LhMentionsProps 同名同义同构）
 */
export interface LhMentionsProps {
  /** 占位文案 */
  placeholder?: string
  /** 候选成员 */
  options?: LhMentionOption[]
  /** 文本值（受控） */
  value?: string
  /** 默认文本值（非受控） */
  defaultValue?: string
  /** 文本变化回调 */
  onValueChange?: (value: string) => void
  /** 选中建议项回调（可据 value 做业务关联） */
  onSelect?: (option: LhMentionOption, insertText: string) => void
  /** 触发前缀，默认 '@' */
  prefix?: string
  /** 多行输入的行数（渲染为 textarea） */
  rows?: number
  /** 禁用 */
  disabled?: boolean
  /** 无障碍标签 */
  ariaLabel?: string
  /** 原生 name */
  name?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** Mentions 实例方法（透传 ref） */
export interface LhMentionsInstance {
  /** 聚焦输入框 */
  focus: () => void
  /** 失焦 */
  blur: () => void
}

/** 内部输入控件 ref 形态（textarea） */
export type LhMentionsInputRef = RefObject<HTMLTextAreaElement | null>
