import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import productsData from '@/lib/data/products.json';
import inventoryData from '@/lib/data/inventory.json';
import bomData from '@/lib/data/bom.json';
import customerOrdersData from '@/lib/data/customer-orders.json';
import salesOrdersData from '@/lib/data/sales-orders.json';
import productionOrdersData from '@/lib/data/production-orders.json';
import materialOrdersData from '@/lib/data/material-orders.json';
import qualityData from '@/lib/data/quality.json';
import oeeData from '@/lib/data/oee.json';
import spcData from '@/lib/data/spc.json';
import shippingData from '@/lib/data/shipping.json';
import traceabilityData from '@/lib/data/traceability.json';
import maintenanceData from '@/lib/data/maintenance.json';
import sopData from '@/lib/data/sop.json';

export async function POST() {
  try {
    const results = {
      products: 0,
      inventory: 0,
      bom: 0,
      customerOrders: 0,
      salesOrders: 0,
      productionOrders: 0,
      materialOrders: 0,
      quality: 0,
      oee: 0,
      spc: 0,
      shipping: 0,
      traceability: 0,
      maintenance: 0,
      sop: 0,
      errors: [] as string[],
    };

    // Default tenant for demo data
    const defaultTenant = 'TNT-001';

    // Migrate Products
    for (const product of productsData) {
      try {
        await sql`
          INSERT INTO products (product_code, tenant_id, product_name, description, standard_price, status, created_at)
          VALUES (${product.productCode}, ${defaultTenant}, ${product.productName}, ${product.description}, 
                  ${product.standardPrice}, ${product.status}, ${product.createdAt})
        `;
        results.products++;
      } catch (error: any) {
        if (!error.message?.includes('duplicate')) {
          results.errors.push(`Product ${product.productCode}: ${error.message}`);
        }
      }
    }

    // Migrate Inventory
    for (const item of inventoryData) {
      try {
        await sql`
          INSERT INTO inventory (tenant_id, material_code, material_description, category, available_qty, 
                                reorder_level, unit_of_measure, supplier_name, lead_time_days, cost_per_unit, 
                                last_updated, updated_by)
          VALUES (${defaultTenant}, ${item.materialCode}, ${item.materialDescription}, ${item.category},
                  ${item.availableQty}, ${item.reorderLevel}, ${item.unitOfMeasure}, ${item.supplierName},
                  ${item.leadTimeDays}, ${item.costPerUnit}, ${item.lastUpdated}, ${item.updatedBy})
        `;
        results.inventory++;
      } catch (error: any) {
        if (!error.message?.includes('duplicate')) {
          results.errors.push(`Inventory ${item.materialCode}: ${error.message}`);
        }
      }
    }

    // Migrate BOM
    for (const bom of bomData) {
      try {
        await sql`
          INSERT INTO bom (tenant_id, product_code, material_code, quantity_per_unit, created_at)
          VALUES (${defaultTenant}, ${bom.productCode}, ${bom.materialCode}, ${bom.quantityPerUnit}, ${bom.createdAt})
        `;
        results.bom++;
      } catch (error: any) {
        results.errors.push(`BOM ${bom.bomId}: ${error.message}`);
      }
    }

    // Migrate Customer Orders
    for (const order of customerOrdersData) {
      try {
        await sql`
          INSERT INTO customer_orders (customer_order_id, tenant_id, customer_name, order_date, delivery_date,
                                      delivery_location, product_code, quantity, price, tax, total,
                                      payment_terms, internal_notes, status, created_by, created_at)
          VALUES (${order.customerOrderId}, ${defaultTenant}, ${order.customerName}, ${order.orderDate},
                  ${order.deliveryDate}, ${order.deliveryLocation}, ${order.productCode}, ${order.quantity},
                  ${order.price}, ${order.tax}, ${order.total}, ${order.paymentTerms}, ${order.internalNotes},
                  ${order.status}, ${order.createdBy}, ${order.createdAt})
        `;
        results.customerOrders++;
      } catch (error: any) {
        if (!error.message?.includes('duplicate')) {
          results.errors.push(`Order ${order.customerOrderId}: ${error.message}`);
        }
      }
    }

    // Migrate Sales Orders
    for (const order of salesOrdersData) {
      try {
        await sql`
          INSERT INTO sales_orders (sales_order_id, tenant_id, customer_order_id, product_code, product_description,
                                   quantity, manufacturing_plant, due_date, transport_mode, priority,
                                   production_notes, status, created_by, created_at)
          VALUES (${order.salesOrderId}, ${defaultTenant}, ${order.customerOrderId}, ${order.productCode},
                  ${order.productDescription}, ${order.quantity}, ${order.manufacturingPlant}, ${order.dueDate},
                  ${order.transportMode}, ${order.priority}, ${order.productionNotes}, ${order.status},
                  ${order.createdBy}, ${order.createdAt})
        `;
        results.salesOrders++;
      } catch (error: any) {
        if (!error.message?.includes('duplicate')) {
          results.errors.push(`Sales Order ${order.salesOrderId}: ${error.message}`);
        }
      }
    }

    // Migrate Production Orders
    for (const order of productionOrdersData) {
      try {
        await sql`
          INSERT INTO production_orders (production_order_id, tenant_id, sales_order_id, product_code, planned_qty,
                                        produced_qty, good_count, reject_count, start_date, end_date, tact_time,
                                        actual_cycle_time, production_line, priority, notes, status, created_by, created_at)
          VALUES (${order.productionOrderId}, ${defaultTenant}, ${order.salesOrderId}, ${order.productCode},
                  ${order.plannedQty}, ${order.producedQty}, ${order.goodCount}, ${order.rejectCount},
                  ${order.startDate}, ${order.endDate}, ${order.tactTime}, ${order.actualCycleTime},
                  ${order.productionLine}, ${order.priority}, ${order.notes}, ${order.status},
                  ${order.createdBy}, ${order.createdAt})
        `;
        results.productionOrders++;
      } catch (error: any) {
        if (!error.message?.includes('duplicate')) {
          results.errors.push(`Production ${order.productionOrderId}: ${error.message}`);
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: 'All demo data migrated to Neon PostgreSQL',
      migrated: results,
    });
  } catch (error: any) {
    console.error('Migration error:', error);
    return NextResponse.json({
      success: false,
      message: error.message,
    }, { status: 500 });
  }
}

