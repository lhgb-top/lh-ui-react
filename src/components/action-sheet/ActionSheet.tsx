/**
 * ActionSheet 组件（薄渲染层）
 *
 * 渲染规则与各端 action-sheet 契约一一对应：
 * 遮罩（lh-action-sheet__overlay，复用 dialog 遮罩令牌）+ 面板
 * div.lh-action-sheet[role=dialog]（fixed 底部卡片，--visible 控制
 * 滑入滑出）> __header（标题）> __group* > __item（按钮）
 *   > __name + __subname；末尾 __cancel 取消按钮。
 * 整体 createPortal 到 body（同 dialog 的弹层栈口径），
 * 根节点常驻、显隐由 --visible 修饰驱动（share SCSS 的 transform 过渡）。
 */
import { createPortal } from 'react-dom'
import { useLhActionSheet } from './use-action-sheet'
import type { LhActionSheetProps } from './types'

export function LhActionSheet(props: LhActionSheetProps) {
  const {
    visible,
    groups,
    rootClasses,
    sxStyle,
    ariaLabel,
    cancelLabel,
    showCancel,
    handleMaskClick,
    handleItemClick,
    handleCancelClick,
  } = useLhActionSheet(props)

  if (typeof document === 'undefined') return null

  return createPortal(
    <>
      {visible ? (
        <div
          className="lh-action-sheet__overlay"
          // share 样式未画面板遮罩（遮罩归各端 overlay 体系）：复用 dialog 的
          // 遮罩令牌，z-index 取面板令牌（1150）- 1，保证遮罩在面板之下
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'var(--lh-bg-color-overlay, rgba(26, 26, 26, 0.4))',
            zIndex: 'calc(var(--lh-action-sheet-z-index, 1150) - 1)',
          }}
          onClick={handleMaskClick}
        />
      ) : null}
      <div
        className={rootClasses}
        style={sxStyle}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
      >
        {props.title ? <div className="lh-action-sheet__header">{props.title}</div> : null}
        {groups.map((group, groupIndex) => (
          <div className="lh-action-sheet__group" key={groupIndex}>
            {group.map(({ index, item, classNames, enabled }) => (
              <button
                key={index}
                type="button"
                className={classNames}
                disabled={!enabled}
                aria-disabled={!enabled}
                onClick={() => handleItemClick(index, item)}
              >
                <span className="lh-action-sheet__name">{item.name}</span>
                {item.subname ? (
                  <span className="lh-action-sheet__subname">{item.subname}</span>
                ) : null}
              </button>
            ))}
          </div>
        ))}
        {showCancel ? (
          <button
            type="button"
            className="lh-action-sheet__cancel"
            onClick={handleCancelClick}
          >
            {cancelLabel}
          </button>
        ) : null}
      </div>
    </>,
    document.body,
  )
}

LhActionSheet.displayName = 'LhActionSheet'
