/**
 * Table 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 table/index.vue 一一对应，但 DOM 语义升级为原生表格元素：
 * - 根元素 table.lh-table（plus 为 div + role="grid"；原生 table 自带表格语义，
 *   故不再重复声明 grid 角色，仅补 aria-rowcount / aria-colcount）
 * - 表头 thead.lh-table__header（share 样式源置 display:grid，多级表头单元格由
 *   gridColumn / gridRow 内联样式显式定位；tr.lh-table__header-row 为 display:contents 透传）
 * - 表体 tbody.lh-table__body（滚动容器。行内补 display:block——overflow 不作用于
 *   table-row-group，不转块级滚动条与滚动同步都会失效）
 * - 列头 th.lh-table__cell / 单元格 td.lh-table__cell，类名 BEM 同 plus
 * - 虚拟滚动：plus 的 phantom/window 为 div 结构，语义 tbody 不允许塞 div
 *   （React validateDOMNesting 会告警），等价改用上下 spacer 行占位——
 *   滚动总高 = 上 spacer(offsetY) + 可见行 + 下 spacer，列对齐与滚动行为不变
 * - 筛选弹层 createPortal 到 body（role="group" + 确认/重置），显隐由 useTransition
 *   驱动（类名与 SCSS 的 lh-table__filter-fade-* 完全一致）
 */
import { forwardRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { useTransition } from '../../hooks'
import { TABLE_FILTER_FADE_DURATION, useLhTable } from './use-table'
import type { LhTableProps } from './types'

export const LhTable = forwardRef<HTMLTableElement, LhTableProps>((props, ref) => {
  const { data, empty } = props
  const {
    visibleRows,
    rowOffset,
    totalHeight,
    offsetY,
    isVirtual,
    rowHeight,
    headerRows,
    leafColumns,
    sortProp,
    sortOrder,
    toggleSort,
    sortIcon,
    sortAria,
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
    isResizable,
    onResizeStart,
    onResizeKeydown,
    bodyRef,
    headerRef,
    onBodyScroll,
    onHeaderScroll,
    tableClasses,
    sxStyle,
    bodyStyle,
    headerStyle,
    gridRowStyle,
    headerCellClasses,
    bodyCellClasses,
    cellStyle,
    headerCellStyle,
    rowKeyOf,
    renderCellContent,
    onRowActivation,
    t,
  } = useLhTable(props)

  /** 筛选弹层进出过渡（时长与 SCSS 的 filter-fade 0.15s 对齐） */
  const { mounted: panelMounted, phase: panelPhase } = useTransition(
    isFilterOpen,
    TABLE_FILTER_FADE_DURATION,
  )

  /** 筛选触发器 ref 收集：点外判定把触发器与面板一起算作「内部」 */
  const setFilterTriggerRef = useCallback(
    (el: HTMLButtonElement | null) => {
      // 卸载回调 el 为 null：无法定位具体元素故跳过删除，陈旧引用随组件实例一并回收
      if (el) filterTriggerEls.current.add(el)
    },
    [filterTriggerEls],
  )

  /** 虚拟滚动的行内样式：网格模板 + 定高 */
  const rowStyle = isVirtual ? { ...gridRowStyle, height: `${rowHeight}px` } : gridRowStyle

  /** 下 spacer 高度：总高 − 窗口偏移 − 实际渲染行高 */
  const bottomSpacerHeight = Math.max(0, totalHeight - offsetY - visibleRows.length * rowHeight)

  /** 虚拟滚动 spacer 行：占位撑出滚动总高，纯装饰移出读屏树 */
  const renderSpacerRow = (spacerHeight: number) =>
    spacerHeight > 0 ? (
      <tr aria-hidden="true" style={{ display: 'block', height: `${spacerHeight}px` }} />
    ) : null

  return (
    <table
      ref={ref}
      className={tableClasses.join(' ')}
      // 原生 table 的 display:table 会对非表格子级做匿名盒修复，破坏 thead/tbody 的
      // grid / block 布局，转块级后布局与 plus 的 div 根一致（块级自动占满行宽）
      style={{ display: 'block', ...sxStyle }}
      aria-rowcount={data.length}
      aria-colcount={leafColumns.length}
    >
      <thead className="lh-table__header" ref={headerRef} style={headerStyle} onScroll={onHeaderScroll}>
        {headerRows.map((row, rowIndex) => (
          <tr key={rowIndex} className="lh-table__header-row">
            {row.map((cell) => (
              <th
                key={cell.column.prop}
                scope={cell.isLeaf ? 'col' : 'colgroup'}
                className={headerCellClasses(cell).join(' ')}
                style={headerCellStyle(cell)}
                colSpan={cell.colspan > 1 ? cell.colspan : undefined}
                rowSpan={cell.rowspan > 1 ? cell.rowspan : undefined}
                {...sortAria(cell.column)}
              >
                {cell.column.sortable ? (
                  <button
                    type="button"
                    className="lh-table__sort-trigger"
                    onClick={() => toggleSort(cell.column)}
                  >
                    <span>{cell.column.label}</span>
                    <span
                      className={
                        sortProp === cell.column.prop && sortOrder
                          ? 'lh-table__sort-icon lh-table__sort-icon--active'
                          : 'lh-table__sort-icon'
                      }
                      aria-hidden="true"
                    >
                      {sortIcon(cell.column)}
                    </span>
                  </button>
                ) : (
                  <span>{cell.column.label}</span>
                )}

                {/* 筛选触发器（仅叶子列） */}
                {cell.isLeaf && cell.column.filters?.length ? (
                  <button
                    type="button"
                    ref={setFilterTriggerRef}
                    className="lh-table__filter-trigger"
                    aria-haspopup="true"
                    aria-expanded={isFilterOpen && filterPanelColumn?.prop === cell.column.prop}
                    aria-label={t('table.filterTitle', '筛选')}
                    onClick={(event) => toggleFilter(cell.column, event)}
                  >
                    <span
                      className={
                        isColumnFiltered(cell.column.prop)
                          ? 'lh-table__filter-icon lh-table__filter-icon--active'
                          : 'lh-table__filter-icon'
                      }
                      aria-hidden="true"
                    >
                      ⏚
                    </span>
                  </button>
                ) : null}

                {/* 列宽拖拽手柄（仅叶子列） */}
                {cell.isLeaf && isResizable(cell.column) ? (
                  <div
                    className="lh-table__resize-handle"
                    role="separator"
                    aria-orientation="vertical"
                    aria-label={t('table.resizeLabel', '调整列宽')}
                    tabIndex={0}
                    onMouseDown={(event) => onResizeStart(event, cell.column)}
                    onKeyDown={(event) => onResizeKeydown(event, cell.column)}
                  />
                ) : null}
              </th>
            ))}
          </tr>
        ))}
      </thead>

      <tbody className="lh-table__body" ref={bodyRef} style={bodyStyle} onScroll={onBodyScroll}>
        {data.length === 0 ? (
          <tr className="lh-table__empty">
            {/* colSpan 为 0（无列配置）时不输出该属性，避免非法 HTML */}
            <td colSpan={leafColumns.length > 0 ? leafColumns.length : undefined}>
              {empty ?? t('table.empty', '暂无数据')}
            </td>
          </tr>
        ) : (
          <>
            {/* 上 spacer：占住窗口之前的滚动距离 */}
            {isVirtual ? renderSpacerRow(offsetY) : null}
            {visibleRows.map((row, i) => {
              const rowIndex = rowOffset + i
              return (
                <tr
                  key={rowKeyOf(row, rowIndex)}
                  className="lh-table__row"
                  style={rowStyle}
                  tabIndex={0}
                  onClick={() => onRowActivation(row, rowIndex)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      onRowActivation(row, rowIndex)
                    }
                  }}
                >
                  {leafColumns.map((column, colIndex) => (
                    <td
                      key={column.prop}
                      className={bodyCellClasses(colIndex).join(' ')}
                      style={cellStyle(colIndex)}
                    >
                      {renderCellContent(row, column, rowIndex)}
                    </td>
                  ))}
                </tr>
              )
            })}
            {/* 下 spacer：占住窗口之后的滚动距离 */}
            {isVirtual ? renderSpacerRow(bottomSpacerHeight) : null}
          </>
        )}
      </tbody>

      {/* 筛选面板（飞出 body；leave 过渡期间沿用最后打开的列，内容随动画淡出） */}
      {typeof document !== 'undefined'
        ? createPortal(
            panelMounted && panelColumn ? (
              <div
                ref={filterPanelRef}
                className={`lh-table__filter-panel lh-table__filter-fade-${panelPhase}`}
                style={filterPanelStyle}
                role="group"
                aria-label={t('table.filterTitle', '筛选')}
              >
                <div className="lh-table__filter-list">
                  {panelColumn.filters?.map((option) => (
                    <label
                      key={String(option.value)}
                      className="lh-table__filter-option"
                    >
                      <input
                        type={panelColumn.filterMultiple === false ? 'radio' : 'checkbox'}
                        checked={draftValues.includes(option.value)}
                        value={option.value}
                        onChange={() =>
                          panelColumn.filterMultiple === false
                            ? setDraftValue(option.value)
                            : toggleDraftValue(option.value)
                        }
                      />
                      <span>{option.text}</span>
                    </label>
                  ))}
                </div>
                <div className="lh-table__filter-actions">
                  <button type="button" className="lh-table__filter-btn" onClick={resetFilter}>
                    {t('table.filterReset', '重置')}
                  </button>
                  <button
                    type="button"
                    className="lh-table__filter-btn lh-table__filter-btn--primary"
                    onClick={confirmFilter}
                  >
                    {t('table.filterConfirm', '确定')}
                  </button>
                </div>
              </div>
            ) : null,
            document.body,
          )
        : null}
    </table>
  )
})

LhTable.displayName = 'LhTable'
