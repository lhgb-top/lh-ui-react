/**
 * ImagePreview 组件（薄渲染层）
 *
 * 渲染规则与各端 image-preview 契约一一对应（web 端自绘形态）：
 * createPortal 到 body：
 * div.lh-image-preview[--visible][role=dialog]
 *   > div.__overlay（点击关闭，closeOnPressOverlay）
 *   > div.__wrapper（手势作用域，pointer 事件）
 *       > img.__image（transform translate + scale，clampScale/clampPan）
 *   > span.__index（showIndex）
 *   > button.__close（showClose）
 *   > button.__nav--prev / --next（getPrevIndex/getNextIndex，-1 隐藏）
 *
 * 显隐由根类名 --visible 承载（SCSS 的 visibility/opacity 过渡），
 * 打开一次后图片保持挂载，未打开不预加载。
 */
import { forwardRef, useImperativeHandle } from 'react'
import { createPortal } from 'react-dom'
import { LH_IMAGE_PREVIEW_CLOSED } from '@lh-ui/share/core/image-preview'
import { useLhImagePreview } from './use-image-preview'
import { useLhLocale } from '../../locale'
import type { LhImagePreviewProps, LhImagePreviewRef } from './types'

export const LhImagePreview = forwardRef<LhImagePreviewRef, LhImagePreviewProps>(
  (props, ref) => {
    const {
      resolved,
      total,
      visible,
      hasOpened,
      src,
      rootClasses,
      sxStyle,
      indexText,
      ariaLabel,
      imageStyle,
      prevIndex,
      nextIndex,
      rootRef,
      wrapperRef,
      imageRef,
      open,
      close,
      goPrev,
      goNext,
      onOverlayClick,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onKeydown,
    } = useLhImagePreview(props)
    const { t } = useLhLocale()

    useImperativeHandle(ref, () => ({ open, close }), [open, close])

    // SSR 守卫（与 LhDialog / LhImageViewer 一致）：无 DOM 时不渲染 portal
    if (typeof document === 'undefined') return null

    return createPortal(
      <div
        ref={rootRef}
        className={rootClasses}
        style={sxStyle}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        tabIndex={-1}
        onKeyDown={onKeydown}
      >
        <div className="lh-image-preview__overlay" onClick={onOverlayClick} />
        <div
          ref={wrapperRef}
          className="lh-image-preview__wrapper"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {hasOpened && src !== undefined ? (
            <img
              ref={imageRef}
              className="lh-image-preview__image"
              src={src}
              alt={ariaLabel}
              draggable={false}
              style={imageStyle}
            />
          ) : null}
        </div>
        {resolved.showIndex && visible && total > 0 ? (
          <span className="lh-image-preview__index">{indexText}</span>
        ) : null}
        {resolved.showClose && visible ? (
          <button
            type="button"
            className="lh-image-preview__close"
            aria-label={t('image.close', '关闭图片预览')}
            onClick={close}
          >
            ✕
          </button>
        ) : null}
        {visible && prevIndex !== LH_IMAGE_PREVIEW_CLOSED ? (
          <button
            type="button"
            className="lh-image-preview__nav lh-image-preview__nav--prev"
            aria-label={t('image.prev', '上一张')}
            onClick={goPrev}
          >
            ‹
          </button>
        ) : null}
        {visible && nextIndex !== LH_IMAGE_PREVIEW_CLOSED ? (
          <button
            type="button"
            className="lh-image-preview__nav lh-image-preview__nav--next"
            aria-label={t('image.next', '下一张')}
            onClick={goNext}
          >
            ›
          </button>
        ) : null}
      </div>,
      document.body,
    )
  },
)

LhImagePreview.displayName = 'LhImagePreview'
