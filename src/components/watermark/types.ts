import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Watermark Props（与 plus 的 LhWatermarkProps 同名同义同构）
 *
 * 水印层由 canvas 离屏 tile dataURL 平铺；props 驱动重绘。
 */
export interface LhWatermarkProps {
  /** 水印文字（多行以 \n 分隔）；image 未传时生效 */
  content?: string
  /** 水印图片地址；传入时优先于 content */
  image?: string
  /** 整体不透明度（0-1，默认 0.15） */
  opacity?: number
  /** 单元 tile 旋转角度（度，默认 -22） */
  rotate?: number
  /** 水平间距 px（默认 100） */
  gapX?: number
  /** 垂直间距 px（未传取 gapX） */
  gapY?: number
  /** 文字字号 px（未传取 watermark.fontSize 令牌） */
  fontSize?: number
  /** 文字颜色（未传取 color.text.primary 令牌） */
  fontColor?: string
  /** 水印层层级（未传取 zIndex.normal） */
  zIndex?: number
  /** true 全屏覆盖；false 绝对定位于最近定位父级 */
  fullscreen?: boolean
  /** 关闭水印（不渲染水印层） */
  disabled?: boolean
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 受保护内容（plus 的 default 插槽） */
  children?: ReactNode
}
