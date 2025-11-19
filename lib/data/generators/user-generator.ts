// User Generator
// Generates tenant users (admin, operators, viewers)

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';

export class UserGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    const users = [
      {
        userId: 'USR-001',
        fullName: 'Tenant Admin',
        email: `admin@tenant${this.tenantId}.com`,
        password: '$2b$10$dummyhash', // Dummy hash - should be properly hashed in production
        role: 'tenant_admin',
        status: 'active',
      },
      {
        userId: 'USR-002',
        fullName: 'Production Operator 1',
        email: `operator1@tenant${this.tenantId}.com`,
        password: '$2b$10$dummyhash',
        role: 'operator',
        status: 'active',
      },
      {
        userId: 'USR-003',
        fullName: 'Production Operator 2',
        email: `operator2@tenant${this.tenantId}.com`,
        password: '$2b$10$dummyhash',
        role: 'operator',
        status: 'active',
      },
      {
        userId: 'USR-004',
        fullName: 'Quality Inspector',
        email: `quality@tenant${this.tenantId}.com`,
        password: '$2b$10$dummyhash',
        role: 'operator',
        status: 'active',
      },
      {
        userId: 'USR-005',
        fullName: 'Viewer User',
        email: `viewer@tenant${this.tenantId}.com`,
        password: '$2b$10$dummyhash',
        role: 'viewer',
        status: 'active',
      },
    ];

    let count = 0;
    for (const user of users) {
      try {
        // Check if user exists
        const [existing]: any = await this.connection.execute(
          'SELECT * FROM users WHERE user_id = ? OR email = ?',
          [user.userId, user.email]
        );

        if (existing.length === 0) {
          await this.connection.execute(
            `INSERT INTO users (user_id, full_name, email, password, role, status)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [user.userId, user.fullName, user.email, user.password, user.role, user.status]
          );
          count++;
        }
      } catch (error: any) {
        console.warn(`Could not create user ${user.userId}:`, error.message);
      }
    }

    return count;
  }
}

