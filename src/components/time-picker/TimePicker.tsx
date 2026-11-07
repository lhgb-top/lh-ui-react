/**
 * TimePicker 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 time-picker 模板一一对应：
 * div.lh-time-picker > div.lh-time-picker__input[role=combobox] + 弹出面板[role=dialog]
 *
 * 差异点（已登记到迁移指南）：
 * - 定位改用 useLhPopper（share/core/shared/popper 几何计算 + 溢出翻转），
 *   Vue 版手写 fixed 定位（top = rect.bottom + 8）且无翻转；
 * - 面板通过 createPortal 挂到 body，显隐由 useTransition 驱动
 *   （类名与 SCSS 的 lh-fade-in-* 完全一致，即 plus 的 Transition name="lh-fade-in"）；
 * - 面板 aria-controls 指向真实的面板 id（plus 把 panelId 写成了 class，指向落空）；
 * - 打开面板时把各列激活项滚动定位到可视中部（plus 仅在滚轮 / 方向键步进后滚动）。
 */
import { forwardRef, useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { LhButton } from '../button'
import { LhIcon } from '../icon'
import { useLhClickOutside, useLhPopper, useTransition, useLhZIndex } from '../../hooks'
import { useLhTimePicker } from './use-time-picker'
import type { LhTimeColumn } from '@lh-ui/share/core/time-picker'
import { getTimePickerColumnAria } from '@lh-ui/share/core/time-picker'
import type { LhTimeColumnType } from './use-time-picker'
import type { LhTimePickerProps } from './types'

const TRANSITION_DURATION = 200

export const LhTimePicker = forwardRef<HTMLDivElement, LhTimePickerProps>((props, ref) => {
  const {
    internalValue,
    isOpen,
    hour,
    minute,
    second,
    showSecond,
    hourOptions,
    minuteOptions,
    secondOptions,
    selecting,
    setSelecting,
    rootRef,
    panelRef,
    hourBodyRef,
    minuteBodyRef,
    secondBodyRef,
    panelId,
    t,
    displayPlaceholder,
    formatDisplay,
    columnLabels,
    disabled,
    clearable,
    readonly,
    arrowControl,
    formItemErrorMessage,
    open,
    close,
    handleClear,
    handleSelect,
    selectNow,
    confirmSelection,
    stepColumn,
    onColumnKeydown,
    onTriggerKeydown,
    rootClasses,
    sxStyle,
    triggerAria,
    panelAria,
  } = useLhTimePicker(props, () => updatePositionRef.current?.())

  const { zIndex } = useLhZIndex()

  const { popperStyle, updatePosition } = useLhPopper({
    triggerRef: rootRef,
    popperRef: panelRef,
    visible: isOpen,
    // plus 的手写定位是 bottom-start 语义，间距 8px
    placement: 'bottom-start',
    gap: 8,
  })

  // useLhPopper 在 useLhTimePicker 之后声明（hook 顺序固定），updatePosition 经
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

  /** 各列 listbox 主体的 ref（滚轮接管与跨列跳焦都要用） */
  const bodyRefs = { hour: hourBodyRef, minute: minuteBodyRef, second: secondBodyRef } as const

  /** 时间列渲染（plus 模板的三列重复结构在此收敛为函数；内部无 hooks） */
  const renderColumn = (
    type: LhTimeColumnType,
    options: LhTimeColumn[],
    activeValue: number,
    title: string,
  ) => (
    <div
      className={[
        'lh-time-picker-panel__column',
        selecting === type && 'lh-time-picker-panel__column--selecting',
      ]
        .filter(Boolean)
        .join(' ')}
      onMouseEnter={() => setSelecting(type)}
      onMouseLeave={() => setSelecting(null)}
    >
      <div className="lh-time-picker-panel__column-header">
        <span className="lh-time-picker-panel__column-title">{title}</span>
        {arrowControl ? (
          <>
            {/* plus 模板的箭头按钮未带 aria-label（share 语言包亦无递增递减键），对齐不新增文案 */}
            <button
              type="button"
              className="lh-time-picker-panel__arrow lh-time-picker-panel__arrow--up"
              onClick={() => stepColumn(type, -1)}
            >
              <LhIcon name="arrow-up" size="small" />
            </button>
            <button
              type="button"
              className="lh-time-picker-panel__arrow lh-time-picker-panel__arrow--down"
              onClick={() => stepColumn(type, 1)}
            >
              <LhIcon name="arrow-down" size="small" />
            </button>
          </>
        ) : null}
      </div>
      <div
        ref={bodyRefs[type]}
        className="lh-time-picker-panel__column-body"
        tabIndex={0}
        aria-activedescendant={`${panelId}-${type}-${activeValue}`}
        onKeyDown={(e) => onColumnKeydown(e, type)}
        {...getTimePickerColumnAria(columnLabels[type])}
      >
        {options.map((opt) => (
          <div
            key={opt.value}
            id={`${panelId}-${type}-${opt.value}`}
            className={[
              'lh-time-picker-panel__column-item',
              activeValue === opt.value && 'lh-time-picker-panel__column-item--active',
              opt.isDisabled && 'lh-time-picker-panel__column-item--disabled',
            ]
              .filter(Boolean)
              .join(' ')}
            role="option"
            aria-selected={activeValue === opt.value ? 'true' : 'false'}
            aria-disabled={opt.isDisabled ? 'true' : 'false'}
            onClick={() => handleSelect(type, opt.value)}
          >
            {opt.text}
          </div>
        ))}
      </div>
    </div>
  )

  const panel = mounted ? (
    <div
      ref={panelRef}
      className={['lh-time-picker__panel', `lh-fade-in-${phase}`, props.popperClass]
        .filter(Boolean)
        .join(' ')}
      style={{ ...popperStyle, zIndex }}
      {...panelAria}
      aria-modal={false}
      aria-label={t('timepicker.panelLabel', '选择时间')}
    >
      <div className="lh-time-picker-panel">
        {/* 时间选择列 */}
        <div className="lh-time-picker-panel__columns">
          {renderColumn('hour', hourOptions, hour, t('timepicker.hour', '时'))}
          {renderColumn('minute', minuteOptions, minute, t('timepicker.minute', '分'))}
          {showSecond
            ? renderColumn('second', secondOptions, second, t('timepicker.second', '秒'))
            : null}
        </div>

        {/* 底部快捷操作 */}
        <div className="lh-time-picker-panel__footer">
          <LhButton size="small" onClick={selectNow}>
            {t('timepicker.now', '此刻')}
          </LhButton>
          <LhButton size="small" type="primary" onClick={confirmSelection}>
            {t('timepicker.confirm', '确定')}
          </LhButton>
        </div>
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
        className={['lh-time-picker__input', disabled && 'lh-time-picker__input--disabled']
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
          <span className="lh-time-picker__value">{formatDisplay}</span>
        ) : (
          <input
            placeholder={displayPlaceholder}
            readOnly={readonly}
            disabled={disabled}
            tabIndex={-1}
            className="lh-time-picker__input-inner"
          />
        )}
        {clearable && internalValue ? (
          // LhIcon 不透传事件，清除热区由包层 span 承担（视觉类名仍在 .lh-time-picker__clear）
          <span
            className="lh-time-picker__clear"
            onClick={(e) => {
              e.stopPropagation()
              handleClear()
            }}
          >
            <LhIcon name="close" size="small" />
          </span>
        ) : null}
        <LhIcon name="date" size="small" className="lh-time-picker__icon" />
      </div>

      {typeof document !== 'undefined' ? createPortal(panel, document.body) : null}
    </div>
  )
})

LhTimePicker.displayName = 'LhTimePicker'
