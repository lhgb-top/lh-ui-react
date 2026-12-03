import { useState } from 'react'
import { LhTabbar } from '@lh-ui/react'
import type { LhTabbarItem } from '@lh-ui/react'

const ITEMS: LhTabbarItem[] = [
  { text: '首页', icon: 'search', activeIcon: 'star' },
  { text: '分类', dot: true },
  { text: '购物车', badge: 120 },
  { text: '我的', badge: 3 },
]

/**
 * Tabbar demo：受控激活项 / 圆点与角标 / 非固定形态。
 */
export default function TabbarBasic() {
  const [index, setIndex] = useState(0)

  return (
    <div className="demo-col" style={{ gap: 12, maxWidth: 520 }}>
      <p>当前激活下标：{index}</p>
      <LhTabbar items={ITEMS} modelValue={index} onSelect={setIndex} onUpdate:modelValue={setIndex} />
      <LhTabbar items={ITEMS.slice(0, 2)} fixed={false} modelValue={index} onSelect={setIndex} />
    </div>
  )
}
