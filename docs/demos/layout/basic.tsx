import {
  LhLayout,
  LhLayoutHeader,
  LhLayoutAside,
  LhLayoutMain,
  LhLayoutFooter,
  useLhLocale,
} from '@lh-ui/react'

export default function LayoutBasic() {
  const { t } = useLhLocale()

  return (
    <div className="demo-column">
      {/* 上中下：direction 显式垂直 */}
      <LhLayout direction="vertical" sx={{ h: 220 }}>
        <LhLayoutHeader>{t('docs.layout.header')}</LhLayoutHeader>
        <LhLayoutMain>{t('docs.layout.main')}</LhLayoutMain>
        <LhLayoutFooter>{t('docs.layout.footer')}</LhLayoutFooter>
      </LhLayout>
      {/* direction 显式控制：默认水平并排 / 垂直堆叠 */}
      <LhLayout direction="horizontal" sx={{ h: 64 }}>
        <LhLayoutMain>{t('docs.layout.horizontal')}</LhLayoutMain>
        <LhLayoutMain>{t('docs.layout.horizontal')}</LhLayoutMain>
      </LhLayout>
      <LhLayout direction="vertical" sx={{ h: 96 }}>
        <LhLayoutMain>{t('docs.layout.vertical')}</LhLayoutMain>
        <LhLayoutMain>{t('docs.layout.vertical')}</LhLayoutMain>
      </LhLayout>
      {/* 带侧栏：内层 Layout 含 Aside，自动切换为垂直方向（页头在上，侧栏与内容并排） */}
      <LhLayout direction="vertical" sx={{ h: 220 }}>
        <LhLayoutHeader>{t('docs.layout.header')}</LhLayoutHeader>
        <LhLayout sx={{ flex: '1' }}>
          <LhLayoutAside width={140} ariaLabel={t('docs.layout.asideLabel')}>
            {t('docs.layout.aside')}
          </LhLayoutAside>
          <LhLayoutMain>{t('docs.layout.main')}</LhLayoutMain>
        </LhLayout>
      </LhLayout>
    </div>
  )
}
