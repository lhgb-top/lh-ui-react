import { useState } from 'react'
import { LhCollapse, LhCollapseItem, useLhLocale } from '@lh-ui/react'
import type { LhCollapseKey } from '@lh-ui/react'

export default function CollapseBasic() {
  const { t } = useLhLocale()
  // 受控展开键组：常规模式传数组（手风琴模式可传单值）
  const [activeKeys, setActiveKeys] = useState<LhCollapseKey[]>(['a'])

  return (
    <div className="demo-col">
      <LhCollapse>
        <LhCollapseItem name="basic-a" title={t('docs.collapse.basicTitle1')}>
          {t('docs.collapse.basicContent1')}
        </LhCollapseItem>
        <LhCollapseItem name="basic-b" title={t('docs.collapse.basicTitle2')}>
          {t('docs.collapse.basicContent2')}
        </LhCollapseItem>
      </LhCollapse>

      <LhCollapse accordion>
        <LhCollapseItem name="acc-a" title={t('docs.collapse.accordionTitle1')}>
          {t('docs.collapse.accordionContent1')}
        </LhCollapseItem>
        <LhCollapseItem name="acc-b" title={t('docs.collapse.accordionTitle2')}>
          {t('docs.collapse.accordionContent2')}
        </LhCollapseItem>
      </LhCollapse>

      <LhCollapse value={activeKeys} onChange={(v) => setActiveKeys(Array.isArray(v) ? v : [v])}>
        <LhCollapseItem name="a" title={t('docs.collapse.panelATitle')}>
          {t('docs.collapse.contentA')}
        </LhCollapseItem>
        <LhCollapseItem name="b" title={t('docs.collapse.panelBTitle')} disabled>
          {t('docs.collapse.contentB')}
        </LhCollapseItem>
        <LhCollapseItem name="c" title={t('docs.collapse.panelCTitle')}>
          {t('docs.collapse.contentC')}
        </LhCollapseItem>
      </LhCollapse>
      <span>
        {t('docs.common.currentValue')}
        {activeKeys.length ? activeKeys.join(', ') : t('docs.common.none')}
      </span>
    </div>
  )
}
