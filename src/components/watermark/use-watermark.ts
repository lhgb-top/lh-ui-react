/**
 * Watermark 胶水层：share/core/watermark 纯函数组合
 *
 * 对应 plus 的 packages/components/watermark/src/index.vue 的 <script setup>。
 * 【StrictMode 纪律】tileUrl 用 useState 驱动渲染；observer 挂 ref，
 * effect 清理函数统一 disconnect；canvas 绘制幂等。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  computeWatermarkTile,
  estimateWatermarkTextSize,
  getWatermarkClassNames,
  getWatermarkFont,
  getWatermarkLayerClassNames,
  getWatermarkLayerStyle,
  LH_WATERMARK_DEFAULTS,
  splitWatermarkLines,
} from '@lh-ui/share/core/watermark'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhWatermarkProps } from './types'

export function useLhWatermark(props: LhWatermarkProps) {
  const {
    content,
    image,
    opacity = LH_WATERMARK_DEFAULTS.opacity,
    rotate = LH_WATERMARK_DEFAULTS.rotate,
    gapX = LH_WATERMARK_DEFAULTS.gapX,
    gapY,
    fontSize = 14,
    fontColor,
    zIndex,
    fullscreen = LH_WATERMARK_DEFAULTS.fullscreen,
    disabled = LH_WATERMARK_DEFAULTS.disabled,
  } = props

  const layerRef = useRef<HTMLDivElement | null>(null)
  const [tileUrl, setTileUrl] = useState<string | null>(null)
  const restoringRef = useRef(false)

  const renderLayer = !disabled && (Boolean(image) || splitWatermarkLines(content).length > 0)
  const rootClasses = getWatermarkClassNames({ fullscreen, disabled })
  const layerClasses = getWatermarkLayerClassNames()
  const sxStyle = sxToStyle(props.sx ?? {})
  const gapYResolved = gapY ?? gapX

  const contentSize = useCallback(
    () => estimateWatermarkTextSize(splitWatermarkLines(content), fontSize),
    [content, fontSize],
  )
  const tile = useMemo(
    () => computeWatermarkTile({ size: contentSize(), gapX, gapY: gapYResolved }),
    [contentSize, gapX, gapYResolved],
  )

  /** 离屏 canvas 生成单元 tile dataURL（image 优先于 content） */
  const generateTileUrl = useCallback((): string | null => {
    if (typeof document === 'undefined') return null
    const size = contentSize()
    const canvasTile = computeWatermarkTile({ size, gapX, gapY: gapYResolved })
    const canvas = document.createElement('canvas')
    canvas.width = canvasTile.width
    canvas.height = canvasTile.height
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.font = getWatermarkFont(fontSize)
    ctx.fillStyle = fontColor ?? 'rgba(0, 0, 0, 1)'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.translate(canvasTile.width / 2, canvasTile.height / 2)
    ctx.rotate((rotate * Math.PI) / 180)

    if (image) {
      const img = new Image()
      img.onload = () => {
        ctx.drawImage(img, -size.width / 2, -size.height / 2, size.width, size.height)
        setTileUrl(canvas.toDataURL('image/png'))
      }
      img.src = image
      return null
    }

    const lines = splitWatermarkLines(content)
    const lineHeight = fontSize * 1.5
    const startY = -((lines.length - 1) * lineHeight) / 2
    lines.forEach((line, i) => {
      ctx.fillText(line, 0, startY + i * lineHeight)
    })
    return canvas.toDataURL('image/png')
    // canvasTile / size 由 contentSize + gap 闭包派生，dep 列表与之对齐
  }, [contentSize, gapX, gapYResolved, fontSize, fontColor, rotate, image, content])

  const layerStyle = useMemo(
    () =>
      getWatermarkLayerStyle({
        url: tileUrl,
        tile,
        opacity,
        zIndex: zIndex ?? 100,
      }),
    [tileUrl, tile, opacity, zIndex],
  )

  /** React style 属性需 camelCase：share core 返回 kebab-case 键，此处做端边界转换 */
  const layerStyleReact = useMemo(() => {
    const react: Record<string, string> = {}
    for (const [key, value] of Object.entries(layerStyle)) {
      react[key.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = value
    }
    return react
  }, [layerStyle])

  /** props 变化 → 重生成 url */
  useEffect(() => {
    if (!renderLayer) {
      setTileUrl(null)
      return
    }
    setTileUrl(generateTileUrl())
  }, [renderLayer, generateTileUrl])

  /** H5 防篡改自愈：水印层样式被改时写回（MutationObserver；重入守卫） */
  useEffect(() => {
    if (!renderLayer) return
    const layer = layerRef.current
    if (typeof MutationObserver === 'undefined' || !layer) return
    const observer = new MutationObserver((records) => {
      if (restoringRef.current || !layer.isConnected) return
      if (!records.some((r) => r.type === 'attributes' && r.target === layer)) return
      restoringRef.current = true
      Object.entries(layerStyle).forEach(([key, value]) => {
        // style 键与 CSS 短横线属性互转（fontSize → font-size 由 setProperty 直收）
        layer.style.setProperty(key, value)
      })
      restoringRef.current = false
    })
    observer.observe(layer.parentElement ?? document.body, { childList: true, subtree: false })
    observer.observe(layer, { attributes: true, attributeFilter: ['style'] })
    return () => observer.disconnect()
    // layerStyle 随 props 派生，写回内容也随之刷新
  }, [renderLayer, layerStyle])

  return {
    renderLayer,
    rootClasses,
    layerClasses,
    sxStyle,
    layerRef,
    layerStyle,
    layerStyleReact,
    tile,
  }
}
