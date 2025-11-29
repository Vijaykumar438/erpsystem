// SQL Query Translator
// Translates MySQL-specific syntax to SQL Server syntax when needed

import { DatabaseType } from './db-types';

/**
 * Translate LIMIT clause from MySQL to SQL Server
 * MySQL: LIMIT n OFFSET m
 * SQL Server: OFFSET m ROWS FETCH NEXT n ROWS ONLY
 */
export function translateLimit(query: string, dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    // Match LIMIT n or LIMIT n OFFSET m patterns
    const limitPattern = /LIMIT\s+(\d+)(?:\s+OFFSET\s+(\d+))?/i;
    const match = query.match(limitPattern);
    
    if (match) {
      const limit = match[1];
      const offset = match[2] || '0';
      const replacement = `OFFSET ${offset} ROWS FETCH NEXT ${limit} ROWS ONLY`;
      return query.replace(limitPattern, replacement);
    }
  }
  return query;
}

/**
 * Translate CREATE TABLE IF NOT EXISTS for SQL Server
 * SQL Server doesn't support IF NOT EXISTS, so we need to check first
 */
export function translateCreateTable(query: string, dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    // Replace IF NOT EXISTS with a check (already handled in schema generator)
    return query.replace(/IF NOT EXISTS/gi, '');
  }
  return query;
}

/**
 * Translate boolean values
 * MySQL: TRUE/FALSE
 * SQL Server: 1/0 or BIT
 */
export function translateBoolean(value: boolean, dbType: DatabaseType): any {
  if (dbType === 'mssql') {
    return value ? 1 : 0;
  }
  return value;
}

/**
 * Translate date functions
 * MySQL: NOW(), CURRENT_TIMESTAMP, CURDATE()
 * SQL Server: GETDATE(), CURRENT_TIMESTAMP, CAST(GETDATE() AS DATE)
 */
export function translateDateFunction(query: string, dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    // MySQL NOW() -> SQL Server GETDATE()
    let translated = query.replace(/NOW\(\)/gi, 'GETDATE()');
    // MySQL CURDATE() -> SQL Server CAST(GETDATE() AS DATE)
    translated = translated.replace(/CURDATE\(\)/gi, 'CAST(GETDATE() AS DATE)');
    return translated;
  }
  return query;
}

/**
 * Translate boolean literals in SQL queries
 * MySQL: TRUE, FALSE
 * SQL Server: 1, 0
 */
export function translateBooleanLiterals(query: string, dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    // Replace TRUE with 1, but be careful not to replace it in strings or column names
    // Use word boundaries to match TRUE/FALSE as standalone words
    let translated = query.replace(/\bTRUE\b/gi, '1');
    translated = translated.replace(/\bFALSE\b/gi, '0');
    return translated;
  }
  return query;
}

/**
 * Translate parameter placeholders
 * MySQL: ? (positional)
 * SQL Server: @param0, @param1 (named)
 * Note: This is a simplified version - complex queries may need manual parameter mapping
 */
export function translateParameters(query: string, params: any[], dbType: DatabaseType): { query: string; params: any[] } {
  if (dbType === 'mssql' && params && params.length > 0) {
    // For SQL Server, we'll use the mssql library's parameter binding
    // The query should use @param0, @param1, etc. or we need to replace ? with @paramN
    let translatedQuery = query;
    params.forEach((_, index) => {
      // Replace first ? with @paramN
      translatedQuery = translatedQuery.replace('?', `@param${index}`);
    });
    return { query: translatedQuery, params };
  }
  return { query, params };
}

/**
 * Translate ON DUPLICATE KEY UPDATE (MySQL) to SQL Server IF EXISTS pattern
 * MySQL: INSERT ... ON DUPLICATE KEY UPDATE ...
 * SQL Server: IF EXISTS ... UPDATE ... ELSE INSERT
 * Note: This is a simplified translation for common patterns
 * For delivery_locations: location is the key column
 */
export function translateUpsert(query: string, dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    // Match simple INSERT ... ON DUPLICATE KEY UPDATE pattern
    // Pattern: INSERT INTO table (col1, col2) VALUES (?, ?) ON DUPLICATE KEY UPDATE col2 = expression
    // Use [\s\S] instead of . with 's' flag for ES2017 compatibility
    const upsertPattern = /INSERT\s+INTO\s+(\w+)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)\s*ON\s+DUPLICATE\s+KEY\s+UPDATE\s+([\s\S]+)/i;
    const match = query.match(upsertPattern);
    
    if (match) {
      const tableName = match[1];
      const columns = match[2].trim();
      const values = match[3].trim();
      const updateClause = match[4].trim();
      
      // Extract the first column as the key (assuming it's the primary key)
      const firstColumn = columns.split(',')[0].trim();
      // Preserve the parameter placeholder from the original query
      const firstValue = values.split(',')[0].trim();
      
      // For SQL Server, use IF EXISTS pattern
      // Note: This assumes the first column is the key column
      // The parameter placeholder (?) will be replaced by the connection.execute method
      return `IF EXISTS (SELECT 1 FROM ${tableName} WHERE ${firstColumn} = ${firstValue})
  UPDATE ${tableName} SET ${updateClause} WHERE ${firstColumn} = ${firstValue}
ELSE
  INSERT INTO ${tableName} (${columns}) VALUES (${values})`;
    }
  }
  return query;
}

/**
 * Translate the entire query for the target database type
 */
export function translateQuery(query: string, dbType: DatabaseType): string {
  let translated = query;
  translated = translateDateFunction(translated, dbType);
  translated = translateBooleanLiterals(translated, dbType);
  translated = translateLimit(translated, dbType);
  translated = translateCreateTable(translated, dbType);
  translated = translateUpsert(translated, dbType);
  return translated;
}

