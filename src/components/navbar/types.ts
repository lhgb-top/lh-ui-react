import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Navbar Props（与各端 LhNavbarProps 同名同义同构）
 *
 * 应用级顶部导航栏：标题 + 左右操作区。左右区支持 JSX children
 * 之外的具名 render 覆盖（对齐 plus 的 left / right slot）。
 * 纯展示 + 点击事件，无受控状态。
 */
export interface LhNavbarProps {
  /** 中间标题（children 传入时覆盖，对齐 default slot） */
  title?: string
  /** 左侧按钮文字（与 leftIcon 可同显） */
  leftText?: string
  /** 左侧图标名（内置图标名或自定义图标场景的任意名） */
  leftIcon?: string
  /** 右侧按钮文字 */
  rightText?: string
  /** 右侧图标名 */
  rightIcon?: string
  /** 底部分隔线（默认 true） */
  bordered?: boolean
  /** 固定顶部（追加 --fixed 修饰） */
  fixed?: boolean
  /** fixed 时占位防塌陷（默认同 fixed，追加 __placeholder 节点） */
  placeholder?: boolean
  /** 左侧点击（返回 / 上一步语义） */
  onLeftClick?: () => void
  /** 右侧点击（操作按钮语义） */
  onRightClick?: () => void
  /** 左侧自定义渲染（对齐 plus left slot，覆盖 leftText / leftIcon） */
  renderLeft?: () => ReactNode
  /** 右侧自定义渲染（对齐 plus right slot） */
  renderRight?: () => ReactNode
  /** 无障碍名称（未传走 getNavbarAria 兜底） */
  label?: string
  /** 覆盖标题（对齐 plus default slot） */
  children?: ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
}
