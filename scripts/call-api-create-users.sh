#!/bin/bash

# Script to call API and create users
# This calls the migrate-demo-data endpoint which creates super admin and demo users

echo "🚀 Calling API to create users..."
echo ""

# Check if server is running
if ! curl -s http://localhost:3000/api/health > /dev/null 2>&1; then
    echo "❌ Server is not running on port 3000"
    echo "   Please start the dev server first:"
    echo "   npm run dev"
    echo ""
    exit 1
fi

# Call the migrate-demo-data endpoint
echo "📞 Calling /api/setup/migrate-demo-data..."
response=$(curl -s -X GET http://localhost:3000/api/setup/migrate-demo-data)

echo "$response" | jq '.' 2>/dev/null || echo "$response"

echo ""
echo "✅ API call completed!"
echo ""
echo "📝 Login Credentials Created:"
echo "   Super Admin:"
echo "     Email: superadmin@wondersys.com"
echo "     Password: Wonder@123"
echo "   Demo Users:"
echo "     Email: admin@acmeplastics.com"
echo "     Password: Acme@123"
echo "     Email: operator1@acmeplastics.com"
echo "     Password: Oper@123"

