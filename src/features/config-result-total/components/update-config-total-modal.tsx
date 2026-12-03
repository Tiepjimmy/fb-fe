import {Modal, Form, Input, Button} from 'antd'
import { useUpdateConfigTotal } from '../queries'
import {toast} from "sonner";
import { parseMoney, formatMoney, moneyRule } from '@/lib/utils'
import {useEffect} from "react";
import {SettingConfig} from "@/features/setting/data/schema.ts";

interface UpdateSettingModalProps {
    open: boolean,
    onCancel: () => void,
    onSuccess: () => void,
    data?: SettingConfig | null
}

export function UpdateConfigTotalModal({open, onCancel, onSuccess, data }: UpdateSettingModalProps) {
    const [form] = Form.useForm()
    const updateConfigTotal = useUpdateConfigTotal();
    useEffect(() => {
        if (open && data) {
            form.setFieldsValue({
                id: data.id,
                result: data.result,
                total: formatMoney(data.total),
            });
        } else {
            form.resetFields();
        }
    }, [data, open, form]);

    const handleFinish = (values: any) => {
        updateConfigTotal.mutate(
            {
                id: data.id, // ID để biết sửa dòng nào
                data: {      // Bọc dữ liệu vào object 'data'
                    result: parseInt(values.result), // Đừng quên rowIndex nếu cần update cả nó
                    total: parseMoney(values.total)
                },
            },
            {
                onSuccess: (datas) => {
                    if (!datas) {
                        toast.error('Cập nhật thất bại');
                        return;
                    }
                    toast.success('Cập nhật thành công')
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
                        label={<span className="font-semibold text-gray-700">Tổng Kết quả <span
                            className="text-red-500 ml-1">*</span></span>}
                        name="result"
                        rules={[{required: true, message: 'Vui lòng nhập tổng kết quả'}]}
                    >
                        <Input placeholder="Nhập tổng kết quả" size="large"/>
                    </Form.Item>
                    <Form.Item
                        label={<span className="font-semibold text-gray-700">Tổng tiền <span
                            className="text-red-500 ml-1">*</span></span>}
                        name="total"
                        rules={[{ required: true, message: 'Vui lòng nhập tổng tiền' }, moneyRule]}
                    >
                        <Input placeholder="Nhập tổng tiền" size="large"/>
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
                        loading={useUpdateConfigTotal.isPending}
                        className="w-32 uppercase font-semibold"
                    >
                        Lưu
                    </Button>
                </div>
            </Form>
        </Modal>
    )
}
