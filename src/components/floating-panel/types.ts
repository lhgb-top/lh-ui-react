import type { ReactNode } from 'react'
import type { LhFloatingPanelAnchor } from '@lh-ui/share/core/floating-panel'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * FloatingPanel Props（与各端 LhFloatingPanelProps 同名同义同构）
 *
 * 固定底部面板：锚点高度数组（数值 px 或视口百分比）定义吸附档位，
 * 头部（或 `contentDraggable` 时的内容区）按住拖拽跟手，松手吸附到最近
 * 锚点。`modelValue` 为受控档位下标，`onIndexChange` / `onHeightChange`
 * 对齐各端 change 事件。
 */
export interface LhFloatingPanelProps {
  /** 吸附高度数组（数值 px 或 '百分比' 字符串；默认 [60, '40%']） */
  anchors?: LhFloatingPanelAnchor[]
  /** 当前吸附档位下标（受控；未传时内部态从 0 起步） */
  modelValue?: number
  /** 内容区可拖拽（默认 true；false 时仅头部拖拽） */
  contentDraggable?: boolean
  /** 底部安全区留白（默认 true，加 --safe-area 修饰） */
  safeAreaInsetBottom?: boolean
  /** 禁用拖拽（加 --disabled 修饰，拦截指针） */
  disabled?: boolean
  /** 档位变化时触发（对齐各端 change 事件，仅档位真正变化时调用） */
  onIndexChange?: (index: number) => void
  /** 高度变化时触发（拖拽跟手逐次 + 松手吸附终值） */
  onHeightChange?: (height: number) => void
  /** 头部渲染（对齐 header slot；未传渲染默认把手条） */
  renderHeader?: () => ReactNode
  /** 无障碍名称（未传走「悬浮面板 第 i / N 档」兜底） */
  label?: string
  /** 面板内容（对齐 default slot） */
  children?: ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

export type { LhFloatingPanelAnchor }
