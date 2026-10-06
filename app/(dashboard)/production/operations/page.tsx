'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, InputNumber, Select, message, Tag, Space, Dropdown, notification } from 'antd';
import type { MenuProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
  ClockCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { Operation, ProductionOrder } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import OperationsTutorial from '@/components/tutorial/OperationsTutorial';
import { SHIFT_OPTIONS } from '@/lib/utils/shifts';
import { decimalMinutesToMMSS, mmssToDecimalMinutes } from '@/lib/utils/time-format';

const { TextArea } = Input;

const formatDateTimeForDb = (value: dayjs.Dayjs | Date | string | null | undefined) => {
  if (!value) {
    return null;
  }

  return dayjs(value).format('YYYY-MM-DD HH:mm:ss');
};

const DEFAULT_BASE_BOTTLE_MINUTES = 4;
const DEFAULT_PER_BALL_SECONDS = 1;

export default function OperationsPage() {
  const [operations, setOperations] = useState<Operation[]>([]);
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>([]);
  const [productBallCounts, setProductBallCounts] = useState<Record<string, number>>({});
  const [planningSettings, setPlanningSettings] = useState({
    baseBottleMinutes: DEFAULT_BASE_BOTTLE_MINUTES,
    perBallSeconds: DEFAULT_PER_BALL_SECONDS,
  });
  const [opInProcessDebugValue, setOpInProcessDebugValue] = useState<number | null>(null);
  const [opCompleteDebugValue, setOpCompleteDebugValue] = useState<number | null>(null);
  const [debugSummary, setDebugSummary] = useState<any>(null);
  const [debugModalOpen, setDebugModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOperation, setEditingOperation] = useState<Operation | null>(null);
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
  const selectedProductionOrderId = Form.useWatch('productionOrderId', form);
  const plannedCycleTimeValue = Form.useWatch('plannedCycleTime', form);
  const actualCycleTimeValue = Form.useWatch('actualCycleTime', form);

  const calculatePlannedCycleTime = (productionOrderId?: string | null) => {
    if (!productionOrderId) {
      return undefined;
    }

    const productionOrder = productionOrders.find((po) => po.productionOrderId === productionOrderId);
    if (!productionOrder) {
      return undefined;
    }

    const plannedQty = Number(productionOrder.plannedQty) || 0;
    if (plannedQty <= 0) {
      return undefined;
    }

    const ballsPerBottle = Number(productBallCounts[productionOrder.productCode]) || 0;
    const totalMinutes = (plannedQty * planningSettings.baseBottleMinutes)
      + ((plannedQty * ballsPerBottle * planningSettings.perBallSeconds) / 60);

    return decimalMinutesToMMSS(totalMinutes);
  };

  useEffect(() => {
    if (!modalOpen) {
      return;
    }

    if (
      editingOperation
      && selectedProductionOrderId === editingOperation.productionOrderId
      && form.getFieldValue('plannedCycleTime')
    ) {
      return;
    }

    const plannedCycleTime = calculatePlannedCycleTime(selectedProductionOrderId);
    if (plannedCycleTime !== form.getFieldValue('plannedCycleTime')) {
      form.setFieldValue('plannedCycleTime', plannedCycleTime);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpen, editingOperation, selectedProductionOrderId, productionOrders, productBallCounts, planningSettings]);

  useEffect(() => {
    const plannedMinutes = mmssToDecimalMinutes(plannedCycleTimeValue);
    const actualMinutes = mmssToDecimalMinutes(actualCycleTimeValue);

    if (plannedMinutes === null || actualMinutes === null) {
      if (form.getFieldValue('downtimeMinutes') !== undefined) {
        form.setFieldValue('downtimeMinutes', undefined);
      }
      return;
    }

    const downtimeMinutes = Math.max(0, actualMinutes - plannedMinutes);
    const downtimeFormatted = decimalMinutesToMMSS(downtimeMinutes);
    if (form.getFieldValue('downtimeMinutes') !== downtimeFormatted) {
      form.setFieldValue('downtimeMinutes', downtimeFormatted);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plannedCycleTimeValue, actualCycleTimeValue]);

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchOperations();
      fetchProductionOrders();
      fetchPlanningSettings();
      fetchProductBallCounts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  const fetchPlanningSettings = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/settings/operation-planning?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setPlanningSettings({
          baseBottleMinutes: Number(data.data?.baseBottleMinutes ?? DEFAULT_BASE_BOTTLE_MINUTES),
          perBallSeconds: Number(data.data?.perBallSeconds ?? DEFAULT_PER_BALL_SECONDS),
        });
      }
    } catch {
      setPlanningSettings({
        baseBottleMinutes: DEFAULT_BASE_BOTTLE_MINUTES,
        perBallSeconds: DEFAULT_PER_BALL_SECONDS,
      });
    }
  };

  const fetchProductBallCounts = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/bom?tenantId=${tenantId}&includeInactive=false`);
      const data = await response.json();
      if (data.success) {
        const counts = (data.data || []).reduce((acc: Record<string, number>, bom: any) => {
          const productCode = bom.productCode;
          const quantityPerUnit = Number(bom.quantityPerUnit) || 0;
          if (productCode) {
            acc[productCode] = (acc[productCode] || 0) + quantityPerUnit;
          }
          return acc;
        }, {});
        setProductBallCounts(counts);
      }
    } catch {
      setProductBallCounts({});
    }
  };

  const fetchOperations = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const response = await api.get(`/api/production/operations?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        const opInProcessValue = data.scadaDebug?.opInProcess !== undefined && data.scadaDebug?.opInProcess !== null
          ? Number(data.scadaDebug.opInProcess)
          : null;
        const opCompleteValue = data.scadaDebug?.opComplete !== undefined && data.scadaDebug?.opComplete !== null
          ? Number(data.scadaDebug.opComplete)
          : null;
        const summary = data.debugSummary || {
          readValues: {
            OP_Inprocess: opInProcessValue,
            OP_Complete: opCompleteValue,
          },
          statusChanges: {
            started: [],
            completed: [],
          },
        };

        setOperations(data.data || []);
        setOpInProcessDebugValue(opInProcessValue);
        setOpCompleteDebugValue(opCompleteValue);
        setDebugSummary(summary);
        setDebugModalOpen(true);

        notification.info({
          message: 'SCADA refresh summary',
          description: `OP_Inprocess=${opInProcessValue ?? '-'} | OP_Complete=${opCompleteValue ?? '-'} | Pending=${(data.data || []).filter((op: any) => String(op.status || '').toLowerCase() === 'pending').length} | In Progress=${(data.data || []).filter((op: any) => String(op.status || '').toLowerCase() === 'in_progress').length}`,
          placement: 'topRight',
          duration: 6,
        });
      } else {
        message.error(data.message || 'Failed to load operations');
      }
    } catch (error) {
      message.error('Failed to load operations');
    } finally {
      setLoading(false);
    }
  };

  const fetchProductionOrders = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/production/orders?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        const availableOrders = (data.data || []).filter((po: ProductionOrder) => po.status === 'scheduled');
        setProductionOrders(availableOrders);
      }
    } catch (error) {
      console.error('Failed to load production orders');
    }
  };

  const checkMaterialIssueForProductionOrder = async (productionOrderId: string): Promise<boolean> => {
    if (!productionOrderId || !tenantId) return false;

    try {
      const response = await api.get(`/api/production/material-orders?tenantId=${tenantId}`);
      const data = await response.json();
      const materialOrders = data.success ? (data.data || []) : [];
      const pendingMaterials = materialOrders.filter((mo: any) => mo.productionOrderId === productionOrderId && (
        String(mo.status || '').toLowerCase() !== 'issued'
        || Number(mo.quantityIssued || 0) < Number(mo.quantityRequired || 0)
      ));

      if (pendingMaterials.length > 0) {
        notification.warning({
          message: 'Issue materials first',
          description: `Production order ${productionOrderId} still has ${pendingMaterials.length} material item(s) pending issue. Please issue materials before starting operations.`,
          placement: 'topRight',
          duration: 6,
        });
        return true;
      }
    } catch {
      // Ignore this check and let backend validation handle it.
    }

    return false;
  };

  const handleAdd = () => {
    setEditingOperation(null);
    form.resetFields();
    form.setFieldsValue({
      status: 'pending',
    });
    setModalOpen(true);
  };

  const handleEdit = (operation: Operation) => {
    setEditingOperation(operation);
    form.setFieldsValue({
      ...operation,
      startTime: operation.startTime ? dayjs(operation.startTime) : null,
      endTime: operation.endTime ? dayjs(operation.endTime) : null,
      // Convert decimal minutes to mm:ss format for display
      plannedCycleTime: operation.plannedCycleTime !== undefined && operation.plannedCycleTime !== null
        ? decimalMinutesToMMSS(operation.plannedCycleTime)
        : undefined,
      actualCycleTime: operation.actualCycleTime !== undefined && operation.actualCycleTime !== null
        ? decimalMinutesToMMSS(operation.actualCycleTime)
        : undefined,
    });
    setModalOpen(true);
  };

  const handleDelete = (operation: Operation) => {
    if (!canDeleteRecords) {
      showDeleteRestrictedNotification();
      return;
    }

    Modal.confirm({
      title: 'Delete Operation',
      content: `Are you sure you want to delete operation ${operation.operationId}?`,
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          if (!tenantId) {
            message.error('Please select a tenant');
            return;
          }

          const response = await api.delete(`/api/production/operations/${operation.operationId}?tenantId=${tenantId}`);
          const data = await response.json();
          if (data.success) {
            message.success('Operation deleted successfully');
            fetchOperations();
          } else {
            message.error(data.message || 'Failed to delete operation');
          }
        } catch (error) {
          message.error('Failed to delete operation');
        }
      },
    });
  };

  const handleSubmit = async (values: any) => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    if (values.status === 'in_progress' && values.productionOrderId) {
      const hasPendingMaterials = await checkMaterialIssueForProductionOrder(values.productionOrderId);
      if (hasPendingMaterials) {
        message.error('Materials must be issued before starting operations for this production order.');
        return;
      }
    }

    setLoading(true);
    try {
      // Convert mm:ss format to decimal minutes for API
      const plannedCycleTime = typeof values.plannedCycleTime === 'string' 
        ? mmssToDecimalMinutes(values.plannedCycleTime) 
        : values.plannedCycleTime;
      const actualCycleTime = typeof values.actualCycleTime === 'string'
        ? mmssToDecimalMinutes(values.actualCycleTime)
        : values.actualCycleTime;
      const downtimeMinutes = typeof values.downtimeMinutes === 'string'
        ? mmssToDecimalMinutes(values.downtimeMinutes)
        : values.downtimeMinutes;

      const operationData = {
        ...values,
        tenantId,
        startTime: formatDateTimeForDb(values.startTime),
        endTime: formatDateTimeForDb(values.endTime),
        plannedCycleTime,
        actualCycleTime,
        downtimeMinutes,
      };

      const url = editingOperation
        ? `/api/production/operations/${editingOperation.operationId}?tenantId=${tenantId}`
        : '/api/production/operations';
      
      const response = editingOperation
        ? await api.put(url, operationData)
        : await api.post(url, operationData);

      const data = await response.json();
      if (data.success) {
        message.success(editingOperation ? 'Operation updated successfully' : 'Operation created successfully');
        setModalOpen(false);
        form.resetFields();
        fetchOperations();
      } else {
        // Show detailed error notification
        const status = response.status;
        const errorMessage = data.message || 'Failed to save operation';
        
        let errorType = 'Unknown Error';
        let troubleshootingTips: string[] = [];
        
        if (status === 400) {
          errorType = 'Validation Error';
          if (errorMessage.includes('Tenant ID')) {
            troubleshootingTips = [
              'Ensure you are logged in and have selected a tenant',
              'Try refreshing the page and logging in again',
            ];
          } else if (errorMessage.includes('No fields to update')) {
            troubleshootingTips = [
              'At least one field must be modified to update the operation',
              'Make sure you have changed at least one value in the form',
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
            'The operation may have been deleted by another user',
            'Try refreshing the page to see the latest data',
            'If creating a new operation, ensure all required fields are provided',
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
              'An operation with this ID or similar details already exists',
              'Try using a different operation ID or check existing operations',
            ];
          } else if (errorMessage.includes('Foreign key constraint') || errorMessage.includes('FOREIGN KEY')) {
            errorType = 'Reference Error';
            troubleshootingTips = [
              'The production order ID may not exist',
              'Verify the production order ID is valid',
              'Check that the referenced records exist in the system',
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
          message: `Failed to ${editingOperation ? 'Update' : 'Create'} Operation`,
          description: (
            <div>
              <div style={{ marginBottom: '12px', color: '#262626' }}>
                {errorMessage}
              </div>
              <div style={{ padding: '8px', backgroundColor: '#fff2f0', borderRadius: '4px', border: '1px solid #ffccc7', marginBottom: '12px' }}>
                <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Error Details:</div>
                <div style={{ fontSize: '13px', color: '#595959', lineHeight: '1.6' }}>
                  <div><strong>Error Type:</strong> {errorType}</div>
                  <div><strong>HTTP Status:</strong> {status}</div>
                  {editingOperation && (
                    <div><strong>Operation ID:</strong> {editingOperation.operationId}</div>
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
        message: 'Failed to Save Operation',
        description: (
          <div>
            <div style={{ marginBottom: '12px', color: '#262626' }}>
              {error.message || 'An unexpected error occurred while saving the operation'}
            </div>
            <div style={{ padding: '8px', backgroundColor: '#fff2f0', borderRadius: '4px', border: '1px solid #ffccc7' }}>
              <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Possible Causes:</div>
              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#595959', lineHeight: '1.8' }}>
                <li>Network connection issue - check your internet connection</li>
                <li>Server is temporarily unavailable - try again in a few moments</li>
                <li>Request timeout - the operation may have taken too long</li>
              </ul>
            </div>
            <div style={{ marginTop: '12px', fontSize: '12px', color: '#8c8c8c' }}>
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

  const getStatusColor = (status?: string) => {
    const colors: Record<string, string> = {
      pending: 'default',
      in_progress: 'processing',
      completed: 'success',
      paused: 'warning',
      cancelled: 'error',
    };
    return colors[status || 'pending'] || 'default';
  };

  const handleStatusUpdate = async (operation: Operation, newStatus: string) => {
    if (!tenantId) return;

    if (operation.status === 'completed') {
      message.warning('Cannot change status of completed operations');
      return;
    }

    Modal.confirm({
      title: 'Update Operation Status',
      content: `Are you sure you want to change the status from "${(operation.status || 'pending').replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}" to "${newStatus.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}"?`,
      okText: 'Yes, Update',
      okType: 'primary',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          setLoading(true);
          const response = await api.put(`/api/production/operations/${operation.operationId}?tenantId=${tenantId}`, {
            tenantId,
            status: newStatus,
          });
          const data = await response.json();

          if (data.success) {
            message.success(`Operation status updated to ${newStatus.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}`);
            fetchOperations();
          } else {
            message.error(data.message || 'Failed to update operation status');
          }
        } catch (error) {
          message.error('Failed to update operation status');
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const getAvailableStatuses = (currentStatus?: string): string[] => {
    if (!currentStatus || currentStatus === 'pending') {
      return ['in_progress'];
    }

    // Only allow live operational transitions in the UI.
    // Completed and cancelled are not selectable actions here.
    return [];
  };

  const getActionMenuItems = (operation: Operation): MenuProps['items'] => {
    const availableStatuses = getAvailableStatuses(operation.status);
    const statusMenuItems: MenuProps['items'] = availableStatuses.map((status) => ({
      key: `status-${status}`,
      label: status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      onClick: () => handleStatusUpdate(operation, status),
    }));

    const items: MenuProps['items'] = [
      {
        key: 'edit',
        icon: <EditOutlined />,
        label: 'Edit Operation',
        onClick: () => handleEdit(operation),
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
        label: 'Delete Operation',
        danger: true,
        onClick: () => handleDelete(operation),
        disabled: !canDeleteRecords,
      }
    );

    return items;
  };

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <OperationsTutorial />;
  }

  const columns: ColumnsType<Operation> = [
    {
      title: 'Operation ID',
      dataIndex: 'operationId',
      key: 'operationId',
      width: 120,
      fixed: 'left',
    },
    {
      title: 'Production Order',
      dataIndex: 'productionOrderId',
      key: 'productionOrderId',
      render: (id) => id || '-',
    },
    {
      title: 'Operator',
      dataIndex: 'operatorName',
      key: 'operatorName',
      render: (name) => name || '-',
    },
    {
      title: 'Start Time',
      dataIndex: 'startTime',
      key: 'startTime',
      render: (time) => time ? dayjs(time).format('MMM DD, YYYY HH:mm') : '-',
      sorter: (a, b) => {
        if (!a.startTime && !b.startTime) return 0;
        if (!a.startTime) return 1;
        if (!b.startTime) return -1;
        return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
      },
    },
    {
      title: 'End Time',
      dataIndex: 'endTime',
      key: 'endTime',
      render: (time) => time ? dayjs(time).format('MMM DD, YYYY HH:mm') : '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {status?.toUpperCase() || 'PENDING'}
        </Tag>
      ),
      filters: [
        { text: 'Pending', value: 'pending' },
        { text: 'In Progress', value: 'in_progress' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Planned Cycle Time',
      dataIndex: 'plannedCycleTime',
      key: 'plannedCycleTime',
      render: (time) => time ? decimalMinutesToMMSS(time) : '-',
    },
    {
      title: 'Actual Cycle Time',
      dataIndex: 'actualCycleTime',
      key: 'actualCycleTime',
      render: (time, record) => time ? (
        <Space>
          <span>{decimalMinutesToMMSS(time)}</span>
          {record.plannedCycleTime && (
            <Tag color={time > record.plannedCycleTime ? 'red' : 'green'}>
              {time > record.plannedCycleTime ? 'Over' : 'Under'}
            </Tag>
          )}
        </Space>
      ) : '-',
    },
    {
      title: 'Downtime',
      dataIndex: 'downtimeMinutes',
      key: 'downtimeMinutes',
      render: (minutes) => minutes != null ? `${minutes} min` : '-',
    },
    // SCADA tag columns
    {
      title: 'S1_BTL_OUT',
      key: 's1BtlOut',
      width: 110,
      render: (_, record) => {
        const live = record.status === 'in_progress' && record.scadaLive;
        const val = live ? record.scadaLive?.S1_BTL_OUT : record.s1BtlOut;
        return val != null ? val : '-';
      },
    },
    {
      title: 'S3_CAPS_CONSUMED',
      key: 's3CapsConsumed',
      width: 180,
      render: (_, record) => {
        const live = record.status === 'in_progress' && record.scadaLive;
        const val = live ? record.scadaLive?.S3_CAPS_CONSUMED : record.s3CapsConsumed;
        return val != null ? val : '-';
      },
    },
    {
      title: 'S5_BTL_STORED_CNT',
      key: 's5BtlStoredCnt',
      width: 170,
      render: (_, record) => {
        const live = record.status === 'in_progress' && record.scadaLive;
        const val = live ? record.scadaLive?.S5_BTL_STORED_CNT : record.s5BtlStoredCnt;
        return val != null ? val : '-';
      },
    },
    {
      title: 'S2_PILL_IN_BTLS',
      key: 's2PillInBtls',
      width: 140,
      render: (_, record) => {
        const live = record.status === 'in_progress' && record.scadaLive;
        const val = live ? record.scadaLive?.S2_PILL_IN_BTLS : record.s2PillInBtls;
        return val != null ? val : '-';
      },
    },
    {
      title: 'S2_PILL_IN_MASHOP',
      key: 's2PillInMashop',
      width: 170,
      render: (_, record) => {
        const live = record.status === 'in_progress' && record.scadaLive;
        const val = live ? record.scadaLive?.S2_PILL_IN_MASHOP : record.s2PillInMashop;
        return val != null ? val : '-';
      },
    },
    {
      title: 'S1_BTL_PROCESSED',
      key: 's1BtlProcessedCnt',
      width: 170,
      render: (_, record) => {
        const live = record.status === 'in_progress' && record.scadaLive;
        const val = live ? record.scadaLive?.S1_BTL_PROCESSED_CNT : record.s1BtlProcessedCnt;
        return val != null ? val : '-';
      },
    },
    {
      title: 'S2_BTL_PROCESSED',
      key: 's2BtlProcessedCnt',
      width: 170,
      render: (_, record) => {
        const live = record.status === 'in_progress' && record.scadaLive;
        const val = live ? record.scadaLive?.S2_BTL_PROCESSED_CNT : record.s2BtlProcessedCnt;
        return val != null ? val : '-';
      },
    },
    {
      title: 'S3_BTL_PROCESSED',
      key: 's3BtlProcessedCnt',
      width: 170,
      render: (_, record) => {
        const live = record.status === 'in_progress' && record.scadaLive;
        const val = live ? record.scadaLive?.S3_BTL_PROCESSED_CNT : record.s3BtlProcessedCnt;
        return val != null ? val : '-';
      },
    },
    {
      title: 'S4_BTL_PROCESSED',
      key: 's4BtlProcessedCnt',
      width: 170,
      render: (_, record) => {
        const live = record.status === 'in_progress' && record.scadaLive;
        const val = live ? record.scadaLive?.S4_BTL_PROCESSED_CNT : record.s4BtlProcessedCnt;
        return val != null ? val : '-';
      },
    },
    {
      title: 'S5_BTL_PROCESSED',
      key: 's5BtlProcessedCnt',
      width: 170,
      render: (_, record) => {
        const live = record.status === 'in_progress' && record.scadaLive;
        const val = live ? record.scadaLive?.S5_BTL_PROCESSED_CNT : record.s5BtlProcessedCnt;
        return val != null ? val : '-';
      },
    },
    {
      title: 'S6_BTL_PROCESSED',
      key: 's6BtlProcessedCnt',
      width: 170,
      render: (_, record) => {
        const live = record.status === 'in_progress' && record.scadaLive;
        const val = live ? record.scadaLive?.S6_BTL_PROCESSED_CNT : record.s6BtlProcessedCnt;
        return val != null ? val : '-';
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 80,
      fixed: 'right',
      render: (_, record) => (
        <Dropdown menu={{ items: getActionMenuItems(record) }} trigger={['click']}>
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Operations</h1>
        <Space>
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchOperations}
            loading={loading}
          >
            Refresh SCADA
          </Button>
          <Tag color={opInProcessDebugValue && opInProcessDebugValue >= 1 ? 'processing' : 'default'}>
            OP_Inprocess: {opInProcessDebugValue ?? '-'}
          </Tag>
          <Tag color={opCompleteDebugValue && opCompleteDebugValue >= 1 ? 'success' : 'default'}>
            OP_Complete: {opCompleteDebugValue ?? '-'}
          </Tag>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
          >
            Create Operation
          </Button>
        </Space>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table
          columns={columns}
          dataSource={operations}
          rowKey="operationId"
          loading={loading}
          scroll={{ x: 3600 }}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} operations`,
          }}
        />
      </div>

      <Modal
        title="SCADA Refresh Debug"
        open={debugModalOpen}
        onCancel={() => setDebugModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setDebugModalOpen(false)}>
            Close
          </Button>,
        ]}
        width={900}
      >
        <div className="space-y-5">
          <div>
            <h3 className="font-semibold mb-2">Read values</h3>
            {debugSummary && debugSummary.readValues && Object.keys(debugSummary.readValues).length > 0 ? (
              <ul className="list-disc pl-5 space-y-1">
                {Object.entries(debugSummary.readValues).map(([key, value]) => (
                  <li key={key}><strong>{key}</strong>: {String(value)}</li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No SCADA values were read for this refresh.</p>
            )}
          </div>

          <div>
            <h3 className="font-semibold mb-2">Status changes</h3>
            {debugSummary && debugSummary.statusChanges ? (
              <div className="space-y-3">
                <div>
                  <strong>Started (pending → in_progress):</strong>
                  {debugSummary.statusChanges.started && debugSummary.statusChanges.started.length > 0 ? (
                    <div className="mt-1 pl-2">{debugSummary.statusChanges.started.join(', ')}</div>
                  ) : (
                    <div className="mt-1 text-gray-500 pl-2">None</div>
                  )}
                </div>
                <div>
                  <strong>Completed (in_progress → completed):</strong>
                  {debugSummary.statusChanges.completed && debugSummary.statusChanges.completed.length > 0 ? (
                    <div className="mt-1 pl-2">{debugSummary.statusChanges.completed.join(', ')}</div>
                  ) : (
                    <div className="mt-1 text-gray-500 pl-2">None</div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-gray-500">No status transitions were executed.</p>
            )}
          </div>
        </div>
      </Modal>

      {/* Add/Edit Modal */}
      <Modal
        title={editingOperation ? 'Edit Operation' : 'Create Operation'}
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
            name="productionOrderId"
            label="Production Order"
          >
            <Select
              placeholder="Select production order"
              options={productionOrders.map((po) => ({
                value: po.productionOrderId,
                label: `${po.productionOrderId} - ${po.productCode}`,
              }))}
              allowClear
              onChange={(value) => {
                if (value) {
                  void checkMaterialIssueForProductionOrder(value);
                }
              }}
            />
          </Form.Item>

          <Form.Item
            name="operatorName"
            label="Operator Name"
          >
            <Input placeholder="Enter operator name" />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="startTime"
              label="Start Time"
              className="flex-1"
              tooltip="Automatically set when the operation is moved to In Progress"
            >
              <DatePicker showTime className="w-full" placeholder="Set on In Progress" disabled />
            </Form.Item>

            <Form.Item
              name="endTime"
              label="End Time"
              className="flex-1"
              tooltip="Automatically set when the operation is marked Completed"
            >
              <DatePicker showTime className="w-full" placeholder="Set on Completed" disabled />
            </Form.Item>
          </Space>

          <Space className="w-full" size="large">
            <Form.Item
              name="plannedCycleTime"
              label="Planned Cycle Time (MM:SS)"
              className="flex-1"
              tooltip="Automatically calculated from planned quantity, BOM balls per bottle, and global operation planning settings"
            >
              <Input 
                className="w-full" 
                placeholder="MM:SS"
                readOnly
              />
            </Form.Item>

            <Form.Item
              name="actualCycleTime"
              label="Actual Cycle Time (MM:SS)"
              className="flex-1"
              tooltip="Automatically calculated from In Progress timestamp to Completed timestamp"
            >
              <Input 
                className="w-full" 
                placeholder="MM:SS"
                readOnly
              />
            </Form.Item>
          </Space>

          <Space className="w-full" size="large">
            <Form.Item
              name="downtimeMinutes"
              label="Downtime (MM:SS)"
              className="flex-1"
              tooltip="Automatically calculated from actual cycle time minus planned cycle time"
            >
            <Input className="w-full" placeholder="MM:SS" readOnly />
            </Form.Item>

            <Form.Item
              name="status"
              label="Status"
              className="flex-1"
              rules={[{ required: true, message: 'Status is required' }]}
            >
              <Select>
                <Select.Option value="pending">Pending</Select.Option>
                <Select.Option value="in_progress">In Progress</Select.Option>
              </Select>
            </Form.Item>
          </Space>

          <Form.Item className="mb-0 mt-6">
            <Space className="w-full justify-end">
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                {editingOperation ? 'Update Operation' : 'Create Operation'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

