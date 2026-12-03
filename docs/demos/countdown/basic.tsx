import { useState } from 'react'
import { LhCountdown, LhButton } from '@lh-ui/react'

export default function CountdownBasic() {
  const [controlled, setControlled] = useState(65_000)

  return (
    <div className="demo-col">
      <div className="demo-row" style={{ gap: 24, flexWrap: 'wrap', alignItems: 'baseline' }}>
        <LhCountdown time={2 * 3600 * 1000} />
        <LhCountdown time={90 * 1000} format="mm:ss" />
        <LhCountdown time={26 * 3600 * 1000 + 1500} format="DD天HH:mm:ss.S" millisecond />
      </div>
      <div className="demo-row" style={{ gap: 16, flexWrap: 'wrap', alignItems: 'baseline' }}>
        <LhCountdown value={controlled} onChange={setControlled} />
        <LhButton size="small" onClick={() => setControlled(Math.max(0, controlled - 1000))}>
          -1s
        </LhButton>
        <span className="demo-note">受控直显：{controlled}ms（组件不自驱动）</span>
      </div>
    </div>
  )
}
