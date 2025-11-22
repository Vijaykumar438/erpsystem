# Production Orders - Complete User Guide

## 1. What is Production Orders?

**Production Orders** is where you schedule and control the actual manufacturing process. This page lets you create production schedules, start and pause production, track progress in real-time, and monitor how much you've produced versus how much you planned.

### Why This Page Matters

**Production Control**: This is where manufacturing actually happens. You schedule production, start it, and track it here.

**Progress Tracking**: See exactly how much has been produced versus how much was planned with visual progress bars.

**Material Management**: The system automatically creates material orders based on product recipes, and won't let you start production if materials are short.

**Quality Monitoring**: Track good items versus rejected items to monitor quality.

### Where You Are in the Process

**Step 3 of 6**: Production Orders comes after Sales Orders:
1. Customer Order → 2. Sales Order → 3. **Production Order** (this page) → 4. Material Orders → 5. Quality → 6. Shipping

**Note**: Production Orders are usually **automatically created** when you release a Sales Order. But you can also create them manually here.

---

## 2. What You'll See on This Page

### 2.1 Top Section

**"Production Orders" Title**: Shows you're on the right page

**"New Production Order" Button** (green button with + icon): Click to create a new production order manually

### 2.2 Production Orders Table

A table showing all your production orders with these columns:

**PO ID**: Production Order ID (e.g., "PO-001", "PO-002")
- Always visible on the left
- Unique identifier

**Sales Order**: Which sales order this came from (e.g., "SO-001")
- Links back to the sales order
- Shows which order triggered this production

**Product**: What product is being produced
- Shows product name

**Progress**: Visual progress tracking
- Shows "Produced / Planned" (e.g., "450/1000")
- Progress bar below shows percentage complete
- Green when 100% complete
- Blue when still in progress
- Updates in real-time

**Note**: Production Line column has been removed. Production lines are now managed centrally from the Station Mapping module.

**Start Date**: When production is scheduled to start
- Format: "Jan 15, 2024"

**End Date**: When production should be finished
- Format: "Jan 20, 2024"

**Status**: Current production status
- Color-coded tags
- You can filter by status
- Statuses: Draft, Scheduled, In Progress, Quality Check, Completed, Cancelled

**Shift ID**: Which shift is assigned
- Options: Shift A (06:00-14:00), Shift B (14:00-22:00), Shift C (22:00-06:00)
- Static shifts only - select from dropdown
- Shows "-" if not assigned

**Operator**: Who is operating the production
- Shows operator name
- Shows "-" if not assigned
- Optional information

**Actual Cycle Time**: How long it actually takes per unit
- Format: "28.5s" (seconds)
- Shows "-" if not measured yet
- Compares to TACT time (standard time)

**Actions** (three dots menu): Click for options
- View Details - See all information
- Edit Order - Make changes
- Start Production - Begin production (if status is Scheduled)
- Pause Production - Pause production (if status is In Progress)
- Move to Quality Check - Move production to quality inspection (if status is In Progress)
- Complete Production - Mark production as complete (if status is Quality Check). Shows quality inspection summary with pass/fail rates, disposition, and defects before completion.
- Cancel Order - Cancel the production order (if status is Draft, Scheduled, or In Progress)
- Delete Order - Remove order (if allowed)

---

## 3. How Production Orders Are Created

### Automatic Creation (Most Common)

**When You Release a Sales Order**:
1. Go to Sales Orders page
2. Change sales order status to "Released"
3. System automatically:
   - Creates Production Order
   - Creates Material Orders from product recipe
   - Checks for material shortages
4. Production Order appears in this table
5. Status is "Draft" initially

**You Don't Need to Do Anything**: The system creates it for you automatically!

### Manual Creation (If Needed)

**When to Create Manually**:
- If you need to produce something without a sales order
- If you want to schedule production differently
- For special production runs

**How to Create Manually**:
1. Click "New Production Order" button
2. Fill in the form (see section 4)
3. System creates production order
4. System automatically creates material orders from product recipe

---

## 4. How to Create a Production Order Manually

### Before You Start

**Prerequisites**:
- Approved Sales Orders (if linking to sales order)
- Products must exist in Product Master
- Product recipes (BOM) should be configured (for material orders)

### Step-by-Step Process

**Step 1: Click "New Production Order" Button**
- Form opens in popup window

**Step 2: Select Sales Order**

**Sales Order** (required):
- Click dropdown
- Only shows sales orders with status: "Approved"
- Format: "SO-001 - PROD-A (1000 units)"
- **When you select it**:
  - Product automatically fills
  - Planned Quantity automatically fills (with 10% buffer)
- **If dropdown is empty**: You need to approve sales orders first

**Step 3: Verify Product**

**Product** (required):
- Automatically filled from sales order
- You can change it if needed
- Shows as "Product Name (Product Code)"

**Step 4: Set Production Details**

**Planned Quantity** (required):
- How many units you plan to produce
- Automatically filled from sales order (with 10% buffer)
- Example: If sales order is 1000, planned quantity = 1100 (10% extra)
- You can change it
- Must be at least 1

**Note**: Production Line field has been removed. Production lines are now managed centrally from the Station Mapping module.

**Production Schedule** (required):
- Select start and end dates with times
- Start Date: When production begins
- End Date: When production should finish
- Click calendar to pick dates
- Shows both date and time

**TACT Time** (required):
- Standard time per unit in minutes
- Default is 0.5 minutes (30 seconds)
- This is your target time per unit
- Example: "0.5" means 0.5 minutes (30 seconds) per unit
- Stored as decimal minutes (e.g., 1.5 = 1 min 30 sec)

**Priority** (required):
- How urgent this order is
- Options: Low, Normal, High
- Default is "Normal"
- High priority orders get scheduled first

**Step 5: Add Optional Information**

**Shift ID** (optional):
- Which shift is assigned
- Example: "SHIFT-A", "SHIFT-B"
- Helps track which shift handled production

**Operator Name** (optional):
- Who is operating production
- Example: "John Doe"
- Helps track responsibility

**Production Notes** (optional):
- Special instructions
- Example: "Rush order - prioritize" or "Special quality requirements"
- Notes for production team

**Step 6: Create Order**

**Click "Create Production Order"**:
- Order is created with status "Draft"
- **System automatically creates Material Orders** from product recipe
- You'll see success message
- Order appears in table
- Form closes

---

## 5. Understanding Production Status

### Status Flow

**Draft** (gray):
- Order just created
- Can edit or delete
- **Can cancel order** using "Cancel Order" action
- Not yet scheduled

**Scheduled** (blue):
- Order is scheduled for production
- Can edit or delete
- **Can start production** using "Start Production" action
- **Can cancel order** using "Cancel Order" action
- **Material shortage check happens** when you try to start

**In Progress** (blue, processing):
- Production is running right now
- Can edit production metrics (quantities, times)
- **Can pause production** using "Pause Production" action
- **Can move to quality check** using "Move to Quality Check" action (when production is finished)
- **Can cancel order** using "Cancel Order" action
- Cannot delete
- Monitor progress in real-time

**Quality Check** (orange):
- Production finished, under quality inspection
- Can edit fields
- **Can complete production** using "Complete Production" action (after quality passes)
  - Action shows quality inspection summary with pass/fail rates, disposition, and defects
  - Review inspection data before confirming completion
- Cannot delete
- Waiting for quality approval

**Completed** (green):
- Production is finished and approved
- Cannot edit or delete
- Process complete

**Cancelled** (red):
- Production was cancelled
- Cannot edit or delete
- Process stopped

### The Critical "Start Production" Action

**What Happens When You Start**:
1. System checks if materials are available
2. **If materials are short**:
   - Production is blocked
   - Error notification shows which materials are short
   - You must resolve shortages first
3. **If materials are available**:
   - Status changes to "In Progress"
   - Production begins
   - You can track progress

**When to Start**:
- Only when status is "Scheduled"
- Only after materials are available
- When production line is ready
- When operators are ready

**Material Shortage Check**:
- System automatically checks material orders
- If any materials have shortages, production is blocked
- You'll see detailed list of short materials
- Go to Material Orders page to resolve
- Then try starting again

---

## 6. How to Start Production

### Before Starting

**Check Materials First**:
1. Go to Material Orders page
2. Review material orders for this production order
3. Ensure no shortages exist
4. If shortages exist, resolve them first

**Verify Everything is Ready**:
- Production line is available
- Operators are ready
- Materials are available
- Schedule is correct

### How to Start

**Step 1: Find the Production Order**
- Look in table for order with status "Scheduled"

**Step 2: Start Production**
- Click three dots (⋯) → "Start Production"
- System checks for material shortages

**Step 3: Check Results**

**If No Shortages**:
- Status changes to "In Progress"
- Success message appears
- Production begins
- Progress bar starts tracking

**If Shortages Exist**:
- Error notification appears
- Lists which materials are short:
  - Material Code
  - Material Order ID
  - Shortage Quantity
- Production is blocked
- **You must resolve shortages first!**

**Step 4: Resolve Shortages (if any)**
1. Go to Material Orders page
2. Review shortages
3. Resolve by:
   - Ordering more materials
   - Adjusting quantities
   - Using alternative materials
4. Return to Production Orders
5. Try starting again

---

## 7. How to Move Production to Quality Check

### When to Move to Quality Check

**When Production is Finished**:
- All items have been produced
- Production run is complete
- Ready for quality inspection
- Status is currently "In Progress"

### How to Move to Quality Check

**Step 1: Find the Production Order**
- Look in table for order with status "In Progress"
- Ensure production is actually finished

**Step 2: Move to Quality Check**
- Click three dots (⋯) → "Move to Quality Check"
- Confirm the action
- Status changes to "Quality Check"
- Success message appears

**Step 3: Quality Inspection**
- Production order is now in quality check status
- Go to Quality Inspection page to perform inspections
- After quality passes, use "Complete Production" action

---

## 8. How to Complete Production

### When to Complete Production

**After Quality Inspection Passes**:
- Quality inspection is complete
- All items passed quality checks
- Status is currently "Quality Check"
- Ready to mark as completed

### How to Complete Production

**Step 1: Find the Production Order**
- Look in table for order with status "Quality Check"
- Ensure quality inspection has passed

**Step 2: Complete Production**
- Click three dots (⋯) → "Complete Production"
- **Quality Inspection Summary Modal Opens**:
  - Shows production order details
  - Displays quality inspection results (if available)
  - Shows pass/fail rates, disposition, and defect breakdown
  - Warns if no inspections found

**Step 3: Review Quality Inspection Summary**

**If Inspections Exist**:
- **Latest Inspection**: Shows most recent inspection results
  - Inspected Quantity, Passed, Failed, Pass Rate
  - Disposition (Accept, Conditional Accept, or Reject)
  - Inspector name and inspection date
  - Approved for Shipping status
  - Defect breakdown (Visual, Dimension, Weight, Cap, Label, Other)
  - Remarks (if any)
- **Multiple Inspections**: Shows count if more than one inspection exists
- **Warnings**: 
  - Red alert if disposition is "Reject"
  - Yellow alert if not approved for shipping

**If No Inspections Found**:
- Warning message appears
- Recommends creating inspections first
- Allows completion but with caution notice
- Links to Quality Inspection page

**Step 4: Confirm Completion**
- Review all inspection data
- Click "Complete Production" button
- Status changes to "Completed"
- Success message appears

**Step 5: Production Complete**
- Order is now marked as completed
- Cannot be edited or deleted
- Ready for shipping

### Why Quality Inspection Summary Matters

**Visibility**: You can see inspection results before completing production

**Data-Driven Decisions**: Make informed decisions based on actual quality data

**Traceability**: Complete audit trail of quality checks before completion

**Risk Management**: Warnings highlight potential issues (rejections, not approved)

**Compliance**: Ensures quality standards are met before marking as complete

---

## 9. How to Cancel a Production Order

### When to Cancel

**Reasons to Cancel**:
- Order is no longer needed
- Customer cancelled the order
- Production cannot proceed
- Status is Draft, Scheduled, or In Progress

### How to Cancel

**Step 1: Find the Production Order**
- Look in table for order with status "Draft", "Scheduled", or "In Progress"

**Step 2: Cancel Order**
- Click three dots (⋯) → "Cancel Order"
- Confirm the cancellation
- Status changes to "Cancelled"
- Success message appears

**Step 3: Order Cancelled**
- Order is now cancelled
- Cannot be restarted or edited
- Process is stopped

**Note**: You cannot cancel orders that are already "Completed" or "Quality Check" status. For Quality Check orders, complete them instead.

---

## 10. How to Pause Production

### When to Pause

**Reasons to Pause**:
- Material issues
- Equipment problems
- Quality concerns
- Shift change
- Need to adjust something

### How to Pause

**Step 1: Find the Production Order**
- Look in table for order with status "In Progress"

**Step 2: Pause Production**
- Click three dots (⋯) → "Pause Production"
- Status changes back to "Scheduled"
- Production stops
- Success message appears

**Step 3: Resume Later**
- When ready, start production again
- Use "Start Production" action
- Production continues from where it paused

---

## 11. Understanding Progress Tracking

### Progress Bar

**What It Shows**:
- "Produced / Planned" numbers (e.g., "450/1000")
- Visual progress bar below
- Percentage complete

**How to Read It**:
- If bar is 50% full: Halfway done
- If bar is 100% (green): Complete
- If bar is less than 100% (blue): Still in progress

**Where It Updates**:
- Updates when you edit production order
- Updates when production metrics change
- Shows real-time progress

### Production Metrics

**Planned Quantity**: How many you planned to produce
- Set when creating order
- Your target

**Produced Quantity**: How many you actually produced
- Updates as production happens
- Entered manually or from operations

**Good Count**: How many passed quality
- Items that are good quality
- Used for quality tracking

**Reject Count**: How many failed quality
- Items that were rejected
- Used to calculate rejection rate

**Progress Calculation**:
- Progress = (Produced Quantity / Planned Quantity) × 100%
- Example: 450/1000 = 45% complete

---

## 12. How to Edit a Production Order

### When You Can Edit

**You CAN edit**:
- Draft orders
- Scheduled orders
- In Progress orders (limited - can update metrics)
- Quality Check orders

**You CANNOT edit**:
- Completed orders
- Cancelled orders

### What You Can Edit

**When Status is Draft or Scheduled**:
- All fields can be changed
- Can change status
- Can change dates, quantities, etc.

**When Status is In Progress**:
- Can update:
  - Produced Quantity
  - Good Count
  - Reject Count
  - Actual Cycle Time
  - Notes
  - Shift ID
  - Operator Name
- Cannot change:
  - Planned Quantity
  - Production Schedule
  - Product

### How to Edit

**Step 1: Find the Order**
- Look in table

**Step 2: Open Actions Menu**
- Click three dots (⋯)
- Click "Edit Order"

**Step 3: Make Changes**
- Form opens with current information
- Change fields you need
- **If changing status to "In Progress"**: Material shortage check happens

**Step 4: Save Changes**
- Click "Update Production Order"
- If starting production, shortage check happens
- Success message appears

---

## 13. How to View Order Details

**Step 1: Find the Order**
- Look in table

**Step 2: Open Actions Menu**
- Click three dots (⋯)
- Click "View Details"

**Step 3: Review Information**
- Popup shows all information:
  - **Basic Information**: PO ID, Sales Order, Product, Status, Priority
  - **Production Metrics**: Planned Qty, Produced Qty, Good Count, Reject Count, TACT Time, Actual Cycle Time, Progress Bar
  - **Schedule Information**: Start Date, End Date, Shift ID, Operator Name
  - **Production Notes**: Your notes (if any)
  - **Audit Information**: Who created it, when, last updated

**Step 4: Take Action**
- If order is not completed or cancelled, "Edit Order" button appears
- Click it to make changes

---

## 14. Understanding TACT Time vs Actual Cycle Time

### TACT Time

**What It Is**: Standard time per unit (your target)

**Example**: 0.5 minutes (30 seconds) per unit

**Where You Set It**: When creating production order

**Purpose**: 
- Planning: Calculate how long production will take
- Performance: Compare actual time to target
- Efficiency: Identify if production is faster or slower than expected

### Actual Cycle Time

**What It Is**: How long it actually takes per unit (measured during production)

**Example**: 0.475 minutes (28.5 seconds) per unit

**Where You Enter It**: When editing production order (only visible when editing)

**Purpose**:
- Performance tracking: See if you're meeting targets
- Efficiency analysis: Identify bottlenecks
- Improvement: Find ways to speed up production

### Comparing Them

**If Actual < TACT**: 
- Production is faster than expected
- Good! You're ahead of schedule
- Example: TACT = 0.5 min (30s), Actual = 0.475 min (28.5s) (faster)

**If Actual = TACT**:
- Production is on target
- Perfect! Meeting expectations
- Example: TACT = 0.5 min (30s), Actual = 0.5 min (30s) (on target)

**If Actual > TACT**:
- Production is slower than expected
- Behind schedule
- Investigate why (equipment issues, material problems, etc.)
- Example: TACT = 0.5 min (30s), Actual = 0.583 min (35s) (slower)

---

## 15. Common Situations and What to Do

### Situation 1: Cannot Start Production - Material Shortages

**What You See**: Error notification listing materials that are short

**What It Means**: You don't have enough materials to start production

**What to Do**:
1. Read the error carefully - it lists:
   - Which materials are short
   - Material Order IDs
   - How much is short
2. Go to **Production → Material Orders** page
3. Review shortages
4. Resolve by:
   - Ordering more materials
   - Adjusting quantities
   - Using alternatives
5. Return to Production Orders
6. Try starting again
7. **Production cannot start until shortages are resolved!**

**Why This Happens**: System checks material availability before allowing production to start. This prevents starting production when materials aren't ready.

### Situation 2: Sales Order Dropdown Empty

**What You See**: No sales orders in dropdown when creating production order

**What It Means**: No sales orders are approved yet

**What to Do**:
1. Go to **Orders → Sales Orders** page
2. Approve sales orders (change status to "Approved")
3. Return to Production Orders
4. Sales orders will appear

**Note**: Production orders are usually auto-created when you release sales orders, so you might not need to create them manually.

### Situation 3: Progress Not Updating

**What You See**: Progress bar or numbers not changing

**What It Means**: Produced quantity hasn't been updated

**What to Do**:
1. Edit the production order
2. Update "Produced Quantity" field
3. Progress bar updates automatically
4. Or use Operations page to track production in real-time

**Why**: Progress is calculated from Produced Quantity. If that doesn't update, progress won't change.

### Situation 4: Material Orders Not Created

**What You See**: Production order created but no material orders appear

**What It Means**: Product doesn't have a recipe (BOM) configured

**What to Do**:
1. Go to **Inventory → Product Master / BOM** page
2. Configure BOM (recipe) for the product
3. Ensure BOM items are active
4. Create production order again
5. Material orders will be created

**Why**: System needs product recipe to know what materials are needed.

### Situation 5: Cannot Edit Production Order

**What You See**: "Edit Order" button is grayed out

**What It Means**: Order status is "Completed" or "Cancelled"

**What to Do**:
- Completed orders cannot be edited - they're finished
- Cancelled orders cannot be edited - they're closed
- **Solution**: Create new production order if needed

### Situation 6: Cannot Delete Production Order

**What You See**: "Delete Order" button is grayed out

**What It Means**: Order status is "In Progress" or "Completed"

**What to Do**:
- In Progress orders cannot be deleted - production is running
- Completed orders cannot be deleted - they're finished
- **Solution**: If order is wrong, pause production first (if In Progress), then delete

---

## 16. What Happens After Creating a Production Order

### Immediate Results

**Order is Created**:
- Appears in table with status "Draft"
- Gets unique PO ID (e.g., "PO-001")
- All information saved

**Material Orders Are Created**:
- System automatically creates material orders from product recipe
- One material order for each material needed
- Material orders link to this production order
- Check Material Orders page to see them

### Next Steps

**Step 1: Review Material Orders**
- Go to **Production → Material Orders** page
- Check if any materials have shortages
- Resolve shortages if any

**Step 2: Schedule Production**
- Change status from "Draft" to "Scheduled"
- Production is ready to start

**Step 3: Start Production**
- Click "Start Production" action
- System checks materials
- If no shortages, production begins
- Status changes to "In Progress"

**Step 4: Monitor Progress**
- Watch progress bar update
- Update Produced Quantity as items are made
- Track Good Count and Reject Count

**Step 5: Move to Quality Check**
- When production is finished, click "Move to Quality Check" action
- Status changes to "Quality Check"
- Production is ready for quality inspection

**Step 6: Perform Quality Inspection**
- Go to **Quality → Quality Inspection** page
- Create new inspection for this production order
- Record inspection results, defects, and disposition
- Mark as approved for shipping if quality passes

**Step 7: Complete Production**
- Return to Production Orders page
- Click "Complete Production" action
- **Review Quality Inspection Summary**:
  - See inspection results, pass rates, and defects
  - Check disposition and approval status
  - Review any warnings
- Confirm completion
- Status changes to "Completed"
- Production is complete and ready for shipping

---

## 17. Best Practices

### When Creating Production Orders

**Verify Sales Order First**:
- Make sure sales order is correct
- Check quantities match
- Verify product is correct

**Set Realistic Schedules**:
- Consider production capacity
- Account for setup time
- Leave buffer for quality checks

**Note**: Production Line selection has been removed. Production lines are managed centrally from the Station Mapping module.

**Set Appropriate TACT Time**:
- Based on historical data
- Realistic targets
- Account for setup and changeover

### When Starting Production

**Check Materials First**:
- Always check Material Orders page first
- Resolve any shortages
- Ensure materials are ready

**Verify Everything is Ready**:
- Production line is available
- Operators are assigned
- Materials are available
- Schedule is correct

**Don't Start Prematurely**:
- Wait until materials are ready
- Don't start if shortages exist
- System will block you anyway

### Progress Tracking

**Update Regularly**:
- Update Produced Quantity as production happens
- Track Good Count and Reject Count
- Monitor Actual Cycle Time

**Monitor Progress Bar**:
- Check if you're on track
- If behind, investigate why
- Adjust if needed

### Quality Monitoring

**Track Rejections**:
- Enter Reject Count accurately
- Monitor rejection rate
- Investigate if rejection rate is high

**Compare Good vs Produced**:
- Good Count should be close to Produced Count
- Large gap indicates quality issues
- Investigate if gap is large

### When Completing Production

**Always Review Quality Inspection Summary**:
- Check pass/fail rates before completing
- Review disposition (Accept, Conditional Accept, or Reject)
- Verify defect breakdown matches expectations
- Check if approved for shipping
- Address any warnings (rejections, not approved) before completing

**Create Inspections First**:
- Perform quality inspections before completing production
- Ensures proper traceability and compliance
- Provides complete audit trail
- Helps make informed decisions

---

## 18. Troubleshooting

### Problem: Cannot Start Production - Material Shortages

**Solution**: 
1. Go to Material Orders page
2. Review shortages
3. Resolve by ordering materials or adjusting quantities
4. Return and try starting again

### Problem: Material Orders Not Created

**Solution**: 
1. Go to Product Master / BOM page
2. Configure BOM for the product
3. Ensure BOM items are active
4. Create production order again

### Problem: Progress Not Updating

**Solution**: 
1. Edit production order
2. Update Produced Quantity
3. Progress bar updates automatically

### Problem: Cannot Edit/Delete Order

**Check Status**:
- Completed or Cancelled orders cannot be edited/deleted
- In Progress orders cannot be deleted

**Solution**:
- If order is wrong and cannot be changed, create new order

---

## 19. Quick Reference

**Status Flow**:
Draft → Scheduled → In Progress → Quality Check → Completed
(Can be Cancelled at Draft, Scheduled, or In Progress)

**Critical Action**: "Start Production" triggers:
- ✅ Material shortage check
- ⚠️ Production blocked if shortages exist
- ✅ Production starts if materials available

**What You Can Do**:
- ✅ Create from approved sales orders
- ✅ Edit Draft, Scheduled, In Progress, Quality Check orders
- ✅ Start production (if Scheduled and materials available)
- ✅ Pause production (if In Progress)
- ✅ Move to Quality Check (if In Progress)
- ✅ Complete Production (if Quality Check) - Shows quality inspection summary before completion
- ✅ Cancel Order (if Draft, Scheduled, or In Progress)
- ✅ Delete Draft, Scheduled orders
- ❌ Cannot edit Completed, Cancelled orders
- ❌ Cannot delete In Progress, Completed orders

**Progress Tracking**:
- Progress = (Produced / Planned) × 100%
- Updates when Produced Quantity changes
- Green when 100% complete

**Prerequisites**:
- Must have approved Sales Orders (if linking)
- Products must exist
- Product recipes (BOM) should be configured

**Next Steps After Starting**:
- Monitor progress in this page
- Update quantities as production happens
- Go to Quality Inspection when production finishes

---

**Remember**: Production Orders control your manufacturing. Always check materials before starting, and monitor progress regularly to ensure you meet targets!
