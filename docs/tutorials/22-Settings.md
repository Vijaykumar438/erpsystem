# Settings - End User Tutorial

## Overview

The Settings page allows you to configure your personal preferences and system-wide settings for the ERP application. These settings control how information is displayed, what notifications you receive, and how the system behaves according to your preferences.

## Purpose in ERP Lifecycle

Settings are not part of the manufacturing workflow, but they enhance your experience throughout the entire ERP lifecycle by:
- Customizing how dates, times, and currency are displayed across all pages
- Controlling which alerts and notifications you receive
- Personalizing your company name and regional preferences

## Page Layout

### Header Section
- **Page Title**: "Settings"
- **Save Button**: Located at the top right, saves all your settings at once

### Settings Form

The form is organized into logical sections:

#### General Settings
- **Company Name**: The name of your company that appears in various places throughout the system
  - This is optional and can be left blank
  - If not set, the system uses your tenant name as default
  - Used in reports, exports, and document headers

- **Timezone**: Your local timezone for displaying dates and times
  - Default: Asia/Kolkata
  - All timestamps in the system will be converted to your selected timezone
  - Important for coordinating with team members in different regions

- **Date Format**: How dates are displayed throughout the application
  - Default: DD/MM/YYYY (e.g., 25/12/2024)
  - Other common formats: MM/DD/YYYY, YYYY-MM-DD
  - Affects all date displays: order dates, production dates, delivery dates, etc.

- **Currency**: The currency symbol used for financial displays
  - Default: INR (Indian Rupee)
  - Used in order totals, inventory values, and financial reports
  - Common options: USD, EUR, GBP, etc.

#### Notification Preferences

These toggle switches control what alerts and notifications you receive:

- **Enable Notifications**: Master switch for all in-app notifications
  - When ON: You receive pop-up notifications for important events
  - When OFF: All notifications are disabled, regardless of other settings
  - Recommended: Keep ON to stay informed about critical events

- **Email Notifications**: Receive email alerts for important events
  - When ON: System sends emails for key activities (order approvals, production completions, etc.)
  - When OFF: Only in-app notifications are shown
  - Useful for staying updated when you're not actively using the system

- **Low Stock Alerts**: Notifications when inventory items fall below reorder levels
  - When ON: You'll be notified when materials reach low stock thresholds
  - Helps prevent production delays due to material shortages
  - Recommended: Keep ON for production managers and inventory staff

- **Production Alerts**: Notifications related to production activities
  - When ON: Alerts for production order status changes, quality issues, equipment downtime
  - Includes: Production started, production completed, quality failures, maintenance schedules
  - Recommended: Keep ON for production managers and operators

## How to Use

### Viewing Current Settings

1. Navigate to the Settings page from the main menu
2. The form automatically loads your current settings
3. If you haven't configured settings before, default values are shown

### Updating Settings

1. **Modify any field** you want to change:
   - Type in text fields (Company Name, Timezone)
   - Select from dropdowns (Date Format, Currency)
   - Toggle switches for notification preferences

2. **Click "Save Settings"** button at the top right
   - All settings are saved together in one action
   - You'll see a success message confirming the save
   - Changes take effect immediately across the application

### Understanding Default Values

If you haven't set custom settings, the system uses these defaults:
- **Company Name**: Your tenant name (from your account)
- **Timezone**: Asia/Kolkata
- **Date Format**: DD/MM/YYYY
- **Currency**: INR
- **All Notifications**: Enabled (ON)

## Settings Impact Across the System

### Where Your Settings Are Applied

1. **Dashboard**: Dates, currency, and company name in KPI cards and charts
2. **Order Pages**: Date formats in order lists, currency in order totals
3. **Reports**: All dates, currency values, and company name in headers
4. **Notifications**: Alert banners, pop-up notifications, and email preferences
5. **Audit Log**: Timestamps displayed in your selected timezone
6. **All Tables**: Date columns formatted according to your preference

### Timezone Considerations

- All times stored in the database are in UTC
- The system automatically converts to your selected timezone for display
- When working with teams across timezones, ensure everyone understands the displayed times
- Production schedules, delivery dates, and maintenance windows are all shown in your timezone

### Date Format Examples

- **DD/MM/YYYY**: 25/12/2024 (common in India, UK, Europe)
- **MM/DD/YYYY**: 12/25/2024 (common in USA)
- **YYYY-MM-DD**: 2024-12-25 (ISO format, common in technical systems)

Choose the format your team is most familiar with to avoid confusion.

## Notification Behavior

### In-App Notifications
- Appear as pop-up messages in the top-right corner
- Auto-dismiss after a few seconds (unless critical)
- Can be manually dismissed
- Controlled by the "Enable Notifications" master switch

### Email Notifications
- Sent to your registered email address
- Include key details about the event
- Subject lines indicate the type of alert
- Controlled by the "Email Notifications" switch

### Alert Types

**Low Stock Alerts** trigger when:
- Material quantity falls below reorder point
- Critical materials are running out
- Material orders are needed

**Production Alerts** trigger when:
- Production order status changes (started, paused, completed)
- Quality inspections fail
- Equipment maintenance is scheduled or in progress
- Material shortages block production

## Best Practices

1. **Set Your Timezone Correctly**: Ensures all dates and times are accurate for your location
2. **Enable Critical Notifications**: Keep low stock and production alerts ON to prevent delays
3. **Use Consistent Date Format**: Choose a format your entire team understands
4. **Set Company Name**: Makes reports and exports more professional
5. **Review Settings Periodically**: Update preferences as your needs change

## Common Scenarios

### Scenario 1: First-Time Setup
- Open Settings page
- Set your company name
- Select your timezone
- Choose your preferred date format and currency
- Enable notifications you want to receive
- Click "Save Settings"

### Scenario 2: Disabling Email Notifications
- Go to Settings
- Toggle "Email Notifications" to OFF
- Keep "Enable Notifications" ON if you still want in-app alerts
- Save settings

### Scenario 3: Changing Date Format for Team
- Coordinate with your team on preferred format
- Update "Date Format" in Settings
- Save settings
- All team members see dates in the new format (if they haven't set personal preferences)

### Scenario 4: Working Across Timezones
- Set your timezone to your local timezone
- Be aware that other team members may see different times
- Use the timezone information when scheduling production or deliveries
- Consider using UTC for critical coordination

## Troubleshooting

### Settings Not Saving
- Ensure you click the "Save Settings" button (not just close the page)
- Check for error messages
- Refresh the page and try again
- Verify you have proper permissions (all users can save their own settings)

### Notifications Not Appearing
- Check that "Enable Notifications" is ON
- Verify browser notification permissions are allowed
- Check specific notification toggles (Low Stock Alerts, Production Alerts)
- Ensure you're logged in and active in the system

### Dates Showing Incorrectly
- Verify your timezone setting matches your actual location
- Check that date format is set correctly
- Refresh the page after saving settings
- Clear browser cache if issues persist

### Currency Not Updating
- Save settings after changing currency
- Refresh pages that display currency values
- Check that the currency symbol is correct for your region

## Next Steps

After configuring your settings:
1. **Navigate to Dashboard** to see your preferences in action
2. **Check Order Pages** to verify date formats and currency
3. **Review Reports** to see company name and formatting
4. **Test Notifications** by performing actions that trigger alerts
5. **Share Preferences** with your team for consistency

## Related Functionality

- **Dashboard**: See your settings applied to KPIs and charts
- **User Management**: Other users can set their own personal preferences
- **Reports**: All reports respect your date format, currency, and company name
- **Audit Log**: Timestamps shown in your selected timezone

## Summary

The Settings page is your control center for personalizing the ERP experience. By configuring timezone, date format, currency, and notifications, you ensure the system displays information in a way that's most useful for you. These settings enhance your efficiency throughout the entire manufacturing lifecycle, from order creation to final delivery.


