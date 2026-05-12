import { Clock, Receipt, TrendingDown, TrendingUp } from 'lucide-react'
import { useState, useCallback } from 'react'
import { useCameraSocket } from './use-camera-socket'
import { useRealmSocket } from './use-realm-socket'

export type LaneData = {
  laneId: string
  ticketId: number | null
  plateNumber: string | null
  imageUrl: string | null
  cardHolder: string | null
  ticketType: string | null
  vehicleType: string | null
  cardId: string | null
  checkinTime: string | null
  status: string | null
  fee: number | null
}

const DEFAULT_LANE_DATA: Omit<LaneData, 'laneId'> = {
  ticketId: null,
  plateNumber: null,
  imageUrl: null,
  cardHolder: null,
  ticketType: null,
  vehicleType: null,
  cardId: null,
  checkinTime: null,
  status: null,
  fee: null,
}

// ─── Main Screen ────────────────────────────────────────────────────────────
export function CheckIn() {
  const [lanes, setLanes] = useState<Record<string, LaneData>>({
    'lane-in-1': { laneId: 'lane-in-1', ...DEFAULT_LANE_DATA },
    'lane-in-2': { laneId: 'lane-in-2', ...DEFAULT_LANE_DATA },
    'lane-out-1': { laneId: 'lane-out-1', ...DEFAULT_LANE_DATA },
    'lane-out-2': { laneId: 'lane-out-2', ...DEFAULT_LANE_DATA },
  })

  const handleUpdateLane = useCallback((laneId: string, updates: Partial<LaneData>) => {
    setLanes(prev => ({
      ...prev,
      [laneId]: { ...prev[laneId], ...updates }
    }))
  }, [])

  // Nhận sự kiện từ RealmGateway để cập nhật Lane khi có Ticket mới
  useRealmSocket({
    onLaneUpdated: useCallback((payload) => {
      // payload: { laneId, ticketId, plateNumber, checkinTime, isSubscriptionValid }
      // Lưu ý: backend gửi laneId dạng số (VD: 1). Ta cần map sang chuỗi nếu cần, hoặc gán ID cứng để test.
      // Ở đây ta giả sử backend gửi laneId tương ứng (vd: 'lane-in-1' hoặc số 1 tương ứng với 'lane-in-1').
      // Để dễ demo, ta map laneId số 1 -> 'lane-in-1', số 2 -> 'lane-out-1'
      const id = String(payload.laneId);
      let laneKey = id === '1' ? 'lane-in-1' : (id === '2' ? 'lane-out-1' : `lane-${id}`)
      
      handleUpdateLane(laneKey, {
        ticketId: payload.ticketId,
        plateNumber: payload.plateNumber,
        checkinTime: payload.checkinTime,
        status: payload.isSubscriptionValid ? 'Vé tháng (Hợp lệ)' : 'Vé lượt (Hợp lệ)',
        ticketType: payload.isSubscriptionValid ? 'Vé tháng' : 'Vé lượt',
        vehicleType: 'CAR', // Default
        imageUrl: payload.imageUrl,
      })
    }, [handleUpdateLane]),
  })

  return (
    <div className='flex h-full min-h-0 flex-col overflow-hidden'>

      {/* ── Stats Sub-header (uses system primary color) ── */}
      <div className='flex shrink-0 flex-wrap items-stretch gap-px border-b border-primary/20 bg-primary'>
        <StatItem label='XE TRONG BÃI'  value='---' />
        <StatItem label='CHỖ TRỐNG'     value='---' />
        <StatItem label='XE VÀO'        value='0'   icon={<TrendingUp  className='h-4 w-4 text-emerald-300' />} />
        <StatItem label='XE RA'         value='0'   icon={<TrendingDown className='h-4 w-4 text-red-300' />} />
        <StatItem label='DOANH THU (₫)' value='0' valueClassName='text-amber-300' icon={<Receipt className='h-4 w-4 text-amber-300' />} />
      </div>

      {/* ── 4-Column Lane Grid (responsive) ── */}
      <div className='grid flex-1 grid-cols-1 gap-2 overflow-auto p-2 sm:grid-cols-2 xl:grid-cols-4 xl:overflow-hidden'>
        <LanePanel title='LÀN VÀO 1' type='in' data={lanes['lane-in-1']} onUpdate={(updates) => handleUpdateLane('lane-in-1', updates)} />
        <LanePanel title='LÀN VÀO 2' type='in' data={lanes['lane-in-2']} onUpdate={(updates) => handleUpdateLane('lane-in-2', updates)} />
        <LanePanel title='LÀN RA 1'  type='out' data={lanes['lane-out-1']} onUpdate={(updates) => handleUpdateLane('lane-out-1', updates)} />
        <LanePanel title='LÀN RA 2'  type='out' data={lanes['lane-out-2']} onUpdate={(updates) => handleUpdateLane('lane-out-2', updates)} />
      </div>

      {/* ── Footer Status Bar ── */}
      <footer className='flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border bg-background px-4 py-2'>
        <div className='flex flex-wrap items-center gap-4 text-[11px] text-muted-foreground'>
          <span className='font-bold uppercase text-foreground'>Trạng thái thiết bị</span>
          <DeviceStatus label='Camera vào 1' online />
          <DeviceStatus label='Camera vào 2' online />
          <DeviceStatus label='Camera ra 1'  online />
          <DeviceStatus label='Camera ra 2'  online />
          <div className='hidden h-3 w-px bg-border sm:block' />
          <DeviceStatus label='Barrier 1' online={false} text='Đóng' />
          <DeviceStatus label='Barrier 2' online={false} text='Đóng' />
          <div className='hidden h-3 w-px bg-border sm:block' />
          <DeviceStatus label='Đầu đọc thẻ' online text='OK' />
        </div>
        <button className='flex items-center gap-2 rounded-md border border-border bg-background px-3 py-1.5 text-[11px] font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground'>
          <Clock className='h-4 w-4' />
          LỊCH SỬ GẦN NHẤT
        </button>
      </footer>
    </div>
  )
}

// ─── Lane Panel ─────────────────────────────────────────────────────────────
function LanePanel({
  title,
  type,
  data,
  onUpdate,
}: {
  title: string
  type: 'in' | 'out'
  data: LaneData
  onUpdate: (updates: Partial<LaneData>) => void
}) {
  const isIn = type === 'in'
  const isWait = !data.ticketId && !data.plateNumber

  useCameraSocket({
    ticketId: data.ticketId,
    onCameraEvent: (payload) => {
      console.log(`[LanePanel] Camera Event:`, payload)
      if (payload.data && payload.data.imageUrl) {
        onUpdate({ imageUrl: payload.data.imageUrl })
      }
    },
  })

  return (
    <div className='flex flex-col overflow-hidden rounded-lg border border-[#d4e1f3] bg-white shadow-sm xl:h-full'>

      {/* ── Lane Header ── */}
      <div className='shrink-0 bg-[#d3e4fe]'>
        {/* Row 1: title + LIVE */}
        <div className='flex items-center justify-between px-3 pt-2'>
          <div className='flex items-center gap-1.5'>
            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white text-xs font-bold ${isIn ? 'bg-[#01893e]' : 'bg-[#e11d48]'}`}>
              {isIn ? '↓' : '↑'}
            </span>
            <span className={`text-[13px] font-semibold ${isIn ? 'text-[#01893e]' : 'text-[#e11d48]'}`}>
              {title}
            </span>
          </div>
          <div className='flex items-center gap-1 text-[10px] font-semibold text-[#02a64c]'>
            LIVE <span className='h-2 w-2 rounded-full bg-[#02a64c]' />
          </div>
        </div>

        {/* Row 2: plate history */}
        <div className='flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-2 pb-1.5 pt-0.5 text-[11px] font-semibold text-[#0f233a]'>
          <span>{data.plateNumber || '---'}</span>
          <span className='text-[#01893e]'>▼</span>
          <span>---</span>
          <span className='text-[#01893e]'>▼</span>
          <span>---</span>
        </div>
      </div>

      {/* ── Camera Feeds ── */}
      <div className='grid shrink-0 grid-cols-2'>
        <div className='relative aspect-[3/2] overflow-hidden bg-slate-800 flex items-center justify-center'>
          <span className='absolute left-1 top-1 z-10 text-[8px] font-semibold text-amber-400'>
            Cam 01
          </span>
          <span className='text-[10px] text-slate-500'>Camera Stream</span>
        </div>
        <div className='relative aspect-[3/2] overflow-hidden border-l border-slate-600 bg-slate-800 flex items-center justify-center'>
          <span className='absolute left-1 top-1 z-10 text-[8px] font-semibold text-amber-400'>
            Cam 02
          </span>
          <span className='text-[10px] text-slate-500'>Camera Stream</span>
        </div>
      </div>

      {/* ── Info + Buttons ── */}
      <div className='flex shrink-0 gap-2 px-3 py-2'>
        {/* Left: Info rows */}
        <div className='flex flex-1 flex-col gap-1.5'>
          {isWait ? (
            <div className="flex h-full items-center justify-center flex-col text-slate-400">
              <span className="text-sm font-semibold">ĐANG CHỜ XE...</span>
              <span className="text-xs">Chưa có giao dịch</span>
            </div>
          ) : (
            <>
              <InfoRow label='GIỜ VÀO:'  value={data.checkinTime ? new Date(data.checkinTime).toLocaleString() : '---'} />
              {!isIn && <InfoRow label='Giờ ra'   value={new Date().toLocaleString()} />}
              {!isIn && <InfoRow label='TG gửi'   value='---' />}
              <InfoRow label='Loại vé:'  value={data.ticketType || '---'} />
              <InfoRow label='Loại xe:'  value={data.vehicleType || '---'} />
              <InfoRow label='Mã thẻ:'   value={data.cardId || '---'} />
              <InfoRow label='CHỦ thẻ:'  value={data.cardHolder || '---'} />
              <div className='flex items-center gap-2'>
                <span className='w-[72px] shrink-0 text-[11px] font-bold text-[#64748b]'>Trạng thái:</span>
                <span className='rounded-full bg-[#6cf8bb] px-2.5 py-[1px] text-[11px] font-bold text-[#00714d]'>
                  {data.status || (isIn ? 'Hợp lệ' : 'Giống biển số')}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Right: Buttons */}
        <div className='flex w-[145px] shrink-0 flex-col gap-1.5 justify-end'>
          {!isIn && (
            <>
              <div className='text-right text-[13px] font-bold text-[#0053b4]'>
                {data.fee ? new Intl.NumberFormat('vi-VN').format(data.fee) : 0} VND
              </div>
              <div className='text-right text-[11px] font-bold text-[#df8f09]'>CHỜ THANH TOÁN</div>
            </>
          )}
          <button className='flex h-9 w-full items-center justify-center rounded-sm bg-[#006c49] text-[11px] font-bold text-white hover:bg-[#005a3d]'>
            MỞ BARRIER (F8)
          </button>
          <button className='flex h-9 w-full items-center justify-center rounded-sm bg-[#d3e4fe] text-[11px] font-bold text-[#0b1c30] hover:bg-[#c1d8fd]'>
            XỬ LÝ (F9)
          </button>
          {!isIn && (
            <button className='flex h-9 w-full items-center justify-center gap-1.5 rounded-sm bg-[#ffcc76] text-[10px] font-bold text-[#a43e03] hover:bg-[#f5c060]'>
              <span className='h-2 w-2 rounded-sm bg-white' />
              THANH TOÁN (F5)
            </button>
          )}
        </div>
      </div>

      {/* ── Plate Row ── */}
      {isIn ? (
        <div className='flex shrink-0 items-end justify-between border-t border-slate-200 px-3 py-2'>
          <div>
            <div className='text-[11px] font-bold text-[#00714d]'>BIỂN SỐ VÀO</div>
            <div className='text-[17px] font-bold text-[#0b1c30]'>{data.plateNumber || '---'}</div>
          </div>
          <div className='h-12 w-24 overflow-hidden rounded border border-slate-300 bg-slate-100 flex items-center justify-center'>
            {data.imageUrl ? (
              <img src={data.imageUrl} className='h-full w-full object-cover' alt='plate' />
            ) : (
              <span className='text-[10px] text-slate-400'>No image</span>
            )}
          </div>
        </div>
      ) : (
        <div className='flex shrink-0 flex-wrap items-end justify-between gap-2 border-t border-slate-200 px-3 py-2'>
          <div>
            <div className='text-[11px] font-bold text-[#00714d]'>BIỂN SỐ VÀO</div>
            <div className='text-[17px] font-bold text-[#0b1c30]'>---</div>
          </div>
          <div className='flex gap-1'>
            <div className='h-12 w-[calc(50%-2px)] overflow-hidden rounded border border-slate-300 bg-slate-100 sm:w-20'>
               {/* in-plate placeholder */}
            </div>
            <div className='h-12 w-[calc(50%-2px)] overflow-hidden rounded border border-slate-300 bg-slate-100 sm:w-20 flex items-center justify-center'>
              {data.imageUrl ? (
                <img src={data.imageUrl} className='h-full w-full object-cover' alt='out-plate' />
              ) : (
                <span className='text-[10px] text-slate-400'>No image</span>
              )}
            </div>
          </div>
          <div className='text-right'>
            <div className='text-[11px] font-bold text-[#f42f54]'>BIỂN SỐ RA</div>
            <div className='text-[17px] font-bold text-[#0b1c30]'>{data.plateNumber || '---'}</div>
          </div>
        </div>
      )}

      {/* ── Photo Header ── */}
      <div className='flex shrink-0 items-center justify-between bg-[#d3e4fe] px-4 py-1'>
        <span className='text-[10px] font-bold text-[#0a55b2]'>ẢNH XE VÀO</span>
        {!isIn && <span className='text-[10px] font-bold text-[#0a55b2]'>ẢNH XE RA</span>}
      </div>

      {/* ── Photos ── */}
      {isIn ? (
        <div className='flex flex-1 items-center justify-center overflow-hidden p-2'>
          <div className='flex h-full w-[55%] flex-col gap-1.5'>
            <div className='relative flex-1 overflow-hidden rounded border border-[#d3e4fe] bg-white'>
              {data.imageUrl ? (
                <img src={data.imageUrl} className='absolute inset-0 h-full w-full object-cover' alt='car1' />
              ) : (
                <span className='absolute inset-0 flex items-center justify-center text-[10px] text-slate-400'>No image</span>
              )}
            </div>
            <div className='relative flex-1 overflow-hidden rounded border border-slate-200 bg-slate-100'>
              {data.imageUrl ? (
                <img src={data.imageUrl} className='absolute inset-0 h-full w-full object-cover' alt='car2' />
              ) : (
                <span className='absolute inset-0 flex items-center justify-center text-[10px] text-slate-400'>No image</span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className='grid flex-1 grid-cols-2 gap-1.5 overflow-hidden p-2'>
          <div className='flex flex-col gap-1.5'>
            <div className='relative flex-1 overflow-hidden rounded border border-[#d3e4fe] bg-white'>
              {data.imageUrl ? (
                <img src={data.imageUrl} className='absolute inset-0 h-full w-full object-cover' alt='in1' />
              ) : (
                <span className='absolute inset-0 flex items-center justify-center text-[10px] text-slate-400'>No image</span>
              )}
            </div>
            <div className='relative flex-1 overflow-hidden rounded border border-slate-200 bg-slate-100'>
              {data.imageUrl ? (
                <img src={data.imageUrl} className='absolute inset-0 h-full w-full object-cover' alt='in2' />
              ) : (
                <span className='absolute inset-0 flex items-center justify-center text-[10px] text-slate-400'>No image</span>
              )}
            </div>
          </div>
          <div className='flex flex-col gap-1.5'>
            <div className='relative flex-1 overflow-hidden rounded border border-[#d3e4fe] bg-white'>
              {data.imageUrl ? (
                <img src={data.imageUrl} className='absolute inset-0 h-full w-full object-cover' alt='out1' />
              ) : (
                <span className='absolute inset-0 flex items-center justify-center text-[10px] text-slate-400'>No image</span>
              )}
            </div>
            <div className='relative flex-1 overflow-hidden rounded border border-slate-200 bg-slate-100'>
              {data.imageUrl ? (
                <img src={data.imageUrl} className='absolute inset-0 h-full w-full object-cover' alt='out2' />
              ) : (
                <span className='absolute inset-0 flex items-center justify-center text-[10px] text-slate-400'>No image</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Info Row ────────────────────────────────────────────────────────────────
function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className='flex items-baseline gap-1'>
      <span className='w-[72px] shrink-0 text-[11px] font-bold text-[#64748b]'>{label}</span>
      <span className='text-[11px] font-bold text-[#0b1c30]'>{value}</span>
    </div>
  )
}

// ─── Device Status ────────────────────────────────────────────────────────────
function DeviceStatus({ label, online, text }: { label: string; online: boolean; text?: string }) {
  return (
    <div className='flex items-center gap-1'>
      <span>{label}:</span>
      <span className={`h-2 w-2 rounded-full ${online ? 'bg-green-500' : 'bg-slate-300'}`} />
      <span className={`font-semibold ${online ? 'text-green-600' : 'text-slate-400'}`}>
        {text ?? (online ? 'ONLINE' : 'OFFLINE')}
      </span>
    </div>
  )
}

// ─── Stat Item (uses system primary color variables) ──────────────────────────
function StatItem({
  label,
  value,
  icon,
  valueClassName = 'text-primary-foreground',
}: {
  label: string
  value: string
  icon?: React.ReactNode
  valueClassName?: string
}) {
  return (
    <div className='flex flex-1 items-center gap-2 border-r border-primary-foreground/10 px-3 py-2 last:border-r-0'>
      {icon && <div className='hidden shrink-0 sm:block'>{icon}</div>}
      <div className='min-w-0'>
        <div className='text-[9px] font-bold tracking-wider text-primary-foreground/60 uppercase truncate'>{label}</div>
        <div className={`text-[15px] font-bold leading-none ${valueClassName}`}>{value}</div>
      </div>
    </div>
  )
}
