import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * PullRefresh Props（与 lh-ui-plus 的 LhPullRefreshProps 同名同义同构）
 *
 * React 无插槽概念：plus 的 #head 具名插槽映射为 headSlot ReactNode prop。
 * 阻尼换算与状态机全部消费 @lh-ui/share/core/pull-refresh 纯函数。
 */
export interface LhPullRefreshProps {
  /** 刷新中（受控，v-model 语义） */
  modelValue?: boolean
  /** 头部高度 / 触发阈值 px（默认 50） */
  headHeight?: number
  /** 下拉提示文案（未传走语言包 pullRefresh.pulling） */
  pullingText?: string
  /** 释放提示文案（未传走语言包 pullRefresh.loosing） */
  loosingText?: string
  /** 刷新中提示文案（未传走语言包 pullRefresh.loading） */
  loadingText?: string
  /** 成功提示文案（未传走语言包 pullRefresh.success） */
  successText?: string
  /** 禁用下拉 */
  disabled?: boolean
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 页面内容（plus 的 default 插槽） */
  children?: ReactNode
  /** 自定义头部（plus #head；默认文案提示） */
  headSlot?: ReactNode
  /** 刷新态变化（触发 / 结束刷新回写；modelValue 回写路径） */
  onChange?: (value: boolean) => void
  /** 到顶下拉过阈值后释放：使用方拉数据后置 modelValue=false */
  onRefresh?: () => void
}
