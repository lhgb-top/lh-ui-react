/**
 * Carousel 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 carousel 模板一一对应：
 * div.lh-carousel > 轨道（translateX）+ 分页 + 可选箭头 + dots 指示器。
 * React 侧页面内容为 items 数组（每元素一页）。
 */
import { forwardRef, useImperativeHandle } from 'react'
import { useLhCarousel } from './use-carousel'
import { getCarouselDotClassNames } from '@lh-ui/share/core/carousel'
import { useLhLocale } from '../../locale'
import type { LhCarouselInstance, LhCarouselProps } from './types'

export const LhCarousel = forwardRef<LhCarouselInstance, LhCarouselProps>((props, ref) => {
  const { items, showArrow = false, indicator = 'dots' } = props
  const {
    count,
    current,
    carouselClasses,
    sxStyle,
    carouselAria,
    dragging,
    trackStyle,
    rootRef,
    goTo,
    go,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onKeydown,
    pauseAutoplay,
    resumeAutoplay,
  } = useLhCarousel(props)
  const { t } = useLhLocale()

  useImperativeHandle(
    ref,
    () => ({ prev: () => go(-1), next: () => go(1), goTo }),
    [go, goTo],
  )

  return (
    <div
      ref={rootRef}
      className={carouselClasses}
      style={{ height: props.height ?? 200, ...sxStyle }}
      {...carouselAria}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeydown}
      onMouseEnter={pauseAutoplay}
      onMouseLeave={resumeAutoplay}
    >
      <div
        className={[
          'lh-carousel__track',
          dragging && 'lh-carousel__track--dragging',
        ]
          .filter(Boolean)
          .join(' ')}
        style={trackStyle}
      >
        {(items ?? []).map((item, index) => (
          <div
            key={index}
            className="lh-carousel__page"
            aria-hidden={index !== current ? 'true' : undefined}
          >
            {item}
          </div>
        ))}
      </div>

      {showArrow && !props.disabled && count > 1 ? (
        <>
          <button
            type="button"
            className="lh-carousel__arrow lh-carousel__arrow--prev"
            aria-label={t('carousel.prev', '上一页')}
            onClick={() => go(-1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="lh-carousel__arrow lh-carousel__arrow--next"
            aria-label={t('carousel.next', '下一页')}
            onClick={() => go(1)}
          >
            ›
          </button>
        </>
      ) : null}

      {indicator === 'dots' && count > 0 ? (
        <div className="lh-carousel__indicator" role="tablist">
          {Array.from({ length: count }, (_, index) => (
            <button
              key={index}
              type="button"
              className={getCarouselDotClassNames(index === current).join(' ')}
              aria-label={`${index + 1} / ${count}`}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
})

LhCarousel.displayName = 'LhCarousel'
