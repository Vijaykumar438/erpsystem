#!/bin/bash
# Migration script to fix BUG3: Change customer_order_id from INT to NVARCHAR(50)
# 
# Usage:
#   ./scripts/migrate-customer-order-id.sh <tenantId>
# 
# Example:
#   ./scripts/migrate-customer-order-id.sh Wondersys

TENANT_ID=${1:-Wondersys}
BASE_URL=${2:-http://localhost:3000}

echo "🔄 Migrating customer_order_id for tenant: $TENANT_ID"
echo "📍 Using API: $BASE_URL"
echo ""

# First check the status
echo "📊 Checking current status..."
STATUS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/setup/migrate-customer-order-id?tenantId=$TENANT_ID" \
  -H "Content-Type: application/json" \
  -b "$(cat ~/.cursor/cookies.txt 2>/dev/null || echo '')")

echo "$STATUS_RESPONSE" | grep -q '"success":true'
if [ $? -eq 0 ]; then
  echo "$STATUS_RESPONSE" | grep -q '"needsMigration":false'
  if [ $? -eq 0 ]; then
    echo "✅ Column is already NVARCHAR(50). No migration needed."
    exit 0
  fi
fi

echo ""
echo "🚀 Running migration..."
MIGRATION_RESPONSE=$(curl -s -X POST "$BASE_URL/api/setup/migrate-customer-order-id" \
  -H "Content-Type: application/json" \
  -b "$(cat ~/.cursor/cookies.txt 2>/dev/null || echo '')" \
  -d "{\"tenantId\": \"$TENANT_ID\"}")

echo "$MIGRATION_RESPONSE" | grep -q '"success":true'
if [ $? -eq 0 ]; then
  echo "✅ Migration completed successfully!"
  echo "$MIGRATION_RESPONSE" | grep -o '"message":"[^"]*"' | head -1
else
  echo "❌ Migration failed!"
  echo "$MIGRATION_RESPONSE"
  exit 1
fi

