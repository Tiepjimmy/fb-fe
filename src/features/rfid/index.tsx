import { useState } from 'react'
import {
  Table,
  Input,
  Select,
  Button,
  Tag,
  Space,
  Card,
  Typography,
  Tooltip,
  Row,
  Col,
  Popconfirm,
} from 'antd'
import type { TableColumnsType } from 'antd'
import {
  SearchOutlined,
  DownloadOutlined,
  EditOutlined,
  DeleteOutlined,
  CreditCardOutlined,
  CheckCircleOutlined,
  TagOutlined,
  CalendarOutlined,
  LockOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { AddRfidModal } from './components/add-rfid-modal'
import { type RfidCard } from './data/schema'
import { useGetCards, useDeleteCard } from './queries'
import { useDebounce } from '@/hooks/use-debounce'

const { Title, Text } = Typography

function getInventoryTag(inventoryStatus: string) {
  const map: Record<string, { color: string; label: string }> = {
    IN_STOCK: { color: 'default', label: 'Trong kho' },
    ISSUED: { color: 'cyan', label: 'Đã cấp phát' },
  }
  const cfg = map[inventoryStatus] ?? { color: 'default', label: inventoryStatus }
  return <Tag color={cfg.color} style={{ fontWeight: 600 }}>{cfg.label}</Tag>
}

function getStatusTag(status: string) {
  const map: Record<string, { color: string; label: string }> = {
    ACTIVE: { color: 'green', label: 'Hoạt động' },
    INACTIVE: { color: 'orange', label: 'Ngừng dùng' },
    BLOCKED: { color: 'red', label: 'Bị khóa' },
    LOST: { color: 'volcano', label: 'Mất thẻ' },
  }
  const cfg = map[status] ?? { color: 'default', label: status }
  return <Tag color={cfg.color} style={{ fontWeight: 600 }}>{cfg.label}</Tag>
}

function getUsageTag(usageType: string) {
  const map: Record<string, { color: string; label: string }> = {
    UNASSIGNED: { color: 'default', label: 'Chưa gán' },
    WALK_IN: { color: 'blue', label: 'Vé lượt' },
    SUBSCRIPTION: { color: 'purple', label: 'Vé tháng' },
  }
  const cfg = map[usageType] ?? { color: 'default', label: usageType }
  return <Tag color={cfg.color} style={{ fontWeight: 600 }}>{cfg.label}</Tag>
}

function getTypeTag(type: string) {
  const map: Record<string, { color: string; label: string }> = {
    NORMAL: { color: 'blue', label: 'Thường' },
    SUBSCRIPTION: { color: 'purple', label: 'Thuê bao' },
  }
  const cfg = map[type] ?? { color: 'default', label: type }
  return <Tag color={cfg.color} style={{ fontWeight: 600 }}>{cfg.label}</Tag>
}

function formatDate(iso?: string) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ─── Component ──────────────────────────────────────────────────────────────

export function Rfid() {
  const [searchInput, setSearchInput] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined)
  const [usageFilter, setUsageFilter] = useState<string | undefined>(undefined)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  const debouncedUid = useDebounce(searchInput, 500)

  const { data, isLoading, isFetching, refetch } = useGetCards({
    page,
    pageSize,
    uid: debouncedUid || undefined,
    status: statusFilter,
    usageType: usageFilter,
  })

  const deleteCard = useDeleteCard()

  const tableData = data?.items ?? []
  const total = data?.total ?? 0

  function handleReset() {
    setSearchInput('')
    setStatusFilter(undefined)
    setUsageFilter(undefined)
    setPage(1)
  }

  function onStatusChange(val: string) {
    setStatusFilter(val === 'all' ? undefined : val)
    setPage(1)
  }

  function onUsageChange(val: string) {
    setUsageFilter(val === 'all' ? undefined : val)
    setPage(1)
  }

  function onSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setSearchInput(e.target.value)
    setPage(1)
  }

  const statsConfig = [
    {
      key: 'total',
      label: 'TỔNG SỐ THẺ',
      value: total,
      icon: <CreditCardOutlined />,
      iconColor: '#2563eb',
      iconBg: '#eff6ff',
    },
    {
      key: 'active',
      label: 'ĐANG HOẠT ĐỘNG',
      value: tableData.filter((r) => r.status === 'ACTIVE').length,
      icon: <CheckCircleOutlined />,
      iconColor: '#16a34a',
      iconBg: '#f0fdf4',
    },
    {
      key: 'walk_in',
      label: 'GÁN VÉ LƯỢT',
      value: tableData.filter((r) => r.usageType === 'WALK_IN').length,
      icon: <TagOutlined />,
      iconColor: '#f59e0b',
      iconBg: '#fff4e5',
    },
    {
      key: 'subscription',
      label: 'GÁN VÉ THÁNG',
      value: tableData.filter((r) => r.usageType === 'SUBSCRIPTION').length,
      icon: <CalendarOutlined />,
      iconColor: '#4d25eb',
      iconBg: '#f8f3ff',
    },
    {
      key: 'blocked',
      label: 'BỊ KHÓA',
      value: tableData.filter((r) => r.status === 'BLOCKED').length,
      icon: <LockOutlined />,
      iconColor: '#475569',
      iconBg: '#ecf1f5',
    },
  ]

  // ── Columns ─────────────────────────────────────────────────────────────
  const columns: TableColumnsType<RfidCard> = [
    {
      title: 'STT',
      key: 'stt',
      width: 60,
      fixed: 'left',
      render: (_: unknown, __: RfidCard, index: number) => (page - 1) * pageSize + index + 1,
    },
    {
      title: 'Mã thẻ',
      dataIndex: 'uid',
      key: 'uid',
      width: 150,
      fixed: 'left',
      render: (val: string) => <Text strong style={{ fontFamily: 'monospace' }}>{val}</Text>,
    },
    {
      title: 'Loại thẻ',
      dataIndex: 'type',
      key: 'type',
      width: 110,
      render: (val: string) => getTypeTag(val),
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAtDisplay',
      key: 'createdAtDisplay',
      width: 160,
      render: (val: string) => <Text style={{ fontSize: 13 }}>{formatDate(val)}</Text>,
    },
    {
      title: 'Cấp phát',
      dataIndex: 'inventoryStatus',
      key: 'inventoryStatus',
      width: 120,
      render: (val: string) => getInventoryTag(val),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (val: string) => getStatusTag(val),
    },
    {
      title: 'Loại sử dụng',
      dataIndex: 'usageType',
      key: 'usageType',
      width: 130,
      render: (val: string) => getUsageTag(val),
    },
    {
      title: 'Thông tin sử dụng',
      dataIndex: 'usageInfoLines',
      key: 'usageInfoLines',
      width: 260,
      render: (val: string[]) => {
        if (!val || val.length === 0)
          return <Text type='secondary'>—</Text>
        return (
          <Text style={{ fontSize: 12, whiteSpace: 'pre-line', lineHeight: '1.7' }}>
            {val.join('\n')}
          </Text>
        )
      },
    },
    {
      title: 'Hành động',
      key: 'actions',
      fixed: 'right',
      width: 110,
      render: (_: unknown, record: RfidCard) => (
        <Space size={4}>
          <Tooltip title='Chỉnh sửa'>
            <Button
              type='link'
              size='small'
              icon={<EditOutlined />}
              style={{ color: '#2563eb', padding: '0 4px' }}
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
      <Header fixed>
        <Search className='me-auto' />
        <ThemeSwitch />
        <ProfileDropdown />
      </Header>

      <Main fluid className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {/* Page Header */}
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <Title level={3} style={{ margin: 0, fontWeight: 600 }}>
            Danh sách thẻ RFID
          </Title>
          <Button
            type='primary'
            size='large'
            icon={<PlusOutlined />}
            style={{ fontWeight: 600 }}
            onClick={() => setIsAddModalOpen(true)}
          >
            <span className='hidden sm:inline'>Thêm thẻ mới</span>
            <span className='sm:hidden'>Thêm</span>
          </Button>
        </div>

        {/* Stats Cards */}
        <div className='grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5'>
          {statsConfig.map((stat) => (
            <Card
              key={stat.key}
              size='small'
              style={{ borderRadius: 6 }}
              styles={{ body: { padding: '14px 18px' } }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 6,
                    backgroundColor: stat.iconBg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 18,
                    color: stat.iconColor,
                    flexShrink: 0,
                  }}
                >
                  {stat.icon}
                </div>
                <div>
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      color: '#64748b',
                      letterSpacing: '0.4px',
                      textTransform: 'uppercase',
                      display: 'block',
                    }}
                  >
                    {stat.label}
                  </Text>
                  <Title level={4} style={{ margin: 0, fontWeight: 700 }}>
                    {isLoading ? '...' : stat.value}
                  </Title>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Filter Bar */}
        <Card size='small' style={{ borderRadius: 6 }}>
          <Row gutter={[12, 12]} align='bottom'>
            {/* Tìm theo mã thẻ */}
            <Col xs={24} sm={12} md={8} lg={6}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <Text style={{ fontSize: 13, fontWeight: 500 }}>Mã thẻ</Text>
                <Input
                  prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
                  placeholder='Tìm mã thẻ (VD: CARD001)'
                  value={searchInput}
                  onChange={onSearchChange}
                  allowClear
                  style={{ height: 36 }}
                />
              </div>
            </Col>

            {/* Trạng thái */}
            <Col xs={12} sm={6} md={5} lg={4}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <Text style={{ fontSize: 13, fontWeight: 500 }}>Trạng thái</Text>
                <Select
                  value={statusFilter ?? 'all'}
                  onChange={onStatusChange}
                  style={{ width: '100%', height: 36 }}
                  options={[
                    { value: 'all', label: 'Tất cả' },
                    { value: 'ACTIVE', label: 'Hoạt động' },
                    { value: 'INACTIVE', label: 'Ngừng dùng' },
                    { value: 'BLOCKED', label: 'Bị khóa' },
                    { value: 'LOST', label: 'Mất thẻ' },
                  ]}
                />
              </div>
            </Col>

            {/* Loại sử dụng */}
            <Col xs={12} sm={6} md={5} lg={4}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <Text style={{ fontSize: 13, fontWeight: 500 }}>Loại sử dụng</Text>
                <Select
                  value={usageFilter ?? 'all'}
                  onChange={onUsageChange}
                  style={{ width: '100%', height: 36 }}
                  options={[
                    { value: 'all', label: 'Tất cả' },
                    { value: 'SUBSCRIPTION', label: 'Vé tháng' },
                    { value: 'WALK_IN', label: 'Vé lượt' },
                    { value: 'UNASSIGNED', label: 'Chưa gán' },
                  ]}
                />
              </div>
            </Col>

            {/* Buttons */}
            <Col xs={24} sm={24} md={6} lg={10}>
              <div className='flex flex-wrap gap-2 sm:justify-end'>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={handleReset}
                  style={{ height: 36 }}
                >
                  Đặt lại
                </Button>
                <Button
                  icon={<DownloadOutlined />}
                  style={{
                    height: 36,
                    backgroundColor: '#006c49',
                    borderColor: '#006c49',
                    color: '#fff',
                    fontWeight: 500,
                  }}
                >
                  Xuất Excel
                </Button>
                <Button
                  icon={<ReloadOutlined spin={isFetching} />}
                  onClick={() => refetch()}
                  style={{ height: 36 }}
                  loading={isFetching}
                >
                  Làm mới
                </Button>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Table */}
        <Card
          size='small'
          style={{ borderRadius: 6, overflow: 'hidden' }}
          styles={{ body: { padding: 0 } }}
        >
          <Table<RfidCard>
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
            locale={{ emptyText: 'Không tìm thấy thẻ nào' }}
          />
        </Card>
      </Main>

      <AddRfidModal
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        onSuccess={() => setIsAddModalOpen(false)}
      />
    </>
  )
}
