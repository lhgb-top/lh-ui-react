import { LhVirtualList, useLhLocale } from '@lh-ui/react'

/** 千行演示数据（定高 / 动态 / overscan 三段共用） */
function buildItems(prefix: string): string[] {
  return Array.from({ length: 1000 }, (_, i) => `${prefix} ${i + 1}`)
}

export default function VirtualListBasic() {
  const { t } = useLhLocale()
  const listData = buildItems(t('docs.virtualList.itemPrefix'))
  /** 动态高度节奏：每三行一个高行（56px / 36px，与 plus 的动态 demo 同参） */
  const dynamicSize = (index: number) => (index % 3 === 0 ? 56 : 36)

  /** 定高行内容：行高与 itemHeight 一致（撑满 wrapper 并垂直居中），避免内容溢出叠压 */
  const renderFixedRow = (item: string, index: number) => (
    <div
      style={{
        height: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        padding: '0 12px',
      }}
    >
      {`#${index}`} · {item}
    </div>
  )

  return (
    <div className="demo-col">
      <p>{t('docs.virtualList.fixedTitle')}</p>
      <LhVirtualList data={listData} height={200} itemHeight={40} renderItem={renderFixedRow} />

      <p>{t('docs.virtualList.dynamicTitle')}</p>
      {/* 行内容 height + padding 双设时必须 border-box，保证实际行高与 itemSize 计量一致 */}
      <LhVirtualList
        data={listData}
        height={200}
        itemSize={dynamicSize}
        renderItem={(item, index) => (
          <div
            style={{
              height: `${dynamicSize(index)}px`,
              padding: '10px 12px',
              boxSizing: 'border-box',
            }}
          >
            {`#${index}`} · {item}
          </div>
        )}
      />

      <p>{t('docs.virtualList.overscanTitle')}</p>
      <LhVirtualList
        data={listData}
        height={200}
        itemHeight={40}
        overscan={8}
        renderItem={renderFixedRow}
      />
    </div>
  )
}
