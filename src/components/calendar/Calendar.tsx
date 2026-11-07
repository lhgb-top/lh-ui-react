/**
 * Calendar 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 calendar/index.vue 一一对应：
 * input 模式先渲染触发输入框（role=combobox），面板区保持常驻 DOM
 * （plus 的 v-show 语义以 display:none 呈现）；面板内 nav 行 + N 个月面板
 * （header + 7 列网格，周表头行 + 若干周行）。
 */
import { forwardRef, useCallback } from 'react'
import { useLhCalendar } from './use-calendar'
import type { LhCalendarProps } from './types'

export const LhCalendar = forwardRef<HTMLDivElement, LhCalendarProps>((props, ref) => {
  const { renderHeader, renderCell } = props
  const {
    rootRef,
    panelOpen,
    isInputMode,
    inputText,
    inputPlaceholder,
    togglePanel,
    panelMonths,
    panelTitle,
    weekLabels,
    prevMonthLabel,
    nextMonthLabel,
    shiftMonth,
    isSelected,
    isWithinSpan,
    isFocusTarget,
    isDisabled,
    cellAria,
    select,
    handleKeyDown,
    rootClasses,
    sxStyle,
  } = useLhCalendar(props)

  // 外部 ref 与内部 rootRef（点击外部收起面板用）合并到同一根元素
  const setRootRef = useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref, rootRef],
  )

  return (
    <div ref={setRootRef} className={rootClasses} style={sxStyle}>
      {/* input 模式：点击输入框展开 / 收起面板 */}
      {isInputMode && (
        <input
          type="text"
          readOnly
          className="lh-calendar__input"
          value={inputText}
          placeholder={inputPlaceholder}
          role="combobox"
          aria-expanded={panelOpen}
          aria-haspopup="grid"
          onClick={togglePanel}
        />
      )}

      {/* plus 的 v-show 语义：面板常驻 DOM，input 折叠态以 display:none 隐藏 */}
      <div
        className="lh-calendar__panels"
        style={isInputMode && !panelOpen ? { display: 'none' } : undefined}
      >
        <span className="lh-calendar__nav-row">
          <button
            type="button"
            className="lh-calendar__nav"
            aria-label={prevMonthLabel}
            onClick={() => shiftMonth(-1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="lh-calendar__nav"
            aria-label={nextMonthLabel}
            onClick={() => shiftMonth(1)}
          >
            ›
          </button>
        </span>

        {panelMonths.map((panel) => (
          <div key={`${panel.year}-${panel.month}`} className="lh-calendar__panel">
            <div className="lh-calendar__header">
              {renderHeader ? (
                renderHeader({ year: panel.year, month: panel.month })
              ) : (
                <span className="lh-calendar__title">{panelTitle(panel)}</span>
              )}
            </div>
            <div className="lh-calendar__grid" role="grid" onKeyDown={handleKeyDown}>
              <div className="lh-calendar__row" role="row">
                {weekLabels.map((week) => (
                  <span key={week.key} role="columnheader" className="lh-calendar__weekday">
                    {week.label}
                  </span>
                ))}
              </div>
              {panel.rows.map((row, rowIndex) => (
                <div key={rowIndex} className="lh-calendar__row" role="row">
                  {row.map((day) => {
                    const selected = isSelected(day.date)
                    return (
                      <button
                        key={day.date.getTime()}
                        type="button"
                        className={[
                          'lh-calendar__cell',
                          !day.isCurrentMonth ? 'lh-calendar__cell--outside' : '',
                          day.isToday ? 'lh-calendar__cell--today' : '',
                          selected ? 'lh-calendar__cell--selected' : '',
                          isWithinSpan(day.date) ? 'lh-calendar__cell--in-range' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        role="gridcell"
                        aria-current={day.isToday ? 'date' : undefined}
                        aria-selected={selected}
                        aria-label={cellAria(day.date)}
                        disabled={isDisabled(day.date) || undefined}
                        tabIndex={isFocusTarget(day.date) ? 0 : -1}
                        onClick={() => select(day.date)}
                      >
                        {renderCell ? renderCell(day.date) : day.day}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
})

LhCalendar.displayName = 'LhCalendar'
