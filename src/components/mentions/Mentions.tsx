/**
 * Mentions 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 mentions 模板一一对应：
 * div.lh-mentions > textarea.lh-mentions__inner + 建议面板[role=listbox]
 *
 * 与 autocomplete 的差异：面板默认向上展开（输入区在下方时光标贴近视口底），
 * 选中后由胶水层把 mention 写回文本并把光标移到提及之后。
 */
import { forwardRef, useImperativeHandle, useRef } from 'react'
import { createPortal } from 'react-dom'
import { getMentionsListboxAria, getMentionOptionAria } from '@lh-ui/share/core/mentions'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useLhClickOutside, useLhPopper, useTransition, useLhZIndex } from '../../hooks'
import { useLhMentions } from './use-mentions'
import type { LhMentionsInstance, LhMentionsProps } from './types'

const TRANSITION_DURATION = 200

export const LhMentions = forwardRef<LhMentionsInstance, LhMentionsProps>((props, ref) => {
  const { sx } = props
  const {
    text,
    filteredOptions,
    isOpen,
    highlightedIndex,
    listboxId,
    inputRef,
    disabled,
    ariaLabel,
    placeholder,
    name,
    rows,
    emptyText,
    triggerAria,
    ariaInvalid,
    close,
    handleInput,
    handleKeydown,
    handleSelect,
    setHighlightedIndex,
    syncCaret,
    getOptionId,
  } = useLhMentions(props)

  const rootRef = useRef<HTMLDivElement | null>(null)
  const dropdownRef = useRef<HTMLDivElement | null>(null)
  const { zIndex } = useLhZIndex()

  const { popperStyle } = useLhPopper({
    triggerRef: rootRef,
    popperRef: dropdownRef,
    visible: isOpen,
    // 面板默认向上展开；视口上方不够时 popper 内核自动翻转到下方
    placement: 'top-start',
    gap: 4,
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
        'lh-mentions__dropdown',
        'lh-mentions__dropdown--teleported',
        `lh-mentions-fade-${phase}`,
      ].join(' ')}
      style={{ ...popperStyle, zIndex }}
      {...getMentionsListboxAria(listboxId)}
      aria-activedescendant={
        highlightedIndex >= 0 ? getOptionId(highlightedIndex) : undefined
      }
    >
      {filteredOptions.map((option, index) => {
        const aria = getMentionOptionAria({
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
              'lh-mentions__option',
              highlightedIndex === index && 'lh-mentions__option--highlighted',
              option.disabled && 'lh-mentions__option--disabled',
            ]
              .filter(Boolean)
              .join(' ')}
            type="button"
            disabled={option.disabled}
            onMouseEnter={() => setHighlightedIndex(index)}
            onClick={() => handleSelect(option)}
            {...aria}
          >
            {option.label}
          </button>
        )
      })}
      {!filteredOptions.length ? (
        <span className="lh-mentions__empty">{emptyText}</span>
      ) : null}
    </div>
  ) : null

  return (
    <div
      ref={rootRef}
      className={[
        'lh-mentions',
        disabled && 'lh-mentions--disabled',
      ]
        .filter(Boolean)
        .join(' ')}
      style={sxToStyle(sx ?? {})}
    >
      <textarea
        ref={inputRef}
        className="lh-mentions__inner"
        rows={rows ?? 3}
        value={text ?? ''}
        placeholder={placeholder}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        onChange={(e) => handleInput(e.target.value)}
        onKeyDown={handleKeydown}
        onClick={syncCaret}
        onKeyUp={syncCaret}
        onSelect={syncCaret}
        {...triggerAria}
      />
      {name ? (
        // 隐藏 input 承接原生表单提交
        <input type="hidden" name={name} value={text ?? ''} readOnly />
      ) : null}

      {typeof document !== 'undefined' ? createPortal(dropdown, document.body) : null}
    </div>
  )
})

LhMentions.displayName = 'LhMentions'
