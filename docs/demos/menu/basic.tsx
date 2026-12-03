import { useState } from 'react'
import { LhMenu, LhMenuItem, LhSubMenu, useLhLocale } from '@lh-ui/react'

export default function MenuBasic() {
  const { t } = useLhLocale()
  const [active, setActive] = useState('gallery')

  return (
    <div className="demo-col">
      {/* 垂直菜单：子菜单内联展开，defaultOpeneds 默认展开「作品管理」 */}
      <LhMenu defaultValue="gallery" defaultOpeneds={['works']} onSelect={setActive}>
        <LhMenuItem index="gallery">{t('docs.menu.galleryHome')}</LhMenuItem>
        <LhSubMenu index="works" title={t('docs.menu.works')}>
          <LhMenuItem index="works-list">{t('docs.menu.worksList')}</LhMenuItem>
          <LhMenuItem index="works-upload">{t('docs.menu.worksUpload')}</LhMenuItem>
          <LhMenuItem index="drafts">{t('docs.menu.drafts')}</LhMenuItem>
        </LhSubMenu>
        <LhMenuItem index="stats">{t('docs.menu.stats')}</LhMenuItem>
        <LhSubMenu index="settings" title={t('docs.menu.settings')}>
          <LhMenuItem index="profile">{t('docs.menu.profile')}</LhMenuItem>
          <LhMenuItem index="preferences">{t('docs.menu.preferences')}</LhMenuItem>
        </LhSubMenu>
        <LhMenuItem index="coming" disabled>
          {t('docs.menu.comingSoon')}
        </LhMenuItem>
      </LhMenu>
      <p>
        {t('docs.common.selected')}
        {active || t('docs.common.none')}
      </p>

      {/* 水平菜单：子菜单悬停 / 点击飞出面板 */}
      <LhMenu mode="horizontal" defaultValue="home">
        <LhMenuItem index="home">{t('docs.common.home')}</LhMenuItem>
        <LhSubMenu index="works-h" title={t('docs.menu.works')}>
          <LhMenuItem index="ink">{t('docs.common.ink')}</LhMenuItem>
          <LhMenuItem index="danqing">{t('docs.common.danqing')}</LhMenuItem>
          <LhMenuItem index="gongbi" disabled>
            {t('docs.common.gongbi')}
          </LhMenuItem>
        </LhSubMenu>
        <LhMenuItem index="about">{t('docs.menu.about')}</LhMenuItem>
      </LhMenu>

      {/* 折叠模式：图标条 + uniqueOpened 手风琴，子菜单悬停飞出 */}
      <LhMenu collapse uniqueOpened defaultValue="works-list" defaultOpeneds={['works']}>
        <LhSubMenu index="works" title={t('docs.menu.works')}>
          <LhMenuItem index="works-list">{t('docs.menu.worksList')}</LhMenuItem>
          <LhMenuItem index="works-upload">{t('docs.menu.worksUpload')}</LhMenuItem>
        </LhSubMenu>
        <LhSubMenu index="settings" title={t('docs.menu.settings')}>
          <LhMenuItem index="profile">{t('docs.menu.profile')}</LhMenuItem>
        </LhSubMenu>
        <LhMenuItem index="stats">{t('docs.menu.stats')}</LhMenuItem>
      </LhMenu>
    </div>
  )
}
