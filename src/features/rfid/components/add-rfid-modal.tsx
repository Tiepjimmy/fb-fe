import { Modal, Form, Input, Select, Button } from 'antd'
import { useCreateCard } from '../queries'

interface AddRfidModalProps {
  open: boolean
  onCancel: () => void
  onSuccess: () => void
}

export function AddRfidModal({ open, onCancel, onSuccess }: AddRfidModalProps) {
  const [form] = Form.useForm()
  const createCard = useCreateCard()

  const handleFinish = (values: any) => {
    createCard.mutate(
      {
        uid: values.cardCode,
        type: values.cardType,
        status: values.status,
        inventoryStatus: 'IN_STOCK',
        usageType: 'UNASSIGNED',
      },
      {
        onSuccess: () => {
          form.resetFields()
          onSuccess()
        },
      }
    )
  }

  const handleCancel = () => {
    form.resetFields()
    onCancel()
  }

  return (
    <Modal
      title={
        <div className="text-center text-xl font-bold text-gray-800 mb-6">
          Thêm mới thẻ
        </div>
      }
      open={open}
      onCancel={handleCancel}
      footer={null}
      width={700}
      centered
      className="add-rfid-modal"
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        className="mt-4"
        requiredMark={false}
      >
        <div className="grid grid-cols-2 gap-x-6">
          <Form.Item
            label={<span className="font-semibold text-gray-700">Mã thẻ <span className="text-red-500 ml-1">*</span></span>}
            name="cardCode"
            rules={[{ required: true, message: 'Vui lòng nhập mã thẻ' }]}
          >
            <Input placeholder="Nhập mã thẻ" size="large" />
          </Form.Item>

          <Form.Item
            label={<span className="font-semibold text-gray-700">Loại thẻ <span className="text-red-500 ml-1">*</span></span>}
            name="cardType"
            rules={[{ required: true, message: 'Vui lòng chọn loại thẻ' }]}
          >
            <Select placeholder="Chọn loại thẻ" size="large">
              <Select.Option value="NORMAL">RFID</Select.Option>
              <Select.Option value="SUBSCRIPTION">Thuê bao</Select.Option>
            </Select>
          </Form.Item>
        </div>

        <Form.Item
          label={<span className="font-semibold text-gray-700">Trạng thái thẻ <span className="text-red-500 ml-1">*</span></span>}
          name="status"
          rules={[{ required: true, message: 'Vui lòng chọn trạng thái thẻ' }]}
        >
          <Select placeholder="Chọn trạng thái thẻ" size="large">
            <Select.Option value="ACTIVE">Đang hoạt động</Select.Option>
            <Select.Option value="BLOCKED">Bị khóa</Select.Option>
            <Select.Option value="INACTIVE">Chưa sử dụng</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item
          label={<span className="font-semibold text-gray-700">Ghi chú</span>}
          name="note"
        >
          <Input placeholder="" size="large" />
        </Form.Item>

        <div className="flex justify-center gap-4 mt-8">
          <Button
            size="large"
            onClick={handleCancel}
            className="w-32 uppercase font-semibold"
          >
            Hủy
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            loading={createCard.isPending}
            className="w-32 uppercase font-semibold"
          >
            Lưu
          </Button>
        </div>
      </Form>
    </Modal>
  )
}
