import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb, initTenantDatabase } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapBOMResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import { MAX_BOM_MATERIALS, isValidRawMaterialCode } from '@/lib/utils/raw-materials';

async function fetchBoms(db: any, config: any, query: string, params: any[]) {
  try {
    return await db.query(query, params);
  } catch (error: any) {
    const message = (error?.message || '').toLowerCase();
    if (message.includes('invalid object name') || message.includes('does not exist')) {
      await initTenantDatabase(config);
      return await db.query(query, params);
    }
    throw error;
  }
}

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
      // Only active recipes: is_active = TRUE/1 and within date range
      const dateFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURDATE()';
      const booleanValue = dbType === 'mssql' ? '1' : 'TRUE';
      query += ` AND is_active = ${booleanValue}
                 AND (effective_date IS NULL OR effective_date <= ${dateFunction})
                 AND (expiry_date IS NULL OR expiry_date >= ${dateFunction})`;
    }

    query += ' ORDER BY created_at DESC';

    const boms: any = await fetchBoms(db, config, query, params);

    const mappedBoms = boms.map(mapBOMResponse);

    return NextResponse.json({
      success: true,
      data: mappedBoms,
      source: dbType,
    });
  } catch (error: any) {
    console.error('Fetch BOMs error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch BOMs',
    }, { status: 500 });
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

    // Validate material code is one of the allowed raw materials
    if (!isValidRawMaterialCode(body.materialCode)) {
      return NextResponse.json(
        {
          success: false,
          message: `Invalid material code. Only the following raw materials are allowed: BALL-GREEN, BALL-BLUE, BALL-ORANGE`,
        },
        { status: 400 }
      );
    }

    // Note: We removed the strict duplicate check here
    // The overlap check below will handle preventing overlapping active recipes for the same material
    // This allows the same material to exist with different date ranges (as long as they don't overlap when both are active)

    // Check if product already has maximum number of materials (5)
    const materialCount: any = await db.query(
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

      // Query all active BOM items for this product AND material (database-specific boolean)
      // Only check overlap for the same material_code - different materials can coexist
      const booleanValue = dbType === 'mssql' ? '1' : 'TRUE';
      const allActive: any = await db.query(
        `SELECT bom_id, recipe_id, effective_date, expiry_date, material_code
         FROM bom 
         WHERE product_code = ? AND material_code = ? AND is_active = ${booleanValue}`,
        [body.productCode, body.materialCode]
      );

      // Check if there are existing materials with the same date range (same recipe)
      // Normalize dates to strings for comparison (SQL Server returns dates as strings or Date objects)
      const normalizeDate = (date: any): string | null => {
        if (!date) return null;
        if (date instanceof Date) {
          // Handle Date objects - use UTC to avoid timezone issues
          const year = date.getUTCFullYear();
          const month = String(date.getUTCMonth() + 1).padStart(2, '0');
          const day = String(date.getUTCDate()).padStart(2, '0');
          return `${year}-${month}-${day}`;
        }
        if (typeof date === 'string') {
          // If it's already in YYYY-MM-DD format, return as is
          if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
          // If it's in YYYY-MM-DDTHH:mm:ss format, extract just the date part
          if (/^\d{4}-\d{2}-\d{2}T/.test(date)) return date.slice(0, 10);
          // Otherwise try to parse it
          try {
            const parsed = new Date(date);
            if (!isNaN(parsed.getTime())) {
              const year = parsed.getUTCFullYear();
              const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
              const day = String(parsed.getUTCDate()).padStart(2, '0');
              return `${year}-${month}-${day}`;
            }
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
                          (normalizedEffectiveDate !== null && existingStart !== null && normalizedEffectiveDate === existingStart);
        const sameEnd = (normalizedExpiryDate === null && existingEnd === null) || 
                        (normalizedExpiryDate !== null && existingEnd !== null && normalizedExpiryDate === existingEnd);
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

    // Handle boolean for database type
    const isActiveValue = dbType === 'mssql' ? (isActive ? 1 : 0) : isActive;

    await db.query(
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
        isActiveValue,
        createdBy,
        totalComponents,
      ]
    );

    const newBOM: any = await db.query(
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
  }
}

