/**
 * Qrcode 胶水层：share/core/qrcode 纯函数组合
 *
 * 对应各端 qrcode 组件的视图模型部分（web 端 SVG 形态）。
 * 【StrictMode 纪律】纯受控、无状态、无副作用：编码走 useMemo 稳定返回，
 * encodeQrcode 可能抛错（超容量），try/catch 守卫降级为 null（空态）。
 */
import { useMemo } from 'react'
import {
  encodeQrcode,
  LH_QRCODE_DEFAULTS,
  normalizeQrcodeLevel,
  normalizeQrcodeVersion,
  qrcodeToSvgPath,
} from '@lh-ui/share/core/qrcode'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhQrcodeProps } from './types'

export function useLhQrcode(props: LhQrcodeProps) {
  const { value, level, version, margin, size } = props

  /** 契约归一：默认值 + 字面量校验（非法值回退默认） */
  const resolvedLevel = useMemo(
    () => normalizeQrcodeLevel(level ?? LH_QRCODE_DEFAULTS.level),
    [level],
  )
  const resolvedVersion = useMemo(
    () => normalizeQrcodeVersion(version ?? LH_QRCODE_DEFAULTS.version),
    [version],
  )
  const resolvedMargin = useMemo(
    () => (Number.isInteger(margin) && (margin as number) >= 0 ? (margin as number) : LH_QRCODE_DEFAULTS.margin),
    [margin],
  )
  const resolvedSize = useMemo(() => size ?? 120, [size])

  /**
   * 编码矩阵：空文本或超容量抛错时返回 null（空态，不渲染 svg）。
   * 依赖 [value, level, version, margin]，任一变化重算。
   */
  const matrix = useMemo(() => {
    const text = value ?? ''
    if (!text) return null
    try {
      return encodeQrcode(text, {
        level: resolvedLevel,
        version: resolvedVersion,
        margin: resolvedMargin,
      })
    } catch {
      return null
    }
  }, [value, resolvedLevel, resolvedVersion, resolvedMargin])

  /** 矩阵 → SVG path 串（每深色模块一个 1×1 矩形，含静默区偏移） */
  const svgPath = useMemo(() => (matrix ? qrcodeToSvgPath(matrix) : ''), [matrix])

  /** viewBox 边长 = 每边模块数 + 两侧静默区 */
  const total = useMemo(
    () => (matrix ? matrix.size + matrix.margin * 2 : 0),
    [matrix],
  )

  const rootClasses = useMemo(() => 'lh-qrcode', [])

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  /** 无障碍名称：非空时用编码文本本身，空态交由组件层兜底文案 */
  const ariaLabel = useMemo(() => (value ? value : null), [value])

  return {
    /** 归一参数 */
    level: resolvedLevel,
    version: resolvedVersion,
    margin: resolvedMargin,
    size: resolvedSize,
    /** 编码结果（null = 空态） */
    matrix,
    /** 视图派生 */
    svgPath,
    total,
    /** 类名 / 样式 / 无障碍 */
    rootClasses,
    sxStyle,
    ariaLabel,
  }
}
