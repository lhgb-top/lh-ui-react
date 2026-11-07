/**
 * Grid 胶水层：share/core/grid 纯函数组合
 *
 * 对应 plus 的 packages/components/grid/src/{row,col}.vue 的 <script setup> 部分。
 * Row：类名映射 + gutter 负外边距；Col：断点订阅 + 尺寸解析 + grid-column 定位。
 * 断点阈值、回退规则、clamp 定位全部来自 @lh-ui/share/core/grid，本文件只做接线。
 */
import { useCallback, useMemo, useSyncExternalStore } from 'react'
import {
  getColStyle,
  getGridColClassNames,
  getGridRowClassNames,
  LH_GRID_BREAKPOINTS,
  resolveBreakpoint,
  resolveResponsiveSize,
} from '@lh-ui/share/core/grid'
import type { LhGridBreakpoint } from '@lh-ui/share/core/grid'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhColProps, LhRowProps } from './types'

// ============================================================================
// 断点订阅（模块级共享 + 引用计数）
//
// 与 plus 的 useLhBreakpoint 同构（消费方共享同一份断点状态与同一组 matchMedia），
// 但 React 侧的 cleanup 纪律要求监听必须可摘除：最后一个消费者卸载时移除全部
// matchMedia 监听，下一个消费者挂载时重挂。SSR / 无 matchMedia 环境降级为 xs。
// ============================================================================

let _breakpoint: LhGridBreakpoint = 'xs'
const _listeners = new Set<() => void>()
/** 当前持有的 matchMedia 监听摘除器（无消费者时为 null） */
let _detachBreakpoint: (() => void) | null = null

function attachBreakpoint() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
  const recompute = () => {
    _breakpoint = resolveBreakpoint(window.innerWidth)
    for (const listener of _listeners) listener()
  }
  const cleanups: (() => void)[] = []
  // 每个断点阈值各挂一个 matchMedia（跨档与直接缩放都可靠），回调里统一重算
  for (const key of Object.keys(LH_GRID_BREAKPOINTS) as LhGridBreakpoint[]) {
    const threshold = LH_GRID_BREAKPOINTS[key]
    if (threshold <= 0) continue
    const mql = window.matchMedia(`(min-width: ${threshold}px)`)
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', recompute)
      cleanups.push(() => mql.removeEventListener('change', recompute))
    } else {
      // 旧 Safari / 旧 WebView 无 addEventListener，退回 addListener
      mql.addListener(recompute)
      cleanups.push(() => mql.removeListener(recompute))
    }
  }
  recompute()
  _detachBreakpoint = () => {
    for (const cleanup of cleanups) cleanup()
  }
}

function subscribe(listener: () => void) {
  _listeners.add(listener)
  if (_detachBreakpoint === null) attachBreakpoint()
  return () => {
    _listeners.delete(listener)
    // 最后一个消费者卸载：摘除全部 matchMedia 监听，杜绝跨页面泄漏
    if (_listeners.size === 0 && _detachBreakpoint) {
      _detachBreakpoint()
      _detachBreakpoint = null
    }
  }
}

/** useLhBreakpoint - 当前栅格断点（grid 组件内部共享单例） */
export function useLhBreakpoint() {
  const getSnapshot = useCallback(() => _breakpoint, [])
  const getServerSnapshot = useCallback(() => _breakpoint, [])
  const breakpoint = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  return { breakpoint }
}

/** useLhRow - Row 类名与样式（gutter 负外边距抵消子列间距） */
export function useLhRow(props: LhRowProps) {
  const { justify = 'start', align = 'top', gutter = 0, wrap = true, sx } = props

  const rowClasses = useMemo(
    () => getGridRowClassNames({ justify, align, wrap }),
    [justify, align, wrap],
  )

  const rowStyle = useMemo(() => {
    const style: Record<string, string> = { ...sxToStyle(sx ?? {}) }
    // gutter 用负外边距抵消子列内边距（横向）；数组只取横向档，与 plus 行为一致
    if (gutter) {
      const horizontal = typeof gutter === 'number' ? gutter : gutter[0]
      style.marginInline = `-${horizontal / 2}px`
    }
    return style
  }, [gutter, sx])

  return { rowClasses, rowStyle }
}

/** useLhCol - Col 断点尺寸解析与 grid-column 定位样式 */
export function useLhCol(props: LhColProps) {
  const { span, offset, push, pull, xs, sm, md, lg, xl, sizes, sx } = props
  const { breakpoint } = useLhBreakpoint()

  /** 当前断点下生效的尺寸：无任何响应式声明时回退到 span/offset/push/pull */
  const size = useMemo(() => {
    const responsive = resolveResponsiveSize({ xs, sm, md, lg, xl, ...sizes }, breakpoint)
    if (responsive != null) return responsive
    return {
      span: typeof span === 'number' ? span : undefined,
      offset,
      push,
      pull,
    }
  }, [span, offset, push, pull, xs, sm, md, lg, xl, sizes, breakpoint])

  const colClasses = useMemo(() => getGridColClassNames(size), [size])

  const colStyle = useMemo(
    () => ({ ...getColStyle(size), ...sxToStyle(sx ?? {}) }),
    [size, sx],
  )

  return { colClasses, colStyle }
}
