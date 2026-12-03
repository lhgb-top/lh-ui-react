import { useState } from 'react'
import { LhChart, LhSegmented, LhSwitch, useLhLocale } from '@lh-ui/react'
import type { LhChartType, LhSegmentedValue } from '@lh-ui/react'

type DemoMode = 'normal' | 'empty' | 'loading'

export default function ChartBasic() {
  const [type, setType] = useState<LhChartType>('line')
  const [stack, setStack] = useState(false)
  const [round, setRound] = useState(false)
  const [smooth, setSmooth] = useState(false)
  const [mode, setMode] = useState<DemoMode>('normal')
  const { t } = useLhLocale()

  // 数据对象随文案语言变化重建是符合预期的（engineOptions / data 均进依赖）
  const labels = [
    t('docs.chart.mon'),
    t('docs.chart.tue'),
    t('docs.chart.wed'),
    t('docs.chart.thu'),
    t('docs.chart.fri'),
  ]
  const data = {
    labels,
    series: [
      { name: t('docs.chart.visits'), data: [120, 200, 150, 80, 170] },
      { name: t('docs.chart.orders'), data: [40, 65, 50, 30, 60] },
    ],
  }

  return (
    <div className="demo-col">
      <div className="demo-row">
        <LhSegmented
          value={type}
          onChange={(val) => setType(val as LhChartType)}
          options={[
            { label: t('docs.chart.line'), value: 'line' },
            { label: t('docs.chart.bar'), value: 'bar' },
            { label: t('docs.chart.area'), value: 'area' },
            { label: t('docs.chart.pie'), value: 'pie' },
            { label: t('docs.chart.donut'), value: 'donut' },
          ]}
        />
      </div>
      <div className="demo-row">
        <LhSegmented
          value={mode as LhSegmentedValue}
          onChange={(val) => setMode(val as DemoMode)}
          options={[
            { label: t('docs.chart.normal'), value: 'normal' },
            { label: t('docs.chart.emptyState'), value: 'empty' },
            { label: t('docs.chart.loadingState'), value: 'loading' },
          ]}
        />
      </div>
      <div className="demo-row">
        <LhSwitch checked={stack} onChange={(val) => setStack(val)} />
        <span>{t('docs.chart.stack')}</span>
        <LhSwitch checked={round} onChange={(val) => setRound(val)} />
        <span>{t('docs.chart.round')}</span>
        <LhSwitch checked={smooth} onChange={(val) => setSmooth(val)} />
        <span>{t('docs.chart.smooth')}</span>
      </div>
      <LhChart
        type={type}
        data={mode === 'empty' ? { labels, series: [] } : data}
        stack={stack}
        round={round}
        smooth={smooth}
        loading={mode === 'loading'}
        height={260}
        ariaLabel={t('docs.chart.ariaLabel')}
      />
    </div>
  )
}
