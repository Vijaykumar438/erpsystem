'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Tag, Upload, notification } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { UploadFile } from 'antd';
import {
  PlusOutlined,
  UploadOutlined,
  FileTextOutlined,
  DownloadOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { SOP } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api, authenticatedFetch } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import SOPLibraryTutorial from '@/components/tutorial/SOPLibraryTutorial';

const { TextArea } = Input;

export default function SOPLibraryPage() {
  const [sops, setSops] = useState<SOP[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [form] = Form.useForm();
  const { tenantId, isLoading: tenantLoading, session } = useTenantId();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchSOPs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  const fetchSOPs = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const response = await api.get(`/api/sop?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        const sops = data.data || [];
        // Validate that all SOPs have sopId
        const validSops = sops.filter((sop: SOP) => {
          if (!sop.sopId) {
            console.warn('SOP missing sopId:', sop);
            return false;
          }
          return true;
        });
        setSops(validSops);
        if (validSops.length !== sops.length) {
          console.warn(`Filtered out ${sops.length - validSops.length} SOPs with missing IDs`);
        }
      } else {
        message.error(data.message || 'Failed to load SOPs');
      }
    } catch (error) {
      console.error('Fetch SOPs error:', error);
      message.error('Failed to load SOPs');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = () => {
    form.resetFields();
    setFileList([]);
    form.setFieldsValue({ version: '1.0', status: 'active' });
    setModalOpen(true);
  };

  const handleSubmit = async (values: any) => {
    if (fileList.length === 0) {
      message.warning('Please select a file to upload');
      return;
    }

    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    const uploadFile = fileList[0];
    if (!uploadFile) {
      message.warning('Please select a file to upload');
      return;
    }

    // Extract the actual File object from UploadFile
    // originFileObj is set in beforeUpload handler
    const file = uploadFile.originFileObj;
    if (!file || !(file instanceof File)) {
      message.error('Invalid file. Please select the file again.');
      return;
    }

    // Validate file type on frontend
    const fileName = file.name.toLowerCase();
    const isPdf = fileName.endsWith('.pdf');
    const isDocx = fileName.endsWith('.docx');
    
    if (!isPdf && !isDocx) {
      message.error('Only PDF and DOCX files are allowed');
      return;
    }

    // Validate file size (10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size && file.size > maxSize) {
      message.error('File size exceeds 10MB limit');
      return;
    }

    setLoading(true);
    try {
      // Create FormData
      const formData = new FormData();
      formData.append('file', file);
      formData.append('tenantId', tenantId);
      formData.append('sopCode', values.sopCode);
      formData.append('title', values.title);
      formData.append('category', values.category);
      if (values.linkedEntity) {
        formData.append('linkedEntity', values.linkedEntity);
      }
      formData.append('version', values.version || '1.0');
      if (values.description) {
        formData.append('description', values.description);
      }
      formData.append('status', values.status || 'active');
      if (session?.user?.email) {
        formData.append('uploadedBy', session.user.email);
      }

      // Use authenticatedFetch for FormData - it will handle auth headers correctly
      const response = await authenticatedFetch('/api/sop', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (data.success) {
        message.success('SOP uploaded successfully');
        setModalOpen(false);
        fetchSOPs();
      } else {
        // Show detailed error notification
        const status = response.status;
        const errorMessage = data.message || 'Upload failed';
        const file = fileList[0];
        
        // Format file size
        const formatFileSize = (bytes: number) => {
          if (bytes === 0) return '0 Bytes';
          const k = 1024;
          const sizes = ['Bytes', 'KB', 'MB', 'GB'];
          const i = Math.floor(Math.log(bytes) / Math.log(k));
          return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
        };
        
        // Get file extension
        const getFileExtension = (filename: string) => {
          return filename.split('.').pop()?.toUpperCase() || 'Unknown';
        };
        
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
              'Ensure the file is selected and all form fields are completed',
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
            'The resource may have been deleted or moved',
            'Try refreshing the page',
            'Verify the SOP code or ID is correct',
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
              'An SOP with this code or similar details already exists',
              'Try using a different SOP code or check existing SOPs',
              'Consider updating the version number if this is a new version',
            ];
          } else if (errorMessage.includes('File') || errorMessage.includes('file')) {
            errorType = 'File Error';
            troubleshootingTips = [
              'The file may be corrupted or in an unsupported format',
              'Try uploading a different file',
              'Ensure the file is not too large (recommended: under 10MB)',
              'Check that the file extension is supported (PDF, DOC, DOCX, etc.)',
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
          message: 'Failed to Upload SOP',
          description: (
            <div>
              <div style={{ marginBottom: '12px', color: '#262626' }}>
                {errorMessage}
              </div>
              {file && (
                <div style={{ padding: '8px', backgroundColor: '#e6f7ff', borderRadius: '4px', border: '1px solid #91d5ff', marginBottom: '12px' }}>
                  <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>File Details:</div>
                  <div style={{ fontSize: '13px', color: '#595959', lineHeight: '1.6' }}>
                    <div><strong>File Name:</strong> {file.name}</div>
                    <div><strong>File Size:</strong> {formatFileSize(file.size || 0)}</div>
                    <div><strong>File Type:</strong> {getFileExtension(file.name)}</div>
                    {file.type && (
                      <div><strong>MIME Type:</strong> {file.type}</div>
                    )}
                  </div>
                </div>
              )}
              <div style={{ padding: '8px', backgroundColor: '#fff2f0', borderRadius: '4px', border: '1px solid #ffccc7', marginBottom: '12px' }}>
                <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Error Details:</div>
                <div style={{ fontSize: '13px', color: '#595959', lineHeight: '1.6' }}>
                  <div><strong>Error Type:</strong> {errorType}</div>
                  <div><strong>HTTP Status:</strong> {status}</div>
                  {values.sopCode && (
                    <div><strong>SOP Code:</strong> {values.sopCode}</div>
                  )}
                  {values.title && (
                    <div><strong>Title:</strong> {values.title}</div>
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
      const file = fileList[0];
      const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
      };
      
      notification.error({
        message: 'Failed to Upload SOP',
        description: (
          <div>
            <div style={{ marginBottom: '12px', color: '#262626' }}>
              {error.message || 'An unexpected error occurred while uploading the SOP'}
            </div>
            {file && (
              <div style={{ padding: '8px', backgroundColor: '#e6f7ff', borderRadius: '4px', border: '1px solid #91d5ff', marginBottom: '12px' }}>
                <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>File Details:</div>
                <div style={{ fontSize: '13px', color: '#595959', lineHeight: '1.6' }}>
                  <div><strong>File Name:</strong> {file.name}</div>
                  <div><strong>File Size:</strong> {formatFileSize(file.size || 0)}</div>
                </div>
              </div>
            )}
            <div style={{ padding: '8px', backgroundColor: '#fff2f0', borderRadius: '4px', border: '1px solid #ffccc7' }}>
              <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Possible Causes:</div>
              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#595959', lineHeight: '1.8' }}>
                <li>Network connection issue - check your internet connection</li>
                <li>Server is temporarily unavailable - try again in a few moments</li>
                <li>Request timeout - the file may be too large or upload took too long</li>
                <li>File may be corrupted - try uploading a different file</li>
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

  const handleView = async (sop: SOP) => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }
    // For viewing, fetch with auth and create blob URL
    const url = `/api/sop/${sop.sopId}?tenantId=${tenantId}`;
    try {
      const response = await authenticatedFetch(url);
      if (!response.ok) {
        throw new Error('Failed to load file');
      }
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      window.open(blobUrl, '_blank');
      // Clean up after a delay
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
    } catch (error) {
      console.error('View error:', error);
      message.error('Failed to view file');
    }
  };

  const handleDownload = async (sop: SOP) => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }
    // Download file with authentication
    const url = `/api/sop/${sop.sopId}?tenantId=${tenantId}`;
    try {
      const response = await authenticatedFetch(url);
      if (!response.ok) {
        throw new Error('Failed to download file');
      }
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = sop.fileName || `sop-${sop.sopCode}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(downloadUrl);
      document.body.removeChild(a);
      message.success('File downloaded successfully');
    } catch (error) {
      console.error('Download error:', error);
      message.error('Failed to download file');
    }
  };

  const handleDelete = (sop: SOP) => {
    Modal.confirm({
      title: 'Delete SOP',
      content: `Are you sure you want to delete ${sop.title}?`,
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          if (!tenantId) {
            message.error('Please select a tenant');
            return;
          }
          
          if (!sop.sopId) {
            message.error('SOP ID is missing. Cannot delete.');
            return;
          }
          
          const response = await api.delete(`/api/sop/${sop.sopId}?tenantId=${tenantId}`);
          const data = await response.json();
          if (data.success) {
            message.success('SOP deleted successfully');
            fetchSOPs();
          } else {
            message.error(data.message || 'Failed to delete SOP');
          }
        } catch (error) {
          console.error('Delete error:', error);
          message.error('Failed to delete SOP');
        }
      },
    });
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      station_operation: 'blue',
      product: 'green',
      general: 'purple',
      maintenance: 'orange',
    };
    return colors[category] || 'default';
  };

  const columns: ColumnsType<SOP> = [
    {
      title: 'Code',
      dataIndex: 'sopCode',
      key: 'sopCode',
      width: 100,
    },
    {
      title: 'SOP Title',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      render: (cat) => (
        <Tag color={getCategoryColor(cat)}>
          {cat.replace('_', ' ').toUpperCase()}
        </Tag>
      ),
      filters: [
        { text: 'Station/Operation', value: 'station_operation' },
        { text: 'Product', value: 'product' },
        { text: 'General', value: 'general' },
        { text: 'Maintenance', value: 'maintenance' },
      ],
      onFilter: (value, record) => record.category === value,
    },
    {
      title: 'Version',
      dataIndex: 'version',
      key: 'version',
      width: 80,
    },
    {
      title: 'Uploaded',
      dataIndex: 'uploadedAt',
      key: 'uploadedAt',
      render: (date) => dayjs(date).format('MMM DD, YYYY'),
      sorter: (a, b) => new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime(),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      render: (_, record) => (
        <div className="flex gap-2">
          <Button 
            size="small" 
            icon={<FileTextOutlined />} 
            title="View"
            onClick={() => handleView(record)}
          >
            View
          </Button>
          <Button 
            size="small" 
            icon={<DownloadOutlined />} 
            title="Download"
            onClick={() => handleDownload(record)}
          >
            Download
          </Button>
          <Button
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          />
        </div>
      ),
    },
  ];

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <SOPLibraryTutorial />;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">SOP Library</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleUpload}
          size="large"
        >
          Upload SOP
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table
          columns={columns}
          dataSource={sops}
          rowKey="sopId"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} SOPs`,
          }}
        />
      </div>

      {/* Upload Modal */}
      <Modal
        title="Upload SOP Document"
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
            name="title"
            label="SOP Title"
            rules={[{ required: true, message: 'Title is required' }]}
          >
            <Input placeholder="Enter SOP title" />
          </Form.Item>

          <Form.Item
            name="sopCode"
            label="SOP Code"
            rules={[{ required: true, message: 'SOP code is required' }]}
          >
            <Input placeholder="e.g., SOP-005" />
          </Form.Item>

          <Form.Item
            name="category"
            label="Category"
            rules={[{ required: true, message: 'Category is required' }]}
          >
            <Select
              placeholder="Select category"
              options={[
                { value: 'station_operation', label: 'Station/Operation' },
                { value: 'product', label: 'Product' },
                { value: 'general', label: 'General' },
                { value: 'maintenance', label: 'Maintenance' },
              ]}
            />
          </Form.Item>

          <Form.Item name="linkedEntity" label="Linked To (Optional)">
            <Input placeholder="e.g., Station 1, Product Code" />
          </Form.Item>

          <Form.Item
            name="version"
            label="Version"
            rules={[{ required: true, message: 'Version is required' }]}
          >
            <Input placeholder="e.g., 1.0" />
          </Form.Item>

          <Form.Item label="Upload File" required>
            <Upload
              fileList={fileList}
              beforeUpload={(file) => {
                // Validate file type
                const fileName = file.name.toLowerCase();
                const isPdf = fileName.endsWith('.pdf');
                const isDocx = fileName.endsWith('.docx');
                
                if (!isPdf && !isDocx) {
                  message.error('Only PDF and DOCX files are allowed');
                  return false;
                }
                
                // Validate file size (10MB)
                const maxSize = 10 * 1024 * 1024;
                if (file.size && file.size > maxSize) {
                  message.error('File size exceeds 10MB limit');
                  return false;
                }
                
                // Create UploadFile object with originFileObj to preserve the File
                const uploadFile: UploadFile = {
                  uid: `${Date.now()}`,
                  name: file.name,
                  status: 'done',
                  originFileObj: file, // Preserve the original File object
                };
                
                setFileList([uploadFile]);
                return false; // Prevent auto upload
              }}
              onRemove={() => setFileList([])}
              maxCount={1}
              accept=".pdf,.docx"
            >
              <Button icon={<UploadOutlined />}>Choose File or Drag & Drop</Button>
            </Upload>
            <p className="text-xs text-gray-500 mt-2">Supported: PDF, DOCX only (Max 10MB)</p>
          </Form.Item>

          <Form.Item name="description" label="Description">
            <TextArea rows={3} placeholder="Optional description" />
          </Form.Item>

          <Form.Item name="status" label="Status" initialValue="active">
            <Select>
              <Select.Option value="active">Active</Select.Option>
              <Select.Option value="inactive">Inactive</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item className="mb-0">
            <div className="flex justify-end gap-2">
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading} icon={<UploadOutlined />}>
                Upload SOP
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
