import { Modal, Form, Input, Button, Segmented } from 'antd'
import { useCreateConfigTotal, CURRENCY_OPTIONS, DEFAULT_CURRENCY } from '../queries'
import { toast } from "sonner";

interface AddRfidModalProps {
  open: boolean
  onCancel: () => void
  onSuccess: () => void
}

export function AddConfigTotalModal({ open, onCancel, onSuccess }: AddRfidModalProps) {
  const [form] = Form.useForm()
  const createConfigTotal = useCreateConfigTotal()

  const handleFinish = (values: any) => {
    createConfigTotal.mutate(
      {
        result: parseInt(values.result),
        total: parseInt(values.total),
        currency: values.currency
      },
      {
        onSuccess: ( data ) => {
          if (!data ) {
            toast.error('Cột hiển thị đã tồn tại');
            return;
          }
          toast.success('Tạo bản ghi thành công')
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
        initialValues={{ currency: DEFAULT_CURRENCY }}
      >
        <div className="grid grid-cols-2 gap-x-6">
          <Form.Item
            label={<span className="font-semibold text-gray-700">Tổng Kết quả <span className="text-red-500 ml-1">*</span></span>}
            name="result"
            rules={[{ required: true, message: 'tổng Kết quả' }]}
          >
            <Input placeholder="Nhập tổng kết quả" size="large" />
          </Form.Item>

          <Form.Item
            label={<span className="font-semibold text-gray-700">Số lượt click <span className="text-red-500 ml-1">*</span></span>}
            name="total"
            rules={[{ required: true, message: 'Tổng tiền' }]}
          >
            <Input placeholder="Nhập tổng tiền" size="large" />
          </Form.Item>
        </div>

        <Form.Item
          label={<span className="font-semibold text-gray-700">Đơn vị tiền tệ hiển thị</span>}
          name="currency"
        >
          <Segmented options={CURRENCY_OPTIONS} size="large" block />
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
            loading={createConfigTotal.isPending}
            className="w-32 uppercase font-semibold"
          >
            Lưu
          </Button>
        </div>
      </Form>
    </Modal>
  )
}
