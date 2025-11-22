# Sales Orders - Complete User Guide

## 1. What is Sales Orders?

**Sales Orders** convert approved Customer Orders into orders that trigger production. When you "release" a Sales Order, the system automatically creates a Production Order and prepares all the materials needed based on the product's recipe (BOM).

### Why This Page Matters

**Bridge Between Customer and Production**: Sales Orders connect what customers want to what you'll actually produce.

**Triggers Production**: When you release a Sales Order, production automatically begins - the system creates everything needed.

**Material Planning**: The system automatically figures out what materials you need based on the product recipe.

### Where You Are in the Process

**Step 2 of 6**: Sales Orders comes after Customer Orders:
1. Customer Order (approved) → 2. **Sales Order** (this page) → 3. Production Order (auto-created) → 4. Material Orders (auto-created) → 5. Quality → 6. Shipping

---

## 2. What You'll See on This Page

### 2.1 Top Section

**"Sales Orders" Title**: Shows you're on the right page

**"New Sales Order" Button** (green button with + icon): Click to create a new sales order

### 2.2 Sales Orders Table

A table showing all your sales orders with these columns:

**SO ID**: Sales Order ID (e.g., "SO-001", "SO-002")
- Always visible on the left
- Unique identifier for each sales order

**Customer Order**: Which customer order this came from (e.g., "CO-001")
- Links back to the original customer order

**Product**: What product is being ordered
- Shows product name

**Quantity**: How many units to produce
- Shows with commas (e.g., "1,000")
- You can sort by quantity

**Manufacturing Plant**: Which factory will produce it
- Options: Plant 1 - Chennai, Plant 2 - Bangalore, Plant 3 - Mumbai
- Shows where production will happen

**Due Date**: When production must be finished
- Format: "Jan 30, 2024"
- Production deadline
- You can sort by due date

**Priority**: How urgent the order is
- Low (gray), Normal (blue), High (orange)
- You can filter by priority

**Status**: Current status of the sales order
- Color-coded tags
- You can filter by status
- Statuses: Pending, Approved, Released, In Production, Completed, Cancelled

**Approved By**: Who approved/released this order
- Shows email address
- Appears after order is released
- Shows "-" if not approved yet

**Approval Date**: When order was approved/released
- Format: "Jan 15, 2024 14:30"
- Appears after order is released
- Shows "-" if not approved yet

**Actions** (three dots menu): Click for options
- View Details - See all information
- Edit Order - Make changes
- Delete Order - Remove order (if allowed)

---

## 3. How to Create a Sales Order

### Before You Start

**Prerequisite**: You must have **approved Customer Orders** first
- Go to Customer Orders page
- Create and approve customer orders
- Only approved customer orders appear in the dropdown here

### Step-by-Step Process

**Step 1: Click "New Sales Order" Button**
- Form opens in popup window

**Step 2: Select Customer Order**

**Customer Order** (required):
- Click dropdown
- Only shows customer orders with status: Approved, In Production, or Submitted
- Format: "CO-001 - ABC Corp (1000 units)"
- **When you select it**:
  - Product automatically fills
  - Product Description automatically fills
  - Quantity automatically fills
- **If dropdown is empty**: You need to approve customer orders first

**Step 3: Verify Product Information**

**Product** (required):
- Automatically filled from customer order
- You can change it if needed
- Shows as "Product Name (Product Code)"

**Product Description** (optional):
- Automatically filled from product
- You can edit it
- Additional details about the product

**Step 4: Enter Production Details**

**Quantity** (required):
- Automatically filled from customer order
- You can change it if needed
- Must be at least 1

**Manufacturing Plant** (required):
- Select which factory will produce this
- Options: Plant 1 - Chennai, Plant 2 - Bangalore, Plant 3 - Mumbai
- Choose based on capacity, location, or specialization

**Due Date** (required):
- Select when production must be completed
- Click calendar to pick date
- This is your production deadline

**Transport Mode** (required):
- Select how finished goods will be shipped
- Options: Road, Rail, Air, Sea
- Choose based on distance, urgency, or cost

**Priority** (required):
- Select order priority
- Options: Low, Normal, High
- Default is "Normal"
- High priority orders get scheduled first

**Step 5: Add Notes (Optional)**

**Production Notes** (optional):
- Add special instructions for production team
- Example: "Rush order - prioritize" or "Special packaging required"
- Maximum 500 characters

**Step 6: Create Order**

**Click "Create Sales Order"**:
- Order is created with status "Pending"
- You'll see success message
- Order appears in table
- Form closes

---

## 4. Understanding Sales Order Status

### Status Flow

**Pending** (gray):
- Order just created
- Waiting for approval
- Can edit or delete

**Approved** (green):
- Order is approved
- Ready to be released
- Can edit or delete
- Can release to start production

**Released** (orange):
- **CRITICAL**: This status triggers automatic production!
- When you change status to "Released":
  - Production Order is automatically created
  - Material Orders are automatically created from product recipe
  - System checks if materials are available
  - If materials are short, you'll get a warning
- Cannot delete once released
- Limited editing

**In Production** (blue):
- Production has started
- Cannot edit or delete
- Monitor in Production Orders page

**Completed** (green):
- Order is finished
- Cannot edit or delete
- Process complete

**Cancelled** (red):
- Order was cancelled
- Cannot edit or delete
- Process stopped

### The Critical "Released" Status

**What Happens When You Release**:
1. System creates Production Order automatically
2. System looks at product recipe (BOM)
3. System creates Material Orders for each material needed
4. System checks if materials are available
5. If materials are short → Warning notification appears
6. Production Order is still created, but you must resolve shortages before starting production

**When to Release**:
- Only release when you're ready to start production
- Make sure materials are available (or at least ordered)
- Check that production capacity is available

**Warning About Material Shortages**:
- If materials are short, you'll see a detailed warning
- Lists which materials are short and by how much
- Production Order is created, but production cannot start until shortages are resolved
- Go to Material Orders page to resolve shortages

---

## 5. How to Release a Sales Order (Start Production)

### When to Release

**Ready to Release When**:
- Order is approved
- Materials are available (or will be soon)
- Production capacity is ready
- You want to start production

### How to Release

**Step 1: Find the Sales Order**
- Look in table for order with status "Approved" or "Pending"

**Step 2: Edit the Order**
- Click three dots (⋯) → "Edit Order"

**Step 3: Change Status to "Released"**
- In the Status dropdown, select "Released"
- **Important**: This is the critical step!

**Step 4: Update Order**
- Click "Update Sales Order"
- System processes:
  - Creates Production Order
  - Creates Material Orders
  - Checks for material shortages

**Step 5: Check Results**

**If No Shortages**:
- Success message: "Production order created with X material order(s)"
- Go to Production Orders page to see the new order

**If Shortages Exist**:
- Warning notification appears (doesn't close automatically)
- Lists all short materials with:
  - Material Code
  - Material Order ID
  - Quantity Required
- **Action Required**: Go to Material Orders page and resolve shortages
- Production Order is created, but production cannot start until shortages are fixed

---

## 6. How to Edit a Sales Order

### When You Can Edit

**You CAN edit**:
- Pending orders
- Approved orders
- Released orders (limited)

**You CANNOT edit**:
- Completed orders
- Cancelled orders

### How to Edit

**Step 1: Find the Order**
- Look in table

**Step 2: Open Actions Menu**
- Click three dots (⋯)
- Click "Edit Order"

**Step 3: Make Changes**
- Form opens with current information
- Change any fields you need
- **You can change status** - this is important for releasing orders

**Step 4: Save Changes**
- Click "Update Sales Order"
- If you changed status to "Released", production order is created
- Success message appears

---

## 7. How to View Order Details

**Step 1: Find the Order**
- Look in table

**Step 2: Open Actions Menu**
- Click three dots (⋯)
- Click "View Details"

**Step 3: Review Information**
- Popup shows all information:
  - **Basic Information**: SO ID, Customer Order, Product, Status, Priority
  - **Order Details**: Quantity, Manufacturing Plant, Due Date, Transport Mode
  - **Approval Information**: Approved By, Approval Date (if released)
  - **Production Notes**: Your notes (if any)
  - **Audit Information**: Who created it, when, last updated

**Step 4: Take Action**
- If order is not completed or cancelled, "Edit Order" button appears
- Click it to make changes

---

## 8. How to Delete a Sales Order

### When You Can Delete

**You CAN delete**:
- Pending orders
- Approved orders

**You CANNOT delete**:
- Released orders (production has started)
- In Production orders
- Completed orders

### How to Delete

**Step 1: Find the Order**
- Look in table

**Step 2: Open Actions Menu**
- Click three dots (⋯)
- Click "Delete Order" (red option)

**Step 3: Confirm**
- System asks for confirmation
- Click "Yes, Delete"
- **Warning**: Cannot be undone!

**Step 4: Order Removed**
- Order disappears from table
- Success message appears

---

## 9. Common Situations and What to Do

### Situation 1: Customer Order Dropdown is Empty

**What You See**: No customer orders in dropdown when creating sales order

**What It Means**: No customer orders are approved yet

**What to Do**:
1. Go to **Orders → Customer Orders** page
2. Find customer orders
3. Change their status to "Approved"
4. Return to Sales Orders page
5. Customer orders will now appear

**Why**: Only approved customer orders can become sales orders

### Situation 2: Material Shortage Warning After Release

**What You See**: Warning notification listing materials that are short

**What It Means**: You don't have enough materials to produce the order

**What to Do**:
1. Read the warning carefully - it lists:
   - Which materials are short
   - Material Order IDs
   - How much is required
2. Go to **Production → Material Orders** page
3. Review the shortages
4. Resolve by:
   - Ordering more materials
   - Adjusting production quantities
   - Using alternative materials
5. **Important**: Production cannot start until shortages are resolved!

**Why This Happens**: System checks material availability when you release. If inventory is less than required, it warns you.

### Situation 3: Production Order Not Created After Release

**What You See**: Released order but no production order appears

**What to Check**:
1. Verify status actually changed to "Released" in table
2. Check Production Orders page for new order
3. Look for error messages

**What to Do**:
1. Check Production Orders page - order might be there
2. If not found, try releasing again
3. Check if there were any error messages
4. Contact support if problem persists

**Why This Might Happen**: Rare system error. Usually production order is created successfully.

### Situation 4: Cannot Edit Sales Order

**What You See**: "Edit Order" button is grayed out

**What It Means**: Order status is "Completed" or "Cancelled"

**What to Do**:
- Completed orders cannot be edited - they're finished
- Cancelled orders cannot be edited - they're closed
- **Solution**: Create new sales order if needed

### Situation 5: Cannot Delete Sales Order

**What You See**: "Delete Order" button is grayed out

**What It Means**: Order status is "In Production" or "Completed"

**What to Do**:
- In Production orders cannot be deleted - production has started
- Completed orders cannot be deleted - they're finished
- **Solution**: If order is wrong, you may need to cancel production first

---

## 10. What Happens After Creating a Sales Order

### Immediate Results

**Order is Created**:
- Appears in table with status "Pending"
- Gets unique SO ID (e.g., "SO-001")
- All information saved

### Next Steps

**Step 1: Approve Order** (if needed)
- Change status from "Pending" to "Approved"
- Order is ready to release

**Step 2: Release Order** (Critical Step!)
- Change status to "Released"
- **This triggers automatic actions**:
  - Production Order is created
  - Material Orders are created from product recipe
  - System checks material availability

**Step 3: Check Material Orders**
- Go to **Production → Material Orders** page
- Review if any materials are short
- Resolve shortages if any

**Step 4: Start Production**
- Go to **Production → Production Orders** page
- Find the production order that was created
- Start production when materials are ready

**Step 5: Monitor Progress**
- Track production in Production Orders page
- Monitor quality in Quality Inspection page
- Schedule shipping when complete

---

## 11. Best Practices

### When Creating Sales Orders

**Verify Customer Order First**:
- Make sure customer order is correct
- Check quantities match
- Verify product is correct

**Set Realistic Due Dates**:
- Consider production capacity
- Account for material lead times
- Leave buffer for quality checks

**Choose Right Manufacturing Plant**:
- Consider plant capacity
- Consider location (for shipping)
- Consider plant specialization

**Set Appropriate Priority**:
- High: Urgent customer orders
- Normal: Regular orders
- Low: Flexible orders

### When Releasing Orders

**Check Materials First**:
- Review Material Orders page before releasing
- Ensure materials are available or on order
- Resolve shortages proactively

**Release When Ready**:
- Don't release too early (materials might not be ready)
- Don't release too late (might miss deadlines)
- Release when production can actually start

**Monitor After Release**:
- Check if Production Order was created
- Review Material Orders for shortages
- Start production when ready

### Status Management

**Use Status to Track Progress**:
- "Pending" = Just created, needs approval
- "Approved" = Ready to release
- "Released" = Production triggered
- "In Production" = Being manufactured
- "Completed" = Done

**Don't Release Prematurely**:
- Make sure materials are available
- Verify production capacity
- Check that everything is ready

---

## 12. Troubleshooting

### Problem: Customer Order Dropdown Empty

**Solution**: 
1. Go to Customer Orders page
2. Approve customer orders (change status to "Approved")
3. Return to Sales Orders
4. Customer orders will appear

### Problem: Material Shortage Warning

**What It Means**: Not enough materials available

**Solution**:
1. Go to Material Orders page
2. Review which materials are short
3. Order more materials or adjust quantities
4. Production can start after shortages resolved

### Problem: Production Order Not Created

**Check**:
1. Did status actually change to "Released"?
2. Check Production Orders page
3. Look for error messages

**Solution**:
1. Verify release was successful
2. Check Production Orders page
3. Try releasing again if needed
4. Contact support if problem persists

### Problem: Cannot Edit/Delete Order

**Check Status**:
- Completed or Cancelled orders cannot be edited/deleted
- In Production orders cannot be deleted

**Solution**:
- If order is wrong and cannot be changed, create new order

---

## 13. Quick Reference

**Status Flow**:
Pending → Approved → Released → In Production → Completed
(Can be Cancelled before In Production)

**Critical Action**: Changing status to "Released" triggers:
- ✅ Production Order creation
- ✅ Material Orders creation
- ⚠️ Material shortage check

**What You Can Do**:
- ✅ Create from approved customer orders
- ✅ Edit Pending, Approved, Released orders
- ✅ Delete Pending, Approved orders
- ✅ Release orders to start production
- ❌ Cannot edit Completed, Cancelled orders
- ❌ Cannot delete Released, In Production, Completed orders

**Prerequisites**:
- Must have approved Customer Orders first
- Products must exist in Product Master
- Product recipes (BOM) should be configured

**Next Step After Release**:
- Go to **Production → Material Orders** to check materials
- Go to **Production → Production Orders** to start production

---

**Remember**: Releasing a Sales Order is a critical action that starts production. Make sure materials are available and everything is ready before releasing!
