/**
 * ColorPicker 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 color-picker 模板一一对应：
 * 触发器（swatch + 色值 + 可选清除）+ Portal 面板（饱和度板 + 色相/透明度滑杆
 * + hex/rgb 输入 + 预设色板）。
 *
 * 差异点（对齐 select 的 React 侧口径）：
 * - 面板经 createPortal 挂 body，定位走 useLhPopper（含翻转/夹回），plus 为手写 fixed；
 * - 空值态用根级 lh-color-picker--empty 承接（样式源契约，plus 的 __value--empty
 *   在样式源中不存在，为已登记漂移）。
 */
import { forwardRef, useImperativeHandle, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useLhClickOutside, useLhPopper, useLhZIndex } from '../../hooks'
import { useLhColorPicker } from './use-color-picker'
import type { LhColorPickerInstance, LhColorPickerProps } from './types'

export const LhColorPicker = forwardRef<LhColorPickerInstance, LhColorPickerProps>(
  (props, ref) => {
    const {
      clearable = false,
      predefine,
      placeholder = '',
    } = props
    const picker = useLhColorPicker(props)

    const rootRef = useRef<HTMLDivElement | null>(null)
    const panelRef = useRef<HTMLDivElement | null>(null)
    const { zIndex } = useLhZIndex()

    const { popperStyle } = useLhPopper({
      triggerRef: rootRef,
      popperRef: panelRef,
      visible: picker.isOpen,
      placement: 'bottom-start',
      gap: 4,
    })

    useLhClickOutside(() => [rootRef.current, panelRef.current], picker.close)

    useImperativeHandle(
      ref,
      () => ({ open: picker.open, close: picker.close, isOpen: picker.isOpen }),
      [picker.open, picker.close, picker.isOpen],
    )

    const panel = picker.isOpen ? (
      <div
        ref={panelRef}
        className="lh-color-picker__panel"
        style={{ ...popperStyle, zIndex }}
        /* React Portal 事件沿 React 树冒泡：不拦停的话，面板内 input 的 Enter /
           滑杆的方向键会冒到触发器的 handleTriggerKeydown，Enter 会误触发 toggle
           收起面板（Vue Teleport 事件不冒泡，plus 无此问题，React 侧必须显式拦截） */
        onKeyDown={(e) => e.stopPropagation()}
      >
        {/* 饱和度 / 明度板 */}
        <div
          ref={picker.saturationRef}
          className="lh-color-picker__saturation"
          style={picker.saturationStyle}
          onMouseDown={(e) => picker.startDrag('saturation', e)}
        >
          <span
            className="lh-color-picker__saturation-pointer"
            style={picker.saturationPointerStyle}
          />
        </div>
        {/* 色相滑杆 */}
        <div
          ref={picker.hueRef}
          className="lh-color-picker__slider lh-color-picker__hue"
          role="slider"
          aria-label={picker.labels.hue}
          aria-valuemin={0}
          aria-valuemax={360}
          aria-valuenow={Math.round(picker.hsv.h)}
          tabIndex={0}
          onMouseDown={(e) => picker.startDrag('hue', e)}
          onKeyDown={picker.handleHueKeydown}
        >
          <span
            className="lh-color-picker__slider-thumb"
            style={{ left: `${(picker.hsv.h / 360) * 100}%` }}
          />
        </div>
        {/* 透明度滑杆 */}
        {picker.showAlpha ? (
          <div
            ref={picker.alphaRef}
            className="lh-color-picker__slider lh-color-picker__alpha"
            role="slider"
            aria-label={picker.labels.alpha}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(picker.hsv.a * 100)}
            tabIndex={0}
            onMouseDown={(e) => picker.startDrag('alpha', e)}
            onKeyDown={picker.handleAlphaKeydown}
          >
            <span
              className="lh-color-picker__slider-thumb"
              style={{ left: `${picker.hsv.a * 100}%` }}
            />
          </div>
        ) : null}
        {/* hex / rgb 输入 */}
        <input
          value={picker.inputValue}
          className="lh-color-picker__input"
          type="text"
          aria-label={picker.labels.valueInput}
          onChange={(e) => picker.setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') picker.commitInput()
          }}
          onBlur={picker.commitInput}
        />
        {/* 预设色板 */}
        {predefine && predefine.length ? (
          <ul className="lh-color-picker__predefine">
            {predefine.map((color, index) => (
              <li
                key={`${color}-${index}`}
                className="lh-color-picker__predefine-item"
                tabIndex={0}
                style={{ backgroundColor: color }}
                onClick={() => picker.selectPredefine(color)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') picker.selectPredefine(color)
                }}
              />
            ))}
          </ul>
        ) : null}
      </div>
    ) : null

    return (
      <div
        ref={rootRef}
        className={picker.triggerClasses}
        style={picker.sxStyle}
        tabIndex={0}
        role="button"
        aria-expanded={picker.isOpen}
        aria-label={picker.ariaLabelText}
        aria-invalid={picker.ariaInvalid}
        aria-disabled={picker.disabled || undefined}
        onClick={picker.toggle}
        onKeyDown={picker.handleTriggerKeydown}
      >
        <span
          className="lh-color-picker__swatch"
          style={{ backgroundColor: picker.displayValue || 'transparent' }}
        />
        <span className="lh-color-picker__value">
          {picker.displayValue || placeholder}
        </span>
        {clearable && picker.displayValue && !picker.disabled ? (
          <button
            type="button"
            className="lh-color-picker__clear"
            aria-label={picker.labels.clear}
            onClick={(e) => {
              e.stopPropagation()
              picker.clear()
            }}
          >
            ×
          </button>
        ) : null}

        {typeof document !== 'undefined'
          ? createPortal(panel, document.body)
          : null}
      </div>
    )
  },
)

LhColorPicker.displayName = 'LhColorPicker'
