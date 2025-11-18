# Dashboard Tutorial - Detailed Plan

## Overview
Create a comprehensive, end-user focused tutorial for the Dashboard page that explains every element, KPI, chart, and action.

## Dashboard Components to Cover

### 1. Page Header
- Title: "Dashboard"
- Last updated timestamp
- Auto-refresh indicator (30 seconds)
- Shift status badge

### 2. Alert Banners (Conditional)
- Inventory Alerts (yellow banner)
- Material Shortages (red banner)
- What triggers them
- How to resolve

### 3. KPI Cards - Row 1 (4 cards)
- **Inventory Items**: Count of active inventory items
- **Orders In Progress**: Orders in submitted/approved/in_production status
- **Production Active**: Number of active production orders
- **OEE (Live)**: Real-time Overall Equipment Effectiveness

### 4. KPI Cards - Row 2 (4 cards)
- **Production Target**: Planned production quantity
- **Production Actual**: Completed production quantity
- **Rejection Rate**: Quality performance indicator
- **Inventory Alerts**: Low stock items count

### 5. Production Trend Chart
- Last 7 days visualization
- 4 lines: Planned, Produced, Good, Rejected
- What each line represents
- How to interpret trends

### 6. Top Products Section
- Top 3 products by production
- Percentage breakdown
- Visual progress bars

### 7. Low Stock Alerts Section
- List of items below reorder level
- Critical vs Low indicators
- Stock percentage

### 8. Recent Orders Section
- Last 5 customer orders
- Order ID, Customer, Amount, Status
- Time ago display

### 9. Active Production Orders Table
- Production Order ID
- Product name
- Progress (produced/planned)
- Visual progress bar
- Status

## Tutorial Sections to Include

1. **What is Dashboard?** - Overview and purpose
2. **Auto-Refresh** - How data updates automatically
3. **KPI Cards Explained** - Each card in detail
4. **Production Trend Chart** - How to read the chart
5. **Top Products** - What it shows
6. **Low Stock Alerts** - Understanding stock levels
7. **Recent Orders** - Quick order overview
8. **Active Production** - Current production status
9. **Clickable Actions** - What happens when you click cards
10. **Troubleshooting** - Common issues

## Key Points to Emphasize

- All data is LIVE from database
- Auto-refreshes every 30 seconds
- KPI cards are clickable (navigate to detail pages)
- Charts show actual production data
- Alerts are actionable
- No dummy/placeholder data

## Implementation Checklist

- [ ] Create DashboardTutorial.tsx component
- [ ] Integrate with tutorial toggle
- [ ] Test all explanations
- [ ] Verify navigation links work
- [ ] Ensure no technical jargon
- [ ] Add visual flow diagrams where helpful
- [ ] Include troubleshooting section
- [ ] Validate against actual Dashboard page

