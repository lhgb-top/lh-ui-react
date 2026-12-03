/**
 * IndexBar 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 index-bar/src/index.vue 一一对应：
 * .lh-index-bar > .lh-index-bar__content（滚动区，承载 Group/Item）
 * + .lh-index-bar__sidebar（v-for 索引项）+ .lh-index-bar__toast（触摸提示）。
 */
import { useMemo } from 'react'
import { LhIndexBarContext } from './context'
import { useLhIndexBar } from './use-index-bar'
import type { LhIndexBarProps } from './types'

export function LhIndexBar(props: LhIndexBarProps) {
  const { children, itemSlot } = props
  const {
    list,
    active,
    barClasses,
    sxStyle,
    barAria,
    toastVisible,
    toastIndex,
    contentRef,
    sidebarRef,
    getItemClasses,
    getItemStyle,
    onScroll,
    onSelectIndex,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
  } = useLhIndexBar(props)

  const contextValue = useMemo(
    () => ({ active, highlightColor: props.highlightColor ?? '' }),
    [active, props.highlightColor],
  )

  return (
    <div className={barClasses} style={sxStyle} {...barAria}>
      <div ref={contentRef} className="lh-index-bar__content" onScroll={onScroll}>
        <LhIndexBarContext.Provider value={contextValue}>{children}</LhIndexBarContext.Provider>
      </div>

      {list.length > 0 && (
        <div
          ref={sidebarRef}
          className="lh-index-bar__sidebar"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onTouchCancel={onTouchEnd}
        >
          {list.map((key) => (
            <div
              key={key}
              className={getItemClasses(key)}
              style={getItemStyle(key)}
              onClick={() => onSelectIndex(key)}
            >
              {itemSlot ? itemSlot(key) : key}
            </div>
          ))}
        </div>
      )}

      {toastVisible && <div className="lh-index-bar__toast">{toastIndex}</div>}
    </div>
  )
}

LhIndexBar.displayName = 'LhIndexBar'
