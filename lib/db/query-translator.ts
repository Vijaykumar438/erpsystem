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
 * MySQL: NOW(), CURRENT_TIMESTAMP
 * SQL Server: GETDATE(), CURRENT_TIMESTAMP (both work)
 */
export function translateDateFunction(query: string, dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    // MySQL NOW() -> SQL Server GETDATE()
    return query.replace(/NOW\(\)/gi, 'GETDATE()');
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
 * Translate the entire query for the target database type
 */
export function translateQuery(query: string, dbType: DatabaseType): string {
  let translated = query;
  translated = translateDateFunction(translated, dbType);
  translated = translateLimit(translated, dbType);
  translated = translateCreateTable(translated, dbType);
  return translated;
}

