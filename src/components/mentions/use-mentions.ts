/**
 * Mentions 胶水层：share/core/mentions 纯函数 + 受控文本 + 键盘导航组合
 *
 * 光标上下文解析 / 写回 / 反解全部来自 core；本层把光标位置（DOM 层信息）
 * 接进纯函数，并在面板展开时锁定高亮项导航。
 *
 * 光标读取在事件处理器内执行（render 零副作用，StrictMode 安全）。
 */
import { useCallback, useContext, useId, useMemo, useRef, useState } from 'react'
import {
  filterMentionOptions,
  getMentionContext,
  getMentionsTriggerAria,
  getMentionOptionId,
  insertMention,
} from '@lh-ui/share/core/mentions'
import { getNextListIndex, LH_KEYS, isEscapeKey } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import { useLhLocale } from '../../locale'
import { LhFormItemContext } from '../form/context'
import type { KeyboardEvent } from 'react'
import type { LhMentionOption, LhMentionsProps } from './types'

export function useLhMentions(props: LhMentionsProps) {
  const {
    options = [],
    prefix = '@',
    disabled = false,
    ariaLabel,
    value,
    defaultValue,
    onValueChange,
    onSelect,
  } = props

  const formItem = useContext(LhFormItemContext)
  const { t } = useLhLocale()
  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const [searchText, setSearchText] = useState('')
  const listboxId = useId()
  const inputRef = useRef<HTMLTextAreaElement | null>(null)

  const [text, setText] = useControlled<string>({ value, defaultValue, onChange: onValueChange })

  const filteredOptions = useMemo(
    () => filterMentionOptions(options, searchText),
    [options, searchText],
  )

  const close = useCallback(() => {
    setIsOpen(false)
    setHighlightedIndex(-1)
    setSearchText('')
  }, [])

  /** 按文本与光标位置应用提及上下文：展开面板或收起 */
  const applyContext = useCallback(
    (textValue: string, caret: number) => {
      const ctx = getMentionContext(textValue, caret, prefix)
      if (ctx.active) {
        setIsOpen(true)
        setSearchText(ctx.searchText)
        setHighlightedIndex(-1)
      } else if (isOpen) {
        close()
      }
    },
    [prefix, isOpen, close],
  )

  /**
   * 光标事件同步：必须读 DOM 当前值而非 state（state 在合成事件流中尚未提交，
   * 用滞后 state 会让刚输入 @ 的面板被 select 事件意外关掉）
   */
  const syncCaret = () => {
    const el = inputRef.current
    if (!el) return
    applyContext(el.value, el.selectionStart ?? 0)
  }

  const handleInput = (next: string) => {
    setText(next)
    formItem.validateChange(next)
    // setState 异步，用 DOM 当前值与光标直接算上下文
    const el = inputRef.current
    const caret = el ? el.selectionStart ?? next.length : next.length
    applyContext(next, caret)
  }

  const handleSelect = useCallback(
    (option: LhMentionOption) => {
      if (option.disabled) return
      // 读 DOM 当前值与光标：点击发生在若干次输入之后，state 虽已提交，
      // 但统一以 DOM 为准与 handleInput / syncCaret 同口径
      const el = inputRef.current
      const currentValue = el ? el.value : (text ?? '')
      const caret = el ? el.selectionStart ?? currentValue.length : currentValue.length
      const ctx = getMentionContext(currentValue, caret, prefix)
      const result = insertMention(currentValue, ctx, option, prefix)
      setText(result.text)
      formItem.validateChange(result.text)
      onSelect?.(option, result.text)
      close()
      // 写回后把光标放到提及之后（DOM 更新后异步执行）
      window.setTimeout(() => {
        const el2 = inputRef.current
        if (el2) {
          el2.focus()
          el2.setSelectionRange(result.caret, result.caret)
        }
      }, 0)
    },
    [text, prefix, setText, formItem, onSelect, close],
  )

  const handleKeydown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === LH_KEYS.ArrowDown || event.key === LH_KEYS.ArrowUp) {
        if (!isOpen) return
        event.preventDefault()
        setHighlightedIndex((current) =>
          getNextListIndex(filteredOptions, current, event.key === LH_KEYS.ArrowDown ? 1 : -1),
        )
        return
      }

      if (event.key === LH_KEYS.Enter && isOpen && highlightedIndex >= 0) {
        // 面板展开时 Enter 选中建议，不换行
        event.preventDefault()
        const option = filteredOptions[highlightedIndex]
        if (option) handleSelect(option)
        return
      }

      if (isEscapeKey(event)) close()
    },
    [isOpen, highlightedIndex, filteredOptions, close, handleSelect],
  )

  const triggerAria = useMemo(
    () => getMentionsTriggerAria({ visible: isOpen, listboxId, highlightedIndex }),
    [isOpen, listboxId, highlightedIndex],
  )

  return {
    text,
    filteredOptions,
    isOpen,
    highlightedIndex,
    listboxId,
    inputRef,
    disabled,
    ariaLabel,
    placeholder: props.placeholder ?? t('mentions.placeholder', '请输入内容，@ 提及成员'),
    name: props.name,
    rows: props.rows,
    prefix,
    emptyText: t('mentions.noMatch', '无匹配成员'),
    triggerAria,
    ariaInvalid: formItem.errorMessage ? true : undefined,
    close,
    handleInput,
    handleKeydown,
    handleSelect,
    setHighlightedIndex,
    syncCaret,
    getOptionId: (index: number) => getMentionOptionId(listboxId, index),
  }
}
