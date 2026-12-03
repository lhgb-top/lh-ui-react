/**
 * Search 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 search 模板一一对应：
 * - 根元素 lh-search 承载前缀 / 输入 / 清除 / 取消四区（aria 由 core 计算）
 * - prefix（默认搜索图标 ⌕）/ 清除按钮（clearable 且有值且可交互）/ 取消按钮
 *   （cancelText 非空才渲染）
 * - Enter 提交 onSearch；失焦 flush 防抖待发值
 */
import { forwardRef } from 'react'
import { useLhSearch } from './use-search'
import type { LhSearchProps } from './types'

export const LhSearch = forwardRef<HTMLDivElement, LhSearchProps>((props, ref) => {
  const { prefix, placeholder, disabled, readonly, maxLength, cancelText } = props
  const {
    inputRef,
    innerValue,
    searchClasses,
    sxStyle,
    searchAria,
    showClear,
    showCancel,
    onInput,
    onKeydown,
    handleFocus,
    handleBlur,
    handleClear,
    handleCancel,
  } = useLhSearch(props)

  return (
    <div ref={ref} className={searchClasses} style={sxStyle} {...searchAria}>
      {prefix ?? <span className="lh-search__prefix" aria-hidden="true">⌕</span>}

      <input
        ref={inputRef}
        className="lh-search__input"
        type="text"
        value={innerValue}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readonly}
        maxLength={maxLength}
        onChange={onInput}
        onKeyDown={onKeydown}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />

      {showClear && (
        <button
          type="button"
          className="lh-search__clear"
          aria-label="清除"
          onClick={handleClear}
        >
          ✕
        </button>
      )}

      {showCancel && (
        <button type="button" className="lh-search__action" onClick={handleCancel}>
          {cancelText}
        </button>
      )}
    </div>
  )
})

LhSearch.displayName = 'LhSearch'
