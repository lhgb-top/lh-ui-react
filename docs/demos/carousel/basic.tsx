import { useState } from 'react'
import { LhCarousel } from '@lh-ui/react'

const pageStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
} as const

export default function CarouselBasic() {
  const [page, setPage] = useState(0)

  return (
    <div className="demo-col">
      <div className="demo-row" style={{ maxWidth: 420 }}>
        <LhCarousel
          items={[<div style={pageStyle}>水墨</div>, <div style={pageStyle}>丹青</div>, <div style={pageStyle}>工笔</div>]}
          autoplay={3000}
          height={160}
        />
      </div>
      <div className="demo-row" style={{ maxWidth: 420 }}>
        <LhCarousel
          items={[<div style={pageStyle}>页一</div>, <div style={pageStyle}>页二</div>]}
          value={page}
          onChange={setPage}
          loop={false}
          showArrow
          height={140}
        />
      </div>
      <p className="demo-note">非循环受控当前页：{page}（方向键 ←/→ 也可翻页）</p>
    </div>
  )
}
