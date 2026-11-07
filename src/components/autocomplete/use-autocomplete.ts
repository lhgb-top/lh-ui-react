/**
 * AutoComplete 胶水层：share/core/autocomplete 纯函数 + 受控输入 + 键盘导航组合
 *
 * 定位 / 点击外部 / 过渡由 AutoComplete.tsx 侧的 hooks 承接（与 select 同构），
 * 本层只管输入值状态、过滤、高亮与选中语义。
 */
import { useCallback, useContext, useId, useMemo, useRef, useState } from 'react'
import {
  filterSuggestions,
  getAutocompleteOptionId,
  getAutocompleteTriggerAria,
} from '@lh-ui/share/core/autocomplete'
import { getNextListIndex, LH_KEYS, isEscapeKey } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import { useLhLocale } from '../../locale'
import { LhFormItemContext } from '../form/context'
import type { KeyboardEvent } from 'react'
import type { LhAutocompleteOption, LhAutoCompleteProps } from './types'

export function useLhAutoComplete(props: LhAutoCompleteProps) {
  const {
    options = [],
    filter,
    trigger = 'input',
    clearable = false,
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
  const listboxId = useId()
  const inputRef = useRef<HTMLInputElement | null>(null)

  const [inputValue, setInputValue] = useControlled<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  })

  const suggestions = useMemo(
    () => filterSuggestions(options, inputValue ?? '', filter),
    [options, inputValue, filter],
  )

  const open = useCallback(() => {
    if (disabled) return
    setIsOpen(true)
    setHighlightedIndex((current) =>
      current >= 0 && current < suggestions.length
        ? current
        : getNextListIndex(suggestions, -1, 1),
    )
  }, [disabled, suggestions])

  const close = useCallback(() => {
    setIsOpen(false)
    setHighlightedIndex(-1)
  }, [])

  const selectOption = useCallback(
    (option: LhAutocompleteOption) => {
      if (option.disabled) return
      setInputValue(option.label)
      onSelect?.(option)
      // 选中后表单值变更，主动触发 change 校验（无原生 change 事件冒泡）
      formItem.validateChange(option.label)
      close()
    },
    [setInputValue, onSelect, formItem, close],
  )

  const clear = useCallback(() => {
    setInputValue('')
    formItem.validateChange('')
    close()
    inputRef.current?.focus()
  }, [setInputValue, formItem, close])

  const handleInput = (next: string) => {
    setInputValue(next)
    formItem.validateChange(next)
    if (trigger === 'input' && next !== '') {
      setIsOpen(true)
      setHighlightedIndex(-1)
    } else if (trigger === 'input') {
      // 输入清空不保留空面板（focus 触发模式由聚焦逻辑控制）
      close()
    }
  }

  const handleKeydown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === LH_KEYS.ArrowDown || event.key === LH_KEYS.ArrowUp) {
        event.preventDefault()
        if (!isOpen) open()
        else
          setHighlightedIndex((current) =>
            getNextListIndex(suggestions, current, event.key === LH_KEYS.ArrowDown ? 1 : -1),
          )
        return
      }

      if (event.key === LH_KEYS.Enter && isOpen && highlightedIndex >= 0) {
        event.preventDefault()
        const option = suggestions[highlightedIndex]
        if (option) selectOption(option)
        return
      }

      if (isEscapeKey(event)) close()
    },
    [isOpen, highlightedIndex, suggestions, open, close, selectOption],
  )

  const triggerAria = useMemo(
    () => getAutocompleteTriggerAria({ visible: isOpen, listboxId, highlightedIndex }),
    [isOpen, listboxId, highlightedIndex],
  )

  return {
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
    placeholder: props.placeholder ?? t('autocomplete.placeholder', '请输入'),
    name: props.name,
    emptyText: t('autocomplete.noMatch', '无匹配数据'),
    clearLabel: t('autocomplete.clear', '清空'),
    triggerAria,
    /** FormItem 校验态下的 aria-invalid（与 select 同构） */
    ariaInvalid: formItem.errorMessage ? true : undefined,
    open,
    close,
    selectOption,
    clear,
    handleInput,
    handleKeydown,
    setHighlightedIndex,
    getOptionId: (index: number) => getAutocompleteOptionId(listboxId, index),
  }
}
