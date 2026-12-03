import { Modal, Form, Input, Button } from 'antd'
import {useCreateSetting} from '../queries'
import {toast} from "sonner";
import { parseMoney, moneyRule } from '@/lib/utils'

interface AddRfidModalProps {
  open: boolean
  onCancel: () => void
  onSuccess: () => void
}

export function AddSettingModal({ open, onCancel, onSuccess }: AddRfidModalProps) {
  const [form] = Form.useForm()
  const createSetting = useCreateSetting()

  const handleFinish = (values: any) => {
    createSetting.mutate(
      {
        rowIndex: parseInt(values.rowIndex),
        clickValue: parseInt(values.clickValue),
        pricePerClick: parseMoney(values.pricePerClick),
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
      >
        <div className="grid grid-cols-3 gap-x-6">
          <Form.Item
            label={<span className="font-semibold text-gray-700">Cột hiển thị <span className="text-red-500 ml-1">*</span></span>}
            name="rowIndex"
            rules={[{ required: true, message: 'Vui lòng nhập cột hiển thị' }]}
          >
            <Input placeholder="Nhập cột hiển thị" size="large" />
          </Form.Item>

          <Form.Item
            label={<span className="font-semibold text-gray-700">Số lượt click <span className="text-red-500 ml-1">*</span></span>}
            name="clickValue"
            rules={[{ required: true, message: 'Vui lòng nhập số lượt click' }]}
          >
            <Input placeholder="Nhập số lượt click" size="large" />
          </Form.Item>
          <Form.Item
              label={<span className="font-semibold text-gray-700">Số tiền trên mỗi click <span className="text-red-500 ml-1">*</span></span>}
              name="pricePerClick"
              rules={[{ required: true, message: 'Vui lòng nhập số tiền trên mỗi click' }, moneyRule]}
          >
            <Input placeholder="VD: 0,5" size="large" />
          </Form.Item>
        </div>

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
            loading={useCreateSetting.isPending}
            className="w-32 uppercase font-semibold"
          >
            Lưu
          </Button>
        </div>
      </Form>
    </Modal>
  )
}
