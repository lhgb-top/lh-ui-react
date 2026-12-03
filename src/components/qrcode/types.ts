import type { LhQrcodeEccLevel } from '@lh-ui/share/core/qrcode'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Qrcode Props（与各端 LhQrcodeProps 同名同义同构）
 *
 * 纯受控、无事件：二维码矩阵在渲染期经 `encodeQrcode` 计算，
 * 超容量或空文本时降级为空态（根节点保留，不渲染 svg）。
 */
export interface LhQrcodeProps {
  /** 编码文本（UTF-8，支持中文；默认 ''，空值渲染空态） */
  value?: string
  /** 纠错级别（默认 M） */
  level?: LhQrcodeEccLevel
  /** 版本 1-40（0 = 自动选最小可容纳版本，默认 0） */
  version?: number
  /** 静默区模块数（默认 4） */
  margin?: number
  /** 前景色（模块色，未传走 lh-qrcode 令牌兜底） */
  color?: string
  /** 背景色（未传不渲染背景 rect，走根节点样式兜底） */
  bgColor?: string
  /** 尺寸 px（svg 宽高，默认 120） */
  size?: number
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

export type { LhQrcodeEccLevel }
