// User Generator
// Generates tenant users in SAAS database (admin, operators, viewers)
// Note: Users are stored in SAAS database (PostgreSQL), not tenant database

import { saasDb } from '@/lib/db/saas-db';

export class UserGenerator {
  private tenantId: string;

  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }

  async generate(): Promise<number> {
    const users = [
      {
        fullName: 'Tenant Admin',
        email: `admin@tenant${this.tenantId}.com`,
        password: '$2b$10$dummyhash', // Dummy hash - should be properly hashed in production
        role: 'tenant_admin',
        status: 'active',
      },
      {
        fullName: 'Production Operator 1',
        email: `operator1@tenant${this.tenantId}.com`,
        password: '$2b$10$dummyhash',
        role: 'operator',
        status: 'active',
      },
      {
        fullName: 'Production Operator 2',
        email: `operator2@tenant${this.tenantId}.com`,
        password: '$2b$10$dummyhash',
        role: 'operator',
        status: 'active',
      },
      {
        fullName: 'Quality Inspector',
        email: `quality@tenant${this.tenantId}.com`,
        password: '$2b$10$dummyhash',
        role: 'operator',
        status: 'active',
      },
      {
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
        // Check if user exists in SAAS database
        const existing = await saasDb.getUserByEmail(user.email);

        if (!existing) {
          // Create user in SAAS database (user_id auto-generated)
          await saasDb.createUser({
            tenantId: this.tenantId,
            fullName: user.fullName,
            email: user.email,
            password: user.password,
            role: user.role,
            status: user.status,
          });
          count++;
        }
      } catch (error: any) {
        console.warn(`Could not create user ${user.email}:`, error.message);
      }
    }

    return count;
  }
}

