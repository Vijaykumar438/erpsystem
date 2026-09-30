'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, InputNumber, Select, message, Tag, Space, Dropdown, Alert, notification } from 'antd';
import type { MenuProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
  WarningOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { Maintenance } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import PreventiveMaintenanceTutorial from '@/components/tutorial/PreventiveMaintenanceTutorial';
import { STATION_OPTIONS } from '@/lib/utils/stations';

const { TextArea } = Input;

export default function MaintenancePage() {
  const [maintenances, setMaintenances] = useState<Maintenance[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMaintenance, setEditingMaintenance] = useState<Maintenance | null>(null);
  const [form] = Form.useForm();
  const { tenantId, isLoading: tenantLoading, session, isTenantAdmin, isSuperAdmin } = useTenantId();
  const { isTutorialMode } = useTutorialStore();
  const canDeleteRecords = isTenantAdmin || isSuperAdmin;

  const showDeleteRestrictedNotification = () => {
    notification.warning({
      message: 'Delete Restricted',
      description: 'Only Tenant Admin or Super Admin can delete records.',
      placement: 'topRight',
    });
  };

  // Watch duration to calculate end date
  const startDate = Form.useWatch('startDate', form);
  const duration = Form.useWatch('estimatedDuration', form) || 0;

  useEffect(() => {
    if (startDate && duration) {
      const endDate = dayjs(startDate).add(duration, 'hour');
      form.setFieldsValue({ endDate });
    }
  }, [startDate, duration, form]);

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchMaintenances();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  const fetchMaintenances = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const response = await api.get(`/api/maintenance?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setMaintenances(data.data || []);
      } else {
        message.error(data.message || 'Failed to load maintenance schedules');
      }
    } catch (error) {
      message.error('Failed to load maintenance schedules');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingMaintenance(null);
    form.resetFields();
    form.setFieldsValue({
      startDate: dayjs(),
      estimatedDuration: 2,
    });
    setModalOpen(true);
  };

  const handleEdit = (maintenance: Maintenance) => {
    setEditingMaintenance(maintenance);
    form.setFieldsValue({
      ...maintenance,
      startDate: dayjs(maintenance.startDate),
      endDate: dayjs(maintenance.endDate),
      plannedStartDate: maintenance.plannedStartDate ? dayjs(maintenance.plannedStartDate) : null,
      plannedEndDate: maintenance.plannedEndDate ? dayjs(maintenance.plannedEndDate) : null,
      actualStartDate: maintenance.actualStartDate ? dayjs(maintenance.actualStartDate) : null,
      actualEndDate: maintenance.actualEndDate ? dayjs(maintenance.actualEndDate) : null,
    });
    setModalOpen(true);
  };

  const handleDelete = (maintenance: Maintenance) => {
    if (!canDeleteRecords) {
      showDeleteRestrictedNotification();
      return;
    }

    Modal.confirm({
      title: 'Delete Maintenance',
      content: `Are you sure you want to delete maintenance ${maintenance.maintenanceId}?`,
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          if (!tenantId) {
            message.error('Please select a tenant');
            return;
          }
          const response = await api.delete(`/api/maintenance/${maintenance.maintenanceId}?tenantId=${tenantId}`);
          const data = await response.json();
          if (data.success) {
            message.success('Maintenance deleted successfully');
            fetchMaintenances();
          } else {
            message.error(data.message || 'Failed to delete maintenance');
          }
        } catch (error) {
          message.error('Failed to delete maintenance');
        }
      },
    });
  };

  const handleSubmit = async (values: any) => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    setLoading(true);
    try {
      const maintenanceData = {
        ...values,
        tenantId,
        startDate: values.startDate.toISOString(),
        endDate: values.endDate.toISOString(),
        plannedStartDate: values.plannedStartDate ? values.plannedStartDate.toISOString() : null,
        plannedEndDate: values.plannedEndDate ? values.plannedEndDate.toISOString() : null,
        actualStartDate: values.actualStartDate ? values.actualStartDate.toISOString() : null,
        actualEndDate: values.actualEndDate ? values.actualEndDate.toISOString() : null,
        createdBy: session?.user?.email,
      };

      const url = editingMaintenance
        ? `/api/maintenance/${editingMaintenance.maintenanceId}?tenantId=${tenantId}`
        : '/api/maintenance';
      
      const response = editingMaintenance
        ? await api.put(url, maintenanceData)
        : await api.post(url, maintenanceData);

      const data = await response.json();
      if (data.success) {
        message.success(`Maintenance ${editingMaintenance ? 'updated' : 'scheduled'} successfully`);
        setModalOpen(false);
        fetchMaintenances();
      } else {
        // Show detailed error notification
        const status = response.status;
        const errorMessage = data.message || 'Operation failed';
        
        // Check if this is a schedule conflict
        const isScheduleConflict = errorMessage.toLowerCase().includes('conflict') || 
                                   errorMessage.toLowerCase().includes('overlap') ||
                                   errorMessage.toLowerCase().includes('already scheduled') ||
                                   errorMessage.toLowerCase().includes('scheduled');
        
        let errorType = 'Unknown Error';
        let troubleshootingTips: string[] = [];
        
        if (status === 400) {
          errorType = 'Validation Error';
          if (errorMessage.includes('Tenant ID')) {
            troubleshootingTips = [
              'Ensure you are logged in and have selected a tenant',
              'Try refreshing the page and logging in again',
            ];
          } else if (errorMessage.includes('required') || errorMessage.includes('missing')) {
            troubleshootingTips = [
              'Please check all required fields are filled correctly',
              'Ensure all form fields are completed',
            ];
          } else {
            troubleshootingTips = [
              'Please check all required fields are filled correctly',
              'Verify the data format matches the expected type',
            ];
          }
        } else if (status === 404) {
          errorType = 'Not Found';
          troubleshootingTips = [
            'The maintenance schedule may have been deleted by another user',
            'Try refreshing the page to see the latest schedules',
            'Verify the maintenance ID is correct',
          ];
        } else if (status === 500) {
          errorType = 'Server Error';
          if (errorMessage.includes('Database not configured')) {
            troubleshootingTips = [
              'Database connection is not properly configured',
              'Contact your system administrator',
            ];
          } else if (errorMessage.includes('Duplicate entry') || errorMessage.includes('UNIQUE constraint')) {
            errorType = 'Duplicate Entry';
            troubleshootingTips = [
              'A maintenance schedule with this ID or similar details already exists',
              'Try using a different maintenance ID or check existing schedules',
            ];
          } else if (isScheduleConflict) {
            errorType = 'Schedule Conflict';
            troubleshootingTips = [
              'Another maintenance is already scheduled for this equipment during this time',
              'Check existing maintenance schedules for the same equipment',
              'Adjust the start date, end date, or equipment to avoid conflicts',
              'Consider rescheduling one of the conflicting maintenance tasks',
            ];
          } else if (errorMessage.includes('Foreign key constraint') || errorMessage.includes('FOREIGN KEY')) {
            errorType = 'Reference Error';
            troubleshootingTips = [
              'The equipment ID may not exist',
              'Verify the equipment ID is valid',
              'Check that the equipment exists in the system',
            ];
          } else {
            troubleshootingTips = [
              'An unexpected error occurred on the server',
              'Try again in a few moments',
              'If the problem persists, contact support with the error details below',
            ];
          }
        }
        
        notification.error({
          message: isScheduleConflict 
            ? 'Schedule Conflict Detected'
            : `Failed to ${editingMaintenance ? 'Update' : 'Schedule'} Maintenance`,
          description: (
            <div>
              <div style={{ marginBottom: '12px', color: '#262626' }}>
                {errorMessage}
              </div>
              {isScheduleConflict && (
                <div style={{ padding: '8px', backgroundColor: '#fff7e6', borderRadius: '4px', border: '1px solid #ffe58f', marginBottom: '12px' }}>
                  <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>⚠️ Schedule Conflict Details:</div>
                  <div style={{ fontSize: '13px', color: '#595959', lineHeight: '1.6' }}>
                    {values.equipmentId && (
                      <div><strong>Equipment ID:</strong> {values.equipmentId}</div>
                    )}
                    {values.equipmentName && (
                      <div><strong>Equipment:</strong> {values.equipmentName}</div>
                    )}
                    {values.startDate && (
                      <div><strong>Planned Start:</strong> {dayjs(values.startDate).format('YYYY-MM-DD HH:mm')}</div>
                    )}
                    {values.endDate && (
                      <div><strong>Planned End:</strong> {dayjs(values.endDate).format('YYYY-MM-DD HH:mm')}</div>
                    )}
                    {values.assignedTechnician && (
                      <div><strong>Assigned Technician:</strong> {values.assignedTechnician}</div>
                    )}
                  </div>
                </div>
              )}
              <div style={{ padding: '8px', backgroundColor: '#fff2f0', borderRadius: '4px', border: '1px solid #ffccc7', marginBottom: '12px' }}>
                <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Error Details:</div>
                <div style={{ fontSize: '13px', color: '#595959', lineHeight: '1.6' }}>
                  <div><strong>Error Type:</strong> {errorType}</div>
                  <div><strong>HTTP Status:</strong> {status}</div>
                  {editingMaintenance && (
                    <div><strong>Maintenance ID:</strong> {editingMaintenance.maintenanceId}</div>
                  )}
                  {values.maintenanceType && (
                    <div><strong>Maintenance Type:</strong> {values.maintenanceType}</div>
                  )}
                </div>
              </div>
              {troubleshootingTips.length > 0 && (
                <div>
                  <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Troubleshooting:</div>
                  <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#595959', lineHeight: '1.8' }}>
                    {troubleshootingTips.map((tip, index) => (
                      <li key={index}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ),
          placement: 'topRight',
          duration: 0, // Don't auto-close
          style: {
            width: 500,
          },
        });
      }
    } catch (error: any) {
      // Handle network errors or other exceptions
      notification.error({
        message: 'Failed to Save Maintenance',
        description: (
          <div>
            <div style={{ marginBottom: '12px', color: '#262626' }}>
              {error.message || 'An unexpected error occurred while saving the maintenance schedule'}
            </div>
            <div style={{ padding: '8px', backgroundColor: '#fff2f0', borderRadius: '4px', border: '1px solid #ffccc7' }}>
              <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Possible Causes:</div>
              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#595959', lineHeight: '1.8' }}>
                <li>Network connection issue - check your internet connection</li>
                <li>Server is temporarily unavailable - try again in a few moments</li>
                <li>Request timeout - the operation may have taken too long</li>
              </ul>
            </div>
            {editingMaintenance && (
              <div style={{ marginTop: '12px', fontSize: '12px', color: '#8c8c8c' }}>
                <strong>Maintenance ID:</strong> {editingMaintenance.maintenanceId}
              </div>
            )}
            <div style={{ marginTop: '8px', fontSize: '12px', color: '#8c8c8c' }}>
              If this problem persists, please contact support.
            </div>
          </div>
        ),
        placement: 'topRight',
        duration: 0, // Don't auto-close
        style: {
          width: 500,
        },
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      scheduled: 'blue',
      in_progress: 'processing',
      completed: 'success',
      cancelled: 'error',
    };
    return colors[status] || 'default';
  };

  const handleStatusUpdate = async (maintenance: Maintenance, newStatus: string) => {
    if (!tenantId) return;

    if (maintenance.status === 'completed' || maintenance.status === 'cancelled') {
      message.warning('Cannot change status of completed or cancelled maintenance');
      return;
    }

    Modal.confirm({
      title: 'Update Maintenance Status',
      content: `Are you sure you want to change the status from "${maintenance.status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}" to "${newStatus.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}"?`,
      okText: 'Yes, Update',
      okType: 'primary',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          setLoading(true);
          const response = await api.put(`/api/maintenance/${maintenance.maintenanceId}?tenantId=${tenantId}`, {
            tenantId,
            status: newStatus,
          });
          const data = await response.json();

          if (data.success) {
            message.success(`Maintenance status updated to ${newStatus.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}`);
            fetchMaintenances();
          } else {
            message.error(data.message || 'Failed to update maintenance status');
          }
        } catch (error) {
          message.error('Failed to update maintenance status');
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const getAvailableStatuses = (currentStatus: string): string[] => {
    if (currentStatus === 'completed' || currentStatus === 'cancelled') {
      return [];
    }

    const statusTransitions: Record<string, string[]> = {
      scheduled: ['in_progress', 'cancelled'],
      in_progress: ['completed', 'cancelled'],
    };

    return statusTransitions[currentStatus] || [];
  };

  const getActionMenuItems = (maintenance: Maintenance): MenuProps['items'] => {
    const availableStatuses = getAvailableStatuses(maintenance.status);
    const statusMenuItems: MenuProps['items'] = availableStatuses.map((status) => ({
      key: `status-${status}`,
      label: status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      onClick: () => handleStatusUpdate(maintenance, status),
    }));

    const items: MenuProps['items'] = [
      {
      key: 'edit',
      icon: <EditOutlined />,
      label: 'Edit Maintenance',
      onClick: () => handleEdit(maintenance),
      disabled: maintenance.status === 'completed',
      },
    ];

    if (statusMenuItems.length > 0) {
      items.push(
        { type: 'divider' },
        {
          key: 'status',
          label: 'Update Status',
          children: statusMenuItems,
        }
      );
    }

    items.push(
      { type: 'divider' },
      {
      key: 'delete',
      icon: <DeleteOutlined />,
      label: 'Delete Maintenance',
      danger: true,
      onClick: () => handleDelete(maintenance),
      disabled: maintenance.status === 'in_progress' || maintenance.status === 'completed',
      }
    );

    return items;
  };

  // Check for active maintenance
  const activeMaintenance = maintenances.find(m => m.status === 'in_progress');
  const activeProductionOrders = 2; // Mock data

  const columns: ColumnsType<Maintenance> = [
    {
      title: 'ID',
      dataIndex: 'maintenanceId',
      key: 'maintenanceId',
      width: 80,
    },
    {
      title: 'Equipment ID',
      dataIndex: 'equipmentId',
      key: 'equipmentId',
      render: (id) => id || '-',
    },
    {
      title: 'Equipment',
      dataIndex: 'equipmentName',
      key: 'equipmentName',
    },
    {
      title: 'Type',
      dataIndex: 'maintenanceType',
      key: 'maintenanceType',
      render: (type) => (
        <Tag>
          {type.toUpperCase()}
        </Tag>
      ),
      filters: [
        { text: 'Preventive', value: 'preventive' },
        { text: 'Corrective', value: 'corrective' },
        { text: 'Predictive', value: 'predictive' },
      ],
      onFilter: (value, record) => record.maintenanceType === value,
    },
    {
      title: 'Planned Start',
      dataIndex: 'plannedStartDate',
      key: 'plannedStartDate',
      render: (date) => date ? dayjs(date).format('MMM DD, YYYY HH:mm') : '-',
    },
    {
      title: 'Actual Start',
      dataIndex: 'startDate',
      key: 'startDate',
      render: (date) => dayjs(date).format('MMM DD, YYYY HH:mm'),
      sorter: (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
    },
    {
      title: 'Actual End',
      dataIndex: 'endDate',
      key: 'endDate',
      render: (date) => dayjs(date).format('MMM DD, YYYY HH:mm'),
    },
    {
      title: 'Technician',
      dataIndex: 'assignedTechnician',
      key: 'assignedTechnician',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {status.replace('_', ' ').toUpperCase()}
        </Tag>
      ),
      filters: [
        { text: 'Scheduled', value: 'scheduled' },
        { text: 'In Progress', value: 'in_progress' },
        { text: 'Completed', value: 'completed' },
        { text: 'Cancelled', value: 'cancelled' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 80,
      render: (_, record) => (
        <Dropdown menu={{ items: getActionMenuItems(record) }} trigger={['click']}>
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <PreventiveMaintenanceTutorial />;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Preventive Maintenance</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          size="large"
        >
          Schedule Maintenance
        </Button>
      </div>

      {activeMaintenance && (
        <Alert
          message={`⚠️ Active Maintenance: ${activeMaintenance.maintenanceId} (${activeMaintenance.equipmentName}) until ${dayjs(activeMaintenance.endDate).format('HH:mm')}`}
          description="Production is currently blocked."
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          className="mb-4"
        />
      )}

      <div className="bg-white rounded-lg shadow">
        <Table
          columns={columns}
          dataSource={maintenances}
          rowKey="maintenanceId"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} maintenance records`,
          }}
        />
      </div>

      {/* Add/Edit Modal */}
      <Modal
        title={editingMaintenance ? 'Edit Maintenance' : 'Schedule Maintenance'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="mt-6"
        >
          <Form.Item
            name="equipmentId"
            label="Equipment ID"
            tooltip="Optional: Unique identifier for the equipment"
          >
            <Input placeholder="e.g., EQ-001" />
          </Form.Item>

          <Form.Item
            name="equipmentName"
            label="Equipment/Line"
            rules={[{ required: true, message: 'Equipment is required' }]}
            tooltip="Select one of the 6 production stations"
          >
            <Select
              placeholder="Select station"
              options={STATION_OPTIONS}
            />
          </Form.Item>

          <Form.Item
            name="maintenanceType"
            label="Maintenance Type"
            rules={[{ required: true, message: 'Type is required' }]}
          >
            <Select
              options={[
                { value: 'preventive', label: 'Preventive' },
                { value: 'corrective', label: 'Corrective' },
                { value: 'predictive', label: 'Predictive' },
              ]}
            />
          </Form.Item>

          <h3 className="text-md font-semibold mb-3 mt-4">Planned Schedule</h3>
          <Space className="w-full" size="large">
            <Form.Item
              name="plannedStartDate"
              label="Planned Start Date"
              className="flex-1"
            >
              <DatePicker showTime className="w-full" placeholder="Planned start" />
            </Form.Item>
            <Form.Item
              name="plannedEndDate"
              label="Planned End Date"
              className="flex-1"
            >
              <DatePicker showTime className="w-full" placeholder="Planned end" />
            </Form.Item>
          </Space>

          <h3 className="text-md font-semibold mb-3 mt-4">Actual Schedule</h3>
          <Space className="w-full" size="large">
            <Form.Item
              name="startDate"
              label="Actual Start Date & Time"
              rules={[{ required: true, message: 'Start date is required' }]}
              className="flex-1"
            >
              <DatePicker showTime className="w-full" />
            </Form.Item>

            <Form.Item
              name="estimatedDuration"
              label="Duration (hours)"
              rules={[{ required: true, message: 'Duration is required' }]}
              className="flex-1"
            >
              <InputNumber className="w-full" min={0.5} step={0.5} />
            </Form.Item>
          </Space>

          <Form.Item
            name="endDate"
            label="Actual End Date & Time (Auto-calculated)"
          >
            <DatePicker showTime className="w-full" disabled />
          </Form.Item>

          {editingMaintenance && (
            <>
              <Space className="w-full" size="large">
                <Form.Item
                  name="actualStartDate"
                  label="Actual Start Date"
                  className="flex-1"
                >
                  <DatePicker showTime className="w-full" disabled placeholder="Set when status changes to in_progress" />
                </Form.Item>
                <Form.Item
                  name="actualEndDate"
                  label="Actual End Date"
                  className="flex-1"
                >
                  <DatePicker showTime className="w-full" disabled placeholder="Set when status changes to completed" />
                </Form.Item>
              </Space>
            </>
          )}

          <Form.Item
            name="description"
            label="Maintenance Description"
            rules={[{ required: true, message: 'Description is required' }]}
          >
            <TextArea rows={3} placeholder="Describe the maintenance work" />
          </Form.Item>

          <Form.Item
            name="assignedTechnician"
            label="Assigned Technician"
          >
            <Input placeholder="Enter technician name" />
          </Form.Item>

          <Alert
            message="Warning: Production will be blocked during this time"
            description={`Active Production Orders: ${activeProductionOrders}. These orders will be paused automatically.`}
            type="warning"
            showIcon
            className="mb-4"
          />

          {editingMaintenance && (
            <Form.Item
              name="status"
              label="Status"
              rules={[{ required: true }]}
            >
              <Select>
                <Select.Option value="scheduled">Scheduled</Select.Option>
                <Select.Option value="in_progress">In Progress</Select.Option>
                <Select.Option value="completed">Completed</Select.Option>
                <Select.Option value="cancelled">Cancelled</Select.Option>
              </Select>
            </Form.Item>
          )}

          <Form.Item className="mb-0 mt-6">
            <Space className="w-full justify-end">
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                {editingMaintenance ? 'Update Maintenance' : 'Schedule Maintenance'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
