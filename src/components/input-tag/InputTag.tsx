/**
 * InputTag 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 input-tag 模板一一对应：
 * div.lh-input-tag > 标签条（文字 + 关闭按钮）+ 输入框。
 * 点击容器聚焦输入框；删除按钮 stopPropagation 防止冒泡触发聚焦。
 */
import { forwardRef, useImperativeHandle } from 'react'
import { useLhInputTag } from './use-input-tag'
import type { LhInputTagInstance, LhInputTagProps } from './types'

export const LhInputTag = forwardRef<LhInputTagInstance, LhInputTagProps>((props, ref) => {
  const { readonly = false, disabled = false, placeholder = '' } = props
  const {
    tags,
    inputValue,
    setInputValue,
    inputRef,
    inputTagClasses,
    sxStyle,
    ariaLabelText,
    ariaInvalid,
    removeTagLabel,
    commit,
    removeTag,
    handleKeydown,
    handleBlur,
    focusInput,
  } = useLhInputTag(props)

  useImperativeHandle(ref, () => ({ focus: focusInput, commit }), [focusInput, commit])

  return (
    <div className={inputTagClasses} style={sxStyle} onClick={focusInput}>
      {tags.map((tag, index) => (
        <span key={`${tag}-${index}`} className="lh-input-tag__tag">
          <span className="lh-input-tag__tag-text">{tag}</span>
          {!readonly && !disabled ? (
            <button
              type="button"
              className="lh-input-tag__tag-close"
              aria-label={removeTagLabel}
              onClick={(e) => {
                e.stopPropagation()
                removeTag(index)
              }}
            >
              ×
            </button>
          ) : null}
        </span>
      ))}
      <input
        ref={inputRef}
        value={inputValue}
        className="lh-input-tag__input"
        placeholder={tags.length === 0 ? placeholder : ''}
        readOnly={readonly}
        disabled={disabled}
        aria-label={ariaLabelText}
        aria-invalid={ariaInvalid}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeydown}
        onBlur={handleBlur}
      />
    </div>
  )
})

LhInputTag.displayName = 'LhInputTag'
