/**
 * IndexBarGroup 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 index-bar/src/group.vue 一一对应：
 * .lh-index-bar__group > .lh-index-bar__anchor[data-lh-index-anchor]（吸顶头）
 * + .lh-index-bar__group-body（条目容器）。
 */
import { useContext, useMemo, type CSSProperties } from 'react'
import { getIndexBarAnchorClassNames, isActiveIndex } from '@lh-ui/share/core/index-bar'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { LhIndexBarContext } from './context'
import type { LhIndexBarGroupProps } from './types'

export function LhIndexBarGroup(props: LhIndexBarGroupProps) {
  const { index, sx, children } = props
  const context = useContext(LhIndexBarContext)

  const anchorClasses = useMemo(
    () => getIndexBarAnchorClassNames(isActiveIndex(context?.active ?? '', index)).join(' '),
    [context?.active, index],
  )
  const groupStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])
  const anchorStyle = useMemo<CSSProperties>(() => {
    if (context?.highlightColor && isActiveIndex(context.active, index)) {
      return { color: context.highlightColor }
    }
    return {}
  }, [context?.highlightColor, context?.active, index])

  return (
    <div className="lh-index-bar__group" style={groupStyle}>
      <div
        className={anchorClasses}
        data-lh-index-anchor={index}
        style={anchorStyle}
      >
        {index}
      </div>
      <div className="lh-index-bar__group-body">{children}</div>
    </div>
  )
}

LhIndexBarGroup.displayName = 'LhIndexBarGroup'
