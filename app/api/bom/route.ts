import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapBOMResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import { MAX_BOM_MATERIALS, isValidRawMaterialCode } from '@/lib/utils/raw-materials';
import mysql from 'mysql2/promise';

export async function GET(request: NextRequest) {
  let connection;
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
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    // Recipe Versioning Logic: Filter by is_active and date ranges
    const productCode = request.nextUrl.searchParams.get('productCode');
    const includeInactive = request.nextUrl.searchParams.get('includeInactive') === 'true';

    let query = `SELECT * FROM bom WHERE 1=1`;
    const params: any[] = [];

    if (productCode) {
      query += ' AND product_code = ?';
      params.push(productCode);
    }

    if (!includeInactive) {
      // Only active recipes: is_active = TRUE and within date range
      query += ` AND is_active = TRUE
                 AND (effective_date IS NULL OR effective_date <= CURDATE())
                 AND (expiry_date IS NULL OR expiry_date >= CURDATE())`;
    }

    query += ' ORDER BY created_at DESC';

    const [boms]: any = await connection.execute(query, params);

    const mappedBoms = boms.map(mapBOMResponse);

    return NextResponse.json({
      success: true,
      data: mappedBoms,
      source: 'mysql',
    });
  } catch (error: any) {
    console.error('Fetch BOMs error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch BOMs',
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

export async function POST(request: NextRequest) {
  let connection;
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
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    // Validate material code is one of the 5 allowed raw materials
    if (!isValidRawMaterialCode(body.materialCode)) {
      return NextResponse.json(
        {
          success: false,
          message: `Invalid material code. Only the following 5 raw materials are allowed: BTL-EMPTY, BALL-GREEN, BALL-BLUE, BALL-ORANGE, CAP-STD`,
        },
        { status: 400 }
      );
    }

    // Check for duplicate BOM entry
    const [existing]: any = await connection.execute(
      'SELECT * FROM bom WHERE product_code = ? AND material_code = ?',
      [body.productCode, body.materialCode]
    );

    if (Array.isArray(existing) && existing.length > 0) {
      const existingBOM = existing[0];
      return NextResponse.json(
        { 
          success: false, 
          message: 'BOM item already exists for this product and material',
          existingBOM: {
            bomId: existingBOM.bom_id,
            productCode: existingBOM.product_code,
            materialCode: existingBOM.material_code,
            quantityPerUnit: existingBOM.quantity_per_unit,
            isActive: existingBOM.is_active === 1 || existingBOM.is_active === true,
            effectiveDate: existingBOM.effective_date,
            expiryDate: existingBOM.expiry_date,
            recipeId: existingBOM.recipe_id,
          },
        },
        { status: 409 }
      );
    }

    // Check if product already has maximum number of materials (5)
    const [materialCount]: any = await connection.execute(
      'SELECT COUNT(DISTINCT material_code) as count FROM bom WHERE product_code = ?',
      [body.productCode]
    );

    const currentMaterialCount = materialCount[0]?.count || 0;
    if (currentMaterialCount >= MAX_BOM_MATERIALS) {
      return NextResponse.json(
        {
          success: false,
          message: `Maximum ${MAX_BOM_MATERIALS} raw materials allowed per product. This product already has ${currentMaterialCount} materials.`,
        },
        { status: 400 }
      );
    }

    // Recipe Versioning: Prevent overlapping active recipes for the same product_code
    // A recipe is the complete set of materials for a product with the same date range
    // When adding materials to an existing recipe (same dates), allow it
    // Only check overlap when creating a NEW recipe version (different dates)
    if (body.isActive !== false) {
      const effectiveDate = body.effectiveDate ? new Date(body.effectiveDate).toISOString().slice(0, 10) : null;
      const expiryDate = body.expiryDate ? new Date(body.expiryDate).toISOString().slice(0, 10) : null;

      // Query all active BOM items for this product
      const [allActive]: any = await connection.execute(
        `SELECT bom_id, recipe_id, effective_date, expiry_date 
         FROM bom 
         WHERE product_code = ? AND is_active = TRUE`,
        [body.productCode]
      );

      // Check if there are existing materials with the same date range (same recipe)
      // Normalize dates to strings for comparison (MySQL returns dates as strings or Date objects)
      const normalizeDate = (date: any): string | null => {
        if (!date) return null;
        if (date instanceof Date) return date.toISOString().slice(0, 10);
        if (typeof date === 'string') {
          // If it's already in YYYY-MM-DD format, return as is
          if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
          // Otherwise try to parse it
          try {
            return new Date(date).toISOString().slice(0, 10);
          } catch {
            return null;
          }
        }
        return null;
      };

      const normalizedEffectiveDate = normalizeDate(effectiveDate);
      const normalizedExpiryDate = normalizeDate(expiryDate);

      const sameRecipeExists = allActive.some((existing: any) => {
        const existingStart = normalizeDate(existing.effective_date);
        const existingEnd = normalizeDate(existing.expiry_date);
        // Same recipe if dates match exactly (both NULL or both same values)
        const sameStart = (normalizedEffectiveDate === null && existingStart === null) || 
                          (normalizedEffectiveDate && existingStart && normalizedEffectiveDate === existingStart);
        const sameEnd = (normalizedExpiryDate === null && existingEnd === null) || 
                        (normalizedExpiryDate && existingEnd && normalizedExpiryDate === existingEnd);
        return sameStart && sameEnd;
      });

      // If same recipe exists (same dates), allow adding materials to it
      // Only check overlap if this is a NEW recipe version (different dates)
      if (!sameRecipeExists && allActive.length > 0) {
        // Check for date overlap with existing recipes (different date ranges)
        for (const existing of allActive) {
          const existingStart = normalizeDate(existing.effective_date);
          const existingEnd = normalizeDate(existing.expiry_date);

          // Check if date ranges overlap
          // Overlap condition: (newStart <= existingEnd OR existingEnd IS NULL OR newStart IS NULL)
          //                AND (existingStart <= newEnd OR newEnd IS NULL OR existingStart IS NULL)
          const startOverlaps = !normalizedEffectiveDate || !existingEnd || normalizedEffectiveDate <= existingEnd;
          const endOverlaps = !normalizedExpiryDate || !existingStart || existingStart <= normalizedExpiryDate;

          if (startOverlaps && endOverlaps) {
            return NextResponse.json(
              {
                success: false,
                message: 'Cannot create overlapping active recipe. Deactivate existing recipe first or adjust date ranges.',
                conflictingRecipe: {
                  bomId: existing.bom_id,
                  recipeId: existing.recipe_id,
                  effectiveDate: existing.effective_date,
                  expiryDate: existing.expiry_date,
                },
              },
              { status: 409 }
            );
          }
        }
      }
    }

    // Convert undefined to null for SQL parameters
    const recipeId = body.recipeId !== undefined ? (body.recipeId || null) : null;
    const productCode = body.productCode !== undefined ? body.productCode : null;
    const productDescription = body.productDescription !== undefined ? (body.productDescription || null) : null;
    const materialCode = body.materialCode !== undefined ? body.materialCode : null;
    const componentDescription = body.componentDescription !== undefined ? (body.componentDescription || null) : null;
    const quantityPerUnit = body.quantityPerUnit !== undefined ? body.quantityPerUnit : null;
    const effectiveDate = body.effectiveDate !== undefined ? (body.effectiveDate || null) : null;
    const expiryDate = body.expiryDate !== undefined ? (body.expiryDate || null) : null;
    const isActive = body.isActive !== undefined ? body.isActive : true;
    const createdBy = body.createdBy !== undefined ? (body.createdBy || user.email) : user.email;
    const totalComponents = body.totalComponents !== undefined ? (body.totalComponents || null) : null;

    await connection.execute(
      `INSERT INTO bom (
        recipe_id, product_code, product_description, material_code,
        component_description, quantity_per_unit, effective_date,
        expiry_date, is_active, created_by, total_components
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        recipeId,
        productCode,
        productDescription,
        materialCode,
        componentDescription,
        quantityPerUnit,
        effectiveDate,
        expiryDate,
        isActive,
        createdBy,
        totalComponents,
      ]
    );

    const [newBOM]: any = await connection.execute(
      'SELECT * FROM bom WHERE product_code = ? AND material_code = ?',
      [body.productCode, body.materialCode]
    );

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: createdBy || user.email,
      action: 'CREATE',
      entityType: 'BOM',
      entityId: `${body.productCode}-${body.materialCode}`,
      newValue: serializeForAudit(newBOM[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapBOMResponse(newBOM[0]),
      message: 'BOM item added successfully',
    });
  } catch (error: any) {
    console.error('Create BOM error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to add BOM item',
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

