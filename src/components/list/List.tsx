/**
 * List 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 list 模板一一对应：
 * - 根元素 lh-list 承载列表内容与底部状态区（aria 由 core getListAria 计算）
 * - loading：lh-list__footer + Spinner（或 loadingSlot）
 * - finished 且空内容：lh-list__empty（emptyText 或 emptySlot）
 * - finished：lh-list__footer「没有更多了」（或 finishedSlot）
 * - error：lh-list__footer 重试入口（或 errorSlot），点击 retry 回写并重发 load
 */
import { forwardRef, useCallback } from 'react'
import { LhSpinner } from '../spinner'
import { useLhList } from './use-list'
import type { LhListProps } from './types'

export const LhList = forwardRef<HTMLDivElement, LhListProps>((props, ref) => {
  const {
    children,
    loadingSlot,
    finishedSlot,
    errorSlot,
    emptySlot,
    emptyText,
  } = props
  const { rootRef, state, listClasses, sxStyle, listAria, showEmpty, finishedText, errorText, retry } =
    useLhList(props)

  // 外部 ref 与内部 rootRef（滚动监听与容器度量用）合并到同一根元素
  const setRootRef = useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref, rootRef],
  )

  return (
    <div ref={setRootRef} className={listClasses} style={sxStyle} {...listAria}>
      {children}

      {state === 'loading' && (
        <div className="lh-list__footer">{loadingSlot ?? <LhSpinner size="small" />}</div>
      )}
      {state === 'finished' && showEmpty && (
        <div className="lh-list__empty">{emptySlot ?? emptyText}</div>
      )}
      {state === 'finished' && !showEmpty && (
        <div className="lh-list__footer">{finishedSlot ?? finishedText}</div>
      )}
      {state === 'error' && (
        <div className="lh-list__footer">
          {errorSlot ?? (
            <button type="button" className="lh-list__error" onClick={retry}>
              {errorText}
            </button>
          )}
        </div>
      )}
    </div>
  )
})

LhList.displayName = 'LhList'
