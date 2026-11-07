import type { ReactNode, SyntheticEvent } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhImageFit } from '@lh-ui/share/core/image'

/**
 * Image Props（与 lh-ui-plus 的 LhImageProps 同名同义同构）
 *
 * 图片组件：失败占位 + 可选全屏预览（缩放 / 旋转 / 多图切换）。
 * React 无插槽概念：plus 的 #error 兜底插槽映射为 error prop；
 * 事件 load / error 映射为 onLoad / onError（原生 img 事件透传）。
 */
export interface LhImageProps {
  /** 图片地址 */
  src: string
  /** 替代文本（a11y 强约束，TS 层必填） */
  alt: string
  /** 裁切模式（原生 object-fit） */
  fit?: LhImageFit
  /** 是否可点击预览 */
  preview?: boolean
  /** 预览图列表（未传时退化为 [src]） */
  previewSrcList?: string[]
  /** 原生懒加载（loading="lazy"，进入视口才加载） */
  lazy?: boolean
  /** 加载失败占位内容（对应 plus 的 #error 插槽，缺省取语言包「加载失败」） */
  error?: ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 图片加载成功时触发 */
  onLoad?: (e: SyntheticEvent<HTMLImageElement>) => void
  /** 图片加载失败时触发（切换为失败占位） */
  onError?: (e: SyntheticEvent<HTMLImageElement>) => void
}

/**
 * 预览器 Props（与 lh-ui-plus 的 LhImageViewerProps 同名同义同构）
 *
 * 渲染即打开的全屏预览器（plus 的 teleport 同构）：显隐由外层条件渲染控制；
 * 另补 onClose / onSwitch 回调（plus 以 close / switch 事件同名对应）。
 */
export interface LhImageViewerProps {
  /** 预览图列表 */
  images: string[]
  /** 初始下标 */
  initialIndex?: number
  /** sx 快速布局属性（作用于预览图） */
  sx?: LhSxProps
  /** 关闭预览时触发（关闭按钮 / Esc） */
  onClose?: () => void
  /** 切换图片时触发（含方向键） */
  onSwitch?: (index: number) => void
}

export type { LhImageFit }
