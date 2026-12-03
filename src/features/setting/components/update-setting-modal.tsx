import {Modal, Form, Input, Button} from 'antd'
import {useUpdateSetting} from '../queries'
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

export function UpdateSettingModal({open, onCancel, onSuccess, data }: UpdateSettingModalProps) {
    const [form] = Form.useForm()
    const updateSetting = useUpdateSetting();
    useEffect(() => {
        if (open && data) {
            form.setFieldsValue({
                id: data.id,
                rowIndex: data.rowIndex,
                clickValue: data.clickValue,
                pricePerClick: formatMoney(data.pricePerClick),
            });
        } else {
            form.resetFields();
        }
    }, [data, open, form]);

    const handleFinish = (values: any) => {
        updateSetting.mutate(
            {
                id: data.id, // ID để biết sửa dòng nào
                data: {      // Bọc dữ liệu vào object 'data'
                    rowIndex: parseInt(values.rowIndex), // Đừng quên rowIndex nếu cần update cả nó
                    clickValue: parseInt(values.clickValue),
                    pricePerClick: parseMoney(values.pricePerClick),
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
                <div className="grid grid-cols-3 gap-x-6">
                    <Form.Item
                        label={<span className="font-semibold text-gray-700">Cột hiển thị <span
                            className="text-red-500 ml-1">*</span></span>}
                        name="rowIndex"
                        rules={[{required: true, message: 'Vui lòng nhập cột hiển thị'}]}
                    >
                        <Input disabled={true} placeholder="Nhập cột hiển thị" size="large"/>
                    </Form.Item>

                    <Form.Item
                        label={<span className="font-semibold text-gray-700">Số lượt click <span
                            className="text-red-500 ml-1">*</span></span>}
                        name="clickValue"
                        rules={[{required: true, message: 'Vui lòng nhập số lượt click'}]}
                    >
                        <Input placeholder="Nhập số lượt click" size="large"/>
                    </Form.Item>
                    <Form.Item
                        label={<span className="font-semibold text-gray-700">Số tiền trên mỗi click <span
                            className="text-red-500 ml-1">*</span></span>}
                        name="pricePerClick"
                        rules={[{ required: true, message: 'Vui lòng nhập số tiền trên mỗi click' }, moneyRule]}
                    >
                        <Input placeholder="VD: 0,5" size="large"/>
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
                        loading={useUpdateSetting.isPending}
                        className="w-32 uppercase font-semibold"
                    >
                        Lưu
                    </Button>
                </div>
            </Form>
        </Modal>
    )
}
