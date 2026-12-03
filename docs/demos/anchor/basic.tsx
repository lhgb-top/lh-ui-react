import { useState } from 'react'
import { LhAnchor, useLhLocale } from '@lh-ui/react'

/** 基础用法：竖向锚点（含子级）+ 横向锚点，目标章节就地在 demo 区内渲染 */
export default function AnchorBasic() {
  const { t } = useLhLocale()
  /** 最近一次激活的锚点 id（空串表示尚未联动） */
  const [activeId, setActiveId] = useState('')

  const verticalItems = [
    { id: 'anchor-basic-sec-1', title: t('docs.anchor.sectionOne') },
    {
      id: 'anchor-basic-sec-2',
      title: t('docs.anchor.sectionTwo'),
      children: [{ id: 'anchor-basic-sec-2-1', title: t('docs.anchor.sectionTwoChild') }],
    },
    { id: 'anchor-basic-sec-3', title: t('docs.anchor.sectionThree') },
  ]

  const horizontalItems = [
    { id: 'anchor-basic-sec-1', title: t('docs.anchor.sectionOne') },
    { id: 'anchor-basic-sec-2', title: t('docs.anchor.sectionTwo') },
    { id: 'anchor-basic-sec-3', title: t('docs.anchor.sectionThree') },
  ]

  return (
    <div className="demo-col">
      <div className="demo-anchor-layout">
        <LhAnchor items={verticalItems} offset={8} onChange={setActiveId} />
        <div className="demo-anchor-sections">
          <section id="anchor-basic-sec-1" className="demo-anchor-section">
            {t('docs.anchor.sectionOne')}
          </section>
          <section id="anchor-basic-sec-2" className="demo-anchor-section">
            {t('docs.anchor.sectionTwo')}
          </section>
          <section id="anchor-basic-sec-2-1" className="demo-anchor-section">
            {t('docs.anchor.sectionTwoChild')}
          </section>
          <section id="anchor-basic-sec-3" className="demo-anchor-section">
            {t('docs.anchor.sectionThree')}
          </section>
        </div>
      </div>
      <p>
        {t('docs.anchor.activeState')}
        {activeId || t('docs.common.none')}
      </p>
      <p>{t('docs.anchor.hint')}</p>
      <LhAnchor items={horizontalItems} direction="horizontal" />
    </div>
  )
}
