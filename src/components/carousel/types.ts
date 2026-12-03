import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Carousel Props（与 plus 同名同义同构；受控值映射为 value/defaultValue/onChange）
 */
export interface LhCarouselProps {
  /** 当前页序号（受控；不传则非受控自走） */
  value?: number
  /** 自动轮播间隔 ms（0 / 不传 = 不自动） */
  autoplay?: number
  /** 循环回绕 */
  loop?: boolean
  /** 指示器形态：dots 圆点 / none 不渲染 */
  indicator?: 'dots' | 'none'
  /** 指示器位置：bottom 文档流 / overlay 叠加内容上 */
  indicatorPosition?: 'bottom' | 'overlay'
  /** 高度 px（默认 200） */
  height?: number
  /** 显示左右箭头（桌面端） */
  showArrow?: boolean
  /** 禁用（灰化并停用自动轮播与手势） */
  disabled?: boolean
  /** 无障碍名称（未传取页码播报文案） */
  ariaLabel?: string
  /** 页面内容（React 侧为数组；每元素一页） */
  items?: ReactNode[]
  /** 页面切换 */
  onChange?: (value: number) => void
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** ref 转发的实例句柄 */
export interface LhCarouselInstance {
  prev: () => void
  next: () => void
  goTo: (index: number) => void
}
