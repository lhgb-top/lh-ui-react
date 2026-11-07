/**
 * Table 胶水层：share/core/table 纯函数组合
 *
 * 对应 lh-ui-plus 的 packages/components/table/src/index.vue 的 <script setup> 部分：
 * - 列结构（多级表头展开 / 叶子列）走 buildHeaderCells / flattenLeafColumns
 * - 数据链「过滤 → 排序 → 虚拟切片」走 filterTableRows / sortTableRows / computeRange
 *   （虚拟区间用共享内核 computeRange，显式传 LH_TABLE_OVERSCAN 与 plus 同参）
 * - 类名走 getTableClassNames / getTableCellClassNames，aria-sort 走 getTableSortAria
 * - 筛选弹层定位走 useLhPopper，点外关闭走 useLhClickOutside，层级走 useLhZIndex
 *
 * React 侧差异：plus 的 sortProp / sortOrder 为内部 ref（无 v-model），
 * 这里用 useState 同构；filteredValues 走 useControlled 支持受控 / 非受控双模式。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactNode,
  UIEvent as ReactUIEvent,
} from 'react'
import {
  buildHeaderCells,
  clampColumnWidth,
  cycleSortOrder,
  filterTableRows,
  flattenLeafColumns,
  getCellValue,
  getGridTemplate,
  getHeaderStickyOffsets,
  getStickyOffsets,
  getTableSortAria,
  getTableCellClassNames,
  getTableClassNames,
  LH_TABLE_OVERSCAN,
  LH_TABLE_ROW_HEIGHT,
  sortTableRows,
} from '@lh-ui/share/core/table'
import { computeRange, LH_KEYS, sxToStyle } from '@lh-ui/share/core/shared'
import type {
  LhTableColumn,
  LhTableHeaderCell,
  LhTableRow,
  LhTableSortOrder,
} from '@lh-ui/share/core/table'
import { useControlled, useLhClickOutside, useLhPopper, useLhZIndex } from '../../hooks'
import { useLhLocale } from '../../locale'
import type { LhTableColumn as LhTableReactColumn, LhTableProps } from './types'

/** 筛选弹层进出过渡时长（与 SCSS 的 lh-table__filter-fade 时长 0.15s 对齐） */
export const TABLE_FILTER_FADE_DURATION = 150

/** 表头单元格（多级表头展开后的扁平描述） */
export type LhTableHeaderCellItem = LhTableHeaderCell

export function useLhTable(props: LhTableProps) {
  const {
    data,
    columns,
    height,
    maxHeight,
    rowHeight = LH_TABLE_ROW_HEIGHT,
    stripe = false,
    border = false,
    size = 'default',
    rowKey = 'id',
    sorter,
    resizable = false,
    onSortChange,
    onRowClick,
    onFilterChange,
    onFilteredValuesChange,
    onColumnResize,
  } = props

  const { t } = useLhLocale()

  /** ============ 列结构（多级表头） ============ */
  const headerCells = useMemo(() => buildHeaderCells(columns), [columns])
  /** 叶子列还原为 React 列类型：core 纯函数返回类型不带 render，运行期是同一对象引用 */
  const leafColumns = useMemo(
    () => flattenLeafColumns(columns) as LhTableReactColumn[],
    [columns],
  )

  /** 表头按层级分行渲染（平铺配置只有一行） */
  const headerRows = useMemo(() => {
    const rows: LhTableHeaderCellItem[][] = []
    for (const cell of headerCells) {
      ;(rows[cell.level] ??= []).push(cell)
    }
    return rows
  }, [headerCells])

  const headerDepth = headerRows.length

  /** ============ 排序（plus 无 v-model，内部态同构） ============ */
  const [sortProp, setSortProp] = useState<string | undefined>(props.defaultSortProp)
  const [sortOrder, setSortOrder] = useState<LhTableSortOrder | undefined>(
    props.defaultSortOrder,
  )

  const toggleSort = useCallback(
    (column: { prop: string; sortable?: boolean }) => {
      if (!column.sortable) return
      // 切换排序列时从无到有；同列按 asc → desc → 无循环
      const nextOrder = sortProp === column.prop ? cycleSortOrder(sortOrder) : 'asc'
      setSortProp(nextOrder ? column.prop : undefined)
      setSortOrder(nextOrder)
      onSortChange?.({ prop: column.prop, order: nextOrder })
    },
    [sortProp, sortOrder, onSortChange],
  )

  /** 排序列头图标：未排序 ↕，升序 ↑，降序 ↓ */
  const sortIcon = useCallback(
    (column: { prop: string }) => {
      if (sortProp !== column.prop || !sortOrder) return '↕'
      return sortOrder === 'asc' ? '↑' : '↓'
    },
    [sortProp, sortOrder],
  )

  /** 排序列头 aria-sort（core 纯函数，未参与排序的列输出 none） */
  const sortAria = useCallback(
    (column: { prop: string; sortable?: boolean }) =>
      getTableSortAria({
        sortOrder: sortProp === column.prop ? sortOrder : undefined,
        sortable: column.sortable,
      }),
    [sortProp, sortOrder],
  )

  /** ============ 筛选（受控 / 非受控双模式） ============ */
  const [filteredValues, setFilteredValuesState] = useControlled<
    Record<string, (string | number)[]>
  >({
    value: props.filteredValues,
    defaultValue: props.defaultFilteredValues ?? {},
    onChange: onFilteredValuesChange,
  })

  const isColumnFiltered = useCallback(
    (prop: string) => (filteredValues[prop] ?? []).length > 0,
    [filteredValues],
  )

  /** 参与过滤的列与其选中值 */
  const activeFilters = useMemo(
    () =>
      leafColumns
        .filter((column) => column.filters?.length)
        .map((column) => ({ column, values: filteredValues[column.prop] ?? [] })),
    [leafColumns, filteredValues],
  )

  const [openFilterProp, setOpenFilterProp] = useState<string | null>(null)
  const [draftValues, setDraftValues] = useState<(string | number)[]>([])
  /** 全部筛选触发器（点外判定时与面板一起算作「内部」） */
  const filterTriggerEls = useRef(new Set<HTMLElement>())
  const filterPanelRef = useRef<HTMLDivElement | null>(null)
  const filterTriggerEl = useRef<HTMLElement | null>(null)
  const { zIndex } = useLhZIndex()

  const filterPanelColumn = useMemo(() => {
    if (!openFilterProp) return null
    return leafColumns.find((column) => column.prop === openFilterProp) ?? null
  }, [openFilterProp, leafColumns])

  /**
   * 渲染用面板列：关闭后的 leave 过渡（淡出）期间沿用最后打开的列，
   * 让面板内容随动画一起淡出而不是立刻闪空（对齐 plus 的 transition 行为）
   */
  const lastFilterColumnRef = useRef<LhTableColumn | null>(null)
  if (filterPanelColumn) lastFilterColumnRef.current = filterPanelColumn
  const panelColumn = filterPanelColumn ?? lastFilterColumnRef.current

  const isFilterOpen = openFilterProp !== null

  const closeFilter = useCallback(() => {
    // 只清打开态不清草稿：草稿在每次打开时都会重新克隆，保留它可让
    // leave 过渡（淡出）期间面板内容不闪空
    setOpenFilterProp(null)
  }, [])

  const toggleFilter = useCallback(
    (column: { prop: string }, event: ReactMouseEvent<HTMLElement>) => {
      if (openFilterProp === column.prop) {
        closeFilter()
        return
      }
      // 打开新面板前克隆当前选中态为草稿，确定才写回
      setOpenFilterProp(column.prop)
      setDraftValues([...(filteredValues[column.prop] ?? [])])
      filterTriggerEl.current = event.currentTarget as HTMLElement
    },
    [openFilterProp, filteredValues, closeFilter],
  )

  const toggleDraftValue = useCallback((value: string | number) => {
    setDraftValues((current) =>
      current.includes(value) ? current.filter((v) => v !== value) : [...current, value],
    )
  }, [])

  const setDraftValue = useCallback((value: string | number) => {
    setDraftValues([value])
  }, [])

  const commitFilter = useCallback(
    (prop: string, values: (string | number)[]) => {
      setFilteredValuesState({ ...filteredValues, [prop]: values })
      onFilterChange?.({ prop, values })
    },
    [filteredValues, setFilteredValuesState, onFilterChange],
  )

  const confirmFilter = useCallback(() => {
    if (!openFilterProp) return
    commitFilter(openFilterProp, [...draftValues])
    closeFilter()
  }, [openFilterProp, draftValues, commitFilter, closeFilter])

  const resetFilter = useCallback(() => {
    if (!openFilterProp) return
    setDraftValues([])
    commitFilter(openFilterProp, [])
    closeFilter()
  }, [openFilterProp, commitFilter, closeFilter])

  /** 面板定位：复用飞出层能力（triggerEl 必须是 ref，普通变量不触发重定位） */
  const { popperStyle: filterPanelPosition } = useLhPopper({
    triggerRef: filterTriggerEl,
    popperRef: filterPanelRef,
    visible: isFilterOpen,
    placement: 'bottom-start',
  })

  const filterPanelStyle = useMemo(
    () => ({ ...filterPanelPosition, zIndex: String(zIndex) }),
    [filterPanelPosition, zIndex],
  )

  useLhClickOutside(
    () => [filterPanelRef.current, ...filterTriggerEls.current],
    () => {
      if (openFilterProp) closeFilter()
    },
  )

  /** ============ 列宽拖拽 ============ */
  /** 列宽覆盖（拖拽 / 键盘调整后按 prop 记录，不改动使用方传入的 columns） */
  const [widthOverrides, setWidthOverrides] = useState<Record<string, number>>({})

  const isResizable = useCallback(
    (column: { resizable?: boolean; width?: number | string }) =>
      !!resizable && column.resizable !== false && typeof column.width === 'number',
    [resizable],
  )

  /** 合并覆盖宽度后的叶子列（供网格模板与 sticky 偏移消费） */
  const resolvedLeafColumns = useMemo(
    () =>
      leafColumns.map((column) => {
        const override = widthOverrides[column.prop]
        return override != null ? { ...column, width: override } : column
      }),
    [leafColumns, widthOverrides],
  )

  const stickyOffsets = useMemo(() => getStickyOffsets(resolvedLeafColumns), [resolvedLeafColumns])
  const headerStickyOffsets = useMemo(
    () => getHeaderStickyOffsets(resolvedLeafColumns, headerCells),
    [resolvedLeafColumns, headerCells],
  )
  const gridTemplate = useMemo(() => getGridTemplate(resolvedLeafColumns), [resolvedLeafColumns])

  /** 拖拽过程量放 ref（mousemove 高频更新不进 state，只有覆盖宽度结果进 state） */
  const resizingRef = useRef<{ prop: string; startX: number; startWidth: number } | null>(null)
  /** 覆盖宽度的镜像 ref：mousemove 高频写与结束读取不经过 setState（避免闭包取旧值） */
  const widthOverridesRef = useRef(widthOverrides)
  widthOverridesRef.current = widthOverrides

  const onResizeMove = useCallback((event: MouseEvent) => {
    const resizing = resizingRef.current
    if (!resizing) return
    const next = clampColumnWidth(resizing.startWidth + (event.clientX - resizing.startX))
    const nextOverrides = { ...widthOverridesRef.current, [resizing.prop]: next }
    widthOverridesRef.current = nextOverrides
    setWidthOverrides(nextOverrides)
  }, [])

  const onResizeEnd = useCallback(() => {
    document.removeEventListener('mousemove', onResizeMove)
    document.removeEventListener('mouseup', onResizeEnd)
    const resizing = resizingRef.current
    if (!resizing) return
    resizingRef.current = null
    const width = widthOverridesRef.current[resizing.prop]
    if (width != null) onColumnResize?.({ prop: resizing.prop, width })
  }, [onResizeMove, onColumnResize])

  const onResizeStart = useCallback(
    (event: ReactMouseEvent<HTMLElement>, column: LhTableColumn) => {
      if (!isResizable(column)) return
      event.preventDefault()
      resizingRef.current = {
        prop: column.prop,
        startX: event.clientX,
        startWidth: widthOverrides[column.prop] ?? (column.width as number),
      }
      document.addEventListener('mousemove', onResizeMove)
      document.addEventListener('mouseup', onResizeEnd)
    },
    [isResizable, widthOverrides, onResizeMove, onResizeEnd],
  )

  const onResizeKeydown = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>, column: LhTableColumn) => {
      if (!isResizable(column)) return
      if (event.key !== LH_KEYS.ArrowLeft && event.key !== LH_KEYS.ArrowRight) return
      event.preventDefault()
      const step = (event.key === LH_KEYS.ArrowRight ? 1 : -1) * 10
      const current = widthOverrides[column.prop] ?? (column.width as number)
      const next = clampColumnWidth(current + step)
      const nextOverrides = { ...widthOverridesRef.current, [column.prop]: next }
      widthOverridesRef.current = nextOverrides
      setWidthOverrides(nextOverrides)
      onColumnResize?.({ prop: column.prop, width: next })
    },
    [isResizable, widthOverrides, onColumnResize],
  )

  // 卸载兜底：拖拽中途卸载时解绑 document 监听
  useEffect(
    () => () => {
      document.removeEventListener('mousemove', onResizeMove)
      document.removeEventListener('mouseup', onResizeEnd)
    },
    [onResizeMove, onResizeEnd],
  )

  /** ============ 数据链：过滤 → 排序 ============ */
  const filteredRows = useMemo(() => filterTableRows(data, activeFilters), [data, activeFilters])
  const sortedRows = useMemo(
    () => sortTableRows(filteredRows, sortProp ?? '', sortOrder, sorter),
    [filteredRows, sortProp, sortOrder, sorter],
  )

  /** ============ 虚拟滚动 ============ */
  const isVirtual = height != null
  const bodyRef = useRef<HTMLTableSectionElement | null>(null)
  const headerRef = useRef<HTMLTableSectionElement | null>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [viewportHeight, setViewportHeight] = useState(0)
  const range = useMemo(
    () =>
      computeRange(scrollTop, viewportHeight, rowHeight, sortedRows.length, LH_TABLE_OVERSCAN),
    [scrollTop, viewportHeight, rowHeight, sortedRows.length],
  )
  const visibleRows = useMemo(
    () => (isVirtual ? sortedRows.slice(range.start, range.end) : sortedRows),
    [isVirtual, sortedRows, range.start, range.end],
  )
  /** 首个渲染行在完整数据中的下标（供 rowClick / render 回调取全量下标） */
  const rowOffset = isVirtual ? range.start : 0
  /** 窗口偏移：语义表体（tbody 不能塞 div 幻影）改用上下 spacer 行占位，本值即上 spacer 高度 */
  const offsetY = range.offsetY

  /**
   * 表头↔表体横向滚动双向同步（header 的滚动条在 SCSS 里已隐藏，横向滚动只由表体承担）。
   * 同步标记防止两个 scroll 事件互相触发形成回环。
   */
  const isSyncingScrollRef = useRef(false)
  const syncScrollLeft = useCallback(
    (source: HTMLElement | null, target: HTMLElement | null) => {
      if (!source || !target || isSyncingScrollRef.current) return
      isSyncingScrollRef.current = true
      target.scrollLeft = source.scrollLeft
      isSyncingScrollRef.current = false
    },
    [],
  )

  const onBodyScroll = useCallback(
    (event: ReactUIEvent<HTMLElement>) => {
      const target = event.target as HTMLElement
      if (isVirtual) setScrollTop(target.scrollTop)
      // 横向滚动同步表头：表头/表体是两个独立的宽度体系，scrollLeft 不同步会列错位
      syncScrollLeft(target, headerRef.current)
    },
    [isVirtual, syncScrollLeft],
  )

  const onHeaderScroll = useCallback(
    (event: ReactUIEvent<HTMLElement>) => {
      syncScrollLeft(event.target as HTMLElement, bodyRef.current)
    },
    [syncScrollLeft],
  )

  const measure = useCallback(() => {
    const el = bodyRef.current
    if (el) setViewportHeight(el.clientHeight)
  }, [])

  /**
   * 表体的竖向滚动条会吃掉一段宽度（平台相关，Chrome 桌面约 15px）。表头与表体共用同一份
   * gridTemplate，但两端网格区域不同宽时 fr 列解析结果不同，列边界错位。给表头右侧补等宽
   * 内边距，让表头网格与表体内容区同宽（表头背景色自然铺满这段槽位）。
   */
  const syncHeaderGutter = useCallback(() => {
    const body = bodyRef.current
    const header = headerRef.current
    if (!body || !header) return
    const gutter = body.offsetWidth - body.clientWidth
    header.style.paddingRight = gutter > 0 ? `${gutter}px` : ''
  }, [])

  useEffect(() => {
    measure()
    syncHeaderGutter()
    let resizeObserver: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        measure()
        // 容器缩放 / max-height 切换（表体宽高变化）与数据增减（spacer 总高变化导致
        // 竖向滚动条出现或消失，clientWidth 随之改变触发本观测）都要重算表头槽位
        syncHeaderGutter()
      })
      if (bodyRef.current) resizeObserver.observe(bodyRef.current)
    }
    window.addEventListener('resize', measure)
    return () => {
      resizeObserver?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [measure, syncHeaderGutter])

  /** ============ 样式与类名 ============ */
  const rowKeyOf = useCallback(
    (row: LhTableRow, index: number): string | number => {
      const key = row[rowKey]
      return key == null ? index : (key as string | number)
    },
    [rowKey],
  )

  /** 表体单元格样式（含 sticky 偏移） */
  const cellStyle = useCallback(
    (colIndex: number): Record<string, string> => {
      const sticky = stickyOffsets[colIndex]
      const style: Record<string, string> = {}
      if (sticky.left != null) style.left = `${sticky.left}px`
      if (sticky.right != null) style.right = `${sticky.right}px`
      const align = resolvedLeafColumns[colIndex].align
      if (align) style.textAlign = align
      return style
    },
    [stickyOffsets, resolvedLeafColumns],
  )

  /** 表头单元格样式：网格定位 + sticky 偏移 */
  const headerCellStyle = useCallback(
    (cell: LhTableHeaderCellItem): Record<string, string> => {
      const style: Record<string, string> = {
        gridColumn: `${cell.leafStart + 1} / span ${cell.colspan}`,
        gridRow: `${cell.level + 1} / span ${cell.rowspan}`,
      }
      const sticky = headerStickyOffsets[headerCells.indexOf(cell)]
      if (sticky?.left != null) style.left = `${sticky.left}px`
      if (sticky?.right != null) style.right = `${sticky.right}px`
      const align = cell.column.align
      if (align) style.textAlign = align
      return style
    },
    [headerStickyOffsets, headerCells],
  )

  /** 行网格模板（表头与表体共用，保证列对齐） */
  const gridRowStyle = useMemo(() => ({ gridTemplateColumns: gridTemplate }), [gridTemplate])

  /** 表头容器同时定义列模板与行模板 */
  const headerStyle = useMemo(
    () => ({
      gridTemplateColumns: gridTemplate,
      gridTemplateRows: `repeat(${headerDepth}, auto)`,
    }),
    [gridTemplate, headerDepth],
  )

  const isLastFixedLeft = useCallback(
    (leafIndex: number) => resolvedLeafColumns[leafIndex + 1]?.fixed !== 'left',
    [resolvedLeafColumns],
  )

  const isFirstFixedRight = useCallback(
    (leafIndex: number) => resolvedLeafColumns[leafIndex - 1]?.fixed !== 'right',
    [resolvedLeafColumns],
  )

  const headerCellClasses = useCallback(
    (cell: LhTableHeaderCellItem) =>
      getTableCellClassNames({
        align: cell.column.align ?? 'left',
        fixed: cell.column.fixed,
        lastFixedLeft: cell.isLeaf && isLastFixedLeft(cell.leafStart),
        firstFixedRight: cell.isLeaf && isFirstFixedRight(cell.leafStart),
        resizable: cell.isLeaf && isResizable(cell.column),
      }),
    [isLastFixedLeft, isFirstFixedRight, isResizable],
  )

  const bodyCellClasses = useCallback(
    (colIndex: number) => {
      const column = resolvedLeafColumns[colIndex]
      return getTableCellClassNames({
        align: column.align ?? 'left',
        fixed: column.fixed,
        lastFixedLeft: isLastFixedLeft(colIndex),
        firstFixedRight: isFirstFixedRight(colIndex),
      })
    },
    [resolvedLeafColumns, isLastFixedLeft, isFirstFixedRight],
  )

  const tableClasses = useMemo(
    () =>
      getTableClassNames({
        stripe,
        border,
        size,
        virtual: isVirtual,
      }),
    [stripe, border, size, isVirtual],
  )

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  /** 尺寸归一化：纯数字（number 或 '200' 这类无单位数字串）补 px。
   *  CSSOM 会静默丢弃无单位长度（el.style.maxHeight = '200' 不生效）。 */
  const normalizeSize = useCallback((value: string | number | undefined): string | undefined => {
    if (value == null) return undefined
    if (typeof value === 'number') return `${value}px`
    const trimmed = value.trim()
    return /^\d+(\.\d+)?$/.test(trimmed) ? `${trimmed}px` : value
  }, [])

  const bodyStyle = useMemo(() => {
    if (height == null) {
      return maxHeight == null ? undefined : { maxHeight: normalizeSize(maxHeight) }
    }
    return { height: normalizeSize(height) }
  }, [height, maxHeight, normalizeSize])

  /** 单元格内容：render 渲染函数优先（对齐 plus 的 <column.slot> 插槽），否则取格式化文本 */
  const renderCellContent = useCallback(
    (row: LhTableRow, column: LhTableReactColumn, index: number): ReactNode => {
      if (column.render) return column.render(row, row[column.prop], index)
      return getCellValue(row, column)
    },
    [],
  )

  const onRowActivation = useCallback(
    (row: LhTableRow, index: number) => {
      onRowClick?.(row, index)
    },
    [onRowClick],
  )

  return {
    // 数据链
    sortedRows,
    visibleRows,
    rowOffset,
    totalHeight: range.totalHeight,
    offsetY,
    isVirtual,
    rowHeight,
    // 列结构
    headerRows,
    leafColumns,
    resolvedLeafColumns,
    // 排序
    sortProp,
    sortOrder,
    toggleSort,
    sortIcon,
    sortAria,
    // 筛选
    filteredValues,
    isColumnFiltered,
    isFilterOpen,
    filterPanelColumn,
    panelColumn,
    draftValues,
    toggleFilter,
    toggleDraftValue,
    setDraftValue,
    confirmFilter,
    resetFilter,
    filterPanelStyle,
    filterPanelRef,
    filterTriggerEls,
    // 列宽拖拽
    isResizable,
    onResizeStart,
    onResizeKeydown,
    // 滚动
    bodyRef,
    headerRef,
    onBodyScroll,
    onHeaderScroll,
    // 样式
    tableClasses,
    sxStyle,
    bodyStyle,
    headerStyle,
    gridRowStyle,
    headerCellClasses,
    bodyCellClasses,
    cellStyle,
    headerCellStyle,
    // 行为
    rowKeyOf,
    renderCellContent,
    onRowActivation,
    // 文案
    t,
  }
}
