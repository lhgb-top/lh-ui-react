/**
 * ImageViewer 全屏图片预览器（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 image/viewer.vue 一一对应：
 * - 整体 createPortal 到 body（对应 plus 的 teleport to="body"）；
 *   渲染即打开（plus 同构：v-if 挂载即显，显隐由外层条件渲染控制）
 * - 画布 img + 底部工具栏（缩小 / 放大 / 旋转）+ 多图左右切换 + 右上角关闭
 * - 键盘：Esc 关闭、← / → 切图（plus 的 handleKeydown 同构）；
 *   挂载即聚焦预览器并圈住焦点（useLhFocusTrap，对应 plus 的 useLhFocusTrap）
 * - 缩放 / 旋转 / 切图算法全部消费 share/core/image 纯函数
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import {
  getImageViewerAria,
  getViewerImageStyle,
  stepRotate,
  stepViewerIndex,
  stepZoom,
} from '@lh-ui/share/core/image'
import { isEscapeKey, LH_KEYS, sxToStyle } from '@lh-ui/share/core/shared'
import { useLhFocusTrap } from '../../hooks'
import { useLhLocale } from '../../locale'
import type { LhImageViewerProps } from './types'

export function LhImageViewer(props: LhImageViewerProps) {
  const { images, initialIndex = 0, sx, onClose, onSwitch } = props
  const { t } = useLhLocale()

  const viewerRef = useRef<HTMLDivElement | null>(null)
  const { trap, release } = useLhFocusTrap()
  const [zoom, setZoom] = useState(1)
  const [rotate, setRotate] = useState(0)
  const [index, setIndex] = useState(initialIndex)

  // 挂载即聚焦并圈住焦点（对应 plus 的 onMounted：focus + trap；卸载时释放）
  useEffect(() => {
    const el = viewerRef.current
    if (el) {
      el.focus({ preventScroll: true })
      trap(el)
    }
    return () => release()
  }, [trap, release])

  /** 预览图 transform：缩放 + 旋转（core 纯函数），sx 最后合并可覆盖 */
  const imageStyle = useMemo(
    () => ({
      ...getViewerImageStyle({ zoom, rotate, index, total: images.length }),
      ...sxToStyle(sx ?? {}),
    }),
    [zoom, rotate, index, images.length, sx],
  )

  /** dialog 语义属性包（core 纯函数）：role="dialog" + aria-modal + 文案 label */
  const viewerAria = getImageViewerAria({ label: t('image.preview', '预览图片') })

  const zoomBy = (direction: 1 | -1) => setZoom((current) => stepZoom(current, direction))

  const rotateBy = () => setRotate((current) => stepRotate(current))

  const go = (delta: number) => {
    const next = stepViewerIndex(index, images.length, delta)
    setIndex(next)
    onSwitch?.(next)
  }

  const handleKeydown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (isEscapeKey(e)) {
      e.preventDefault()
      onClose?.()
      return
    }
    if (e.key === LH_KEYS.ArrowRight) {
      e.preventDefault()
      go(1)
      return
    }
    if (e.key === LH_KEYS.ArrowLeft) {
      e.preventDefault()
      go(-1)
    }
  }

  // SSR 守卫（与 LhDialog 一致）：无 DOM 时不渲染 portal
  if (typeof document === 'undefined') return null

  return createPortal(
    <div
      ref={viewerRef}
      className="lh-image-viewer"
      tabIndex={-1}
      onKeyDown={handleKeydown}
      {...viewerAria}
    >
      <div className="lh-image-viewer__canvas">
        <img
          src={images[index]}
          alt={images[index]}
          className="lh-image-viewer__img"
          style={imageStyle}
        />
      </div>
      <div className="lh-image-viewer__toolbar">
        <button
          type="button"
          className="lh-image-viewer__tool"
          aria-label={t('image.zoomOut', '缩小')}
          onClick={() => zoomBy(-1)}
        >
          −
        </button>
        <button
          type="button"
          className="lh-image-viewer__tool"
          aria-label={t('image.zoomIn', '放大')}
          onClick={() => zoomBy(1)}
        >
          ＋
        </button>
        <button
          type="button"
          className="lh-image-viewer__tool"
          aria-label={t('image.rotate', '旋转')}
          onClick={rotateBy}
        >
          ⟳
        </button>
      </div>
      {images.length > 1 && (
        <button
          type="button"
          className="lh-image-viewer__nav lh-image-viewer__nav--prev"
          aria-label={t('image.prev', '上一张')}
          onClick={() => go(-1)}
        >
          ‹
        </button>
      )}
      {images.length > 1 && (
        <button
          type="button"
          className="lh-image-viewer__nav lh-image-viewer__nav--next"
          aria-label={t('image.next', '下一张')}
          onClick={() => go(1)}
        >
          ›
        </button>
      )}
      <button
        type="button"
        className="lh-image-viewer__close"
        aria-label={t('dialog.close', '关闭')}
        onClick={onClose}
      >
        ✕
      </button>
    </div>,
    document.body,
  )
}
