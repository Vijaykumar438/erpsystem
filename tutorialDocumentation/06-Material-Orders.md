# Material Orders - Complete User Guide

## 1. What is Material Orders?

**Material Orders** manage the materials needed for production. When you create a Production Order, the system automatically creates Material Orders based on the product's recipe (BOM). This page shows you what materials are needed, how much is available, and lets you issue materials to production.

### Why This Page Matters

**Material Planning**: See exactly what materials you need for each production order.

**Shortage Detection**: System automatically detects if you don't have enough materials and warns you.

**Material Issuance**: Issue materials to production, which automatically deducts from inventory.

**Production Blocking**: Production cannot start if materials have shortages - this page helps you resolve them.

### Where You Are in the Process

**Step 4 of 6**: Material Orders comes after Production Orders:
1. Customer Order → 2. Sales Order → 3. Production Order → 4. **Material Orders** (this page) → 5. Quality → 6. Shipping

**Note**: Material Orders are usually **automatically created** when you create a Production Order. But you can also generate them manually here.

---

## 2. What You'll See on This Page

### 2.1 Top Section

**"Material Orders" Title**: Shows you're on the right page

**"Auto-Generate from PO" Button** (green button with lightning icon): Click to generate material orders from a production order

### 2.2 Summary Cards

Three cards showing totals at a glance:

**Total Orders**: How many material orders exist
- Shows total count
- Quick overview

**Total Required**: Total quantity of all materials needed
- Sum of all required quantities
- Shows total demand

**Total Issued**: Total quantity of materials already issued
- Sum of all issued quantities
- Shows what's been used
- Green color indicates progress

### 2.3 Alert Banner (If Shortages Exist)

**Yellow Warning Banner**:
- Appears when any materials have shortages
- Shows count: "X material order(s) have insufficient inventory"
- Click to focus on shortages
- **Important**: Resolve shortages before starting production!

### 2.4 Material Orders Table

A table showing all material orders with these columns:

**MO ID**: Material Order ID (e.g., "MO-PO-001-MAT-A")
- Unique identifier
- Format: "MO-{ProductionOrderID}-{MaterialCode}"

**PO ID**: Production Order ID (e.g., "PO-001")
- Which production order this material is for
- Links to production order

**Material**: Material name and description
- Shows material name
- Shows description below if available
- Helps identify the material

**Material Code**: Material code (e.g., "MAT-A")
- Unique code for the material

**Unit**: Unit of measure (e.g., "kg", "pcs", "liters")
- Shows "-" if not set
- How the material is measured

**Required**: How much is needed
- Format: "1,000 kg" (quantity + unit)
- Total quantity needed for production

**Issued**: How much has been issued
- Format: "500 kg" (quantity + unit)
- Quantity already given to production
- Shows "0" if nothing issued yet

**Shortage**: Status indicator
- **SHORTAGE** (red tag): Not enough material available
- **OK** (green tag): Enough material available
- **Critical**: Red rows highlight shortages

**Issue Date**: When material was issued
- Format: "Jan 15, 2024"
- Shows "-" if not issued yet
- Only appears after material is issued

**Issued By**: Who issued the material
- Shows email address
- Shows "-" if not issued yet
- Tracks responsibility

**Status**: Current material order status
- Color-coded tags
- You can filter by status
- Statuses: Draft, Shortage, Partial, Issued, Cancelled

**Actions**: "Issue Material" button
- Click to issue materials to production
- Disabled if already issued
- Issues the full required quantity

---

## 3. How Material Orders Are Created

### Automatic Creation (Most Common)

**When You Create a Production Order**:
1. System looks at the product's recipe (BOM)
2. For each material in the recipe:
   - Calculates how much is needed
   - Checks if material is available in inventory
   - Creates a Material Order
   - Marks it as "Shortage" if not enough available
3. Material Orders appear in this table
4. **You don't need to do anything** - it's automatic!

**Calculation**:
- Quantity Required = (Quantity per unit from recipe) × (Planned quantity from production order)
- Example: Recipe says 0.5 kg per unit, Production order is 1000 units
- Material Order: 500 kg required

### Manual Generation (If Needed)

**When to Generate Manually**:
- If material orders weren't created automatically
- If you need to regenerate them
- If product recipe was updated

**How to Generate**:
1. Click "Auto-Generate from PO" button
2. Select a production order from dropdown
3. System checks if product has a recipe
4. System creates material orders for each material in recipe
5. Success message shows how many were created

---

## 4. How to Generate Material Orders Manually

### Before You Start

**Prerequisites**:
- Production Order must exist
- Product must have a recipe (BOM) configured
- Recipe must be active

### Step-by-Step Process

**Step 1: Click "Auto-Generate from PO" Button**
- Form opens in popup window

**Step 2: Select Production Order**

**Select Production Order** (required):
- Click dropdown
- Only shows production orders that are not completed or cancelled
- Format: "PO-001 - PROD-A (1000 units) - scheduled"
- Shows production order ID, product, quantity, and status
- **If dropdown is empty**: Create production orders first

**Step 3: Review How It Works**

**Information Box Explains**:
1. Select a production order
2. System fetches the product's recipe (BOM)
3. Calculates material requirements based on planned quantity
4. Creates material orders automatically

**Step 4: Generate**

**Click "Generate Material Orders"**:
- System processes:
  - Gets product recipe
  - Calculates quantities needed
  - Checks inventory availability
  - Creates material orders
  - Marks shortages if materials are short
- Success message: "Generated X material orders for PO-001"
- Material orders appear in table
- Form closes

**If Product Has No Recipe**:
- Error: "No BOM configured for this product"
- **Solution**: Go to Product Master / BOM page and configure recipe first

---

## 5. Understanding Material Order Status

### Status Values

**Draft** (gray):
- Material order just created
- Not yet issued
- Can be edited or deleted

**Shortage** (red):
- **Critical**: Not enough material available!
- Inventory is less than quantity required
- Production cannot start until resolved
- Must resolve before starting production

**Partial** (blue, processing):
- Some material issued, but not all
- Still need more
- Can issue remaining quantity

**Issued** (green, success):
- Full quantity has been issued
- Material given to production
- Cannot issue again
- Production can use the material

**Cancelled** (red):
- Material order was cancelled
- Cannot be used
- Process stopped

### What Each Status Means to You

**Draft**: 
- Material order exists
- Not yet issued
- Ready to issue when needed

**Shortage**:
- **Problem**: Not enough material!
- Production is blocked
- Must resolve before starting production
- Options:
  - Order more materials
  - Adjust production quantities
  - Use alternative materials

**Partial**:
- Some material issued
- Still need more
- Issue remaining quantity when available

**Issued**:
- Material is with production
- Can be used for manufacturing
- Production can proceed

---

## 6. Understanding Shortages

### What is a Shortage?

**Shortage** means you don't have enough material in inventory to meet the requirement.

**Example**:
- Required: 500 kg
- Available: 200 kg
- Shortage: 300 kg

### How Shortages Are Detected

**When Material Order is Created**:
- System checks inventory
- Compares available quantity with required quantity
- If available < required → Marks as "Shortage"
- Status set to "Shortage"
- Red tag appears

**When Material is Issued**:
- System checks inventory again
- If issuing causes shortage → Warning appears
- Material is still issued, but warning shows remaining shortage

### What Happens If You Have Shortages

**Production is Blocked**:
- When you try to start production, system checks for shortages
- If any material orders have shortages → Production is blocked
- Error message shows which materials are short
- **You cannot start production until shortages are resolved!**

**Warning Notifications**:
- Yellow banner at top of page shows shortage count
- Red rows in table highlight shortages
- Detailed warnings when trying to start production

### How to Resolve Shortages

**Option 1: Order More Materials**
- Go to Inventory Management page
- Add more inventory for the short material
- Shortage will be resolved when inventory is added

**Option 2: Adjust Production Quantities**
- Reduce production quantity
- This reduces material requirements
- May resolve shortage

**Option 3: Use Alternative Materials**
- If product recipe allows, use different materials
- Update material orders accordingly

**After Resolving**:
- Shortage status updates automatically
- Production can start
- Material orders show "OK" status

---

## 7. How to Issue Materials

### When to Issue

**Issue Materials When**:
- Production is ready to start
- Materials are available
- You want to give materials to production

**Before Issuing**:
- Check that materials are available
- Verify quantities are correct
- Ensure production order is ready

### How to Issue

**Step 1: Find the Material Order**
- Look in table
- Find material order you want to issue
- Check status is not "Issued" (button will be disabled if already issued)

**Step 2: Issue Material**
- Click "Issue Material" button
- System processes:
  - Issues full required quantity
  - Deducts from inventory automatically
  - Sets issue date to current date
  - Records who issued it
  - Updates status to "Issued"
  - Checks for shortages after issuing

**Step 3: Check Results**

**If No Issues**:
- Success message appears
- Status changes to "Issued"
- Issue Date and Issued By are filled
- Inventory is automatically deducted

**If Shortage After Issuing**:
- Warning notification appears (doesn't close automatically)
- Shows:
  - Material Code
  - Material Name
  - Quantity Required
  - Quantity Issued
  - Remaining Required (in red)
- Material is still issued
- But you need more material to complete production
- **Action**: Order more materials or adjust production

---

## 8. What Happens When You Issue Materials

### Automatic Actions

**Inventory is Deducted**:
- System automatically reduces inventory
- Available quantity decreases
- Example: If you had 1000 kg and issue 500 kg, you now have 500 kg

**Status Updates**:
- Material order status changes to "Issued"
- Cannot issue again (button is disabled)

**Records Are Updated**:
- Issue Date is set to current date
- Issued By is set to your email
- Last updated timestamp is set

**Shortage Check**:
- System checks if issuing caused a shortage
- If remaining inventory is low → Warning appears
- Helps you know if you need to order more

### Inventory Updates

**What Gets Updated**:
- Available quantity decreases
- Low stock flag is recalculated
- Shortage quantity is recalculated
- Suggested order quantity is recalculated

**Why This Matters**:
- Keeps inventory accurate
- Alerts you when stock is getting low
- Helps with reordering decisions

---

## 9. Common Situations and What to Do

### Situation 1: Red "SHORTAGE" Tags Everywhere

**What You See**: Many material orders show red "SHORTAGE" tags

**What It Means**: You don't have enough materials for production

**What to Do**:
1. Review the shortages
2. Check which materials are short and by how much
3. **Critical**: Production cannot start until shortages are resolved!
4. Options:
   - Order more materials immediately
   - Adjust production quantities
   - Delay production until materials arrive
5. Go to Inventory Management to add materials
6. Shortages will update automatically when inventory is added

**Why This Happens**: Inventory levels are below what's needed for production.

### Situation 2: Yellow Warning Banner at Top

**What You See**: Banner saying "X material order(s) have insufficient inventory"

**What It Means**: Some materials have shortages

**What to Do**:
1. Review the material orders table
2. Look for red "SHORTAGE" tags
3. Check which materials are short
4. Resolve shortages (see Situation 1)
5. Banner disappears when all shortages are resolved

### Situation 3: Cannot Issue Material

**What You See**: "Issue Material" button is grayed out or disabled

**What It Means**: Material has already been issued

**What to Do**:
- If material is already issued, you cannot issue again
- Check Issue Date column to see when it was issued
- If you need to issue more, you may need to create a new material order or adjust quantities

### Situation 4: Warning After Issuing Material

**What You See**: Warning notification after clicking "Issue Material"

**What It Means**: After issuing, remaining inventory is now insufficient

**What to Do**:
1. Read the warning - it shows:
   - How much was required
   - How much was issued
   - How much is still needed
2. Order more materials to meet remaining requirement
3. Or adjust production quantities
4. Material is already issued, but you need more for complete production

**Why This Happens**: You had just enough material for this issue, but not enough for the full requirement.

### Situation 5: Material Orders Not Created Automatically

**What You See**: Production order exists but no material orders appear

**What It Means**: Product doesn't have a recipe (BOM) configured

**What to Do**:
1. Go to **Inventory → Product Master / BOM** page
2. Configure BOM (recipe) for the product
3. Ensure BOM items are active
4. Return to Material Orders
5. Click "Auto-Generate from PO"
6. Select the production order
7. Material orders will be created

**Why This Happens**: System needs product recipe to know what materials are needed.

### Situation 6: Production Blocked Due to Shortages

**What You See**: Error when trying to start production in Production Orders page

**What It Means**: Material orders have shortages

**What to Do**:
1. Go to Material Orders page (this page)
2. Review which materials are short
3. Resolve shortages:
   - Add inventory in Inventory Management
   - Or adjust production quantities
4. Return to Production Orders
5. Try starting production again
6. **Production cannot start until all shortages are resolved!**

---

## 10. What Happens After Material Orders Are Created

### Immediate Results

**Material Orders Appear**:
- One material order for each material in product recipe
- Shows required quantities
- Shows if materials are available or short

**Shortage Detection**:
- System automatically checks inventory
- Marks orders as "Shortage" if materials are short
- Red tags and warning banner appear

### Next Steps

**Step 1: Review Material Orders**
- Check which materials are needed
- Identify any shortages
- Plan material procurement

**Step 2: Resolve Shortages** (if any)
- Go to Inventory Management
- Add materials that are short
- Or order materials if not in stock
- Shortages update automatically

**Step 3: Issue Materials** (when ready)
- Click "Issue Material" for each material
- Materials are given to production
- Inventory is automatically deducted

**Step 4: Start Production**
- Go to Production Orders page
- Start production (system checks materials first)
- If no shortages, production begins
- If shortages exist, production is blocked

---

## 11. Best Practices

### When Reviewing Material Orders

**Check Shortages First**:
- Always look for red "SHORTAGE" tags
- Resolve shortages before starting production
- Prevents production delays

**Review Before Production**:
- Check Material Orders page before starting production
- Ensure all materials are available
- Plan material procurement if needed

**Monitor Total Required vs Issued**:
- Check summary cards at top
- See overall material status
- Track what's been issued

### When Issuing Materials

**Issue When Ready**:
- Don't issue too early (materials might get misplaced)
- Don't issue too late (delays production)
- Issue when production is actually ready to use them

**Verify Quantities**:
- Check required quantities are correct
- Ensure you're issuing the right amount
- Review before clicking "Issue Material"

**Monitor After Issuing**:
- Check if warnings appear
- Review remaining requirements
- Order more materials if needed

### Shortage Management

**Resolve Proactively**:
- Don't wait until production starts
- Resolve shortages as soon as you see them
- Prevents production blocking

**Order Materials Early**:
- If you see shortages, order materials immediately
- Account for lead times
- Plan ahead

**Track Material Status**:
- Regularly check Material Orders page
- Monitor for new shortages
- Keep inventory levels adequate

---

## 12. Troubleshooting

### Problem: Material Orders Not Created

**Solution**: 
1. Go to Product Master / BOM page
2. Configure BOM for the product
3. Ensure BOM items are active
4. Return to Material Orders
5. Click "Auto-Generate from PO"
6. Select production order
7. Material orders will be created

### Problem: Shortages Everywhere

**Solution**: 
1. Review which materials are short
2. Go to Inventory Management
3. Add materials to inventory
4. Shortages will update automatically
5. Or order materials if not in stock

### Problem: Cannot Issue Material

**Check Status**:
- If status is "Issued", material is already issued
- Cannot issue again

**Solution**:
- Material is already with production
- If you need more, check if you can adjust quantities or create new material order

### Problem: Production Blocked - Material Shortages

**Solution**: 
1. Go to Material Orders page (this page)
2. Review shortages
3. Resolve by adding inventory
4. Return to Production Orders
5. Try starting again

---

## 13. Quick Reference

**Status Values**:
- Draft: Just created
- Shortage: Not enough material (CRITICAL!)
- Partial: Some issued, need more
- Issued: Fully issued
- Cancelled: Cancelled

**What You Can Do**:
- ✅ Generate material orders from production orders
- ✅ Issue materials to production
- ✅ View all material requirements
- ✅ Identify shortages
- ❌ Cannot issue if already issued

**Prerequisites**:
- Production Orders must exist
- Products must have recipes (BOM) configured

**Critical Actions**:
- Resolve shortages before starting production
- Issue materials when production is ready
- Monitor for new shortages

**Summary Cards**:
- Total Orders: Count of material orders
- Total Required: Sum of all required quantities
- Total Issued: Sum of all issued quantities

**Next Steps After Issuing**:
- Go to Production Orders page
- Start production (system checks materials)
- Monitor production progress

---

**Remember**: Material Orders ensure you have what you need for production. Always resolve shortages before starting production, and issue materials when production is ready to use them!


