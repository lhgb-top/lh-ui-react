/**
 * Ellipsis 胶水层：share/core/ellipsis 纯函数组合
 *
 * 对应 plus 的 packages/components/ellipsis/src/index.vue 的 <script setup>。
 * 【StrictMode 纪律】非受控展开态用 useState；回调挂 ref 读最新值。
 */
import { useCallback, useMemo, useState } from 'react'
import {
  getEllipsisAria,
  getEllipsisClassNames,
  getEllipsisClampStyle,
  normalizeEllipsisPosition,
  resolveEllipsisExpanded,
  truncateMiddle,
} from '@lh-ui/share/core/ellipsis'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useLhLocale } from '../../locale'
import type { LhEllipsisProps } from './types'

export function useLhEllipsis(props: LhEllipsisProps) {
  const {
    content,
    rows,
    expandable = false,
    expanded,
    actionText,
    position,
    ellipsisLabel,
    onExpandedChange,
    onClickAction,
  } = props

  const { t } = useLhLocale()
  const [internal, setInternal] = useState(false)
  const isExpanded = resolveEllipsisExpanded(expanded, internal)

  const positionResolved = normalizeEllipsisPosition(position)

  const rootClasses = useMemo(
    () => getEllipsisClassNames({ position: positionResolved, expanded: isExpanded }).join(' '),
    [positionResolved, isExpanded],
  )
  const clampStyle = useMemo(
    () => getEllipsisClampStyle({ position: positionResolved, rows }),
    [positionResolved, rows],
  )
  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  const displayText = useMemo(() => {
    if (positionResolved !== 'middle' || isExpanded) return content ?? ''
    return truncateMiddle(content ?? '', 8, 8)
  }, [positionResolved, isExpanded, content])

  const actionLabel = useMemo(() => {
    if (actionText) return actionText
    return isExpanded ? t('ellipsis.collapse', '收起') : t('ellipsis.expand', '展开')
  }, [actionText, isExpanded, t])

  const ariaLabel = useMemo(
    () => getEllipsisAria(ellipsisLabel, content),
    [ellipsisLabel, content],
  )

  const onActionClick = useCallback(() => {
    const next = !isExpanded
    setInternal(next)
    onExpandedChange?.(next)
    onClickAction?.()
  }, [isExpanded, onExpandedChange, onClickAction])

  return {
    isExpanded,
    rootClasses,
    clampStyle,
    sxStyle,
    displayText,
    actionLabel,
    ariaLabel,
    onActionClick,
    expandable,
  }
}
