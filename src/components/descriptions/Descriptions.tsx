/**
 * Descriptions 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 descriptions/index.vue 模板一一对应：
 * - 根元素 div.lh-descriptions（border 时追加 lh-descriptions--border），sx 落根元素
 * - 标题 div.lh-descriptions__header（title 缺省不渲染）
 * - 每行一个 dl.lh-descriptions__row（display: flex 与 plus 模板一致）
 * - 条目渲染为语义对 dt.lh-descriptions__label + dd.lh-descriptions__content，
 *   label 与内容各占单元格宽度的一半（flex-basis 百分比由 use-descriptions 计算）
 * - 末行不足时渲染 div.lh-descriptions__filler 占位补满整行（aria-hidden，纯装饰）
 *
 * 条目收集：children 中的 LhDescriptionsItem 只作描述符（自身渲染 null），
 * 行布局必须整行计算，故由本组件统一渲染 dl/dt/dd。
 */
import { Fragment, forwardRef } from 'react'
import { useLhDescriptions } from './use-descriptions'
import type { LhDescriptionsProps } from './types'

export const LhDescriptions = forwardRef<HTMLDivElement, LhDescriptionsProps>((props, ref) => {
  const { title } = props
  const { rows, descriptionsClasses, sxStyle, labelBasis, contentBasis } = useLhDescriptions(props)

  return (
    <div ref={ref} className={descriptionsClasses.join(' ')} style={sxStyle}>
      {title && <div className="lh-descriptions__header">{title}</div>}
      <div className="lh-descriptions__body">
        {rows.map((row, rowIndex) => (
          <dl key={rowIndex} className="lh-descriptions__row" style={{ display: 'flex' }}>
            {row.cells.map((cell, cellIndex) => (
              <Fragment key={`${rowIndex}-${cellIndex}`}>
                <dt className="lh-descriptions__label" style={{ flex: `0 0 ${labelBasis()}%` }}>
                  {cell.item.label}
                </dt>
                <dd
                  className="lh-descriptions__content"
                  style={{ flex: `0 0 ${contentBasis(cell.span)}%` }}
                >
                  {cell.item.content}
                </dd>
              </Fragment>
            ))}
            {row.filler > 0 && (
              <div
                className="lh-descriptions__filler"
                style={{ flex: `0 0 ${contentBasis(row.filler)}%` }}
                aria-hidden="true"
              />
            )}
          </dl>
        ))}
      </div>
    </div>
  )
})

LhDescriptions.displayName = 'LhDescriptions'
