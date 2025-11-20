'use client';

import { useState, useEffect } from 'react';
import { Card, Button, Row, Col, Statistic, Table, Tag, Spin } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  InboxOutlined,
  WarningOutlined,
  AlertOutlined,
} from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Inventory } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import InventoryReportTutorial from '@/components/tutorial/InventoryReportTutorial';

export default function InventoryReportPage() {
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
      }
    } catch (error) {
      console.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  // Calculate metrics
  const totalItems = inventory.length;
  // Critical items: availableQty < (reorderLevel * 0.5)
  const criticalItems = inventory.filter(i => i.availableQty < (i.reorderLevel * 0.5)).length;
  // Low stock items: availableQty < reorderLevel BUT >= (reorderLevel * 0.5) - excludes critical
  const lowStockItems = inventory.filter(i => {
    const isLow = i.availableQty < i.reorderLevel;
    const isCritical = i.availableQty < (i.reorderLevel * 0.5);
    return isLow && !isCritical; // Low but not critical
  }).length;
  const totalValue = inventory.reduce((sum, i) => sum + ((i.costPerUnit || 0) * i.availableQty), 0);

  // Stock by category - dynamically calculate from actual inventory data
  const categoryMap = new Map<string, { items: number; value: number }>();
  
  inventory.forEach(item => {
    const category = item.category || 'Uncategorized';
    const current = categoryMap.get(category) || { items: 0, value: 0 };
    categoryMap.set(category, {
      items: current.items + 1,
      value: current.value + ((item.costPerUnit || 0) * item.availableQty),
    });
  });

  // Convert map to array and sort by value (descending)
  const categoryData = Array.from(categoryMap.entries())
    .map(([category, data]) => ({
      category,
      items: data.items,
      value: data.value,
    }))
    .sort((a, b) => b.value - a.value);


  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <InventoryReportTutorial />;
  }

  // Show loading spinner during initial load
  if (tenantLoading || (loading && inventory.length === 0)) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" tip="Loading inventory report..." />
      </div>
    );
  }

  const lowStockColumns: ColumnsType<Inventory> = [
    {
      title: 'Material Code',
      dataIndex: 'materialCode',
      key: 'materialCode',
    },
    {
      title: 'Description',
      dataIndex: 'materialDescription',
      key: 'materialDescription',
    },
    {
      title: 'Current Stock',
      dataIndex: 'availableQty',
      key: 'availableQty',
      render: (qty, record) => (
        <span className={qty < (record.reorderLevel * 0.5) ? 'text-red-600 font-bold' : 'text-orange-600'}>
          {qty} {record.unitOfMeasure}
        </span>
      ),
    },
    {
      title: 'Reorder Level',
      dataIndex: 'reorderLevel',
      key: 'reorderLevel',
      render: (qty, record) => `${qty} ${record.unitOfMeasure}`,
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, record) => {
        const percentage = (record.availableQty / record.reorderLevel) * 100;
        if (percentage < 50) {
          return <Tag color="red" icon={<AlertOutlined />}>CRITICAL</Tag>;
        }
        return <Tag color="orange" icon={<WarningOutlined />}>LOW</Tag>;
      },
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Inventory Report</h1>
      </div>

      {/* Summary Metrics */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Items"
              value={totalItems}
              prefix={<InboxOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Low Stock Items"
              value={lowStockItems}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Critical Items"
              value={criticalItems}
              prefix={<AlertOutlined />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Inventory Value"
              value={totalValue}
              prefix="₹"
              precision={2}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Charts */}
      <Row gutter={16} className="mb-6">
        <Col span={24}>
          <Card title="Stock by Category">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="items" fill="#1890ff" name="Number of Items" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* Low Stock Items Table */}
      <Card title="Low & Critical Stock Items">
        <Table
          columns={lowStockColumns}
          dataSource={inventory
            .filter(i => {
              const isLow = i.availableQty < i.reorderLevel;
              const isCritical = i.availableQty < (i.reorderLevel * 0.5);
              return isLow || isCritical;
            })
            .sort((a, b) => {
              // Sort by severity: Critical first, then Low
              const aIsCritical = a.availableQty < (a.reorderLevel * 0.5);
              const bIsCritical = b.availableQty < (b.reorderLevel * 0.5);
              if (aIsCritical && !bIsCritical) return -1;
              if (!aIsCritical && bIsCritical) return 1;
              // If same severity, sort by availableQty ascending (most critical first)
              return a.availableQty - b.availableQty;
            })}
          rowKey="materialCode"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
            showTotal: (total) => `Total ${total} items`,
          }}
        />
      </Card>
    </div>
  );
}
