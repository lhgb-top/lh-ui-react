/**
 * Image 胶水层：share/core/image 纯函数组合
 *
 * 对应 plus 的 packages/components/image/src/index.vue 的 <script setup> 部分。
 * 加载失败记录内部状态并触发 onError；src 变化时重置失败标记（plus 无此重置，
 * React 版补齐：换图后重新走图片分支，与 avatar 的失败重置纪律一致）。
 */
import { useEffect, useMemo, useState } from 'react'
import type { SyntheticEvent } from 'react'
import { getImageClassNames, normalizePreviewList } from '@lh-ui/share/core/image'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useLhLocale } from '../../locale'
import type { LhImageProps } from './types'

export function useLhImage(props: LhImageProps) {
  const {
    src,
    fit = 'cover',
    preview = false,
    previewSrcList,
    error: errorNode,
    sx,
    onLoad,
    onError,
  } = props
  const { t } = useLhLocale()

  /** 图片加载失败标记；src 变化时重置，避免换图后仍停留在失败态 */
  const [loadError, setLoadError] = useState(false)
  useEffect(() => {
    setLoadError(false)
  }, [src])

  /** 预览器显隐（preview 开启时点击图片打开） */
  const [viewerVisible, setViewerVisible] = useState(false)

  /** 预览图列表：未传 previewSrcList 时退化为 [src]（core 纯函数） */
  const previewList = useMemo(
    () => normalizePreviewList(src, previewSrcList),
    [src, previewSrcList],
  )

  /** 根元素类名：lh-image + error / previewable 修饰类（core 纯函数，与 plus 一致） */
  const imageClasses = useMemo(
    () => getImageClassNames({ fit, error: loadError, loaded: !loadError, preview }),
    [fit, loadError, preview],
  )

  const sxStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])

  /** 失败占位内容：error prop（plus #error 插槽）优先，缺省取语言包兜底文案 */
  const errorNodeOrText = errorNode ?? t('image.error', '加载失败')

  const handleLoad = (e: SyntheticEvent<HTMLImageElement>) => {
    setLoadError(false)
    onLoad?.(e)
  }

  const handleError = (e: SyntheticEvent<HTMLImageElement>) => {
    setLoadError(true)
    onError?.(e)
  }

  const openViewer = () => {
    if (preview) setViewerVisible(true)
  }

  const closeViewer = () => setViewerVisible(false)

  return {
    imageClasses,
    sxStyle,
    loadError,
    errorNodeOrText,
    previewList,
    viewerVisible,
    openViewer,
    closeViewer,
    handleLoad,
    handleError,
  }
}
