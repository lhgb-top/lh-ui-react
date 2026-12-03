import { LhCircleProgress } from '@lh-ui/react'

/**
 * CircleProgress demo：默认 / 渐变 / 逆时针 / 起始角 / 自定义文案与尺寸。
 */
export default function CircleProgressBasic() {
  return (
    <div className="demo-row" style={{ gap: 28, alignItems: 'center', flexWrap: 'wrap' }}>
      <LhCircleProgress modelValue={70} />
      <LhCircleProgress modelValue={100} color="#E4007E" />
      <LhCircleProgress modelValue={60} color={['#2B4C7C', '#E4007E']} size={80} />
      <LhCircleProgress modelValue={50} size={80} clockwise={false} startAngle={90} />
      <LhCircleProgress
        modelValue={88}
        size={80}
        strokeWidth={10}
        linecap="square"
        format={(v) => `${v} 分`}
      />
      <LhCircleProgress modelValue={40} showText={false} size={80} />
    </div>
  )
}
