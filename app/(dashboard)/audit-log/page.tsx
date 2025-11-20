'use client';

import { useState, useEffect } from 'react';
import { Table, DatePicker, Select, Tag, Modal, Button, Typography, Spin } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { AuditLog } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import AuditLogTutorial from '@/components/tutorial/AuditLogTutorial';
import { EyeOutlined } from '@ant-design/icons';

const { Text, Paragraph } = Typography;

const { RangePicker } = DatePicker;

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);
  const { tenantId, isLoading: tenantLoading } = useTenantId();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    if (!tenantLoading && tenantId) {
      fetchLogs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading]);

  const fetchLogs = async () => {
    if (!tenantId) return;
    
    setLoading(true);
    try {
      const response = await api.get(`/api/audit-log?tenantId=${tenantId}&limit=100`);
      const data = await response.json();
      
      if (data.success) {
        setLogs(data.data || []);
      } else {
        console.error('Failed to load audit logs:', data.message);
      }
    } catch (error) {
      console.error('Failed to load audit logs:', error);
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

  // Format JSON value for display
  const formatJsonValue = (value: string | null | undefined): string => {
    if (!value) return '-';
    try {
      const parsed = JSON.parse(value);
      // Format as key-value pairs for better readability
      const formatted = Object.entries(parsed)
        .map(([key, val]) => {
          // Format key (convert camelCase to readable)
          const readableKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
          // Format value
          let formattedVal = String(val);
          if (val === null) formattedVal = 'null';
          else if (typeof val === 'object') formattedVal = JSON.stringify(val);
          return `${readableKey}: ${formattedVal}`;
        })
        .join(', ');
      return formatted.length > 100 ? formatted.substring(0, 100) + '...' : formatted;
    } catch {
      // If not valid JSON, return as is (truncated)
      return value.length > 100 ? value.substring(0, 100) + '...' : value;
    }
  };

  // Render JSON value with modal for full view
  const renderJsonValue = (value: string | null | undefined, title: string) => {
    if (!value) return <Text type="secondary">-</Text>;
    
    try {
      const parsed = JSON.parse(value);
      const formatted = JSON.stringify(parsed, null, 2);
      const preview = formatJsonValue(value);
      
      return (
        <div className="flex items-center gap-2">
          <Text ellipsis style={{ maxWidth: 300 }}>
            {preview}
          </Text>
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => {
              Modal.info({
                title: `${title} - Full Details`,
                width: 800,
                content: (
                  <div className="mt-4">
                    <Paragraph>
                      <pre className="bg-gray-50 p-4 rounded overflow-auto max-h-96 text-sm">
                        {formatted}
                      </pre>
                    </Paragraph>
                  </div>
                ),
              });
            }}
          >
            View
          </Button>
        </div>
      );
    } catch {
      // If not valid JSON, show as plain text
      const preview = value.length > 100 ? value.substring(0, 100) + '...' : value;
      return (
        <div className="flex items-center gap-2">
          <Text ellipsis style={{ maxWidth: 300 }}>
            {preview}
          </Text>
          {value.length > 100 && (
            <Button
              type="link"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => {
                Modal.info({
                  title: `${title} - Full Details`,
                  width: 800,
                  content: (
                    <div className="mt-4">
                      <Paragraph>
                        <pre className="bg-gray-50 p-4 rounded overflow-auto max-h-96 text-sm">
                          {value}
                        </pre>
                      </Paragraph>
                    </div>
                  ),
                });
              }}
            >
              View
            </Button>
          )}
        </div>
      );
    }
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
      render: (value) => renderJsonValue(value, 'Old Value'),
      width: 300,
    },
    {
      title: 'New Value',
      dataIndex: 'newValue',
      key: 'newValue',
      render: (value) => renderJsonValue(value, 'New Value'),
      width: 300,
    },
    {
      title: 'IP Address',
      dataIndex: 'ipAddress',
      key: 'ipAddress',
    },
  ];

  if (isTutorialMode) {
    return <AuditLogTutorial />;
  }

  // Show loading spinner during initial load
  if (tenantLoading || (loading && logs.length === 0)) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" tip="Loading audit logs..." />
      </div>
    );
  }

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
