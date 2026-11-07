/**
 * Transfer 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 transfer 模板一一对应：
 * div.lh-transfer > 左面板 + 操作按钮 + 右面板；
 * 每个面板为 header（全选 + 计数）+ body（搜索框 + role=listbox 列表），
 * 列表项 role=option（APG listbox pattern），双栏均 aria-multiselectable。
 *
 * 半选状态通过 ref 同步到原生 input.indeterminate（CSS 无法表达，与 Checkbox 同手法）。
 */
import { forwardRef, useEffect, useRef } from 'react'
import type { MutableRefObject } from 'react'
import { useLhLocale } from '../../locale'
import { useLhTransfer } from './use-transfer'
import type { LhTransferProps, LhTransferSide } from './types'

export const LhTransfer = forwardRef<HTMLDivElement, LhTransferProps>((props, ref) => {
  const {
    checkedKeys,
    leftItems,
    rightItems,
    filteredLeft,
    filteredRight,
    leftQuery,
    rightQuery,
    leftAllState,
    rightAllState,
    leftCheckedCount,
    rightCheckedCount,
    rootClasses,
    sxStyle,
    panelClass,
    rootRef,
    setLeftQuery,
    setRightQuery,
    toggleItem,
    checkAll,
    move,
    itemTabIndex,
    onItemKeydown,
  } = useLhTransfer(props)

  const { t } = useLhLocale()

  const leftCheckAllRef = useRef<HTMLInputElement | null>(null)
  const rightCheckAllRef = useRef<HTMLInputElement | null>(null)
  useEffect(() => {
    if (leftCheckAllRef.current) leftCheckAllRef.current.indeterminate = leftAllState === 'some'
    if (rightCheckAllRef.current) rightCheckAllRef.current.indeterminate = rightAllState === 'some'
  }, [leftAllState, rightAllState])

  /** 左右面板仅侧别与文案不同，抽成渲染函数避免模板重复（结构同 plus 模板两栏） */
  const renderPanel = (side: LhTransferSide) => {
    const items = side === 'left' ? filteredLeft : filteredRight
    const panelItems = side === 'left' ? leftItems : rightItems
    const query = side === 'left' ? leftQuery : rightQuery
    const onQueryChange = side === 'left' ? setLeftQuery : setRightQuery
    const allState = side === 'left' ? leftAllState : rightAllState
    const title = t(
      side === 'left' ? 'transfer.sourceTitle' : 'transfer.targetTitle',
      side === 'left' ? '列表一' : '列表二',
    )
    return (
      <div className={panelClass(side)}>
        <div className="lh-transfer-panel__header">
          <label className="lh-transfer-panel__check-all">
            <input
              ref={side === 'left' ? leftCheckAllRef : rightCheckAllRef}
              type="checkbox"
              checked={allState === 'all'}
              disabled={props.disabled || undefined}
              onChange={() => checkAll(side)}
            />
            <span>{title}</span>
          </label>
          <span className="lh-transfer-panel__count">
            {panelItems.length} / {props.data.length}
          </span>
        </div>

        <div className="lh-transfer-panel__body">
          <input
            type="text"
            className="lh-transfer-panel__search"
            value={query}
            placeholder={t('transfer.searchPlaceholder', '请输入搜索内容')}
            aria-label={t('transfer.searchPlaceholder', '请输入搜索内容')}
            onChange={(e) => onQueryChange(e.target.value)}
          />
          <ul
            className="lh-transfer-panel__list"
            role="listbox"
            aria-multiselectable="true"
            aria-label={title}
          >
            {items.map((item, index) => (
              <li
                key={item.key}
                className={[
                  'lh-transfer-panel__item',
                  item.disabled && 'lh-transfer-panel__item--disabled',
                ]
                  .filter(Boolean)
                  .join(' ')}
                role="option"
                tabIndex={item.disabled ? -1 : itemTabIndex(side, index)}
                aria-selected={checkedKeys.includes(item.key)}
                aria-disabled={item.disabled || undefined}
                onClick={() => toggleItem(item)}
                onKeyDown={(e) => onItemKeydown(e, side, index)}
              >
                <input
                  type="checkbox"
                  className="lh-transfer-panel__checkbox"
                  checked={checkedKeys.includes(item.key)}
                  disabled={props.disabled || item.disabled || undefined}
                  onClick={(e) => e.stopPropagation()}
                  onChange={() => toggleItem(item)}
                />
                {/* 运行时契约允许 label 缺失（core types）：回退显示 key */}
                <span>{item.label ?? item.key}</span>
              </li>
            ))}
            {items.length === 0 ? (
              <li className="lh-transfer-panel__empty">{t('transfer.empty', '暂无数据')}</li>
            ) : null}
          </ul>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={(node) => {
        rootRef.current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) (ref as MutableRefObject<HTMLDivElement | null>).current = node
      }}
      className={rootClasses}
      style={sxStyle}
    >
      {/* 左面板（源） */}
      {renderPanel('left')}

      {/* 操作按钮 */}
      <div className="lh-transfer__actions">
        <button
          type="button"
          className="lh-transfer__button"
          disabled={leftCheckedCount === 0 || props.disabled || undefined}
          aria-label={t('transfer.moveRight', '移到右侧')}
          onClick={() => move('left-to-right')}
        >
          ›
        </button>
        <button
          type="button"
          className="lh-transfer__button"
          disabled={rightCheckedCount === 0 || props.disabled || undefined}
          aria-label={t('transfer.moveLeft', '移到左侧')}
          onClick={() => move('right-to-left')}
        >
          ‹
        </button>
      </div>

      {/* 右面板（目标） */}
      {renderPanel('right')}
    </div>
  )
})

LhTransfer.displayName = 'LhTransfer'
