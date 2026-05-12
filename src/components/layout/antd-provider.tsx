import { theme as antdTheme, ConfigProvider } from 'antd'
import viVN from 'antd/locale/vi_VN'
import { useTheme } from '@/context/theme-provider'

type AntdProviderProps = {
  children: React.ReactNode
}

/**
 * AntdProvider — wraps Ant Design's ConfigProvider and syncs with the
 * app's dark/light/system theme (via useTheme → resolvedTheme).
 * Place this once at the layout level so all Ant Design components
 * across the entire app inherit the correct theme automatically.
 */
export function AntdProvider({ children }: AntdProviderProps) {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  return (
    <ConfigProvider
      locale={viVN}
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          fontFamily: 'Inter, sans-serif',
          colorPrimary: '#2563eb',
          borderRadius: 6,
          // Sync card/table background with Tailwind CSS variables
          colorBgContainer: isDark ? '#1c2128' : '#ffffff',
          colorBgElevated: isDark ? '#22272e' : '#ffffff',
          colorBorderSecondary: isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0',
        },
        components: {
          Table: {
            headerBg: isDark ? '#161b22' : '#f8fafc',
            rowHoverBg: isDark ? '#22272e' : '#f8fafc',
            headerColor: isDark ? '#94a3b8' : '#64748b',
            headerSortActiveBg: isDark ? '#1c2128' : '#f1f5f9',
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0',
          },
          Card: {
            paddingLG: 20,
            colorBorderSecondary: isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0',
          },
          Select: {
            optionSelectedBg: isDark ? '#1d3461' : '#eff6ff',
          },
          Input: {
            colorBgContainer: isDark ? '#1c2128' : '#ffffff',
          },
          DatePicker: {
            colorBgContainer: isDark ? '#1c2128' : '#ffffff',
          },
          Button: {
            colorPrimary: '#2563eb',
            colorPrimaryHover: '#1d4ed8',
            colorPrimaryActive: '#1e40af',
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  )
}
