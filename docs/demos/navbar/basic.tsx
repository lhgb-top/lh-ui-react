import { LhNavbar } from '@lh-ui/react'

/**
 * Navbar demo：标准导航 / 固定占位 / 纯标题 / 自定义插槽。
 */
export default function NavbarBasic() {
  return (
    <div className="demo-col" style={{ gap: 12, maxWidth: 520 }}>
      <LhNavbar
        title="标题"
        leftText="返回"
        leftIcon="arrow-left"
        rightText="操作"
        onLeftClick={() => console.log('left')}
        onRightClick={() => console.log('right')}
      />
      <LhNavbar title="fixed 固定顶部" fixed leftIcon="arrow-left" rightIcon="search" />
      <LhNavbar title="无分隔线" bordered={false} leftText="返回" />
      <LhNavbar
        renderLeft={() => <span style={{ color: '#2B4C7C' }}>自定义左</span>}
        renderRight={() => <span style={{ color: '#C45656' }}>自定义右</span>}
      >
        <b>children 标题</b>
      </LhNavbar>
    </div>
  )
}
