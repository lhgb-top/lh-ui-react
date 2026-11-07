/**
 * TreeSelect 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 tree-select 模板一一对应：
 * div.lh-tree-select > button.lh-tree-select__trigger + 下拉面板[role=listbox]，
 * 面板内渲染本库的 LhTree（对应 plus 的 LhTree 组合；showCheckbox = multiple）。
 *
 * 差异点（已登记到迁移指南）：
 * - 定位改用 useLhPopper（share/core/shared/popper 几何计算 + 溢出翻转）；
 * - teleported 时面板通过 createPortal 挂到 body，显隐由 useTransition 驱动
 *   （类名与 SCSS 的 lh-fade-in-* 过渡类完全一致，vue2 同款淡入淡出）；
 * - 多选勾选态从 value 受控回灌、非叶子节点首次点击只展开不选中（vue2 修正为准，
 *   见 use-tree-select.ts）。
 */
import { forwardRef, useImperativeHandle, useRef } from 'react'
import { createPortal } from 'react-dom'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { LhTree } from '../tree'
import { useLhClickOutside, useLhPopper, useTransition, useLhZIndex } from '../../hooks'
import { useLhTreeSelect } from './use-tree-select'
import type { LhTreeSelectInstance, LhTreeSelectProps } from './types'

/** 与 SCSS 的 lh-fade-in 过渡时长（opacity 0.2s）对齐 */
const PANEL_TRANSITION_DURATION = 200

export const LhTreeSelect = forwardRef<LhTreeSelectInstance, LhTreeSelectProps>((props, ref) => {
  const { disabled = false, teleported = true, sx } = props
  const {
    isOpen,
    expandedKeys,
    selectedKeys,
    checkedKeys,
    displayText,
    placeholderText,
    triggerLabel,
    panelRef,
    triggerRef,
    open,
    close,
    toggle,
    clear,
    onSelectedChange,
    onCheckedChange,
    onExpandedChange,
    handleTriggerKeydown,
  } = useLhTreeSelect(props)

  const rootRef = useRef<HTMLDivElement | null>(null)
  const { zIndex } = useLhZIndex()

  const { popperStyle } = useLhPopper({
    triggerRef,
    popperRef: panelRef,
    visible: isOpen,
    placement: 'bottom-start',
    gap: 4,
  })

  useLhClickOutside(() => [rootRef.current, panelRef.current], close)

  const { mounted, phase } = useTransition(isOpen, PANEL_TRANSITION_DURATION)

  useImperativeHandle(
    ref,
    () => ({ open, close, toggle, clear, isOpen }),
    [open, close, toggle, clear, isOpen],
  )

  const panel = mounted ? (
    <div
      ref={panelRef}
      className={['lh-tree-select__panel', `lh-fade-in-${phase}`].join(' ')}
      style={{ ...popperStyle, zIndex }}
      role="listbox"
      aria-multiselectable={props.multiple || undefined}
    >
      {/* 展开与勾选联动由 core/tree 纯函数承担（经 LhTree 的受控键组接口） */}
      <LhTree
        data={props.data ?? []}
        showCheckbox={props.multiple}
        expandedKeys={expandedKeys}
        selectedKeys={selectedKeys}
        checkedKeys={checkedKeys}
        onExpandedKeysChange={onExpandedChange}
        onSelectedKeysChange={onSelectedChange}
        onCheckedKeysChange={onCheckedChange}
      />
    </div>
  ) : null

  return (
    <div
      ref={rootRef}
      className={[
        'lh-tree-select',
        isOpen && 'lh-tree-select--open',
        disabled && 'lh-tree-select--disabled',
      ]
        .filter(Boolean)
        .join(' ')}
      style={sxToStyle(sx ?? {})}
    >
      <button
        ref={triggerRef}
        type="button"
        className="lh-tree-select__trigger"
        disabled={disabled || undefined}
        aria-expanded={isOpen}
        aria-haspopup="tree"
        aria-label={triggerLabel}
        onClick={toggle}
        onKeyDown={handleTriggerKeydown}
      >
        {displayText ? (
          <span className="lh-tree-select__value">{displayText}</span>
        ) : (
          <span className="lh-tree-select__placeholder">{placeholderText}</span>
        )}
        <span
          className={[
            'lh-tree-select__arrow',
            isOpen && 'lh-tree-select__arrow--open',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-hidden="true"
        >
          ▾
        </span>
      </button>

      {teleported && typeof document !== 'undefined'
        ? createPortal(panel, document.body)
        : panel}
    </div>
  )
})

LhTreeSelect.displayName = 'LhTreeSelect'
