import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';

export async function GET(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const tenantId = user.tenantId || request.nextUrl.searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
    }

    if (!canAccessTenant(user, tenantId)) {
      return forbiddenResponse('Cannot access another tenant\'s data');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);

    // Check if user_settings table exists, if not return defaults
    let tables: any[];
    if (dbType === 'mssql') {
      tables = await db.query(
        `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
         WHERE TABLE_CATALOG = ? AND TABLE_NAME = 'user_settings'`,
        [config.dbName]
      );
    } else {
      tables = await db.query(
        `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'user_settings'`,
        [config.dbName]
      );
    }

    if (tables.length === 0) {
      // Table doesn't exist, return defaults
      return NextResponse.json({
        success: true,
        data: {
          companyName: user.tenantName || 'Wondersys',
          timezone: 'Asia/Kolkata',
          dateFormat: 'DD/MM/YYYY',
          currency: 'INR',
          notifications: true,
          emailNotifications: true,
          lowStockAlerts: true,
          productionAlerts: true,
        },
      });
    }

    // Get user settings
    const rows: any = await db.query(
      'SELECT * FROM user_settings WHERE user_email = ?',
      [user.email]
    );

    if (rows.length === 0) {
      // No settings found, return defaults
      return NextResponse.json({
        success: true,
        data: {
          companyName: user.tenantName || 'Wondersys',
          timezone: 'Asia/Kolkata',
          dateFormat: 'DD/MM/YYYY',
          currency: 'INR',
          notifications: true,
          emailNotifications: true,
          lowStockAlerts: true,
          productionAlerts: true,
        },
      });
    }

    const settings = rows[0];
    return NextResponse.json({
      success: true,
      data: {
        companyName: settings.company_name || user.tenantName || 'Wondersys',
        timezone: settings.timezone || 'Asia/Kolkata',
        dateFormat: settings.date_format || 'DD/MM/YYYY',
        currency: settings.currency || 'INR',
        notifications: settings.notifications === 1 || settings.notifications === true,
        emailNotifications: settings.email_notifications === 1 || settings.email_notifications === true,
        lowStockAlerts: settings.low_stock_alerts === 1 || settings.low_stock_alerts === true,
        productionAlerts: settings.production_alerts === 1 || settings.production_alerts === true,
      },
    });
  } catch (error: any) {
    console.error('Get settings error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to get settings' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const tenantId = body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
    }

    if (!canAccessTenant(user, tenantId)) {
      return forbiddenResponse('Cannot access another tenant\'s data');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }
    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);

    // Check if user_settings table exists, create if not
    let tables: any[];
    if (dbType === 'mssql') {
      tables = await db.query(
        `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
         WHERE TABLE_CATALOG = ? AND TABLE_NAME = 'user_settings'`,
        [config.dbName]
      );
    } else {
      tables = await db.query(
        `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'user_settings'`,
        [config.dbName]
      );
    }

    if (tables.length === 0) {
      // Create user_settings table (database-specific DDL)
      if (dbType === 'mssql') {
        await db.query(`
          CREATE TABLE user_settings (
            id INT IDENTITY(1,1) PRIMARY KEY,
            user_email NVARCHAR(150) NOT NULL UNIQUE,
            company_name NVARCHAR(100),
            timezone NVARCHAR(50) DEFAULT 'Asia/Kolkata',
            date_format NVARCHAR(20) DEFAULT 'DD/MM/YYYY',
            currency NVARCHAR(10) DEFAULT 'INR',
            notifications BIT DEFAULT 1,
            email_notifications BIT DEFAULT 1,
            low_stock_alerts BIT DEFAULT 1,
            production_alerts BIT DEFAULT 1,
            created_at DATETIME2 DEFAULT GETDATE(),
            updated_at DATETIME2 DEFAULT GETDATE()
          )
        `);
      } else {
        await db.query(`
          CREATE TABLE user_settings (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_email VARCHAR(150) NOT NULL UNIQUE,
            company_name VARCHAR(100),
            timezone VARCHAR(50) DEFAULT 'Asia/Kolkata',
            date_format VARCHAR(20) DEFAULT 'DD/MM/YYYY',
            currency VARCHAR(10) DEFAULT 'INR',
            notifications BOOLEAN DEFAULT TRUE,
            email_notifications BOOLEAN DEFAULT TRUE,
            low_stock_alerts BOOLEAN DEFAULT TRUE,
            production_alerts BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
          )
        `);
      }
    }

    // Check if settings exist for this user
    const existing: any = await db.query(
      'SELECT id FROM user_settings WHERE user_email = ?',
      [user.email]
    );

    const timestampFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';
    const booleanValues = {
      notifications: body.notifications === true || body.notifications === 1 ? (dbType === 'mssql' ? 1 : 1) : 0,
      emailNotifications: body.emailNotifications === true || body.emailNotifications === 1 ? (dbType === 'mssql' ? 1 : 1) : 0,
      lowStockAlerts: body.lowStockAlerts === true || body.lowStockAlerts === 1 ? (dbType === 'mssql' ? 1 : 1) : 0,
      productionAlerts: body.productionAlerts === true || body.productionAlerts === 1 ? (dbType === 'mssql' ? 1 : 1) : 0,
    };

    if (existing.length > 0) {
      // Update existing settings
      await db.query(
        `UPDATE user_settings SET
          company_name = ?,
          timezone = ?,
          date_format = ?,
          currency = ?,
          notifications = ?,
          email_notifications = ?,
          low_stock_alerts = ?,
          production_alerts = ?,
          updated_at = ${timestampFunction}
         WHERE user_email = ?`,
        [
          body.companyName || null,
          body.timezone || 'Asia/Kolkata',
          body.dateFormat || 'DD/MM/YYYY',
          body.currency || 'INR',
          booleanValues.notifications,
          booleanValues.emailNotifications,
          booleanValues.lowStockAlerts,
          booleanValues.productionAlerts,
          user.email,
        ]
      );
    } else {
      // Insert new settings
      await db.query(
        `INSERT INTO user_settings (
          user_email, company_name, timezone, date_format, currency,
          notifications, email_notifications, low_stock_alerts, production_alerts
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          user.email,
          body.companyName || null,
          body.timezone || 'Asia/Kolkata',
          body.dateFormat || 'DD/MM/YYYY',
          body.currency || 'INR',
          booleanValues.notifications,
          booleanValues.emailNotifications,
          booleanValues.lowStockAlerts,
          booleanValues.productionAlerts,
        ]
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Settings saved successfully',
    });
  } catch (error: any) {
    console.error('Save settings error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to save settings' },
      { status: 500 }
    );
  }
}

