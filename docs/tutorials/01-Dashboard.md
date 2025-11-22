# Dashboard - Complete User Guide

## 1. What is the Dashboard?

The **Dashboard** is your command center - a single page that shows you everything happening in your manufacturing operation right now. Think of it as your control room where you can see at a glance:

- How many orders are in progress
- What's being produced right now
- If you're running low on materials
- How well your production is performing
- What needs your attention immediately

### Why Use the Dashboard?

**Start Your Day Here**: Every morning, check the Dashboard first to see what's happening and what needs attention.

**Quick Decision Making**: Instead of opening multiple pages, see everything important in one place.

**Spot Problems Early**: Yellow and red alerts tell you immediately if something needs fixing.

**Track Performance**: See if you're meeting production targets and how quality is doing.

---

## 2. What You'll See on the Dashboard

The Dashboard is organized into clear sections from top to bottom:

### 2.1 Top Section - Refresh Button

**Last Updated Time**: Shows when the information was last refreshed (e.g., "Jan 15, 2024 14:30:45")

**Refresh Button** (circular arrow icon): Click this anytime to get the latest information. The Dashboard updates automatically, but if you want fresh data right now, click this button.

### 2.2 Alert Banners (Only Appear When Needed)

**Yellow Alert - Inventory Low**: 
- Appears when some materials are running low
- Shows how many items need attention
- Click "View Details →" to go to Inventory Management and fix it

**Red Alert - Material Shortages**:
- Appears when you don't have enough materials for production
- Shows how many material orders have shortages
- Click "View Details →" to go to Material Orders and resolve shortages
- **Important**: You cannot start production if materials are short!

### 2.3 Key Performance Cards - Top Row

Four important numbers at a glance:

1. **Inventory Items** (green icon)
   - Total number of different materials you have in stock
   - Click to go to Inventory Management page

2. **Orders In Progress** (blue icon)
   - How many customer orders are currently being worked on
   - Includes orders that are: submitted, approved, or in production
   - Click to see all customer orders

3. **Production Active** (cyan icon)
   - How many production orders are running right now
   - Click to see all production orders

4. **OEE (Live)** (green icon)
   - Your Overall Equipment Effectiveness percentage right now
   - **World Class**: 85% or higher (green)
   - **Good**: 70-84% (lime green)
   - **Fair**: 60-69% (orange)
   - **Poor**: Below 60% (red)
   - Click to see detailed OEE Dashboard

### 2.4 Key Performance Cards - Bottom Row

Four more important metrics:

1. **Production Target** (cyan icon)
   - Total quantity you planned to produce
   - Click to see production orders

2. **Production Actual** (green icon)
   - Total quantity you actually produced
   - Compare with target to see if you're on track
   - Click to see production orders

3. **Rejection Rate** (orange icon)
   - Percentage of items that failed quality checks
   - **Good**: Less than 2% (green)
   - **Moderate**: 2-5% (orange)
   - **High**: More than 5% (red) - needs attention!
   - Click to go to Quality Inspection

4. **Inventory Alerts** (red icon)
   - How many materials are below reorder level
   - Click to go to Inventory Management

### 2.5 Production Trend Chart (Last 7 Days)

**What It Shows**: A line chart showing your production performance over the last 7 days

**Four Lines to Watch**:
- **Gray Dashed Line (Planned)**: What you planned to produce each day
- **Blue Line (Produced)**: What you actually produced each day
- **Green Line (Good)**: Items that passed quality inspection
- **Red Line (Rejected)**: Items that failed quality inspection

**How to Read It**:
- If Blue line is below Gray line: You're behind schedule
- If Green line is much lower than Blue line: You have quality issues (too many rejections)
- If Red line is high: Quality problems need attention

**Action**: Click "View Details →" to see detailed Production Report

### 2.6 Top Products Section

**What It Shows**: Your top 3 products by production volume

**Shows For Each Product**:
- Product name
- Total quantity produced
- Percentage of total production

**Example**:
- 🥇 Product A: 5,000 units (52%)
- 🥈 Product B: 3,000 units (31%)
- 🥉 Product C: 1,600 units (17%)

**Action**: Click "View All →" to see all products in Product Master

### 2.7 Low Stock Alerts Section

**What It Shows**: Top 5 materials that are running low

**For Each Material**:
- Material name
- Current stock level (e.g., "50/100 kg")
- Percentage remaining
- Status tag: **CRITICAL** (red) or **LOW** (orange)

**What It Means**:
- **CRITICAL**: Stock is less than 50% of reorder level - order immediately!
- **LOW**: Stock is 50-100% of reorder level - order soon

**Action**: Click "View Reorder Module →" to create purchase orders

### 2.8 Recent Orders Section

**What It Shows**: Your 5 most recent customer orders

**For Each Order**:
- Order ID (e.g., "CO-001")
- Customer name
- Product name
- Quantity
- Order date
- Status badge (Approved, In Production, or Pending)

**Action**: Click "View All Orders →" to see all customer orders

### 2.9 Active Production Orders Table

**What It Shows**: All production orders that are currently running

**Columns**:
- **PO-ID**: Production Order ID (e.g., "PO-001")
- **Product**: What's being produced
- **Progress**: Shows "Produced / Planned" (e.g., "450/1000") with a progress bar
- **Status**: Always shows "ACTIVE" (blue tag)

**Progress Bar**:
- Fills from left to right as production completes
- Green when 100% complete
- Blue when still in progress

---

## 3. How to Use the Dashboard

### 3.1 Daily Routine

**Morning Check**:
1. Open Dashboard first thing
2. Check for yellow/red alerts - these need immediate attention
3. Review OEE - is production running well?
4. Check Production Active - how many orders are running?
5. Review Production Trend Chart - are you on track?

**During the Day**:
- Click Refresh button if you want latest data
- Click on KPI cards to drill down into details
- Respond to alerts as they appear

**End of Day**:
- Review Production Actual vs Target - did you meet goals?
- Check Rejection Rate - any quality issues?
- Review Low Stock Alerts - what needs ordering?

### 3.2 Responding to Alerts

**Yellow Alert - Inventory Low**:
1. Click "View Details →"
2. You'll go to Inventory Management page
3. Review which items are low
4. Create reorder requests for items below reorder level

**Red Alert - Material Shortages**:
1. Click "View Details →"
2. You'll go to Material Orders page
3. See which materials are short
4. **Critical**: You cannot start production until shortages are resolved!
5. Options:
   - Order more materials
   - Adjust production quantities
   - Use alternative materials

### 3.3 Exploring Details

**Click Any KPI Card**:
- Takes you to the related page with full details
- Example: Click "Production Active" → See all production orders

**Click Action Buttons**:
- "View Details →" buttons take you to detailed pages
- "View All →" buttons show complete lists

---

## 4. Understanding the Numbers

### 4.1 OEE (Overall Equipment Effectiveness)

**What It Means**: How efficiently your equipment is running

**Color Codes**:
- **Green (World Class)**: 85% or higher - Excellent! Keep it up
- **Lime (Good)**: 70-84% - Good performance
- **Orange (Fair)**: 60-69% - Room for improvement
- **Red (Poor)**: Below 60% - Needs attention, investigate issues

**What Affects OEE**:
- Machine breakdowns
- Setup/changeover time
- Quality issues
- Speed of production

### 4.2 Rejection Rate

**What It Means**: Percentage of items that failed quality inspection

**Color Codes**:
- **Green (Good)**: Less than 2% - Excellent quality
- **Orange (Moderate)**: 2-5% - Acceptable, but monitor
- **Red (High)**: More than 5% - Quality problems! Investigate immediately

**What to Do If High**:
- Check Quality Inspection page for details
- Review production processes
- Check material quality
- Review operator training

### 4.3 Production Target vs Actual

**What It Means**: 
- **Target**: What you planned to produce
- **Actual**: What you actually produced

**How to Interpret**:
- If Actual = Target: Perfect! On schedule
- If Actual < Target: Behind schedule - investigate why
- If Actual > Target: Ahead of schedule - great!

**Where It Comes From**:
- Target: Sum of planned quantities from all active production orders
- Actual: Sum of produced quantities from completed production orders

### 4.4 Inventory Alerts

**What It Means**: Materials that are running low and need reordering

**When to Order**:
- **CRITICAL (Red)**: Order immediately - stock is very low
- **LOW (Orange)**: Order soon - stock is getting low

**How It's Calculated**:
- Compares current stock with reorder level you set
- If stock ≤ reorder level → Alert appears

---

## 5. Where You Are in the Manufacturing Process

The Dashboard shows you the **current situation** at any point in your manufacturing process. It doesn't create or change anything - it just shows you what's happening.

**Your Manufacturing Journey**:
1. **Customer Orders** → Orders come in from customers
2. **Sales Orders** → Orders are converted to sales orders
3. **Production Orders** → Production is scheduled
4. **Material Orders** → Materials are prepared
5. **Production** → Items are manufactured (shown as "Production Active")
6. **Quality** → Items are inspected (affects Rejection Rate)
7. **Shipping** → Items are shipped to customers

**Dashboard Shows You**:
- How many orders are at each stage
- What's currently being produced
- If materials are available
- How quality is performing
- What needs attention

---

## 6. What Happens When You Click Things

### 6.1 Click Refresh Button

**What Happens**:
- Dashboard fetches the latest data from the system
- All numbers, charts, and tables update
- "Last updated" time changes to current time
- You see the most current information

**When to Use**:
- After making changes in other pages
- If you think data might be outdated
- When you want to see latest production status

### 6.2 Click KPI Cards

**What Happens**:
- You navigate to the related detailed page
- Example: Click "Inventory Items" → Go to Inventory Management page
- You can see full details, not just the summary number

**Useful For**:
- Getting more information about a metric
- Taking action on something that needs attention
- Reviewing detailed data

### 6.3 Click Alert Banners

**What Happens**:
- You go directly to the page where you can fix the problem
- Yellow alert → Inventory Management (to reorder materials)
- Red alert → Material Orders (to resolve shortages)

**Important**: These alerts indicate problems that need fixing!

### 6.4 Click "View Details" or "View All" Buttons

**What Happens**:
- Takes you to detailed pages with full information
- Example: "View Details" on Production Trend → Production Report page
- Example: "View All Orders" → Customer Orders page with all orders

---

## 7. Common Situations and What to Do

### Situation 1: Red Alert - Material Shortages

**What You See**: Red banner saying "X material order(s) have shortages"

**What It Means**: You don't have enough materials to start or continue production

**What to Do**:
1. Click "View Details →"
2. Go to Material Orders page
3. See which materials are short and by how much
4. **You cannot start production until this is fixed!**
5. Options:
   - Order more materials immediately
   - Adjust production quantities
   - Check if materials are on the way

### Situation 2: Yellow Alert - Inventory Low

**What You See**: Yellow banner saying "X inventory item(s) are below reorder level"

**What It Means**: Some materials are running low and need reordering soon

**What to Do**:
1. Click "View Details →"
2. Go to Inventory Management page
3. Review which items are low
4. Create reorder requests for items that need restocking
5. This prevents future material shortages

### Situation 3: Rejection Rate is High (Red)

**What You See**: Rejection Rate card shows red color and percentage above 5%

**What It Means**: Too many items are failing quality checks

**What to Do**:
1. Click on Rejection Rate card
2. Go to Quality Inspection page
3. Review which items are being rejected and why
4. Investigate:
   - Are materials defective?
   - Is the production process correct?
   - Do operators need training?
   - Is equipment calibrated properly?

### Situation 4: Production Actual < Target

**What You See**: Production Actual number is lower than Production Target

**What It Means**: You're behind on production schedule

**What to Do**:
1. Click on Production Actual or Production Target card
2. Go to Production Orders page
3. Review which orders are behind schedule
4. Check:
   - Are there material shortages?
   - Are machines running properly?
   - Are there quality issues causing delays?
   - Do you need more resources?

### Situation 5: OEE is Low (Red or Orange)

**What You See**: OEE card shows red or orange color

**What It Means**: Equipment is not running efficiently

**What to Do**:
1. Click on OEE card
2. Go to OEE Dashboard page
3. Review detailed OEE breakdown
4. Check:
   - Are machines breaking down frequently?
   - Is setup time too long?
   - Are there quality issues slowing production?
   - Is production speed slower than expected?

### Situation 6: All Numbers Show Zero

**What You See**: All KPI cards show 0

**What It Means**: Either:
- You're just starting and haven't created any data yet, OR
- There's a connection issue

**What to Do**:
1. If you're new: This is normal! Start by:
   - Creating products in Product Master
   - Adding inventory in Inventory Management
   - Creating customer orders
2. If you should have data:
   - Click Refresh button
   - Check your internet connection
   - Contact support if problem persists

---

## 8. Best Practices

### 8.1 Daily Habits

**Start Your Day**:
- Always check Dashboard first
- Review all alerts
- Check OEE and Rejection Rate
- Plan your day based on what needs attention

**During the Day**:
- Respond to alerts immediately
- Monitor Production Active to see progress
- Check Production Trend Chart periodically

**End of Day**:
- Review if you met production targets
- Check quality performance
- Plan for tomorrow based on low stock alerts

### 8.2 Responding to Alerts

**Priority Order**:
1. **Red Alerts First**: Material shortages block production - fix immediately!
2. **Yellow Alerts Second**: Low inventory needs attention soon
3. **High Rejection Rate**: Quality issues affect customer satisfaction
4. **Low OEE**: Efficiency problems affect profitability

### 8.3 Using the Dashboard for Planning

**Weekly Review**:
- Look at Production Trend Chart for the week
- Identify patterns (are you always behind on certain days?)
- Review Top Products to understand demand
- Check Low Stock Alerts to plan purchases

**Monthly Review**:
- Compare Production Actual vs Target for the month
- Review average OEE - is it improving?
- Check Rejection Rate trend - is quality getting better or worse?
- Review inventory levels - are you ordering the right amounts?

---

## 9. Troubleshooting

### Problem: Dashboard Shows Old Information

**Solution**: Click the Refresh button in the top-right corner to get latest data.

### Problem: Alert Won't Go Away

**Solution**: 
- Click "View Details →" on the alert
- Go to the related page and actually fix the problem
- The alert will disappear once the issue is resolved

### Problem: Can't Understand What a Number Means

**Solution**: 
- Click on the KPI card
- You'll go to the detailed page where you can see more information
- The detailed page explains what the number represents

### Problem: Production Trend Chart Shows All Zeros

**Possible Reasons**:
- No production happened in the last 7 days
- Production orders don't have dates set
- Production hasn't started yet

**Solution**: 
- Check Production Orders page to see if orders exist
- Ensure production orders have start and end dates
- Start some production to generate data

### Problem: Top Products Shows "No production data yet"

**Possible Reasons**:
- No production orders have been completed
- Production hasn't started

**Solution**: 
- Complete some production orders
- The Top Products section will populate once you have production data

---

## 10. Next Steps After Using Dashboard

**If You See Alerts**:
1. Click "View Details →" on alerts
2. Go to the related page
3. Fix the problems
4. Return to Dashboard to verify alerts are gone

**If Everything Looks Good**:
1. Continue with your normal workflow
2. Check Dashboard periodically during the day
3. Use it to monitor progress

**If You Need More Details**:
1. Click on any KPI card to see full details
2. Use "View Details →" or "View All →" buttons
3. Navigate to related pages for complete information

**To Create New Data**:
- Dashboard shows existing data
- To create new orders, inventory, etc., go to the specific pages:
  - Customer Orders page → Create new orders
  - Inventory Management → Add new materials
  - Production Orders → Create production schedules

---

## Quick Reference

**Alert Colors**:
- 🟡 **Yellow**: Warning - needs attention soon
- 🔴 **Red**: Critical - needs immediate action

**OEE Performance**:
- 🟢 **Green**: 85%+ (World Class)
- 🟡 **Orange**: 60-69% (Fair)
- 🔴 **Red**: Below 60% (Poor)

**Rejection Rate**:
- 🟢 **Green**: < 2% (Good)
- 🟡 **Orange**: 2-5% (Moderate)
- 🔴 **Red**: > 5% (High - needs attention)

**Stock Status**:
- 🔴 **CRITICAL**: Stock < 50% of reorder level
- 🟡 **LOW**: Stock 50-100% of reorder level
- 🟢 **OK**: Stock > reorder level

---

**Remember**: The Dashboard is your starting point. Use it to see what's happening, identify problems, and navigate to detailed pages to take action!
