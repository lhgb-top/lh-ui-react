/**
 * Image 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 image 模板一一对应：
 * - 根元素固定 lh-image，error / previewable 修饰类挂根元素
 * - 正常态渲染 img.lh-image__inner（fit 修饰类 + 原生 lazy / decoding=async），
 *   点击时按 preview 开关决定是否打开全屏预览器
 * - 失败态整体替换为 span.lh-image__error（error prop 优先，缺省取语言包「加载失败」）
 * - 预览器 createPortal 到 body（Viewer.tsx，对应 plus 的 teleport）
 */
import { forwardRef } from 'react'
import { useLhImage } from './use-image'
import { LhImageViewer } from './Viewer'
import type { LhImageProps } from './types'

export const LhImage = forwardRef<HTMLSpanElement, LhImageProps>((props, ref) => {
  const { src, alt, fit = 'cover', lazy } = props
  const {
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
  } = useLhImage(props)

  return (
    <span ref={ref} className={imageClasses.join(' ')} style={sxStyle}>
      {!loadError ? (
        <img
          src={src}
          alt={alt}
          className={['lh-image__inner', `lh-image__inner--${fit}`].join(' ')}
          loading={lazy ? 'lazy' : undefined}
          decoding="async"
          onLoad={handleLoad}
          onError={handleError}
          onClick={openViewer}
        />
      ) : (
        <span className="lh-image__error">{errorNodeOrText}</span>
      )}
      {viewerVisible && <LhImageViewer images={previewList} onClose={closeViewer} />}
    </span>
  )
})

LhImage.displayName = 'LhImage'
