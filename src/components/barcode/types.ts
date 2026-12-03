import type { LhBarcodeType } from '@lh-ui/share/core/barcode'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Barcode Props（与各端 LhBarcodeProps 同名同义同构）
 *
 * 一维条形码：CODE128（A/B/C 子集自动择优）与 EAN-13（含校验位）。
 * 纯受控、无事件：编码在渲染期经 `encodeBarcode` 计算，
 * 非法输入（超 ASCII 字符 / EAN13 校验位不匹配）降级为空态
 *（根节点保留，不渲染 svg）。
 */
export interface LhBarcodeProps {
  /** 编码内容（EAN13 为 12 或 13 位数字；CODE128 为 ASCII） */
  value?: string
  /** 编码制式（默认 CODE128） */
  type?: LhBarcodeType
  /** 条高 px（默认 64） */
  height?: number
  /** 左右静区模块数（默认 10） */
  margin?: number
  /** 前景色（条色，未传走令牌兜底） */
  color?: string
  /** 背景色（未传不渲染背景 rect） */
  bgColor?: string
  /** 底部可读数字（EAN13 为 13 位数字；CODE128 为原文） */
  showText?: boolean
  /** 无障碍名称（未传走「条形码：value」兜底） */
  label?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

export type { LhBarcodeType }
