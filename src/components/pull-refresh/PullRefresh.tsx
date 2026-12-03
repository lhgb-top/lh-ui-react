/**
 * PullRefresh 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 pull-refresh 模板一一对应：
 * - 根元素 lh-pull-refresh 承载 touch 手势（aria 由 core 计算）
 * - 头部提示区（headSlot 或默认文案）+ 内容区平移
 */
import { forwardRef } from 'react'
import { useLhPullRefresh } from './use-pull-refresh'
import type { LhPullRefreshProps } from './types'

export const LhPullRefresh = forwardRef<HTMLDivElement, LhPullRefreshProps>((props, ref) => {
  const { children, headSlot } = props
  const {
    rootRef,
    refreshClasses,
    sxStyle,
    refreshAria,
    headStyle,
    contentStyle,
    headText,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
  } = useLhPullRefresh(props)

  // 外部 ref 与内部 rootRef（滚动探测用）合并到同一根元素
  const setRootRef = (node: HTMLDivElement | null) => {
    rootRef.current = node
    if (typeof ref === 'function') ref(node)
    else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node
  }

  return (
    <div
      ref={setRootRef}
      className={refreshClasses}
      style={sxStyle}
      {...refreshAria}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
    >
      <div className="lh-pull-refresh__head" style={headStyle}>
        {headSlot ?? <span className="lh-pull-refresh__text">{headText}</span>}
      </div>
      <div className="lh-pull-refresh__content" style={contentStyle}>
        {children}
      </div>
    </div>
  )
})

LhPullRefresh.displayName = 'LhPullRefresh'
