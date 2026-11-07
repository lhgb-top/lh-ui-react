/**
 * Anchor 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 anchor/index.vue 模板一一对应：
 * - 语义 <nav aria-label> > ul.lh-anchor__list > li.lh-anchor__item > a.lh-anchor__link
 * - 链接为真实 <a href="#id">（无 JS 也能跳转，点击时增强为平滑滚动）
 * - 当前激活项输出 aria-current="location"，层级缩进与激活类由 core 计算
 */
import { forwardRef } from 'react'
import { useLhAnchor } from './use-anchor'
import type { LhAnchorProps } from './types'

export const LhAnchor = forwardRef<HTMLElement, LhAnchorProps>((props, ref) => {
  const {
    flatItems,
    activeId,
    anchorClasses,
    anchorStyle,
    getLinkClasses,
    handleLinkClick,
    navLabel,
  } = useLhAnchor(props)

  return (
    <nav ref={ref} className={anchorClasses.join(' ')} style={anchorStyle} aria-label={navLabel}>
      <ul className="lh-anchor__list">
        {flatItems.map((item) => (
          <li key={item.id} className="lh-anchor__item">
            <a
              href={`#${item.id}`}
              className={getLinkClasses(item.id, item.level).join(' ')}
              aria-current={activeId === item.id ? 'location' : undefined}
              onClick={(event) => handleLinkClick(event, item.id)}
            >
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
})

LhAnchor.displayName = 'LhAnchor'
