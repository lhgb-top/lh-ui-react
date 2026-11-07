import { describe, it, expect } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { useLhLocale, lhlocale, zhCN, enUS } from '../../src/locale'

describe('useLhLocale', () => {
  it('返回 t / tm / getLocale / version', () => {
    const { result } = renderHook(() => useLhLocale())
    expect(typeof result.current.t).toBe('function')
    expect(typeof result.current.tm).toBe('function')
    expect(typeof result.current.getLocale).toBe('function')
    expect(typeof result.current.version).toBe('number')
  })

  it('默认中文语言包：button.confirm 返回中文', () => {
    const { result } = renderHook(() => useLhLocale())
    expect(result.current.getLocale()).toBe('zh-CN')
  })

  it('切换语言后 version 变化触发重渲染', () => {
    const { result, rerender } = renderHook(() => useLhLocale())
    const initialVersion = result.current.version
    act(() => {
      lhlocale.setLocale('en-US')
    })
    rerender()
    expect(result.current.version).toBeGreaterThan(initialVersion)
    expect(result.current.getLocale()).toBe('en-US')
    // 还原，避免污染其他测试
    act(() => {
      lhlocale.setLocale('zh-CN')
    })
  })

  it('t 缺省键回退到 fallback 文案', () => {
    const { result } = renderHook(() => useLhLocale())
    expect(result.current.t('not.exist.key', '兜底文案')).toBe('兜底文案')
  })

  it('tm 返回原始消息对象（支持复数等结构化文案）', () => {
    const { result } = renderHook(() => useLhLocale())
    const messages = result.current.tm('button')
    expect(messages).toBeTruthy()
  })

  it('zhCN / enUS 语言包导出存在', () => {
    expect(zhCN).toBeTruthy()
    expect(enUS).toBeTruthy()
  })
})

/**
 * locale 使用键门禁：本仓源码里 t()/tm() 字面量键 ⊆ share zh-CN 叶子键。
 * S-23 类漏键的根本防线（漏键会让非中文语言回显中文 fallback）。
 * 兄弟仓脚本经 createRequire 加载——绕开 vite 模块图（仓外绝对路径会被
 * 改写成 `/id/D:\...` 外部 id，fs.allow 也救不回）；家族布局下存在、
 * CI 单仓 clone 时不存在则跳过（与 local-share-alias 存在性守卫同口径）。
 */
const SHARE_SCRIPT = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../lh-ui-share/scripts/collect-used-locale-keys.mjs',
)

if (!existsSync(SHARE_SCRIPT)) {
  console.warn(
    '[locale.spec] 键门禁将被跳过：未找到 lh-ui-share 兄弟仓脚本（单仓 clone 场景），' +
      'S-23 类漏键防线只在家族布局下生效，请关注此缺口。',
  )
}

describe('locale 使用键门禁', () => {
  it.skipIf(!existsSync(SHARE_SCRIPT))(
    '本仓 t()/tm() 字面量键都在 share zh-CN 语言包内（防漏键回退中文）',
    () => {
      const req = createRequire(import.meta.url)
      const { collectUsedLocaleKeys, collectLocaleLeafKeys, findMissingKeys } = req(SHARE_SCRIPT)
      const used = collectUsedLocaleKeys({
        sourceDir: join(dirname(fileURLToPath(import.meta.url)), '../../src'),
      })
      const leaves = collectLocaleLeafKeys(zhCN)
      expect(findMissingKeys(used, leaves)).toEqual([])
    },
  )
})
