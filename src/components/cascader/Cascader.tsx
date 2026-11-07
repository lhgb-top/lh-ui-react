/**
 * Cascader 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 cascader 模板一一对应：
 * div.lh-cascader > 触发器 input[role=combobox] + 下拉面板[role=dialog]
 * （面板内为若干 role=listbox 的列，列项 role=option）
 *
 * 差异点（已登记到迁移指南）：
 * - 定位改用 useLhPopper（share/core/shared/popper 几何计算 + 溢出翻转），
 *   Vue 版手写 fixed 坐标且无翻转；
 * - 面板通过 createPortal 挂到 body，显隐由 useTransition 驱动
 *   （类名与 SCSS 的 lh-cascader-panel-* 过渡类完全一致）；
 * - 搜索过滤消费 share/core/cascader 的 searchNodes（大小写不敏感、限 50 条），
 *   plus 模板内联的 flattenNodes + includes 过滤逻辑下沉到 core。
 */
import { forwardRef, useImperativeHandle, useRef } from 'react'
import { createPortal } from 'react-dom'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { LhIcon } from '../icon'
import { useLhClickOutside, useLhPopper, useTransition, useLhZIndex } from '../../hooks'
import { useLhLocale } from '../../locale'
import { useLhCascader } from './use-cascader'
import type { LhCascaderInstance, LhCascaderProps } from './types'

/** 与 SCSS 的 --lh-transition-duration-base（0.3s）对齐 */
const PANEL_TRANSITION_DURATION = 300

export const LhCascader = forwardRef<LhCascaderInstance, LhCascaderProps>((props, ref) => {
  const { size = 'medium', sx, disabled, readonly } = props
  const {
    isOpen,
    panelId,
    filterKeyword,
    multiSelected,
    panels,
    searchResults,
    ariaLabel,
    inputRef,
    panelRef,
    displayValue,
    separator,
    displayPlaceholder,
    showClear,
    showTags,
    visibleTags,
    columnLabel,
    triggerAria,
    ariaInvalid,
    isSelected,
    isPanelActive,
    itemTabIndex,
    getColumnAria,
    getItemAria,
    open,
    close,
    toggle,
    clear,
    handleClick,
    handleFocus,
    handleClear,
    onInput,
    onItemClick,
    onItemHover,
    onItemKeydown,
    onTriggerKeydown,
    selectSearchResult,
  } = useLhCascader(props)

  const { t } = useLhLocale()
  const rootRef = useRef<HTMLDivElement | null>(null)
  const dropdownRef = useRef<HTMLDivElement | null>(null)
  const { zIndex } = useLhZIndex()

  const { popperStyle } = useLhPopper({
    triggerRef: rootRef,
    popperRef: dropdownRef,
    visible: isOpen,
    placement: props.placement ?? 'bottom-start',
    gap: 4,
    // 面板 teleport 到 body 后失去原容器宽度约束，需显式跟齐触发器宽度
    matchTriggerWidth: true,
  })

  useLhClickOutside(() => [rootRef.current, dropdownRef.current], close)

  const { mounted, phase } = useTransition(isOpen, PANEL_TRANSITION_DURATION)

  useImperativeHandle(
    ref,
    () => ({ open, close, toggle, clear, isOpen }),
    [open, close, toggle, clear, isOpen],
  )

  const dropdown = mounted ? (
    <div
      ref={dropdownRef}
      id={panelId}
      className={`lh-cascader-panel-${phase}`}
      style={{ ...popperStyle, zIndex }}
      role="dialog"
      aria-modal={false}
      aria-label={t('cascader.panelLabel', '请选择级联选项')}
      // 面板经 createPortal 挂到 body，但 React 合成事件按组件树冒泡：
      // 点击面板项会冒泡到根 div 的 onClick={handleClick} 而重开面板，
      // 在此截断合成冒泡（原生冒泡不受影响，useLhClickOutside 仍正常判定）
      onClick={(e) => e.stopPropagation()}
    >
      <div ref={panelRef} className="lh-cascader-panel">
        {props.filterable && filterKeyword ? (
          /* 搜索结果分支（plus 的 v-if="filterable && filterKeyword"） */
          <div className="lh-cascader-panel__search">
            {searchResults.map((result) => (
              <div
                key={result.path.join('-')}
                className={[
                  'lh-cascader-panel__search-item',
                  isSelected(result.path) && 'lh-cascader-panel__search-item--active',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => selectSearchResult(result)}
              >
                {result.pathLabels.map((label, i) => (
                  <span key={`${label}-${i}`}>
                    {label}
                    {i < result.pathLabels.length - 1 ? <span>{separator}</span> : null}
                  </span>
                ))}
              </div>
            ))}
            {!searchResults.length ? (
              <div className="lh-cascader-panel__empty">
                {t('cascader.noMatch', '无匹配数据')}
              </div>
            ) : null}
          </div>
        ) : (
          /* 级联面板列 */
          panels.map((panel, pIndex) => (
            <div
              key={pIndex}
              className="lh-cascader-panel__column"
              role="listbox"
              aria-label={columnLabel(pIndex)}
              {...getColumnAria(pIndex + 1)}
            >
              <div className="lh-cascader-panel__column-header">{panel.title}</div>
              <div className="lh-cascader-panel__column-body">
                {panel.items.map((item, index) => {
                  const active = isPanelActive(pIndex, item.value)
                  const aria = getItemAria({
                    selected: active,
                    expanded: item.isExpanded,
                    disabled: item.isDisabled,
                    hasChildren: item.hasChildren,
                  })
                  return (
                    <div
                      key={item.value}
                      className={[
                        'lh-cascader-panel__item',
                        active && 'lh-cascader-panel__item--active',
                        item.isDisabled && 'lh-cascader-panel__item--disabled',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      role="option"
                      tabIndex={item.isDisabled ? -1 : itemTabIndex(pIndex, index)}
                      aria-selected={active ? 'true' : 'false'}
                      aria-disabled={item.isDisabled ? 'true' : undefined}
                      onMouseEnter={() => onItemHover(pIndex, item)}
                      onClick={() => onItemClick(pIndex, item)}
                      onKeyDown={(e) => onItemKeydown(e, pIndex, index)}
                      {...aria}
                    >
                      <span className="lh-cascader-panel__item-label">{item.label}</span>
                      {item.isExpanded ? (
                        <LhIcon name="arrow-right" size="small" />
                      ) : item.hasChildren ? (
                        <LhIcon name="arrow-down" size="small" />
                      ) : null}
                    </div>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  ) : null

  return (
    <div
      ref={rootRef}
      className={[
        'lh-cascader',
        `lh-cascader--${size}`,
        isOpen && 'lh-cascader--visible',
        disabled && 'lh-cascader--disabled',
        props.filterable && 'lh-cascader--filterable',
        props.multiple && 'lh-cascader--multiple',
      ]
        .filter(Boolean)
        .join(' ')}
      style={sxToStyle(sx ?? {})}
      aria-invalid={ariaInvalid}
      onClick={handleClick}
    >
      {/* 已选标签（多选） */}
      {showTags ? (
        <div className="lh-cascader__tags">
          {visibleTags.map((tag, idx) => (
            <div key={idx} className="lh-cascader__tag">
              {tag}
            </div>
          ))}
          {props.collapseTags && multiSelected.length > visibleTags.length ? (
            <span className="lh-cascader__tag-more">
              +{multiSelected.length - visibleTags.length}
            </span>
          ) : null}
        </div>
      ) : null}

      {/* 输入框 */}
      <div className="lh-cascader__input">
        <input
          ref={inputRef}
          value={displayValue}
          placeholder={displayPlaceholder}
          disabled={disabled}
          readOnly={readonly || !props.filterable}
          tabIndex={disabled ? -1 : 0}
          role="combobox"
          // aria-expanded / aria-controls 消费 core 的 cascader 触发器属性包；
          // haspopup 覆写为 dialog：面板 role=dialog（多列复合 listbox），与 plus 模板一致
          {...triggerAria}
          aria-haspopup="dialog"
          aria-label={ariaLabel}
          className="lh-cascader__input-inner"
          onChange={onInput}
          onFocus={handleFocus}
          onKeyDown={onTriggerKeydown}
        />
      </div>

      {/* 清除按钮 */}
      {showClear ? (
        <button
          type="button"
          className="lh-cascader__clear"
          aria-label={t('select.clear', '清空')}
          onClick={handleClear}
        >
          ×
        </button>
      ) : null}

      {/* 箭头图标 */}
      <LhIcon name="arrow-down" size="small" />

      {typeof document !== 'undefined' ? createPortal(dropdown, document.body) : null}
    </div>
  )
})

LhCascader.displayName = 'LhCascader'
