# Audit Log - End User Tutorial

## Overview

The Audit Log page provides a complete chronological record of all significant actions and changes made within the ERP system. Every create, update, delete, login, and logout action is automatically recorded with details about who performed it, when it happened, and what changed. This creates a transparent audit trail for compliance, security, and troubleshooting purposes.

## Purpose in ERP Lifecycle

The Audit Log is not part of the manufacturing workflow itself, but it provides visibility and accountability throughout the entire ERP lifecycle by:
- **Tracking Changes**: Recording every modification to orders, production, inventory, and other critical data
- **Security Monitoring**: Identifying who accessed the system and when
- **Compliance**: Maintaining records required for regulatory compliance and quality audits
- **Troubleshooting**: Helping identify when and why issues occurred
- **Accountability**: Providing clear records of who made what changes

## Page Layout

### Header Section
- **Page Title**: "Audit Log"
- **Filters** (top right):
  - **Date Range Picker**: Select a specific time period to view logs
  - **Action Type Filter**: Dropdown to filter by action type (All Actions, Create, Update, Delete)

### Audit Log Table

The table displays all audit records with the following columns:

#### Timestamp
- **What it shows**: Exact date and time when the action occurred
- **Format**: MMM DD, YYYY HH:mm:ss (e.g., "Dec 25, 2024 14:30:45")
- **Sorting**: Default sorted by newest first (descending)
- **Importance**: Helps identify the sequence of events and when issues occurred

#### User
- **What it shows**: Email address of the user who performed the action
- **Purpose**: Identifies who made each change
- **Use cases**: 
  - Tracking user activity
  - Identifying unauthorized access
  - Understanding who made specific changes

#### Action
- **What it shows**: Type of action performed, displayed as a colored tag
- **Action Types**:
  - **CREATE** (Green): New records were created (new orders, products, users, etc.)
  - **UPDATE** (Blue): Existing records were modified (status changes, quantity updates, etc.)
  - **DELETE** (Red): Records were removed from the system
  - **LOGIN** (Purple): User logged into the system
  - **LOGOUT** (Default): User logged out of the system
- **Filtering**: You can filter the table to show only specific action types

#### Entity Type
- **What it shows**: The type of record that was affected
- **Common Entity Types**:
  - CustomerOrder: Changes to customer orders
  - SalesOrder: Changes to sales orders
  - ProductionOrder: Changes to production orders
  - MaterialOrder: Changes to material orders
  - Quality: Quality inspection records
  - Inventory: Inventory changes
  - User: User account changes
  - Tenant: Tenant configuration changes
- **Filtering**: Filter to see changes for specific entity types

#### Entity ID
- **What it shows**: The unique identifier of the specific record that was changed
- **Purpose**: Links the audit log entry to the actual record
- **Use case**: Use this ID to find the specific order, product, or record in its respective page

#### Old Value
- **What it shows**: The previous value before the change (for UPDATE actions)
- **Format**: JSON representation of the old data
- **Truncation**: Long values are truncated with ellipsis (...)
- **Purpose**: Shows what the data looked like before modification

#### New Value
- **What it shows**: The new value after the change (for CREATE and UPDATE actions)
- **Format**: JSON representation of the new data
- **Truncation**: Long values are truncated with ellipsis (...)
- **Purpose**: Shows what the data looks like after modification

#### IP Address
- **What it shows**: The IP address from which the action was performed
- **Purpose**: 
  - Security monitoring
  - Identifying suspicious access patterns
  - Geographic tracking of access

## How to Use

### Viewing Audit Logs

1. **Navigate to Audit Log** from the main menu
2. **The table loads automatically** showing the most recent 100 audit records
3. **Records are sorted by newest first** by default

### Filtering Audit Logs

#### By Date Range
1. Click the **Date Range Picker** in the top right
2. Select a start date and end date
3. The table automatically filters to show only logs within that period
4. Useful for:
   - Reviewing activity for a specific day or week
   - Investigating issues that occurred during a particular time
   - Generating reports for specific periods

#### By Action Type
1. Click the **Action Type dropdown** (next to the date picker)
2. Select an action type:
   - **All Actions**: Shows everything (default)
   - **Create**: Only record creations
   - **Update**: Only record modifications
   - **Delete**: Only record deletions
3. The table filters to show only selected action types

#### By Entity Type
1. Click the **filter icon** in the Entity Type column header
2. Select one or more entity types to filter
3. The table shows only changes to those entity types
4. Useful for:
   - Tracking all changes to customer orders
   - Monitoring production order modifications
   - Reviewing user account changes

#### By Action (Column Filter)
1. Click the **filter icon** in the Action column header
2. Select action types (Create, Update, Delete)
3. The table filters accordingly

### Understanding Audit Records

#### CREATE Actions
- **When they appear**: When new records are created (orders, products, users, etc.)
- **What to look for**: 
  - New Value contains the complete record data
  - Old Value is typically empty or null
  - Entity ID shows the newly created record's ID

#### UPDATE Actions
- **When they appear**: When existing records are modified
- **What to look for**: 
  - Old Value shows the previous state
  - New Value shows the updated state
  - Compare both to see exactly what changed
  - Common updates: status changes, quantity adjustments, date modifications

#### DELETE Actions
- **When they appear**: When records are removed from the system
- **What to look for**: 
  - Old Value contains the deleted record's data
  - New Value is typically empty or null
  - Important for tracking what was deleted and when

#### LOGIN/LOGOUT Actions
- **When they appear**: When users sign in or out
- **What to look for**: 
  - User email shows who logged in/out
  - Timestamp shows when it occurred
  - IP Address shows where they accessed from
  - Useful for security monitoring

### Pagination

- **Default**: Shows 20 records per page
- **Page Size Changer**: Use the dropdown at the bottom to change records per page (10, 20, 50, 100)
- **Navigation**: Use Previous/Next buttons or page numbers to navigate
- **Total Count**: Shows total number of audit records matching your filters

## Common Use Cases

### Use Case 1: Investigating a Missing Order
1. Filter by Entity Type: "CustomerOrder"
2. Filter by Action: "Delete" (if you suspect deletion) or "Update" (if status changed)
3. Use Date Range to narrow to the relevant time period
4. Look for the order ID in Entity ID column
5. Review Old Value and New Value to understand what happened

### Use Case 2: Tracking User Activity
1. Filter by User email (if available in filters) or scan the User column
2. Review all actions performed by that user
3. Check timestamps to see activity patterns
4. Review IP addresses for security concerns

### Use Case 3: Compliance Audit
1. Set Date Range to the audit period (e.g., last quarter)
2. Export or review all CREATE, UPDATE, and DELETE actions
3. Document who made changes and when
4. Review Old Value and New Value for significant modifications

### Use Case 4: Finding When a Status Changed
1. Filter by Entity Type (e.g., "ProductionOrder")
2. Filter by Action: "Update"
3. Use Date Range to narrow the search
4. Look through New Value fields for status changes
5. Compare Old Value and New Value to see the status transition

### Use Case 5: Security Monitoring
1. Filter by Action: "LOGIN" to see all login attempts
2. Review IP addresses for unusual locations
3. Check for multiple login attempts from same IP
4. Monitor DELETE actions for suspicious deletions

## Understanding the Data

### Old Value and New Value Format
- These fields contain JSON data representing the record
- **Example Old Value**: `{"status":"draft","quantity":100}`
- **Example New Value**: `{"status":"approved","quantity":100}`
- This shows the status changed from "draft" to "approved" while quantity remained 100

### Truncated Values
- Long values are truncated with "..." at the end
- This is normal for records with many fields
- The key information (IDs, statuses, quantities) is usually visible

### Timestamp Accuracy
- Timestamps are recorded in UTC and converted to your timezone (from Settings)
- All times are precise to the second
- Use timestamps to establish the exact sequence of events

## Best Practices

1. **Regular Reviews**: Periodically review audit logs for unusual activity
2. **Date Range Filtering**: Always use date ranges when investigating specific issues
3. **Entity Type Filtering**: Filter by entity type to focus on specific areas
4. **Monitor Deletions**: Pay special attention to DELETE actions
5. **Track Status Changes**: Use UPDATE filters to monitor status transitions
6. **Security Checks**: Regularly review LOGIN actions for unauthorized access
7. **Compliance Documentation**: Export audit logs for compliance reporting

## Troubleshooting

### No Records Showing
- Check your date range filter - it might be set to a future date
- Verify you have proper permissions to view audit logs
- Try removing all filters to see if records exist

### Missing Expected Records
- Some actions might not trigger audit logs (check system documentation)
- The record might have been created before audit logging was enabled
- Check if filters are excluding the records you're looking for

### Can't Find a Specific Change
- Try filtering by Entity Type first
- Use the Entity ID to search if you know it
- Expand the date range if you're unsure of the exact time
- Check both CREATE and UPDATE actions

### Understanding Old/New Values
- JSON format can be complex - look for key fields like "status", "quantity", "date"
- Compare the two values side-by-side to see what changed
- Focus on the fields relevant to your investigation

## Integration with Other Pages

### Related to Specific Records
- Use the **Entity ID** from audit log to navigate to the actual record
- For example, if Entity Type is "CustomerOrder" and Entity ID is "CO-2024-001", go to Customer Orders page and search for that ID

### Settings Page
- Your timezone setting (from Settings page) affects how timestamps are displayed
- Ensure your timezone is correct for accurate time interpretation

### User Management
- Audit logs show which users performed actions
- Use this to review user activity and identify training needs

## Summary

The Audit Log provides complete transparency and accountability for all system activities. By tracking who did what, when, and what changed, it supports security, compliance, troubleshooting, and process improvement. Use the filtering capabilities to focus on specific time periods, action types, or entity types to efficiently investigate issues and monitor system activity.


