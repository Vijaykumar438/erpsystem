'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Card, Row, Col, Statistic, Table, Tag, Button, Spin } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  InboxOutlined,
  ShoppingCartOutlined,
  ToolOutlined,
  CheckCircleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  WarningOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import relativeTime from 'dayjs/plugin/relativeTime';
import { CustomerOrder, ProductionOrder, Inventory, OEE, Product } from '@/lib/types';
import { useAuthStore } from '@/lib/store/authStore';
import { useTenantStore } from '@/lib/store/tenantStore';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import DashboardTutorial from '@/components/tutorial/DashboardTutorial';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(relativeTime);

export default function DashboardPage() {
  const router = useRouter();
  const { session } = useAuthStore();
  const { selectedTenantId } = useTenantStore();
  const [customerOrders, setCustomerOrders] = useState<CustomerOrder[]>([]);
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [oeeData, setOeeData] = useState<OEE[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [materialOrders, setMaterialOrders] = useState<any[]>([]);
  const [dashboardKPIs, setDashboardKPIs] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    // Set initial client-side time to avoid hydration mismatch (India timezone)
    const indiaTime = dayjs().tz('Asia/Kolkata').format('MMM DD, YYYY HH:mm:ss');
    setCurrentTime(indiaTime);
    
    // Only fetch if session is available
    if (session) {
      fetchAllData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, selectedTenantId]); // Re-fetch when session or tenant changes

  const fetchAllData = async (forceRefresh = false) => {
    // Get tenantId - super_admin uses selectedTenantId, others use session tenantId
    const tenantId = session?.user?.role === 'super_admin' 
      ? selectedTenantId 
      : session?.user?.tenantId;
    
    // Don't fetch if no tenantId (unless super_admin hasn't selected a tenant yet)
    if (!tenantId && session?.user?.role !== 'super_admin') {
      console.warn('[Dashboard] No tenantId available, skipping fetch');
      return;
    }

    // For super_admin, wait for tenant selection
    if (session?.user?.role === 'super_admin' && !selectedTenantId) {
      console.warn('[Dashboard] Super admin: Please select a tenant');
      return;
    }

    setLoading(true);
    try {
      // Fetch dashboard KPIs from new API
      // If forceRefresh is true, skip cache to get fresh data
      const dashboardUrl = forceRefresh 
        ? `/api/dashboard/data?tenantId=${tenantId}&useCache=false`
        : `/api/dashboard/data?tenantId=${tenantId}`;
      
      const [dashboardRes, coRes, poRes, invRes, oeeRes, prodRes, moRes] = await Promise.all([
        api.get(dashboardUrl),
        api.get(`/api/orders/customer-orders?tenantId=${tenantId}`),
        api.get(`/api/production/orders?tenantId=${tenantId}`),
        api.get(`/api/inventory?tenantId=${tenantId}`),
        api.get(`/api/quality/oee?tenantId=${tenantId}`),
        api.get(`/api/products?tenantId=${tenantId}`),
        api.get(`/api/production/material-orders?tenantId=${tenantId}`),
      ]);

      const [dashboardData, coData, poData, invData, oeeDataRes, prodData, moData] = await Promise.all([
        dashboardRes.json(),
        coRes.json(),
        poRes.json(),
        invRes.json(),
        oeeRes.json(),
        prodRes.json(),
        moRes.json(),
      ]);

      if (dashboardData.success) {
        setDashboardKPIs(dashboardData.data);
        // Log refresh for debugging (India timezone)
        if (forceRefresh) {
          const indiaTime = dayjs.utc(dashboardData.data.lastRefresh).tz('Asia/Kolkata').format('MMM DD, YYYY HH:mm:ss');
          console.log('[Dashboard] Data refreshed at:', indiaTime, '(IST)');
        }
      }
      if (coData.success) setCustomerOrders(coData.data || []);
      if (poData.success) setProductionOrders(poData.data || []);
      if (invData.success) setInventory(invData.data || []);
      if (oeeDataRes.success) setOeeData(oeeDataRes.data || []);
      if (prodData.success) setProducts(prodData.data || []);
      if (moData.success) setMaterialOrders(moData.data || []);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // KPI Calculations - Use dashboard API data if available, fallback to calculated
  const totalOrders = dashboardKPIs?.totalOrders ?? customerOrders.length;
  const ordersInProgress = dashboardKPIs?.ordersInProgress ?? customerOrders.filter(co => 
    ['submitted', 'approved', 'in_production'].includes(co.status)
  ).length;
  const ordersCompleted = dashboardKPIs?.ordersCompleted ?? customerOrders.filter(co => co.status === 'completed').length;
  const productionTarget = dashboardKPIs?.productionTarget ?? productionOrders
    .filter(po => ['in_progress', 'draft'].includes(po.status))
    .reduce((sum, po) => sum + po.plannedQty, 0);
  const productionActual = dashboardKPIs?.productionActual ?? productionOrders
    .filter(po => po.status === 'completed')
    .reduce((sum, po) => sum + po.producedQty, 0);
  const rejectionRate = dashboardKPIs?.rejectionRate ?? (productionActual > 0 
    ? (productionOrders.reduce((sum, po) => sum + po.rejectCount, 0) / productionActual) * 100 
    : 0);
  const inventoryAlerts = dashboardKPIs?.inventoryAlerts ?? inventory.filter(i => i.lowStockFlag).length;
  const currentOEE = dashboardKPIs?.oeeLive ?? (oeeData.length > 0 
    ? oeeData[oeeData.length - 1].oeeValue 
    : 0);
  const shiftStatus = dashboardKPIs?.shiftStatus ?? 'active';
  
  const inventoryItemsCount = inventory.filter(i => i.availableQty > 0).length;
  const activeProduction = productionOrders.filter(po => po.status === 'in_progress').length;
  
  // Material shortage alerts
  const materialShortages = materialOrders.filter(mo => mo.shortageFlag).length;

  // Production trend data (last 7 days) - Calculate from actual database data
  const calculateProductionTrend = () => {
    const today = dayjs();
    const last7Days = Array.from({ length: 7 }, (_, i) => today.subtract(i, 'day'));
    
    return last7Days.reverse().map(date => {
      const dateStr = date.format('YYYY-MM-DD');
      const dateLabel = date.format('MMM DD');
      
      // For planned: Include orders that were planned/active on this date
      const plannedOrders = productionOrders.filter(po => {
        const startDate = po.startDate ? dayjs(po.startDate).format('YYYY-MM-DD') : null;
        const endDate = po.endDate ? dayjs(po.endDate).format('YYYY-MM-DD') : null;
        const createdDate = po.createdAt ? dayjs(po.createdAt).format('YYYY-MM-DD') : null;
        
        // Include if order was active on this date (between start and end, or created on this date)
        return (startDate && dateStr >= startDate && (!endDate || dateStr <= endDate)) ||
               (!startDate && createdDate === dateStr);
      });
      
      // For produced/good/rejected: Include orders that were completed or had production on this date
      const productionOrdersForDate = productionOrders.filter(po => {
        const endDate = po.endDate ? dayjs(po.endDate).format('YYYY-MM-DD') : null;
        const createdDate = po.createdAt ? dayjs(po.createdAt).format('YYYY-MM-DD') : null;
        const startDate = po.startDate ? dayjs(po.startDate).format('YYYY-MM-DD') : null;
        
        // Include if order ended on this date, or if it's in progress and started on/before this date
        return endDate === dateStr || 
               (po.status === 'completed' && endDate === dateStr) ||
               (po.status === 'in_progress' && startDate && dateStr >= startDate) ||
               (!endDate && createdDate === dateStr);
      });
      
      // Calculate totals for this date
      const planned = plannedOrders.reduce((sum, po) => sum + (po.plannedQty || 0), 0);
      const produced = productionOrdersForDate.reduce((sum, po) => sum + (po.producedQty || 0), 0);
      const good = productionOrdersForDate.reduce((sum, po) => sum + (po.goodCount || 0), 0);
      const rejected = productionOrdersForDate.reduce((sum, po) => sum + (po.rejectCount || 0), 0);
      
      return {
        date: dateLabel,
        planned,
        produced,
        good,
        rejected,
      };
    });
  };

  const productionTrendData = calculateProductionTrend();

  // Top products by production
  const topProducts = productionOrders.reduce((acc: any[], po) => {
    const existing = acc.find(p => p.productCode === po.productCode);
    if (existing) {
      existing.quantity += po.producedQty;
    } else {
      acc.push({
        productCode: po.productCode,
        quantity: po.producedQty,
      });
    }
    return acc;
  }, [])
  .sort((a, b) => b.quantity - a.quantity)
  .slice(0, 3);

  const totalProduced = topProducts.reduce((sum, p) => sum + p.quantity, 0);
  const topProductsWithPercentage = topProducts.map(p => ({
    ...p,
    percentage: totalProduced > 0 ? Math.round((p.quantity / totalProduced) * 100) : 0,
    productName: products.find(prod => prod.productCode === p.productCode)?.productName || p.productCode,
  }));

  // Low stock items
  const lowStockItems = inventory
    .filter(item => item.availableQty < item.reorderLevel)
    .sort((a, b) => (a.availableQty / a.reorderLevel) - (b.availableQty / b.reorderLevel))
    .slice(0, 5);

  // Recent orders
  const recentOrders = customerOrders
    .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())
    .slice(0, 5);

  // Active production orders with progress
  const activeProductionOrders = productionOrders
    .filter(po => po.status === 'in_progress')
    .map(po => ({
      ...po,
      progressPercentage: po.plannedQty > 0 ? Math.round((po.producedQty / po.plannedQty) * 100) : 0,
      productName: products.find(p => p.productCode === po.productCode)?.productName || po.productCode,
    }));

  const productionColumns: ColumnsType<any> = [
    {
      title: 'PO-ID',
      dataIndex: 'productionOrderId',
      key: 'productionOrderId',
      width: 100,
    },
    {
      title: 'Product',
      dataIndex: 'productName',
      key: 'productName',
      ellipsis: true,
    },
    {
      title: 'Progress',
      key: 'progress',
      width: 200,
      render: (_, record) => (
        <div>
          <div className="text-xs text-gray-600 mb-1">
            {record.producedQty}/{record.plannedQty}
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${record.progressPercentage}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 100,
      render: () => <Tag color="processing">ACTIVE</Tag>,
    },
  ];

  const getStockIcon = (item: Inventory) => {
    const percentage = (item.availableQty / item.reorderLevel) * 100;
    if (percentage < 50) return '🔴';
    if (percentage < 100) return '🟡';
    return '🟢';
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { color: string; text: string }> = {
      approved: { color: 'success', text: 'Approved' },
      in_production: { color: 'processing', text: 'In Production' },
      submitted: { color: 'warning', text: 'Pending' },
    };
    return badges[status] || { color: 'default', text: status };
  };

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <DashboardTutorial />;
  }

  // Show loading spinner during initial load
  if (loading && !dashboardKPIs) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" tip="Loading dashboard data..." />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <div className="flex items-center gap-3">
          <div className="text-sm text-gray-500">
            <span suppressHydrationWarning>
              Last updated: {dashboardKPIs?.lastRefresh ? dayjs.utc(dashboardKPIs.lastRefresh).tz('Asia/Kolkata').format('MMM DD, YYYY HH:mm:ss') : (currentTime || 'Loading...')}
            </span>
            {/* Shift Status - Hidden */}
            {/* {shiftStatus && (
              <Tag color="blue" className="ml-2">Shift: {shiftStatus}</Tag>
            )} */}
          </div>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => fetchAllData(true)}
            loading={loading}
            type="default"
            size="small"
            title="Refresh Dashboard Data"
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Alerts */}
      {(inventoryAlerts > 0 || materialShortages > 0) && (
        <div className="mb-6 space-y-2">
          {inventoryAlerts > 0 && (
            <Card className="bg-yellow-50 border-yellow-200">
              <div className="flex items-center gap-2">
                <WarningOutlined className="text-yellow-600 text-lg" />
                <span className="font-semibold text-yellow-800">
                  {inventoryAlerts} inventory item(s) are below reorder level
                </span>
                <Button 
                  type="link" 
                  size="small"
                  onClick={() => router.push('/inventory/management')}
                >
                  View Details →
                </Button>
              </div>
            </Card>
          )}
          {materialShortages > 0 && (
            <Card className="bg-red-50 border-red-200">
              <div className="flex items-center gap-2">
                <WarningOutlined className="text-red-600 text-lg" />
                <span className="font-semibold text-red-800">
                  {materialShortages} material order(s) have shortages
                </span>
                <Button 
                  type="link" 
                  size="small"
                  onClick={() => router.push('/production/material-orders')}
                >
                  View Details →
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* KPI Cards - DYNAMIC */}
      <Row gutter={[24, 24]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card 
            hoverable 
            onClick={() => router.push('/inventory/management')}
            className="cursor-pointer"
          >
            <Statistic
              title="Inventory Items"
              value={inventoryItemsCount}
              prefix={<InboxOutlined className="text-green-500" />}
              suffix="items"
              valueStyle={{ color: '#52c41a' }}
            />
            <div className="text-xs text-green-600 mt-2 flex items-center gap-1">
              <ArrowUpOutlined /> 5% from last week
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            hoverable 
            onClick={() => router.push('/orders/customer-orders')}
            className="cursor-pointer"
          >
            <Statistic
              title="Orders In Progress"
              value={ordersInProgress}
              prefix={<ShoppingCartOutlined className="text-blue-500" />}
              suffix="orders"
              valueStyle={{ color: '#1890ff' }}
            />
            <div className="text-xs text-gray-600 mt-2">
              Total: {totalOrders} • Completed: {ordersCompleted}
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            hoverable 
            onClick={() => router.push('/production/orders')}
            className="cursor-pointer"
          >
            <Statistic
              title="Production Active"
              value={activeProduction}
              prefix={<ToolOutlined className="text-cyan-500" />}
              suffix="orders"
              valueStyle={{ color: '#13c2c2' }}
            />
            <div className="text-xs text-gray-600 mt-2">
              Target: {productionTarget.toLocaleString()} • Actual: {productionActual.toLocaleString()}
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            hoverable 
            onClick={() => router.push('/quality/oee')}
            className="cursor-pointer"
          >
            <Statistic
              title="OEE (Live)"
              value={currentOEE}
              prefix={<CheckCircleOutlined className="text-green-500" />}
              suffix="%"
              precision={1}
              valueStyle={{ color: currentOEE >= 85 ? '#52c41a' : currentOEE >= 70 ? '#73d13d' : currentOEE >= 60 ? '#faad14' : '#f5222d' }}
            />
            <div className="text-xs text-gray-600 mt-2">
              {currentOEE >= 85 ? 'World Class' : currentOEE >= 70 ? 'Good' : currentOEE >= 60 ? 'Fair' : 'Poor'}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Additional KPI Cards */}
      <Row gutter={[24, 24]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card 
            hoverable 
            onClick={() => router.push('/production/orders')}
            className="cursor-pointer"
          >
            <Statistic
              title="Production Target"
              value={productionTarget}
              prefix={<ToolOutlined className="text-cyan-500" />}
              suffix="units"
              valueStyle={{ color: '#13c2c2' }}
            />
            <div className="text-xs text-gray-600 mt-2">
              Planned production quantity
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            hoverable 
            onClick={() => router.push('/production/orders')}
            className="cursor-pointer"
          >
            <Statistic
              title="Production Actual"
              value={productionActual}
              prefix={<CheckCircleOutlined className="text-green-500" />}
              suffix="units"
              valueStyle={{ color: '#52c41a' }}
            />
            <div className="text-xs text-gray-600 mt-2">
              Completed production quantity
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            hoverable 
            onClick={() => router.push('/quality/inspection')}
            className="cursor-pointer"
          >
            <Statistic
              title="Rejection Rate"
              value={rejectionRate}
              prefix={<WarningOutlined className="text-orange-500" />}
              suffix="%"
              precision={2}
              valueStyle={{ color: rejectionRate > 5 ? '#f5222d' : rejectionRate > 2 ? '#faad14' : '#52c41a' }}
            />
            <div className="text-xs text-gray-600 mt-2">
              Quality performance indicator
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            hoverable 
            onClick={() => router.push('/inventory/management')}
            className="cursor-pointer"
          >
            <Statistic
              title="Inventory Alerts"
              value={inventoryAlerts}
              prefix={<WarningOutlined className="text-red-500" />}
              suffix="items"
              valueStyle={{ color: inventoryAlerts > 0 ? '#f5222d' : '#52c41a' }}
            />
            <div className="text-xs text-gray-600 mt-2">
              Low stock items requiring attention
            </div>
          </Card>
        </Col>
      </Row>

      {/* Production Trend & Top Products */}
      <Row gutter={[24, 24]} className="mb-6">
        <Col xs={24} lg={16}>
          <Card 
            title="📈 Production Trend (Last 7 Days)" 
            extra={
              <Button 
                type="link" 
                onClick={() => router.push('/reports/production')}
              >
                View Details →
              </Button>
            }
          >
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={productionTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="planned" 
                  stroke="#bfbfbf" 
                  strokeDasharray="5 5" 
                  name="Planned" 
                />
                <Line 
                  type="monotone" 
                  dataKey="produced" 
                  stroke="#1890ff" 
                  strokeWidth={2} 
                  name="Produced" 
                />
                <Line 
                  type="monotone" 
                  dataKey="good" 
                  stroke="#52c41a" 
                  strokeWidth={2} 
                  name="Good" 
                />
                <Line 
                  type="monotone" 
                  dataKey="rejected" 
                  stroke="#f5222d" 
                  name="Rejected" 
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card 
            title="🏆 Top Products" 
            extra={
              <Button 
                type="link" 
                onClick={() => router.push('/inventory/products')}
              >
                View All →
              </Button>
            }
          >
            <div className="space-y-4">
              {topProductsWithPercentage.map((product, index) => (
                <div key={product.productCode}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                    </span>
                    <div className="flex-1">
                      <div className="font-semibold text-sm">{product.productName}</div>
                      <div className="text-xs text-gray-500">
                        {product.quantity.toLocaleString()} units ({product.percentage}%)
                      </div>
                    </div>
                    <ArrowUpOutlined className="text-green-500 text-xs" />
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${product.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
              {topProductsWithPercentage.length === 0 && (
                <div className="text-center text-gray-400 py-8">
                  No production data yet
                </div>
              )}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Low Stock Alerts & Recent Orders */}
      <Row gutter={[24, 24]} className="mb-6">
        <Col xs={24} lg={12}>
          <Card 
            title={
              <div className="flex items-center gap-2">
                <WarningOutlined className="text-red-500" />
                <span>Low Stock Alerts</span>
              </div>
            }
            extra={
              <Button 
                type="link" 
                onClick={() => router.push('/inventory/reorder')}
              >
                View Reorder Module →
              </Button>
            }
          >
            <div className="space-y-3">
              {lowStockItems.map((item) => {
                const percentage = Math.round((item.availableQty / item.reorderLevel) * 100);
                return (
                  <div key={item.materialCode} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span>{getStockIcon(item)}</span>
                      <div>
                        <div className="font-medium text-sm">{item.materialDescription}</div>
                        <div className="text-xs text-gray-500">
                          {item.availableQty}/{item.reorderLevel} {item.unitOfMeasure} ({percentage}%)
                        </div>
                      </div>
                    </div>
                    <Tag color={percentage < 50 ? 'red' : 'orange'}>
                      {percentage < 50 ? 'CRITICAL' : 'LOW'}
                    </Tag>
                  </div>
                );
              })}
              {lowStockItems.length === 0 && (
                <div className="text-center text-green-600 py-6">
                  <CheckCircleOutlined className="text-3xl mb-2" />
                  <div>All stock levels adequate</div>
                </div>
              )}
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card 
            title="📦 Recent Orders" 
            extra={
              <Button 
                type="link" 
                onClick={() => router.push('/orders/customer-orders')}
              >
                View All Orders →
              </Button>
            }
          >
            <div className="space-y-3">
              {recentOrders.map((order) => {
                const badge = getStatusBadge(order.status);
                const timeAgo = dayjs(order.orderDate).fromNow();
                return (
                  <div key={order.customerOrderId} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                    <div className="flex justify-between items-start mb-1">
                      <div>
                        <span className="font-semibold text-sm">{order.customerOrderId}</span>
                        <span className="text-gray-400 mx-2">|</span>
                        <span className="text-sm text-gray-600">{order.customerName}</span>
                      </div>
                      <Tag color={badge.color}>{badge.text}</Tag>
                    </div>
                    <div className="flex justify-between items-center text-xs text-gray-500">
                      <span>₹{order.total.toLocaleString()}</span>
                      <span>{timeAgo}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Active Production Orders */}
      <Card 
        title={
          <div className="flex items-center gap-2">
            <span>⏱️ Active Production Orders</span>
            <Tag color="processing">{activeProductionOrders.length} Running</Tag>
          </div>
        }
      >
        {activeProductionOrders.length > 0 ? (
          <Table
            columns={productionColumns}
            dataSource={activeProductionOrders}
            rowKey="productionOrderId"
            pagination={false}
            size="small"
          />
        ) : (
          <div className="text-center text-gray-400 py-8">
            No active production orders
          </div>
        )}
      </Card>
    </div>
  );
}
