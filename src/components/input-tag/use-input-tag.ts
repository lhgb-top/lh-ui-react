/**
 * InputTag 胶水层：share/core/input-tag 纯函数 + 受控状态组合
 *
 * 对应 plus 的 packages/components/input-tag/src/index.vue 的 <script setup> 部分。
 * 插入 / 删除逻辑全部在 core（不可变更新），本层只管接线与键盘事件。
 */
import { useCallback, useContext, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import {
  getInputTagClassNames,
  insertInputTag,
  isInputTagTriggerKey,
  removeInputTag,
} from '@lh-ui/share/core/input-tag'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import { useLhLocale } from '../../locale'
import { LhFormItemContext } from '../form/context'
import type { LhInputTagProps } from './types'

export function useLhInputTag(props: LhInputTagProps) {
  const {
    trigger = 'enter',
    max = 0,
    allowDuplicate = false,
    readonly = false,
    disabled = false,
    ariaLabel,
    sx,
    onAdd,
    onRemove,
  } = props

  const { t } = useLhLocale()
  const formItem = useContext(LhFormItemContext)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [inputValue, setInputValue] = useState('')

  const [tags, setTags] = useControlled<string[]>({
    value: props.value,
    defaultValue: props.defaultValue,
    onChange: props.onChange,
  })

  const inputTagClasses = useMemo(
    () =>
      getInputTagClassNames({
        max,
        allowDuplicate,
        readonly,
        disabled,
      }).join(' '),
    [max, allowDuplicate, readonly, disabled],
  )

  const sxStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])

  const ariaLabelText = ariaLabel ?? t('inputTag.label', '标签输入')
  const ariaInvalid = formItem.errorMessage ? true : undefined

  const currentTags = useMemo(() => tags ?? [], [tags])

  /** 提交当前输入为一个标签（空串静默忽略；重复 / 超上限清掉输入交由业务感知） */
  const commit = useCallback(() => {
    const result = insertInputTag(currentTags, inputValue, { max, allowDuplicate })
    if (!result.inserted) {
      if (result.reason !== 'empty') setInputValue('')
      return
    }
    setTags(result.tags)
    onAdd?.(result.tags[result.tags.length - 1])
    setInputValue('')
  }, [currentTags, inputValue, max, allowDuplicate, setTags, onAdd])

  const removeTag = useCallback(
    (index: number) => {
      const removed = currentTags[index]
      if (removed === undefined) return
      setTags(removeInputTag(currentTags, index))
      onRemove?.(removed)
    },
    [currentTags, setTags, onRemove],
  )

  const handleKeydown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (disabled || readonly) return
      // Backspace 在输入为空时删除最后一个标签
      if (event.key === 'Backspace' && inputValue === '' && currentTags.length > 0) {
        event.preventDefault()
        removeTag(currentTags.length - 1)
        return
      }
      if (isInputTagTriggerKey(event.key, trigger)) {
        // comma / space 作为内容字符时用 Enter 语义触发：comma 直接提交，
        // 但空白不应进入输入框
        if (trigger === 'comma' || trigger === 'space') event.preventDefault()
        commit()
      }
    },
    [disabled, readonly, inputValue, currentTags, removeTag, trigger, commit],
  )

  /** 失焦时提交未完成的输入（Enter 提交的标准兜底） */
  const handleBlur = useCallback(() => {
    if (inputValue !== '') commit()
  }, [inputValue, commit])

  const focusInput = useCallback(() => {
    if (!disabled && !readonly) inputRef.current?.focus()
  }, [disabled, readonly])

  return {
    tags: currentTags,
    inputValue,
    setInputValue,
    inputRef,
    inputTagClasses,
    sxStyle,
    ariaLabelText,
    ariaInvalid,
    removeTagLabel: t('ariaLabels.removeTag', '移除标签'),
    commit,
    removeTag,
    handleKeydown,
    handleBlur,
    focusInput,
  }
}
