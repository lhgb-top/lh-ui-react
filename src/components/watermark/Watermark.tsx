/**
 * Watermark 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 watermark/src/index.vue 一一对应：
 * .lh-watermark > 受保护内容 + .lh-watermark__layer（平铺背景层）。
 */
import { getWatermarkAria } from '@lh-ui/share/core/watermark'
import { useLhWatermark } from './use-watermark'
import type { LhWatermarkProps } from './types'

export function LhWatermark(props: LhWatermarkProps) {
  const { children } = props
  const {
    renderLayer,
    rootClasses,
    layerClasses,
    sxStyle,
    layerRef,
    layerStyleReact,
  } = useLhWatermark(props)

  return (
    <div className={rootClasses.join(' ')} style={sxStyle} aria-label={getWatermarkAria()}>
      {children}
      {renderLayer && (
        <div
          ref={layerRef}
          className={layerClasses.join(' ')}
          style={layerStyleReact}
          aria-hidden="true"
        />
      )}
    </div>
  )
}

LhWatermark.displayName = 'LhWatermark'
