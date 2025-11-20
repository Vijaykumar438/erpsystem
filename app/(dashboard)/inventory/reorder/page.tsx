'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Card, Tag, message, Statistic, Row, Col, Spin } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  WarningOutlined,
  ShoppingCartOutlined,
  AlertOutlined,
  PlusOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { Inventory } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import ReorderModuleTutorial from '@/components/tutorial/ReorderModuleTutorial';

export default function ReorderModulePage() {
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [loading, setLoading] = useState(false);
  const { tenantId, isLoading: tenantLoading } = useTenantId();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchInventory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  const fetchInventory = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const response = await api.get(`/api/inventory?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setInventory(data.data || []);
      } else {
        message.error(data.message || 'Failed to load inventory');
      }
    } catch (error) {
      message.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  const lowStockItems = inventory.filter(item => item.availableQty < item.reorderLevel);
  const criticalItems = inventory.filter(item => item.availableQty < (item.reorderLevel * 0.5));

  const getStockSeverity = (item: Inventory) => {
    const percentage = (item.availableQty / item.reorderLevel) * 100;
    if (percentage < 50) return 'critical';
    if (percentage < 100) return 'low';
    return 'adequate';
  };

  const calculateReorderQty = (item: Inventory) => {
    const shortage = item.reorderLevel - item.availableQty;
    const buffer = item.reorderLevel * 0.5; // 50% buffer
    return Math.ceil(shortage + buffer);
  };

  const handleReorder = (item: Inventory) => {
    const qty = calculateReorderQty(item);
    message.success(`Reorder suggestion: ${qty} ${item.unitOfMeasure} of ${item.materialDescription}`);
  };

  const columns: ColumnsType<Inventory> = [
    {
      title: 'Severity',
      key: 'severity',
      width: 110,
      align: 'center',
      render: (_, record) => {
        const severity = getStockSeverity(record);
        if (severity === 'critical') {
          return <Tag color="red" icon={<AlertOutlined />}>CRITICAL</Tag>;
        }
        return <Tag color="orange" icon={<WarningOutlined />}>LOW</Tag>;
      },
      sorter: (a, b) => {
        const severityOrder = { critical: 0, low: 1, adequate: 2 };
        return severityOrder[getStockSeverity(a) as keyof typeof severityOrder] - 
               severityOrder[getStockSeverity(b) as keyof typeof severityOrder];
      },
    },
    {
      title: 'Material Code',
      dataIndex: 'materialCode',
      key: 'materialCode',
      width: 140,
      ellipsis: true,
    },
    {
      title: 'Description',
      dataIndex: 'materialDescription',
      key: 'materialDescription',
      width: 200,
      ellipsis: true,
    },
    {
      title: 'Current Stock',
      dataIndex: 'availableQty',
      key: 'availableQty',
      width: 130,
      align: 'right',
      render: (qty, record) => {
        const severity = getStockSeverity(record);
        return (
          <span className={severity === 'critical' ? 'font-bold text-red-600' : 'font-semibold text-orange-600'}>
            {qty.toLocaleString()} {record.unitOfMeasure}
          </span>
        );
      },
    },
    {
      title: 'Reorder Level',
      dataIndex: 'reorderLevel',
      key: 'reorderLevel',
      width: 130,
      align: 'right',
      render: (qty, record) => `${qty.toLocaleString()} ${record.unitOfMeasure}`,
    },
    {
      title: 'Stock %',
      key: 'stockPercentage',
      width: 100,
      align: 'center',
      render: (_, record) => {
        const percentage = (record.availableQty / record.reorderLevel) * 100;
        return `${percentage.toFixed(0)}%`;
      },
    },
    {
      title: 'Suggested Qty',
      key: 'reorderQty',
      width: 140,
      align: 'right',
      render: (_, record) => {
        const qty = calculateReorderQty(record);
        return (
          <span className="font-semibold text-blue-600">
            {qty.toLocaleString()} {record.unitOfMeasure}
          </span>
        );
      },
    },
    {
      title: 'Supplier',
      dataIndex: 'supplierName',
      key: 'supplierName',
      width: 150,
      ellipsis: true,
    },
    {
      title: 'Lead Time',
      dataIndex: 'leadTimeDays',
      key: 'leadTimeDays',
      width: 110,
      align: 'center',
      render: (days) => days ? `${days} days` : '-',
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      align: 'center',
      fixed: 'right',
      render: (_, record) => (
        <Button
          size="small"
          type="primary"
          icon={<ShoppingCartOutlined />}
          onClick={() => handleReorder(record)}
        >
          Create PO
        </Button>
      ),
    },
  ];

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <ReorderModuleTutorial />;
  }

  // Show loading spinner during initial load
  if (tenantLoading || (loading && inventory.length === 0)) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" tip="Loading reorder data..." />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Reorder Module</h1>

      {/* Alert Summary */}
      <Row gutter={16} className="mb-6">
        <Col span={8}>
          <Card>
            <Statistic
              title="Low Stock Items"
              value={lowStockItems.length}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Critical Items"
              value={criticalItems.length}
              prefix={<AlertOutlined />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Action Required"
              value={lowStockItems.length}
              suffix="items"
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row>

      {lowStockItems.length > 0 ? (
        <div className="bg-white rounded-lg shadow">
          <Table
            columns={columns}
            dataSource={lowStockItems}
            rowKey="materialCode"
            loading={loading}
            scroll={{ x: 1200 }}
            pagination={{
              showSizeChanger: true,
              showTotal: (total) => `Total ${total} items requiring reorder`,
            }}
            className="[&_.ant-table-thead>tr>th]:whitespace-nowrap [&_.ant-table-thead>tr>th]:bg-gray-50 [&_.ant-table-thead>tr>th]:font-semibold"
          />
        </div>
      ) : (
        <Card>
          <div className="text-center py-12">
            <CheckCircleOutlined className="text-6xl text-green-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2">All Stock Levels Are Adequate</h3>
            <p className="text-gray-600">No items require reordering at this time.</p>
          </div>
        </Card>
      )}
    </div>
  );
}
