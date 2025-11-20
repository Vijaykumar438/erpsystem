'use client';

import { useRouter } from 'next/navigation';
import { Result, Button, Space } from 'antd';
import { HomeOutlined, ArrowLeftOutlined, SearchOutlined } from '@ant-design/icons';

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-orange-50">
      <div className="max-w-2xl w-full px-4">
        <Result
          status="404"
          title={
            <span className="text-4xl font-bold text-gray-800">404</span>
          }
          subTitle={
            <div className="space-y-2">
              <p className="text-lg text-gray-600">
                Oops! The page you're looking for doesn't exist.
              </p>
              <p className="text-sm text-gray-500">
                The page might have been moved, deleted, or you may have entered an incorrect URL.
              </p>
            </div>
          }
          extra={
            <Space size="middle" direction="vertical" className="w-full">
              <Space>
                <Button 
                  type="primary" 
                  size="large"
                  icon={<HomeOutlined />} 
                  onClick={() => router.push('/dashboard')}
                >
                  Go to Dashboard
                </Button>
                <Button 
                  size="large"
                  icon={<ArrowLeftOutlined />} 
                  onClick={() => router.back()}
                >
                  Go Back
                </Button>
              </Space>
              <div className="text-center text-sm text-gray-500 mt-4">
                <p>Common pages:</p>
                <Space className="mt-2">
                  <Button 
                    type="link" 
                    onClick={() => router.push('/dashboard')}
                    className="!px-2"
                  >
                    Dashboard
                  </Button>
                  <Button 
                    type="link" 
                    onClick={() => router.push('/production/orders')}
                    className="!px-2"
                  >
                    Production
                  </Button>
                  <Button 
                    type="link" 
                    onClick={() => router.push('/inventory/management')}
                    className="!px-2"
                  >
                    Inventory
                  </Button>
                  <Button 
                    type="link" 
                    onClick={() => router.push('/orders/customer-orders')}
                    className="!px-2"
                  >
                    Orders
                  </Button>
                </Space>
              </div>
            </Space>
          }
        >
          <div className="text-center">
            <div className="inline-block p-4 bg-blue-100 rounded-full mb-4">
              <SearchOutlined className="text-6xl text-blue-500" />
            </div>
          </div>
        </Result>
      </div>
    </div>
  );
}

