/**
 * VirtualList 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 virtual-list 模板一一对应：
 * - 根元素 lh-virtual-list 承载滚动（height + overflow: auto）
 * - lh-virtual-list__phantom 以全量高度撑出真实滚动条（总高占位 spacer）
 * - lh-virtual-list__window 以 translateY(range.offsetY) 平移到窗口起点——
 *   「phantom 全高占位 + window 平移」与上下 spacer 等价，DOM 结构同 plus
 * - 仅渲染窗口切片 [start, end) 内的项；key 用全量下标，跨窗口滚动保持节点复用
 */
import { forwardRef, useCallback } from 'react'
import { useLhVirtualList } from './use-virtual-list'
import type { LhVirtualListProps } from './types'

export const LhVirtualList = forwardRef<HTMLDivElement, LhVirtualListProps>((props, ref) => {
  const { renderItem, data } = props
  const { rootRef, range, visibleIndexes, getItemStyle, listClasses, listStyle } =
    useLhVirtualList(props)

  // 外部 ref 与内部 rootRef（scroll 监听与视口测量用）合并到同一根元素
  const setRootRef = useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref, rootRef],
  )

  return (
    <div ref={setRootRef} className={listClasses.join(' ')} style={listStyle}>
      <div className="lh-virtual-list__phantom" style={{ height: `${range.totalHeight}px` }}>
        <div
          className="lh-virtual-list__window"
          style={{ transform: `translateY(${range.offsetY}px)` }}
        >
          {visibleIndexes.map((index) => (
            <div key={index} className="lh-virtual-list__item" style={getItemStyle(index)}>
              {renderItem(data[index], index)}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
})

LhVirtualList.displayName = 'LhVirtualList'
