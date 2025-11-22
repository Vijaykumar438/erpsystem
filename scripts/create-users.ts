// Script to create super admin and demo users
// Run with: npx tsx scripts/create-users.ts

import { saasDb } from '../lib/db/saas-db';

async function createUsers() {
  try {
    console.log('🚀 Starting user creation...\n');

    const usersToCreate = [
      {
        fullName: 'Super Admin',
        email: 'superadmin@wondersys.com',
        password: 'Wonder@123',
        role: 'super_admin' as const,
        status: 'active' as const,
        tenantId: null,
      },
      {
        fullName: 'Demo User',
        email: 'demo@wondersys.com',
        password: 'Demo@123',
        role: 'tenant_admin' as const,
        status: 'active' as const,
        tenantId: null, // Will be set when tenant is created
      },
    ];

    const results = {
      created: 0,
      skipped: 0,
      errors: [] as string[],
    };

    for (const user of usersToCreate) {
      try {
        // Check if user already exists
        const existing = await saasDb.getUserByEmail(user.email);
        if (existing) {
          console.log(`⏭️  User ${user.email} already exists, skipping...`);
          results.skipped++;
          continue;
        }

        // Create user
        const created = await saasDb.createUser({
          tenantId: user.tenantId,
          fullName: user.fullName,
          email: user.email,
          password: user.password,
          role: user.role,
          status: user.status,
        });

        console.log(`✅ Created user: ${user.email} (${user.role})`);
        console.log(`   User ID: ${created.user_id}`);
        console.log(`   Full Name: ${created.full_name}`);
        results.created++;
      } catch (error: any) {
        const errorMsg = `Failed to create ${user.email}: ${error.message}`;
        console.error(`❌ ${errorMsg}`);
        results.errors.push(errorMsg);
      }
    }

    console.log('\n📊 Summary:');
    console.log(`   Created: ${results.created}`);
    console.log(`   Skipped: ${results.skipped}`);
    console.log(`   Errors: ${results.errors.length}`);

    if (results.errors.length > 0) {
      console.log('\n❌ Errors:');
      results.errors.forEach((error) => console.log(`   - ${error}`));
    }

    console.log('\n✅ User creation completed!');
    console.log('\n📝 Login Credentials:');
    console.log('   Super Admin:');
    console.log('     Email: superadmin@wondersys.com');
    console.log('     Password: Wonder@123');
    console.log('   Demo User:');
    console.log('     Email: demo@wondersys.com');
    console.log('     Password: Demo@123');

    process.exit(0);
  } catch (error: any) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

createUsers();

