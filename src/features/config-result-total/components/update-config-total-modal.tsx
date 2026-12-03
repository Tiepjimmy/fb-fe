import {Modal, Form, Input, Button, Segmented} from 'antd'
import { useUpdateConfigTotal, CURRENCY_OPTIONS, DEFAULT_CURRENCY } from '../queries'
import type { configTotal } from '../queries'
import {toast} from "sonner";
import {useEffect} from "react";

interface UpdateSettingModalProps {
    open: boolean,
    onCancel: () => void,
    onSuccess: () => void,
    data?: configTotal | null
}

export function UpdateConfigTotalModal({open, onCancel, onSuccess, data }: UpdateSettingModalProps) {
    const [form] = Form.useForm()
    const updateConfigTotal = useUpdateConfigTotal();
    useEffect(() => {
        if (open && data) {
            form.setFieldsValue({
                id: data.id,
                result: data.result,
                total: data.total,
                currency: data.currency ?? DEFAULT_CURRENCY,
            });
        } else {
            form.resetFields();
        }
    }, [data, open, form]);

    const handleFinish = (values: any) => {
        if (!data) return;

        updateConfigTotal.mutate(
            {
                id: data.id, // ID để biết sửa dòng nào
                data: {      // Bọc dữ liệu vào object 'data'
                    result: parseInt(values.result), // Đừng quên rowIndex nếu cần update cả nó
                    total: parseInt(values.total),
                    currency: values.currency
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
                    Cập nhật cấu hình tổng tiền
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
                        rules={[{required: true, message: 'Vui lòng nhập tổng tiền'}]}
                    >
                        <Input placeholder="Nhập tổng tiền" size="large"/>
                    </Form.Item>
                </div>

                <Form.Item
                    label={<span className="font-semibold text-gray-700">Đơn vị tiền tệ hiển thị</span>}
                    name="currency"
                >
                    <Segmented options={CURRENCY_OPTIONS} size="large" block/>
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
                        loading={updateConfigTotal.isPending}
                        className="w-32 uppercase font-semibold"
                    >
                        Lưu
                    </Button>
                </div>
            </Form>
        </Modal>
    )
}
