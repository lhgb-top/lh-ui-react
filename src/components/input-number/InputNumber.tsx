/**
 * InputNumber 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 input-number 模板一一对应：
 * div.lh-input-number > button.lh-input-number__decrease +
 * input.lh-input-number__input + button.lh-input-number__increase，
 * 根元素挂尺寸修饰类（--small / --medium / --large）与禁用修饰类。
 *
 * 增强点（core 产出，plus 模板暂未接）：input 挂 role="spinbutton" 与
 * aria-valuemin / aria-valuemax / aria-valuenow 值域语义。
 */
import { forwardRef } from 'react'
import { useLhInputNumber } from './use-input-number'
import type { LhInputNumberProps } from './types'

export const LhInputNumber = forwardRef<HTMLInputElement, LhInputNumberProps>((props, ref) => {
  const { disabled = false, controls = true, placeholder = '', name } = props
  const {
    state,
    displayValue,
    wrapperClasses,
    sxStyle,
    ariaAttrs,
    ariaInvalid,
    isDecreaseDisabled,
    isIncreaseDisabled,
    handleIncrement,
    handleDecrement,
    handleDraftChange,
    handleBlur,
    handleKeyDown,
  } = useLhInputNumber(props)

  return (
    <div className={wrapperClasses} style={sxStyle}>
      {controls ? (
        <button
          type="button"
          className="lh-input-number__decrease"
          disabled={isDecreaseDisabled || disabled}
          onClick={handleDecrement}
        >
          <span className="lh-input-number__icon">-</span>
        </button>
      ) : null}
      <input
        ref={ref}
        value={displayValue}
        className={['lh-input-number__input', `lh-input-number--${state.size}`].join(' ')}
        disabled={disabled}
        placeholder={placeholder}
        name={name}
        aria-invalid={ariaInvalid}
        {...ariaAttrs}
        onChange={handleDraftChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />
      {controls ? (
        <button
          type="button"
          className="lh-input-number__increase"
          disabled={isIncreaseDisabled || disabled}
          onClick={handleIncrement}
        >
          <span className="lh-input-number__icon">+</span>
        </button>
      ) : null}
    </div>
  )
})

LhInputNumber.displayName = 'LhInputNumber'
