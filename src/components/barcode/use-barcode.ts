/**
 * Barcode 胶水层：share/core/barcode 纯函数组合
 *
 * 对应各端 barcode 组件的视图模型部分（web 端 SVG path 形态，
 * 对齐本仓 qrcode 的收口口径）。
 * 【StrictMode 纪律】纯受控、无状态、无副作用：编码走 useMemo 稳定返回，
 * encodeBarcode 可能抛错（EAN13 校验位不匹配 / CODE128 超 ASCII），
 * try/catch 守卫降级为 null（空态）。
 */
import { useMemo } from 'react'
import {
  barcodeToSvgPath,
  drawBarcodeToCanvas,
  encodeBarcode,
  resolveBarcodeProps,
} from '@lh-ui/share/core/barcode'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhBarcodeEncodeResult } from '@lh-ui/share/core/barcode'
import type { LhBarcodeProps } from './types'

export function useLhBarcode(props: LhBarcodeProps) {
  const { value } = props

  const resolved = useMemo(
    () =>
      resolveBarcodeProps({
        value: props.value ?? '',
        type: props.type,
        height: props.height,
        margin: props.margin,
        color: props.color,
        bgColor: props.bgColor,
        showText: props.showText,
      }),
    [props.value, props.type, props.height, props.margin, props.color, props.bgColor, props.showText],
  )

  /**
   * 编码结果：空文本或非法输入抛错时返回 null（空态，不渲染 svg）。
   * 依赖 [value, type, margin]，任一变化重算。
   */
  const result: LhBarcodeEncodeResult | null = useMemo(() => {
    const text = value ?? ''
    if (!text) return null
    try {
      return encodeBarcode(text, { type: resolved.type, margin: resolved.margin })
    } catch {
      return null
    }
  }, [value, resolved.type, resolved.margin])

  /** 模块位 → SVG path 串（每条一个 1×1 矩形，模块宽 1） */
  const svgPath = useMemo(() => (result ? barcodeToSvgPath(result) : ''), [result])

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  /** 无障碍名称：非空时为「条形码：<value>」，空态交由组件层兜底文案 */
  const ariaLabel = useMemo(() => (value ? `条形码：${value}` : null), [value])

  /** canvas 2d 绘制（canvas 形态端共用，透传 core 纯函数） */
  const drawToCanvas = useMemo(
    () =>
      (
        ctx: CanvasRenderingContext2D,
        opts: { cell?: number; height?: number; color?: string } = {},
      ) => {
        if (result) drawBarcodeToCanvas(result, ctx, opts)
      },
    [result],
  )

  return {
    resolved,
    result,
    svgPath,
    sxStyle,
    ariaLabel,
    drawToCanvas,
  }
}
