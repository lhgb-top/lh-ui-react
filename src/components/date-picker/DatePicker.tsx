/**
 * DatePicker 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 date-picker 模板一一对应：
 * div.lh-date-picker > div.lh-date-picker__input[role=combobox] + 弹出面板[role=dialog]
 *
 * 差异点（已登记到迁移指南）：
 * - 定位改用 useLhPopper（share/core/shared/popper 几何计算 + 溢出翻转），
 *   Vue 版手写 fixed 定位（top = rect.bottom + 8）且无翻转；
 * - 面板通过 createPortal 挂到 body，显隐由 useTransition 驱动
 *   （类名与 SCSS 的 lh-fade-in-* 完全一致，即 plus 的 Transition name="lh-fade-in"）。
 */
import { forwardRef, useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { LhButton } from '../button'
import { LhIcon } from '../icon'
import { useLhPopper, useLhClickOutside, useTransition, useLhZIndex } from '../../hooks'
import { useLhDatePicker } from './use-date-picker'
import type { LhDatePickerProps } from './types'

const TRANSITION_DURATION = 200

export const LhDatePicker = forwardRef<HTMLDivElement, LhDatePickerProps>((props, ref) => {
  const {
    internalValue,
    isOpen,
    viewMode,
    currentYear,
    currentMonth,
    decadeStart,
    rootRef,
    panelRef,
    panelId,
    t,
    yearLabel,
    monthLabel,
    weekDays,
    monthName,
    displayPlaceholder,
    formatDisplay,
    dayAriaLabel,
    disabled,
    clearable,
    readonly,
    rangeSeparator,
    isDaySelected,
    isDayDisabled,
    dayCustomClass,
    formItemErrorMessage,
    dayTabIndex,
    monthTabIndex,
    yearTabIndex,
    open,
    close,
    handleClear,
    confirmSelection,
    selectToday,
    toggleView,
    moveUnit,
    handleDayClick,
    handleMonthClick,
    handleYearClick,
    onTriggerKeydown,
    onDayKeydown,
    onMonthKeydown,
    onYearKeydown,
    calendarRows,
    monthRows,
    yearRows,
    rootClasses,
    sxStyle,
    triggerAria,
    panelAria,
    mode,
  } = useLhDatePicker(props, () => updatePositionRef.current?.())

  const { zIndex } = useLhZIndex()

  const { popperStyle, updatePosition } = useLhPopper({
    triggerRef: rootRef,
    popperRef: panelRef,
    visible: isOpen,
    // plus 的手写定位是 bottom-start 语义，间距 8px
    placement: 'bottom-start',
    gap: 8,
  })

  // useLhPopper 在 useLhDatePicker 之后声明（hook 顺序固定），updatePosition 经
  // ref 中转给胶水层的 focus 流程，避免 TDZ 引用
  const updatePositionRef = useRef(updatePosition)
  useEffect(() => {
    updatePositionRef.current = updatePosition
  }, [updatePosition])

  useLhClickOutside(() => [rootRef.current, panelRef.current], close)

  const { mounted, phase } = useTransition(isOpen, TRANSITION_DURATION)

  /** 外部 ref 与内部 rootRef 同指一个元素（popper / 点击外部 / 焦点归还都要用） */
  const setRootRef = useCallback(
    (el: HTMLDivElement | null) => {
      rootRef.current = el
      if (typeof ref === 'function') ref(el)
      else if (ref) ref.current = el
    },
    [ref, rootRef],
  )

  const dayGrid = (
    <>
      {/* 日历表头 */}
      <div className="lh-date-picker-panel__weekdays" role="row">
        {weekDays.map((day) => (
          <span
            key={day}
            className="lh-date-picker-panel__weekday"
            role="columnheader"
            aria-hidden="true"
          >
            {day}
          </span>
        ))}
      </div>

      {/* 日历主体 */}
      <div className="lh-date-picker-panel__body">
        <div
          className="lh-date-picker-panel__days"
          role="grid"
          data-day-grid
          aria-labelledby={`${panelId}-title`}
        >
          {calendarRows.map((row, rowIndex) => (
            <div key={`row-${rowIndex}`} role="row" style={{ display: 'contents' }}>
              {row.map((day, colIndex) => {
                const index = rowIndex * 7 + colIndex
                const dayDisabled = isDayDisabled(day.date)
                const selected = isDaySelected(day.date)
                return (
                  <div
                    key={day.date.getTime()}
                    className={[
                      'lh-date-picker-panel__day',
                      dayDisabled && 'lh-date-picker-panel--disabled',
                      !day.isCurrentMonth && 'lh-date-picker-panel--other',
                      day.isToday && 'lh-date-picker-panel--today',
                      selected && 'lh-date-picker-panel--selected',
                      dayCustomClass(day.date),
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    role="gridcell"
                    tabIndex={dayTabIndex(index)}
                    aria-label={dayAriaLabel(day)}
                    aria-selected={selected ? 'true' : 'false'}
                    aria-current={day.isToday ? 'date' : undefined}
                    aria-disabled={dayDisabled ? 'true' : 'false'}
                    onClick={() => handleDayClick(day)}
                    onKeyDown={(e) => onDayKeydown(e, index)}
                  >
                    {day.day}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </>
  )

  const monthGrid = (
    <div className="lh-date-picker-panel__body">
      <div
        className="lh-date-picker-panel__month-grid"
        role="grid"
        aria-labelledby={`${panelId}-title`}
      >
        {monthRows.map((row, rowIndex) => (
          <div key={`mrow-${rowIndex}`} role="row" style={{ display: 'contents' }}>
            {row.map((m, colIndex) => {
              const index = rowIndex * 3 + colIndex
              return (
                <div
                  key={m.month}
                  className={[
                    'lh-date-picker-panel__month-cell',
                    m.isSelected && 'lh-date-picker-panel--selected',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  role="gridcell"
                  tabIndex={monthTabIndex(index)}
                  aria-selected={m.isSelected ? 'true' : 'false'}
                  onClick={() => handleMonthClick(m)}
                  onKeyDown={(e) => onMonthKeydown(e, index)}
                >
                  {monthName(m.month)}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )

  const yearGrid = (
    <div className="lh-date-picker-panel__body">
      <div
        className="lh-date-picker-panel__year-grid"
        role="grid"
        aria-labelledby={`${panelId}-title`}
      >
        {yearRows.map((row, rowIndex) => (
          <div key={`yrow-${rowIndex}`} role="row" style={{ display: 'contents' }}>
            {row.map((y, colIndex) => {
              const index = rowIndex * 4 + colIndex
              return (
                <div
                  key={y.year}
                  className={[
                    'lh-date-picker-panel__year-cell',
                    y.isSelected && 'lh-date-picker-panel--selected',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  role="gridcell"
                  tabIndex={yearTabIndex(index)}
                  aria-selected={y.isSelected ? 'true' : 'false'}
                  onClick={() => handleYearClick(y)}
                  onKeyDown={(e) => onYearKeydown(e, index)}
                >
                  {y.year}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )

  const panel = mounted ? (
    <div
      ref={panelRef}
      className={['lh-date-picker__panel', `lh-fade-in-${phase}`, props.popperClass]
        .filter(Boolean)
        .join(' ')}
      style={{ ...popperStyle, zIndex }}
      {...panelAria}
      aria-modal={false}
      aria-label={t('datepicker.panelLabel', '选择日期')}
    >
      <div className="lh-date-picker-panel">
        {/* 工具栏 */}
        <div className="lh-date-picker-panel__header">
          <div className="lh-date-picker-panel__title">
            <button
              type="button"
              disabled={disabled}
              className="lh-date-picker-panel__btn"
              aria-label={t('datepicker.prevMonth', '上一月')}
              onClick={() => moveUnit(-1)}
            >
              <LhIcon name="arrow-left" size="small" />
            </button>
            <button
              type="button"
              id={`${panelId}-title`}
              className="lh-date-picker-panel__title-text"
              onClick={toggleView}
            >
              {viewMode === 'date'
                ? `${currentYear}${yearLabel} ${currentMonth + 1}${monthLabel}`
                : viewMode === 'month'
                  ? `${currentYear}${yearLabel}`
                  : `${decadeStart} - ${decadeStart + 11}`}
            </button>
            <button
              type="button"
              disabled={disabled}
              className="lh-date-picker-panel__btn"
              aria-label={t('datepicker.nextMonth', '下一月')}
              onClick={() => moveUnit(1)}
            >
              <LhIcon name="arrow-right" size="small" />
            </button>
          </div>
        </div>

        {/* 日历视图（表头 + 主体） */}
        {viewMode === 'date' ? dayGrid : viewMode === 'month' ? monthGrid : yearGrid}

        {/* 底部快捷操作（仅日期模式：月份 / 年份模式下点击即选中） */}
        {mode === 'date' || mode === 'datetime' ? (
          <div className="lh-date-picker-panel__footer">
            <LhButton size="small" onClick={selectToday}>
              {t('datepicker.today', '今天')}
            </LhButton>
            <LhButton size="small" type="primary" onClick={confirmSelection}>
              {t('datepicker.confirm', '确定')}
            </LhButton>
          </div>
        ) : null}
      </div>
    </div>
  ) : null

  return (
    <div
      ref={setRootRef}
      className={rootClasses}
      style={sxStyle}
      aria-invalid={formItemErrorMessage ? true : undefined}
    >
      <div
        className={['lh-date-picker__input', disabled && 'lh-date-picker__input--disabled']
          .filter(Boolean)
          .join(' ')}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-placeholder={displayPlaceholder}
        onClick={open}
        onKeyDown={onTriggerKeydown}
        // core 触发器属性包：aria-expanded / aria-controls / aria-haspopup=dialog
        {...triggerAria}
      >
        {internalValue ? (
          Array.isArray(internalValue) ? (
            <span className="lh-date-picker__value">
              {formatDisplay(internalValue[0])}
              <span className="lh-date-picker__separator">{rangeSeparator}</span>
              {formatDisplay(internalValue[1])}
            </span>
          ) : (
            <span className="lh-date-picker__value">{formatDisplay(internalValue)}</span>
          )
        ) : (
          <input
            placeholder={displayPlaceholder}
            readOnly={readonly}
            disabled={disabled}
            tabIndex={-1}
            className="lh-date-picker__input-inner"
          />
        )}
        {clearable && internalValue ? (
          // LhIcon 不透传事件，清除热区由包层 span 承担（视觉类名仍在 .lh-date-picker__clear）
          <span
            className="lh-date-picker__clear"
            onClick={(e) => {
              e.stopPropagation()
              handleClear()
            }}
          >
            <LhIcon name="close" size="small" />
          </span>
        ) : null}
        <LhIcon name="date" size="small" className="lh-date-picker__icon" />
      </div>

      {typeof document !== 'undefined' ? createPortal(panel, document.body) : null}
    </div>
  )
})

LhDatePicker.displayName = 'LhDatePicker'
