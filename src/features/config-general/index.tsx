import { Alert, Card, Segmented, Skeleton, Typography } from 'antd'
import { Link } from '@tanstack/react-router'
import { toast } from 'sonner'
import { Main } from '@/components/layout/main'
import {
  useGetConfigTotals,
  useUpdateConfigTotal,
  CURRENCY_OPTIONS,
  DEFAULT_CURRENCY,
  formatMoney,
} from '@/features/config-result-total/queries'
import type {
  configTotal,
  CurrencyCode,
} from '@/features/config-result-total/queries'

const { Title, Text } = Typography

// Số mẫu để người dùng xem trước cách hiển thị
const PREVIEW_AMOUNT = 1000000

export function ConfigGeneral() {
  const { data, isLoading } = useGetConfigTotals()
  const updateConfigTotal = useUpdateConfigTotal()

  const configs = data ?? []

  // Đơn vị tiền tệ được lưu trên bản ghi "Cấu hình theo tổng tiền",
  // nên chỉ gửi { currency } để giữ nguyên result/total.
  const handleChangeCurrency = (record: configTotal, currency: CurrencyCode) => {
    updateConfigTotal.mutate(
      { id: record.id, data: { currency } },
      {
        onSuccess: () =>
          toast.success(
            `Đã đổi đơn vị hiển thị sang ${currency === 'USD' ? '$ (USD)' : 'đ (VND)'}`
          ),
        onError: () => toast.error('Đổi đơn vị tiền tệ thất bại'),
      }
    )
  }

  return (
    <Main fluid className='flex flex-1 flex-col gap-4 sm:gap-6'>
      <Title level={3} style={{ margin: 0, fontWeight: 600 }}>
        Cấu hình chung
      </Title>

      <Card
        title='Đơn vị tiền tệ hiển thị'
        style={{ borderRadius: 6, maxWidth: 720 }}
      >
        <div className='flex flex-col gap-4'>
          <Text type='secondary'>
            Chọn ký hiệu tiền tệ dùng khi hiển thị số tiền: đ (VND) hoặc $ (USD).
          </Text>

          {isLoading ? (
            <Skeleton active paragraph={{ rows: 1 }} title={false} />
          ) : configs.length === 0 ? (
            <Alert
              type='info'
              showIcon
              message='Chưa có cấu hình tổng tiền'
              description={
                <span>
                  Đơn vị tiền tệ được lưu cùng cấu hình tổng tiền. Hiện đang dùng
                  mặc định là đ (VND). Xem tại{' '}
                  <Link to='/config-total' className='underline'>
                    Cấu hình theo tổng tiền
                  </Link>
                  .
                </span>
              }
            />
          ) : (
            configs.map((record) => {
              const currency = record.currency ?? DEFAULT_CURRENCY

              return (
                <div
                  key={record.id}
                  className='flex flex-wrap items-center justify-between gap-3'
                >
                  <div className='flex flex-col'>
                    {configs.length > 1 && (
                      <Text strong>Cấu hình #{record.id}</Text>
                    )}
                    <Text type='secondary'>
                      Ví dụ: {formatMoney(PREVIEW_AMOUNT, currency)}
                    </Text>
                  </div>

                  <Segmented<CurrencyCode>
                    size='large'
                    options={CURRENCY_OPTIONS}
                    value={currency}
                    disabled={updateConfigTotal.isPending}
                    onChange={(value) => handleChangeCurrency(record, value)}
                  />
                </div>
              )
            })
          )}
        </div>
      </Card>
    </Main>
  )
}
