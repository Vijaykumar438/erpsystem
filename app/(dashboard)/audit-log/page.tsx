'use client';

import { useState, useEffect } from 'react';
import { Table, DatePicker, Select, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { AuditLog } from '@/lib/types';

const { RangePicker } = DatePicker;

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      // Generate mock audit logs
      const mockLogs: AuditLog[] = [
        {
          auditId: 1,
          userEmail: 'admin@acmeplastics.com',
          action: 'CREATE',
          entityType: 'CustomerOrder',
          entityId: 'CO-005',
          newValue: 'Created new customer order',
          ipAddress: '192.168.1.100',
          timestamp: '2024-11-17T10:00:00Z',
        },
        {
          auditId: 2,
          userEmail: 'operator1@acmeplastics.com',
          action: 'UPDATE',
          entityType: 'ProductionOrder',
          entityId: 'PO-002',
          oldValue: 'Status: scheduled',
          newValue: 'Status: in_progress',
          ipAddress: '192.168.1.101',
          timestamp: '2024-11-17T09:30:00Z',
        },
        {
          auditId: 3,
          userEmail: 'admin@acmeplastics.com',
          action: 'DELETE',
          entityType: 'Tenant',
          entityId: 'TNT-003',
          oldValue: 'Deleted tenant TestCorp',
          ipAddress: '192.168.1.100',
          timestamp: '2024-11-16T15:20:00Z',
        },
        {
          auditId: 4,
          userEmail: 'operator2@acmeplastics.com',
          action: 'CREATE',
          entityType: 'Quality',
          entityId: 'QC-002',
          newValue: 'Quality inspection completed',
          ipAddress: '192.168.1.102',
          timestamp: '2024-11-17T10:15:00Z',
        },
      ];
      setLogs(mockLogs);
    } catch (error) {
      console.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  const getActionColor = (action: string) => {
    const colors: Record<string, string> = {
      CREATE: 'green',
      UPDATE: 'blue',
      DELETE: 'red',
      LOGIN: 'purple',
      LOGOUT: 'default',
    };
    return colors[action] || 'default';
  };

  const columns: ColumnsType<AuditLog> = [
    {
      title: 'Timestamp',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (date) => dayjs(date).format('MMM DD, YYYY HH:mm:ss'),
      sorter: (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
      defaultSortOrder: 'descend',
    },
    {
      title: 'User',
      dataIndex: 'userEmail',
      key: 'userEmail',
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      render: (action) => (
        <Tag color={getActionColor(action)}>
          {action}
        </Tag>
      ),
      filters: [
        { text: 'Create', value: 'CREATE' },
        { text: 'Update', value: 'UPDATE' },
        { text: 'Delete', value: 'DELETE' },
      ],
      onFilter: (value, record) => record.action === value,
    },
    {
      title: 'Entity Type',
      dataIndex: 'entityType',
      key: 'entityType',
      filters: [
        { text: 'Customer Order', value: 'CustomerOrder' },
        { text: 'Production Order', value: 'ProductionOrder' },
        { text: 'Quality', value: 'Quality' },
        { text: 'Tenant', value: 'Tenant' },
      ],
      onFilter: (value, record) => record.entityType === value,
    },
    {
      title: 'Entity ID',
      dataIndex: 'entityId',
      key: 'entityId',
    },
    {
      title: 'Old Value',
      dataIndex: 'oldValue',
      key: 'oldValue',
      ellipsis: true,
    },
    {
      title: 'New Value',
      dataIndex: 'newValue',
      key: 'newValue',
      ellipsis: true,
    },
    {
      title: 'IP Address',
      dataIndex: 'ipAddress',
      key: 'ipAddress',
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Audit Log</h1>
        <div className="flex gap-3">
          <RangePicker />
          <Select
            defaultValue="all"
            style={{ width: 150 }}
            options={[
              { value: 'all', label: 'All Actions' },
              { value: 'CREATE', label: 'Create' },
              { value: 'UPDATE', label: 'Update' },
              { value: 'DELETE', label: 'Delete' },
            ]}
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table
          columns={columns}
          dataSource={logs}
          rowKey="auditId"
          loading={loading}
          scroll={{ x: 1400 }}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} audit records`,
            defaultPageSize: 20,
          }}
        />
      </div>
    </div>
  );
}
