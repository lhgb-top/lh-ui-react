/**
 * Docusaurus 主题别名类型占位
 *
 * @theme/* 别名由 Docusaurus 构建期 createThemeAliases 解析到 theme-classic
 * （见 src/theme/NavbarItem/ComponentTypes.ts 头注释），tsc 不可见，故在此声明占位；
 * 真实类型由 Docusaurus 构建链提供。
 */
declare module '@theme/NavbarItem/*' {
  import type { ComponentType } from 'react'
  const Component: ComponentType<Record<string, unknown>>
  export default Component
}
