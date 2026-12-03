import { useState } from 'react'
import {
  Table,
  Input,
  Button,
  Space,
  Card,
  Typography,
  Tooltip,
  Popconfirm,
  Segmented,
} from 'antd'
import type { TableColumnsType } from 'antd'
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import { Main } from '@/components/layout/main'
import { AddConfigTotalModal } from './components/add-config-total-modal.tsx'
import { UpdateConfigTotalModal } from './components/update-config-total-modal.tsx'
import {
  useGetConfigTotals,
  useDeleteConfigTotal,
  useUpdateConfigTotal,
  CURRENCY_OPTIONS,
  DEFAULT_CURRENCY,
  formatMoney,
} from './queries'
import type { configTotal, CurrencyCode } from './queries'
import { toast } from 'sonner'
import { useDebounce } from '@/hooks/use-debounce'

const { Title, Text } = Typography


// ─── Component ──────────────────────────────────────────────────────────────

export function ConfigTotal() {
  const [searchInput, setSearchInput] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined)
  const [usageFilter, setUsageFilter] = useState<string | undefined>(undefined)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<configTotal | null>(null);

  const debouncedUid = useDebounce(searchInput, 500)

  const { data, isLoading, isFetching } = useGetConfigTotals({
    page,
    pageSize,
    uid: debouncedUid || undefined,
    status: statusFilter,
    usageType: usageFilter,
  })

  console.log(data)

  const deleteCard = useDeleteConfigTotal()
  const updateConfigTotal = useUpdateConfigTotal()

  // Đổi nhanh đơn vị tiền tệ ngay trên bảng (chỉ gửi currency, giữ nguyên result/total)
  const handleChangeCurrency = (record: configTotal, currency: CurrencyCode) => {
    updateConfigTotal.mutate(
      { id: record.id, data: { currency } },
      {
        onSuccess: () =>
          toast.success(`Đã đổi đơn vị hiển thị sang ${currency === 'USD' ? '$ (USD)' : 'đ (VND)'}`),
        onError: () => toast.error('Đổi đơn vị tiền tệ thất bại'),
      }
    )
  }

  const tableData = data ?? []
  const total = 0


  // ── Columns ─────────────────────────────────────────────────────────────
  const columns: TableColumnsType<configTotal> = [
    {
      title: 'STT',
      key: 'stt',
      width: 60,
      align: 'center',
      render: (_: unknown, __: configTotal, index: number) => (page - 1) * pageSize + index + 1,
    },
    {
      title: 'Tổng kết quả',
      dataIndex: 'result',
      key: 'result',
      width: 150,
      fixed: 'right',
      align: 'center',
      render: (val: string) => <Text strong style={{ fontFamily: 'monospace' }}>{val}</Text>,
    },
    {
      title: 'Tổng tiền',
      dataIndex: 'total',
      key: 'total',
      align: 'center',
      width: 150,
      render: (val: number, record: configTotal) => (
        <Text strong>{formatMoney(val, record.currency ?? DEFAULT_CURRENCY)}</Text>
      ),
    },
    {
      title: 'Đơn vị tiền tệ',
      dataIndex: 'currency',
      key: 'currency',
      align: 'center',
      width: 190,
      render: (val: CurrencyCode | undefined, record: configTotal) => (
        <Tooltip title='Bấm để đổi đơn vị hiển thị'>
          <Segmented<CurrencyCode>
            options={CURRENCY_OPTIONS}
            value={val ?? DEFAULT_CURRENCY}
            disabled={updateConfigTotal.isPending}
            onChange={(currency) => handleChangeCurrency(record, currency)}
          />
        </Tooltip>
      ),
    },
    {
      title: 'Hành động',
      key: 'actions',
      align: 'center',
      width: 110,
      render: (_: unknown, record: configTotal) => (
        <Space size={4}>
          <Tooltip title='Chỉnh sửa'>
            <Button
              type='link'
              size='small'
              icon={<EditOutlined />}
              style={{ color: '#2563eb', padding: '0 4px' }}
              onClick={() => {
                setEditingRecord(record); // Lưu dữ liệu dòng này vào state
                setIsUpdateModalOpen(true); // Mở modal
              }}
            />
          </Tooltip>
          {/*<Popconfirm*/}
          {/*  title='Xóa thẻ này?'*/}
          {/*  description='Hành động này không thể hoàn tác.'*/}
          {/*  okText='Xóa'*/}
          {/*  cancelText='Hủy'*/}
          {/*  okButtonProps={{ danger: true, loading: deleteCard.isPending }}*/}
          {/*  onConfirm={() => deleteCard.mutate(record.id)}*/}
          {/*>*/}
          {/*  <Tooltip title='Xóa'>*/}
          {/*    <Button*/}
          {/*      type='link'*/}
          {/*      size='small'*/}
          {/*      danger*/}
          {/*      icon={<DeleteOutlined />}*/}
          {/*      style={{ padding: '0 4px' }}*/}
          {/*    />*/}
          {/*  </Tooltip>*/}
          {/*</Popconfirm>*/}
        </Space>
      ),
    },
  ]

  return (
    <>
      {/*<Header fixed>*/}
      {/*  <Search className='me-auto' />*/}
      {/*  <ThemeSwitch />*/}
      {/*  <ProfileDropdown />*/}
      {/*</Header>*/}

      <Main fluid className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {/* Page Header */}
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <Title level={3} style={{ margin: 0, fontWeight: 600 }}>
          </Title>
          {/*<Button*/}
          {/*  type='primary'*/}
          {/*  size='large'*/}
          {/*  icon={<PlusOutlined />}*/}
          {/*  style={{ fontWeight: 600 }}*/}
          {/*  onClick={() => setIsAddModalOpen(true)}*/}
          {/*>*/}
          {/*  <span className='hidden sm:inline'>Thêm mới</span>*/}
          {/*  <span className='sm:hidden'>Thêm</span>*/}
          {/*</Button>*/}
        </div>

        {/* Table */}
        <Card
          size='small'
          style={{ borderRadius: 6, overflow: 'hidden' }}
          styles={{ body: { padding: 0 } }}
        >
          <Table<configTotal>
            dataSource={tableData}
            columns={columns}
            rowKey='id'
            size='middle'
            loading={isLoading || isFetching}
            pagination={{
              current: page,
              pageSize: pageSize,
              total: total,
              showSizeChanger: true,
              onChange: (p, s) => {
                setPage(p)
                setPageSize(s)
              },
              showTotal: (t, range) => `${range[0]}-${range[1]} / ${t} bản ghi`,
              pageSizeOptions: ['10', '20', '50'],
              responsive: true,
            }}
            scroll={{ x: 'max-content' }}
            locale={{ emptyText: 'Không tìm bản ghi nào' }}
          />
        </Card>
      </Main>

      <AddConfigTotalModal
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        onSuccess={() => setIsAddModalOpen(false)}
      />
      <UpdateConfigTotalModal
          open={isUpdateModalOpen}
          data={editingRecord}
          onCancel={() => {
            setIsUpdateModalOpen(false);
            setEditingRecord(null);
          }}
          onSuccess={() => {
            setIsUpdateModalOpen(false);
            setEditingRecord(null);
          }}
      />
    </>
  )
}
