/**
 * Tree 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 tree/index.vue 一一对应：
 * div.lh-tree[role=tree] > div.lh-tree-node*[role=treeitem] 列表（拍平渲染）+ 空态。
 * 节点内部依次为展开箭头（叶子为占位符）、勾选框（showCheckbox 时）、标签。
 * 层级缩进用 paddingInlineStart 内联样式（level * 18 + 8px，与 plus 同参）。
 */
import { forwardRef } from 'react'
import type { MutableRefObject } from 'react'
import { useLhTree } from './use-tree'
import type { LhTreeFlatItem } from './use-tree'
import type { LhTreeProps } from './types'

export const LhTree = forwardRef<HTMLDivElement, LhTreeProps>((props, ref) => {
  const { showCheckbox = false, disabled = false, renderNode, renderEmpty } = props
  const {
    treeRef,
    flatNodes,
    tabbableKey,
    treeClasses,
    treeStyle,
    nodeClasses,
    emptyText,
    toggleExpand,
    toggleCheck,
    handleNodeClick,
    handleKeydown,
  } = useLhTree(props)

  return (
    <div
      ref={(node) => {
        treeRef.current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) (ref as MutableRefObject<HTMLDivElement | null>).current = node
      }}
      className={treeClasses.join(' ')}
      style={treeStyle}
      role="tree"
      aria-multiselectable={showCheckbox || undefined}
      onKeyDown={handleKeydown}
    >
      {flatNodes.map((item) => (
        <TreeNode
          key={item.key}
          item={item}
          disabled={disabled}
          showCheckbox={showCheckbox}
          tabbable={item.key === tabbableKey}
          classes={nodeClasses(item)}
          renderNode={renderNode}
          onArrowClick={toggleExpand}
          onCheckboxClick={toggleCheck}
          onNodeClick={handleNodeClick}
        />
      ))}

      {flatNodes.length === 0 && (
        <div className="lh-tree__empty">{renderEmpty ? renderEmpty() : emptyText}</div>
      )}
    </div>
  )
})

/** 单节点行（结构与 plus 模板的 v-for 分支一致） */
interface TreeNodeProps {
  item: LhTreeFlatItem
  disabled: boolean
  showCheckbox: boolean
  tabbable: boolean
  classes: string[]
  renderNode?: LhTreeProps['renderNode']
  onArrowClick: (key: string) => void
  onCheckboxClick: (key: string) => void
  onNodeClick: (item: LhTreeFlatItem) => void
}

function TreeNode({
  item,
  disabled,
  showCheckbox,
  tabbable,
  classes,
  renderNode,
  onArrowClick,
  onCheckboxClick,
  onNodeClick,
}: TreeNodeProps) {
  const { node, key, level, isLeaf, checkState } = item
  const itemDisabled = disabled || !!node.disabled

  return (
    <div
      className={classes.join(' ')}
      style={{ paddingInlineStart: `${level * 18 + 8}px` }}
      role="treeitem"
      aria-level={level + 1}
      aria-expanded={isLeaf ? undefined : item.expanded}
      aria-selected={item.selected}
      aria-disabled={node.disabled || undefined}
      tabIndex={itemDisabled ? -1 : tabbable ? 0 : -1}
      data-tree-key={key}
      onClick={() => onNodeClick(item)}
    >
      {/* 展开箭头（懒加载中显示 loading 态）；叶子节点渲染等宽占位符保持缩进对齐 */}
      {!isLeaf ? (
        <span
          className={[
            'lh-tree-node__arrow',
            item.expanded ? 'lh-tree-node__arrow--expanded' : '',
            item.loading ? 'lh-tree-node__arrow--loading' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-hidden="true"
          onClick={(event) => {
            event.stopPropagation()
            onArrowClick(key)
          }}
        >
          ▸
        </span>
      ) : (
        <span className="lh-tree-node__placeholder" aria-hidden="true" />
      )}

      {/* 勾选框：半选为 aria-checked="mixed"（与 plus 一致） */}
      {showCheckbox && (
        <span
          className={`lh-tree-node__checkbox lh-tree-node__checkbox--${checkState}`}
          role="checkbox"
          aria-checked={
            checkState === 'checked'
              ? 'true'
              : checkState === 'indeterminate'
                ? 'mixed'
                : 'false'
          }
          aria-disabled={node.disabled || undefined}
          aria-label="选择节点"
          onClick={(event) => {
            event.stopPropagation()
            onCheckboxClick(key)
          }}
        />
      )}

      {/* 标签：renderNode 作用域渲染函数优先（对应 plus 的 #node 插槽），null 回退默认 */}
      {renderNode ? (
        renderNode({
          node,
          level,
          expanded: item.expanded,
          selected: item.selected,
        }) ?? <span className="lh-tree-node__label">{node.label}</span>
      ) : (
        <span className="lh-tree-node__label">{node.label}</span>
      )}
    </div>
  )
}

LhTree.displayName = 'LhTree'
