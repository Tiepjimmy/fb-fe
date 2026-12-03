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
} from 'antd'
import type { TableColumnsType } from 'antd'
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { AddSettingModal } from './components/add-setting-modal.tsx'
import { UpdateSettingModal } from './components/update-setting-modal.tsx'
import { SettingConfig} from './data/schema'
import {useGetSettings, useDeleteSetting} from './queries'
import { useDebounce } from '@/hooks/use-debounce'
import { formatMoney } from '@/lib/utils'

const { Title, Text } = Typography


// ─── Component ──────────────────────────────────────────────────────────────

export function Setting() {
  const [searchInput, setSearchInput] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined)
  const [usageFilter, setUsageFilter] = useState<string | undefined>(undefined)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<SettingConfig | null>(null);

  const debouncedUid = useDebounce(searchInput, 500)

  const { data, isLoading, isFetching } = useGetSettings({
    page,
    pageSize,
    uid: debouncedUid || undefined,
    status: statusFilter,
    usageType: usageFilter,
  })

  console.log(data)

  const deleteCard = useDeleteSetting()

  const tableData = data ?? []
  const total = 0


  // ── Columns ─────────────────────────────────────────────────────────────
  const columns: TableColumnsType<SettingConfig> = [
    {
      title: 'STT',
      key: 'stt',
      width: 60,
      align: 'center',
      render: (_: unknown, __: SettingConfig, index: number) => (page - 1) * pageSize + index + 1,
    },
    {
      title: 'Cột hiển thị',
      dataIndex: 'rowIndex',
      key: 'rowIndex',
      width: 150,
      fixed: 'right',
      align: 'center',
      render: (val: string) => <Text strong style={{ fontFamily: 'monospace' }}>{val}</Text>,
    },
    {
      title: 'Số lượt click',
      dataIndex: 'clickValue',
      key: 'clickValue',
      align: 'center',
      width: 110,
    },
    {
      title: 'Số tiền trên mỗi click',
      dataIndex: 'pricePerClick',
      key: 'pricePerClick',
      align: 'center',
      width: 160,
      render: (val: string) => <Text strong style={{ fontFamily: 'monospace' }}>{formatMoney(val)}</Text>,
    },
    {
      title: 'Hành động',
      key: 'actions',
      align: 'center',
      width: 110,
      render: (_: unknown, record: SettingConfig) => (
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
          <Popconfirm
            title='Xóa thẻ này?'
            description='Hành động này không thể hoàn tác.'
            okText='Xóa'
            cancelText='Hủy'
            okButtonProps={{ danger: true, loading: deleteCard.isPending }}
            onConfirm={() => deleteCard.mutate(record.id)}
          >
            <Tooltip title='Xóa'>
              <Button
                type='link'
                size='small'
                danger
                icon={<DeleteOutlined />}
                style={{ padding: '0 4px' }}
              />
            </Tooltip>
          </Popconfirm>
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
            {/*Danh sách thẻ RFID*/}
          </Title>
          <Button
            type='primary'
            size='large'
            icon={<PlusOutlined />}
            style={{ fontWeight: 600 }}
            onClick={() => setIsAddModalOpen(true)}
          >
            <span className='hidden sm:inline'>Thêm mới</span>
            <span className='sm:hidden'>Thêm</span>
          </Button>
        </div>

        {/* Table */}
        <Card
          size='small'
          style={{ borderRadius: 6, overflow: 'hidden' }}
          styles={{ body: { padding: 0 } }}
        >
          <Table<SettingConfig>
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

      <AddSettingModal
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        onSuccess={() => setIsAddModalOpen(false)}
      />
      <UpdateSettingModal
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
