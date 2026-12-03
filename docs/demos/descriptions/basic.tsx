import { LhDescriptions, LhDescriptionsItem, useLhLocale } from '@lh-ui/react'

export default function DescriptionsBasic() {
  const { t } = useLhLocale()

  return (
    <div className="demo-col">
      {/* 默认三列：满行自动换行，span 跨列，末行由 filler 补位 */}
      <LhDescriptions title={t('docs.descriptions.basicTitle')}>
        <LhDescriptionsItem label={t('docs.descriptions.work')}>
          {t('docs.descriptions.workValue')}
        </LhDescriptionsItem>
        <LhDescriptionsItem label={t('docs.descriptions.artist')}>
          {t('docs.descriptions.artistValue')}
        </LhDescriptionsItem>
        <LhDescriptionsItem label={t('docs.descriptions.year')}>
          {t('docs.descriptions.yearValue')}
        </LhDescriptionsItem>
        <LhDescriptionsItem label={t('docs.descriptions.style')}>
          {t('docs.descriptions.styleValue')}
        </LhDescriptionsItem>
        <LhDescriptionsItem label={t('docs.descriptions.note')} span={2}>
          {t('docs.descriptions.noteValue')}
        </LhDescriptionsItem>
      </LhDescriptions>

      {/* 带边框的表格布局 + 两列 */}
      <LhDescriptions title={t('docs.descriptions.borderedTitle')} border column={2}>
        <LhDescriptionsItem label={t('docs.descriptions.work')}>
          {t('docs.descriptions.workValue')}
        </LhDescriptionsItem>
        <LhDescriptionsItem label={t('docs.descriptions.artist')}>
          {t('docs.descriptions.artistValue')}
        </LhDescriptionsItem>
        <LhDescriptionsItem label={t('docs.descriptions.note')} span={2}>
          {t('docs.descriptions.noteValue')}
        </LhDescriptionsItem>
      </LhDescriptions>
    </div>
  )
}
