/**
 * AutoComplete 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 autocomplete 模板一一对应：
 * div.lh-autocomplete > input.lh-autocomplete__inner + 下拉面板[role=listbox]
 *
 * 与 select 的差异（已登记到迁移指南）：
 * - 触发器是真实输入框（combobox 语义由 core 的 aria 包承接）
 * - 选中后 label 回填输入框，值回填通过 onValueChange 抛给外部
 */
import { forwardRef, useImperativeHandle, useRef } from 'react'
import { createPortal } from 'react-dom'
import { getAutocompleteListboxAria, getAutocompleteOptionAria } from '@lh-ui/share/core/autocomplete'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useLhClickOutside, useLhPopper, useTransition, useLhZIndex } from '../../hooks'
import { useLhAutoComplete } from './use-autocomplete'
import type { LhAutoCompleteInstance, LhAutoCompleteProps } from './types'

const TRANSITION_DURATION = 200

export const LhAutoComplete = forwardRef<LhAutoCompleteInstance, LhAutoCompleteProps>(
  (props, ref) => {
    const { size = 'medium', sx, prefixIcon } = props
    const {
      suggestions,
      isOpen,
      highlightedIndex,
      listboxId,
      inputValue,
      inputRef,
      trigger,
      clearable,
      disabled,
      ariaLabel,
      placeholder,
      name,
      emptyText,
      clearLabel,
      triggerAria,
      ariaInvalid,
      selectOption,
      clear,
      open,
      close,
      handleInput,
      handleKeydown,
      setHighlightedIndex,
      getOptionId,
    } = useLhAutoComplete(props)

    const rootRef = useRef<HTMLDivElement | null>(null)
    const dropdownRef = useRef<HTMLDivElement | null>(null)
    const { zIndex } = useLhZIndex()

    const { popperStyle } = useLhPopper({
      triggerRef: rootRef,
      popperRef: dropdownRef,
      visible: isOpen,
      placement: props.placement ?? 'bottom-start',
      gap: 4,
      // 与 select 同理：portal 后面板失去原容器宽度约束，需显式跟齐根宽
      matchTriggerWidth: true,
    })

    useLhClickOutside(() => [rootRef.current, dropdownRef.current], close)

    const { mounted, phase } = useTransition(isOpen, TRANSITION_DURATION)

    useImperativeHandle(
      ref,
      () => ({
        focus: () => inputRef.current?.focus(),
        blur: () => inputRef.current?.blur(),
      }),
      [inputRef],
    )

    const dropdown = mounted ? (
      <div
        ref={dropdownRef}
        className={[
          'lh-autocomplete__dropdown',
          'lh-autocomplete__dropdown--teleported',
          `lh-autocomplete-fade-${phase}`,
        ].join(' ')}
        style={{ ...popperStyle, zIndex }}
        {...getAutocompleteListboxAria(listboxId)}
        aria-activedescendant={
          highlightedIndex >= 0 ? getOptionId(highlightedIndex) : undefined
        }
      >
        {suggestions.map((option, index) => {
          const aria = getAutocompleteOptionAria({
            listboxId,
            index,
            highlighted: highlightedIndex === index,
            disabled: !!option.disabled,
          })
          return (
            <button
              key={`${option.label}-${index}`}
              id={getOptionId(index)}
              className={[
                'lh-autocomplete__option',
                highlightedIndex === index && 'lh-autocomplete__option--highlighted',
                option.disabled && 'lh-autocomplete__option--disabled',
              ]
                .filter(Boolean)
                .join(' ')}
              type="button"
              disabled={option.disabled}
              onMouseEnter={() => setHighlightedIndex(index)}
              onClick={() => selectOption(option)}
              {...aria}
            >
              {option.label}
            </button>
          )
        })}
        {!suggestions.length ? (
          <span className="lh-autocomplete__empty">{emptyText}</span>
        ) : null}
      </div>
    ) : null

    return (
      <div
        ref={rootRef}
        className={[
          'lh-autocomplete',
          `lh-autocomplete--${size}`,
          isOpen && 'lh-autocomplete--open',
          disabled && 'lh-autocomplete--disabled',
        ]
          .filter(Boolean)
          .join(' ')}
        style={sxToStyle(sx ?? {})}
      >
        {prefixIcon ? (
          <span className="lh-autocomplete__prefix" aria-hidden="true">
            {prefixIcon}
          </span>
        ) : null}
        <input
          ref={inputRef}
          className="lh-autocomplete__inner"
          type="text"
          value={inputValue ?? ''}
          placeholder={placeholder}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-invalid={ariaInvalid}
          autoComplete="off"
          onFocus={() => {
            if (trigger === 'focus') open()
          }}
          onChange={(e) => handleInput(e.target.value)}
          onKeyDown={handleKeydown}
          {...triggerAria}
        />
        {clearable && inputValue ? (
          <button
            type="button"
            className="lh-autocomplete__clear"
            aria-label={clearLabel}
            onClick={(e) => {
              e.stopPropagation()
              clear()
            }}
          >
            ×
          </button>
        ) : null}
        {name ? (
          // 隐藏 input 承接原生表单提交
          <input type="hidden" name={name} value={inputValue ?? ''} readOnly />
        ) : null}

        {typeof document !== 'undefined' ? createPortal(dropdown, document.body) : null}
      </div>
    )
  },
)

LhAutoComplete.displayName = 'LhAutoComplete'
