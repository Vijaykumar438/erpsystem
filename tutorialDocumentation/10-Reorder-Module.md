# Reorder Module - Complete User Guide

## 1. What is Reorder Module?

**Reorder Module** is your purchasing assistant - it shows you which materials are running low and suggests how much to order. This page automatically identifies materials below reorder level and helps you create purchase orders before you run out.

### Why This Page Matters

**Proactive Reordering**: See what needs to be ordered before stock runs out

**Priority Management**: Identify critical items that need immediate attention

**Smart Suggestions**: System calculates suggested order quantities

**Supplier Information**: See supplier and lead time for each material

**Prevent Shortages**: Order materials before production is affected

### Where You Are in the Process

**Purchasing Decision Point**: This is where you decide what to order and when.

**Triggered By**: Low stock alerts from Inventory Management

**Feeds Into**: Purchase order creation (external system or manual process)

**Prevents**: Material shortages that would block production

---

## 2. What You'll See on This Page

### 2.1 Summary Cards (Top Section)

Three summary cards showing:

**Low Stock Items** (orange, warning icon):
- Count of materials below reorder level
- Shows total number
- Orange color indicates attention needed

**Critical Items** (red, alert icon):
- Count of materials below 50% of reorder level
- Shows total number
- Red color indicates urgent action needed
- These are most urgent

**Action Required** (blue):
- Same as Low Stock Items count
- Shows "X items" suffix
- Indicates how many items need reordering

### 2.2 Low Stock Items Table

A table showing all materials below reorder level with these columns:

**Severity**: Priority level
- **"CRITICAL"** (red tag with alert icon): Below 50% of reorder level - urgent!
- **"LOW"** (orange tag with warning icon): Below reorder level but above 50%
- You can sort by severity (Critical first)

**Material Code**: Unique identifier
- Example: "MAT-BALL-ORG", "PKG-BOTTLE-500"
- Links to material in Inventory Management

**Description**: Material description
- Example: "Organic Ball Clay", "500ml Bottle"
- Helps identify the material

**Current Stock**: Available quantity
- Format: "300 kg", "50 pieces"
- **Color coding**:
  - Bold red if critical
  - Orange if low
- Shows how much you have left

**Reorder Level**: Minimum stock level
- Format: "500 kg", "100 pieces"
- When stock falls below this, item appears here
- Your target minimum

**Stock %**: Percentage of reorder level
- Format: "60%", "45%"
- Calculated as: (Current Stock / Reorder Level) × 100
- 100% = at reorder level
- Below 100% = needs reordering
- Below 50% = critical

**Suggested Reorder Qty**: How much to order
- Format: "250 kg", "75 pieces"
- **Blue, bold text** for visibility
- System calculates this automatically
- Formula: Shortage + 50% buffer
- Example: Reorder Level = 500, Current = 300, Shortage = 200, Buffer = 250, Suggested = 450

**Supplier**: Supplier name
- Shows supplier from Inventory Management
- Shows "-" if not set
- Helps when creating purchase order

**Lead Time**: Delivery time
- Format: "7 days", "14 days"
- Shows "-" if not set
- From Inventory Management
- Helps plan when to order

**Actions**: "Create PO" button
- Blue button with shopping cart icon
- Click to create purchase order
- Currently shows suggestion message
- Use this to initiate purchase order process

### 2.3 Empty State

**If No Low Stock Items**:
- Green checkmark icon
- Message: "All Stock Levels Are Adequate"
- Sub-message: "No items require reordering at this time."
- Means all materials are above reorder level

---

## 3. Understanding Severity Levels

### Critical (Red, CRITICAL Tag)

**When**: Current Stock < 50% of Reorder Level

**What It Means**: Urgent - material is very low

**Example**:
- Reorder Level = 500
- Current Stock = 200
- Stock % = 40%
- Status = CRITICAL

**Action**: Order immediately - risk of running out soon

### Low (Orange, LOW Tag)

**When**: Current Stock < Reorder Level but ≥ 50% of Reorder Level

**What It Means**: Stock is low but not critical yet

**Example**:
- Reorder Level = 500
- Current Stock = 400
- Stock % = 80%
- Status = LOW

**Action**: Order soon - will become critical if not addressed

### Adequate (Not Shown)

**When**: Current Stock ≥ Reorder Level

**What It Means**: Stock is adequate

**Action**: No action needed - item doesn't appear in this table

---

## 4. Understanding Suggested Reorder Quantity

### How It's Calculated

**Formula**: Suggested Qty = Shortage + 50% Buffer

**Where**:
- Shortage = Reorder Level - Current Stock
- Buffer = Reorder Level × 0.5 (50% of reorder level)

**Example**:
- Reorder Level = 500
- Current Stock = 300
- Shortage = 500 - 300 = 200
- Buffer = 500 × 0.5 = 250
- Suggested Qty = 200 + 250 = 450

### Why This Formula?

**Shortage**: Covers the gap to reach reorder level

**Buffer**: Adds safety stock to prevent immediate reordering

**Result**: Orders enough to reach reorder level plus safety buffer

### Is This Mandatory?

**No**: This is a suggestion

**You Can**:
- Order more if you have capacity/budget
- Order less if constrained
- Adjust based on:
  - Supplier minimum orders
  - Budget constraints
  - Storage capacity
  - Consumption patterns

**Use As**: Starting point for your purchase order

---

## 5. How to Use Reorder Module

### Daily Workflow

**Step 1: Check Summary Cards**
- See how many items need reordering
- Check critical items count
- Prioritize urgent items

**Step 2: Review Table**
- Look at severity column (Critical first)
- Check current stock levels
- Review suggested quantities

**Step 3: Prioritize**
- Start with Critical items
- Then Low items
- Consider lead times

**Step 4: Create Purchase Orders**
- Click "Create PO" for each item
- Use suggested quantity as starting point
- Adjust based on your needs
- Note supplier and lead time

**Step 5: Monitor**
- Check regularly (daily recommended)
- New items appear as stock depletes
- Items disappear when stock is replenished

---

## 6. Common Situations and What to Do

### Situation 1: Many Critical Items

**What You See**: High count in "Critical Items" card, many red tags

**What It Means**: Multiple materials are very low

**What to Do**:
1. Prioritize by:
   - Materials used in active production
   - Longest lead times
   - Highest consumption rates
2. Order critical items first
3. Review why so many items are critical:
   - Are reorder levels set too high?
   - Is consumption higher than expected?
   - Were previous orders delayed?

**Why This Matters**: Critical items can block production if they run out.

### Situation 2: Suggested Quantity Seems Too High

**What You See**: Suggested Reorder Qty is very large

**What It Means**: System suggests ordering to reorder level plus buffer

**What to Do**:
1. This is a suggestion - you can adjust
2. Consider:
   - Budget constraints
   - Storage capacity
   - Actual consumption needs
   - Supplier minimum orders
3. Order what makes sense for your business
4. You can order less, but monitor closely

**Why This Matters**: Balance between having enough stock and not over-ordering.

### Situation 3: No Supplier Information

**What You See**: Supplier column shows "-"

**What It Means**: Supplier not set in Inventory Management

**What to Do**:
1. Go to Inventory Management
2. Edit the material
3. Add supplier name
4. Return to Reorder Module
5. Supplier information will now appear

**Why This Matters**: Supplier information helps when creating purchase orders.

### Situation 4: Long Lead Times

**What You See**: Lead Time shows high number (e.g., "21 days")

**What It Means**: Takes long time to receive material

**What to Do**:
1. Order well in advance
2. Consider ordering more to account for lead time
3. Review if reorder level accounts for lead time
4. May need to adjust reorder level higher for long lead times

**Why This Matters**: Long lead times mean you need to order earlier.

### Situation 5: All Stock Levels Adequate

**What You See**: Green checkmark, "All Stock Levels Are Adequate"

**What It Means**: No materials below reorder level

**What to Do**:
1. Great! No action needed
2. Continue monitoring regularly
3. Check Inventory Management for overall status
4. Review reorder levels periodically

**Why This Matters**: Means your inventory management is working well.

---

## 7. Best Practices

### Regular Monitoring

**Check Daily**:
- Review Reorder Module each day
- Catch low stock early
- Prevent critical situations

**Set Reminders**:
- Schedule time to check
- Make it part of daily routine
- Don't wait for alerts

**Prioritize**:
- Critical items first
- Then low items
- Consider production needs

### Order Management

**Use Suggestions Wisely**:
- Suggested quantities are starting points
- Adjust based on your situation
- Consider budget, storage, consumption

**Batch Orders**:
- Group items from same supplier
- Reduce ordering overhead
- Negotiate better prices

**Track Lead Times**:
- Account for delivery time
- Order early for long lead times
- Adjust reorder levels if needed

### Inventory Optimization

**Review Reorder Levels**:
- If items frequently appear here, reorder levels may be too low
- If items never appear, reorder levels may be too high
- Adjust based on actual consumption

**Monitor Consumption**:
- Review consumption rates in Inventory Management
- Adjust reorder levels based on usage
- Account for seasonal variations

**Supplier Management**:
- Keep supplier information updated
- Track lead times
- Build relationships with reliable suppliers

---

## 8. What Happens After Creating Purchase Order

### Immediate Results

**Purchase Order Created** (external process):
- Order placed with supplier
- Material will arrive after lead time

### When Material Arrives

**Update Inventory**:
1. Go to Inventory Management
2. Find the material
3. Update Available Quantity
4. Add received quantity to current stock
5. Low Stock Flag clears automatically if above reorder level

**Item Removed from Reorder Module**:
- Once stock is above reorder level
- Item disappears from table
- No longer needs reordering

### Continuous Monitoring

**System Updates Automatically**:
- As materials are used (via Material Orders)
- Inventory is deducted
- Items appear in Reorder Module when below reorder level
- Cycle continues

---

## 9. Troubleshooting

### Problem: Items Not Appearing in Reorder Module

**Check**:
1. Is stock actually below reorder level?
2. Is reorder level set correctly?
3. Has inventory been updated recently?

**Solution**:
- Verify stock levels in Inventory Management
- Check reorder level settings
- Refresh page if needed

### Problem: Suggested Quantity Seems Wrong

**Check**:
1. Is reorder level set correctly?
2. Is current stock accurate?

**Solution**:
- Review reorder level in Inventory Management
- Verify current stock is correct
- Suggested quantity is calculated from these values
- Adjust if reorder level needs change

### Problem: No Supplier Information

**Solution**:
1. Go to Inventory Management
2. Edit material
3. Add supplier name
4. Return to Reorder Module

### Problem: Critical Items Keep Appearing

**Check**:
1. Are reorder levels too low?
2. Is consumption higher than expected?
3. Are orders being delayed?

**Solution**:
- Review reorder levels - may need to increase
- Check consumption rates
- Investigate order delays
- Consider ordering more to build buffer

---

## 10. Quick Reference

**Severity Levels**:
- 🔴 CRITICAL: Below 50% of reorder level (urgent)
- 🟡 LOW: Below reorder level but above 50%

**Key Metrics**:
- Current Stock: Available quantity
- Reorder Level: Minimum target
- Stock %: (Current / Reorder Level) × 100
- Suggested Qty: Shortage + 50% buffer

**Suggested Quantity Formula**:
- Shortage = Reorder Level - Current Stock
- Buffer = Reorder Level × 0.5
- Suggested = Shortage + Buffer

**What You Can Do**:
- ✅ View all low stock items
- ✅ See severity and priority
- ✅ Get suggested order quantities
- ✅ See supplier and lead time
- ✅ Create purchase orders

**Next Steps**:
- Check Reorder Module regularly
- Prioritize critical items
- Create purchase orders as needed
- Update inventory when materials arrive

---

**Remember**: Reorder Module helps you stay ahead of shortages. Check it regularly, prioritize critical items, and use suggested quantities as guidance. Keeping materials in stock ensures production runs smoothly!


