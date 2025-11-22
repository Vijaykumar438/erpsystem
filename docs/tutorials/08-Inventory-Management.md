# Inventory Management - Complete User Guide

## 1. What is Inventory Management?

**Inventory Management** is where you track all your materials - raw materials, packaging, consumables - everything you need to produce your products. This page shows you what you have in stock, what's running low, and what you need to order.

### ⚠️ Important Restrictions

**Only 5 Predefined Materials**: Only the following 5 raw materials are available in the system:
- BTL-EMPTY (Bottle)
- BALL-GREEN
- BALL-BLUE
- BALL-ORANGE
- CAP-STD (Bottle Cap)

**No Material Creation**: You cannot add new materials. Only the 5 predefined materials exist.

**Admin-Only Stock Updates**: Only admin users can modify stock quantities (Available Quantity and Reorder Level).

**No Material Deletion**: Materials cannot be deleted from the system.

### Why This Page Matters

**Stock Visibility**: See exactly what materials you have and how much (limited to 5 materials)

**Low Stock Alerts**: System automatically alerts you when stock is below reorder level

**Prevent Shortages**: Know when to order before you run out

**Admin Control**: Only admins can update stock levels to maintain data integrity

### Where You Are in the Process

**Foundation of Production**: Inventory is the starting point - you need materials before you can produce anything.

**Auto-Updated**: When materials are issued (from Material Orders), inventory is automatically deducted.

**Feeds Other Modules**: 
- Material Orders check inventory for shortages
- Production Orders check if materials are available
- Reorder Module uses inventory data to suggest purchases

---

## 2. What You'll See on This Page

### 2.1 Top Section

**"Inventory Management" Title**: Shows you're on the right page

**Note**: "Add Material" button has been removed. Only 5 predefined materials are available.

**Alert Banner** (yellow, if low stock items exist):
- Shows count: "X materials below reorder level"
- Message: "Click on Reorder Module to view suggestions"
- Appears when any material is below reorder level
- Can be closed (click X)

### 2.2 Inventory Table

A table showing all materials with these columns:

**Material Code**: Unique identifier (e.g., "MAT-BALL-ORG", "PKG-BOTTLE-500")
- Always visible on the left
- Cannot be changed after creation
- Used throughout the system to identify materials

**Description**: What the material is (e.g., "Organic Ball Clay", "500ml Bottle")
- Clear description helps identify materials

**Category**: Type of material
- Options: Raw Material, Packaging, Consumables
- You can filter by category
- Helps organize materials

**Available Stock**: Current quantity in stock
- Shows quantity with unit (e.g., "1,000 kg", "500 pieces")
- **Color indicators**:
  - 🔴 Red icon: Critical low (below 50% of reorder level)
  - 🟡 Yellow icon: Low stock (below reorder level)
  - 🟢 Green icon: Adequate stock (above reorder level)
- Bold red text if critical
- You can sort by quantity

**Reorder Level**: Minimum stock before you need to reorder
- Format: "500 kg", "100 pieces"
- When stock falls below this, system alerts you
- Set this based on lead time and consumption

**Stock Status**: Visual status indicator
- **Tags**:
  - "Critical Low" (red): Below 50% of reorder level
  - "Low Stock" (orange): Below reorder level
  - "Adequate" (green): Above reorder level
- **"LOW STOCK"** red tag if low stock flag is set
- You can filter by status

**Max Stock Level**: Maximum capacity for this material
- Format: "5,000 kg", "1,000 pieces"
- Shows "-" if not set
- Used to calculate suggested order quantity

**Consumption Rate**: How much is used per day
- Format: "25.50 kg/day", "10 pieces/day"
- Shows "-" if not calculated
- **Auto-calculated** from material order history
- Cannot be edited (system calculates it)

**Shortage Qty**: How much you're short
- Format: "200 kg", "50 pieces"
- Shows "-" if no shortage
- Red tag if shortage exists
- Calculated as: Reorder Level - Available Stock (if below reorder level)

**Suggested Order**: How much to order
- Format: "1,000 kg", "200 pieces"
- Shows "-" if not calculated
- System suggests quantity to reach max stock level
- Based on: Max Stock Level - Available Stock

**Supplier**: Supplier name for this material
- Shows supplier name
- Shows "-" if not set
- Helps when creating purchase orders

**Cost/Unit**: Price per unit
- Format: "₹25.50", "₹2.00"
- Shows "-" if not set
- You can sort by cost
- Used for cost calculations

**Actions** (three dots menu): Click for options
- Update Stock - Edit inventory item

---

## 3. Understanding Stock Status

### Stock Status Levels

**Adequate** (green, 🟢):
- Available Stock > Reorder Level
- You have enough stock
- No action needed
- Example: Reorder Level = 500, Available = 1,000

**Low Stock** (orange, 🟡):
- Available Stock ≤ Reorder Level
- But Available Stock > 50% of Reorder Level
- Time to reorder soon
- Example: Reorder Level = 500, Available = 300

**Critical Low** (red, 🔴):
- Available Stock ≤ 50% of Reorder Level
- Urgent - need to reorder immediately
- Risk of running out
- Example: Reorder Level = 500, Available = 200

### Low Stock Flag

**What It Is**: System flag that indicates stock is below reorder level

**When It's Set**: Automatically when Available Stock ≤ Reorder Level

**What It Does**:
- Shows "LOW STOCK" red tag in table
- Triggers alerts on Dashboard
- Appears in Reorder Module
- Blocks production if severe shortage

**When It's Cleared**: Automatically when Available Stock > Reorder Level

---

## 4. How to Add a New Material

### When to Add Materials

**Add Materials When**:
- You receive new materials not in system
- You want to track a new type of material
- Setting up inventory for first time
- Adding materials from new suppliers

### Step-by-Step Process

**Step 1: Click "Add Material" Button**
- Form opens in popup window

**Step 2: Enter Material Information**

**Material Code** (required):
- Unique identifier for this material
- Format: "MAT-BALL-ORG", "PKG-BOTTLE-500"
- Cannot be changed after creation
- Use consistent naming (e.g., MAT- for materials, PKG- for packaging)
- Example: "MAT-001", "PKG-BOTTLE-500ML"

**Description** (required):
- Clear description of the material
- Example: "Organic Ball Clay", "500ml Glass Bottle"
- Make it descriptive - helps identify materials

**Step 3: Set Category and Unit**

**Category** (required):
- Select type of material
- Options:
  - **Raw Material**: Materials used in production (clay, chemicals, etc.)
  - **Packaging**: Packaging materials (bottles, labels, boxes)
  - **Consumables**: Other consumable items (gloves, cleaning supplies)
- Helps organize and filter materials

**Unit of Measure** (required):
- How the material is measured
- Options:
  - **pieces**: Countable items (bottles, labels)
  - **kg**: Weight (clay, chemicals)
  - **liters**: Volume (liquids)
  - **meters**: Length (tapes, wires)
- Use consistent units for same material type

**Step 4: Set Stock Levels**

**Available Quantity** (required):
- Current stock you have
- Must be 0 or positive
- Example: "1000" (for 1,000 units)
- Enter actual current stock

**Reorder Level** (required):
- Minimum stock before reordering
- Must be at least 1
- Set based on:
  - Lead time (how long to get more)
  - Consumption rate (how fast you use it)
  - Safety buffer
- Example: If you use 100/day and lead time is 5 days, set to 500-600

**Step 5: Set Maximum and Consumption (Optional)**

**Max Stock Level** (optional):
- Maximum capacity for this material
- Tooltip: "Maximum stock capacity for this material"
- Used to calculate suggested order quantity
- Example: Warehouse can hold 5,000 kg, set max to 5,000
- Leave empty if no limit

**Consumption Rate** (optional, auto-calculated):
- How much is used per day
- **Auto-calculated** from material order history
- Cannot be edited (system calculates it)
- Shows "-" until calculated
- System learns from your usage patterns

**Step 6: Enter Supplier Information (Optional)**

**Supplier Name** (optional):
- Name of supplier for this material
- Example: "ABC Suppliers", "XYZ Packaging Co."
- Helps when creating purchase orders
- Can add multiple suppliers later (use primary one here)

**Step 7: Set Lead Time and Cost (Optional)**

**Lead Time (days)** (optional):
- How many days to receive material after ordering
- Example: "7" (7 days)
- Helps plan reordering
- Set based on supplier delivery time

**Cost Per Unit** (optional):
- Price per unit
- Format: "25.50" (for ₹25.50)
- Minimum: 0.01
- Used for cost calculations
- Update when prices change

**Step 8: Add Material**

**Click "Add Material"**:
- Material is added to inventory
- System calculates:
  - Low Stock Flag (if Available ≤ Reorder Level)
  - Shortage Qty (if below reorder level)
  - Suggested Order Qty (if max stock set)
- Appears in table
- Success message shown
- **Warning notification** if low stock detected

---

## 5. How to Update Inventory

### When to Update Inventory

**Update Inventory When**:
- Stock levels change (receiving materials, using materials)
- Reorder levels need adjustment
- Supplier information changes
- Cost per unit changes
- Max stock level changes

**Note**: When materials are issued (from Material Orders), inventory is **automatically deducted**. You typically update manually when:
- Receiving new stock
- Adjusting reorder levels
- Updating supplier/cost information

### Step-by-Step Process

**Step 1: Find the Material**
- Look in table
- Use filters if needed

**Step 2: Open Actions Menu**
- Click three dots (⋯) on the row
- Click "Update Stock"

**Step 3: Make Changes**
- Form opens with current information
- **Material Code is disabled** (cannot change)
- Update any fields:
  - Available Quantity (when receiving stock)
  - Reorder Level (if needs adjustment)
  - Max Stock Level
  - Description, Category, Unit
  - Supplier Name
  - Lead Time, Cost Per Unit

**Step 4: View Calculated Fields (Read-Only)**

**Low Stock Flag**:
- Shows "LOW STOCK" (red) if below reorder level
- Shows "OK" (green) if above reorder level
- Auto-calculated, cannot edit

**Shortage Quantity**:
- Shows how much you're short
- Auto-calculated: Reorder Level - Available Stock (if below reorder level)
- Shows "0" if no shortage

**Suggested Order Quantity**:
- Shows recommended order quantity
- Tooltip: "Recommended quantity to order to reach max stock level"
- Auto-calculated: Max Stock Level - Available Stock
- Shows "-" if max stock not set

**Step 5: Save Changes**

**Click "Update Inventory"**:
- Changes are saved
- System recalculates:
  - Low Stock Flag
  - Shortage Qty
  - Suggested Order Qty
- **Warning notification** if low stock detected after update
- Success message appears
- Table refreshes

---

## 6. Understanding Auto-Calculations

### Low Stock Flag

**When Calculated**: Every time inventory is updated

**Formula**: 
- If Available Stock ≤ Reorder Level → Set to TRUE
- If Available Stock > Reorder Level → Set to FALSE

**What It Does**:
- Shows "LOW STOCK" tag
- Triggers alerts
- Appears in Reorder Module

### Shortage Quantity

**When Calculated**: Every time inventory is updated

**Formula**:
- If Available Stock < Reorder Level → Shortage Qty = Reorder Level - Available Stock
- If Available Stock ≥ Reorder Level → Shortage Qty = 0

**Example**:
- Reorder Level = 500
- Available Stock = 300
- Shortage Qty = 500 - 300 = 200

**What It Shows**: How much you need to order to reach reorder level

### Suggested Order Quantity

**When Calculated**: Every time inventory is updated (if Max Stock Level is set)

**Formula**:
- If Max Stock Level is set → Suggested Qty = Max Stock Level - Available Stock
- If Max Stock Level is not set → Suggested Qty = null (shows "-")

**Example**:
- Max Stock Level = 5,000
- Available Stock = 3,000
- Suggested Order Qty = 5,000 - 3,000 = 2,000

**What It Shows**: How much to order to reach maximum capacity

**Note**: This is a suggestion - you may want to order less based on budget, storage, or other factors.

### Consumption Rate

**When Calculated**: Automatically from material order history

**How It Works**:
- System analyzes past material orders
- Calculates average daily consumption
- Updates automatically as more data is collected

**Cannot Be Edited**: System calculates it based on usage patterns

**Shows "-"**: Until enough data is collected to calculate

---

## 7. Common Situations and What to Do

### Situation 1: Material Shows "Critical Low" or "Low Stock"

**What You See**: Red or orange status, "LOW STOCK" tag

**What It Means**: Stock is below reorder level

**What to Do**:
1. Check Shortage Quantity to see how much you're short
2. Check Suggested Order Quantity (if available)
3. Go to Reorder Module to create purchase order
4. Order materials before running out
5. Consider adjusting Reorder Level if this happens too often

**Why This Matters**: Running out of materials stops production.

### Situation 2: Receiving New Stock

**What You See**: Material in inventory

**What to Do**:
1. Find the material in table
2. Click "Update Stock" (three dots menu)
3. Update "Available Quantity" to new total
4. Example: Had 500, received 1,000, update to 1,500
5. Save changes
6. Low Stock Flag clears automatically if stock is now above reorder level

**Why This Matters**: Keeps inventory accurate for production planning.

### Situation 3: Material Order Issues Materials

**What Happens**: Inventory is **automatically deducted**

**You Don't Need To**: Manually update inventory when materials are issued

**System Does**:
- Deducts quantity from Available Stock
- Recalculates Low Stock Flag
- Updates Shortage Qty if needed
- Updates Suggested Order Qty if needed

**What You Should Do**: 
- Monitor inventory levels
- Reorder if stock gets low
- Check Low Stock alerts

### Situation 4: Consumption Rate Shows "-"

**What You See**: Consumption Rate column shows "-"

**What It Means**: Not enough data to calculate yet

**What to Do**:
1. Nothing - system will calculate automatically
2. As you issue materials (via Material Orders), system collects data
3. After enough usage history, rate will appear
4. System learns from your patterns

**Why This Matters**: Consumption rate helps predict when to reorder.

### Situation 5: Suggested Order Quantity Seems Too High

**What You See**: Suggested Order Qty is very large

**What It Means**: System suggests ordering to reach Max Stock Level

**What to Do**:
1. This is a suggestion - you don't have to follow it
2. Consider:
   - Budget constraints
   - Storage capacity
   - Actual consumption needs
   - Supplier minimum orders
3. Order what makes sense for your business
4. You can adjust Max Stock Level if it's set too high

**Why This Matters**: Balance between having enough stock and not over-ordering.

---

## 8. What Happens After Adding/Updating Inventory

### Immediate Results

**Material is Added/Updated**:
- Appears in table
- All information saved
- System calculates flags and quantities

**Low Stock Detection**:
- If stock is below reorder level:
  - Warning notification appears
  - Shows material details
  - Shows available quantity vs reorder level
  - Shows shortage quantity
  - Shows suggested order quantity
  - Suggests creating purchase order

### Next Steps

**Step 1: Monitor Stock Levels**
- Check table regularly
- Watch for low stock alerts
- Review consumption rates as they're calculated

**Step 2: Reorder When Needed**
- Use Reorder Module to see all low stock items
- Create purchase orders for materials below reorder level
- Use Suggested Order Qty as guidance

**Step 3: Keep Information Updated**
- Update costs when prices change
- Adjust reorder levels based on experience
- Update supplier information
- Set max stock levels for better suggestions

---

## 9. Best Practices

### When Setting Up Materials

**Use Consistent Naming**:
- Material Code: Use prefixes (MAT-, PKG-, etc.)
- Description: Be clear and descriptive
- Example: "MAT-BALL-ORG" not "ball clay"

**Set Realistic Reorder Levels**:
- Based on lead time and consumption
- Add safety buffer
- Review and adjust based on experience
- Too low = risk of running out
- Too high = excess inventory

**Set Max Stock Levels**:
- Based on storage capacity
- Helps system suggest order quantities
- Review periodically

**Enter Complete Information**:
- Supplier name for easy reordering
- Cost per unit for cost tracking
- Lead time for planning
- Accurate current stock

### When Managing Inventory

**Update Stock Regularly**:
- When receiving materials
- Keep Available Quantity accurate
- System auto-deducts when materials are issued

**Monitor Low Stock Alerts**:
- Don't ignore warnings
- Reorder before running out
- Use Reorder Module for suggestions

**Review Consumption Rates**:
- Once calculated, use for planning
- Adjust reorder levels if consumption changes
- Predict future needs

**Keep Costs Updated**:
- Update Cost Per Unit when prices change
- Accurate costs help with budgeting
- Track cost trends

### Performance Optimization

**Optimize Reorder Levels**:
- Too frequent low stock = reorder level too low
- Never hitting reorder level = reorder level too high
- Adjust based on actual usage

**Balance Stock Levels**:
- Don't over-order (ties up capital)
- Don't under-order (risks shortages)
- Use suggested quantities as guidance

**Track Consumption Patterns**:
- Review consumption rates
- Identify seasonal patterns
- Adjust ordering accordingly

---

## 10. Troubleshooting

### Problem: Material Code Already Exists

**Error**: "Material code already exists"

**Solution**:
- Material codes must be unique
- Check if material already exists
- Use different code or update existing material

### Problem: Low Stock Alert Keeps Appearing

**Check**:
1. Is Available Quantity actually below Reorder Level?
2. Have you received new stock but not updated inventory?

**Solution**:
- Update Available Quantity when receiving stock
- If stock is adequate, check if Reorder Level is set too high
- Adjust Reorder Level based on actual needs

### Problem: Consumption Rate Not Calculating

**Check**:
1. Have materials been issued via Material Orders?
2. Is there enough usage history?

**Solution**:
- Consumption rate calculates from material order history
- System needs usage data to calculate
- Will appear automatically once enough data is collected
- Nothing you need to do - just wait for system to learn

### Problem: Suggested Order Quantity Seems Wrong

**Check**:
1. Is Max Stock Level set correctly?
2. Is Available Quantity accurate?

**Solution**:
- Suggested Qty = Max Stock Level - Available Stock
- Adjust Max Stock Level if suggestion is too high/low
- Remember: It's a suggestion, not a requirement
- Order what makes sense for your business

---

## 11. Quick Reference

**Stock Status**:
- 🟢 Adequate: Above reorder level
- 🟡 Low Stock: Below reorder level (but > 50%)
- 🔴 Critical Low: Below 50% of reorder level

**Key Fields**:
- Available Quantity: Current stock
- Reorder Level: Minimum before reordering
- Max Stock Level: Maximum capacity
- Consumption Rate: Auto-calculated daily usage
- Shortage Qty: How much you're short
- Suggested Order Qty: Recommended order amount

**Auto-Calculations**:
- Low Stock Flag: Set when Available ≤ Reorder Level
- Shortage Qty: Reorder Level - Available (if below)
- Suggested Order Qty: Max Stock - Available (if max set)
- Consumption Rate: From material order history

**What You Can Do**:
- ✅ Add new materials
- ✅ Update stock levels
- ✅ Set reorder and max levels
- ✅ Track supplier and cost information
- ✅ Monitor low stock alerts

**Next Steps**:
- Monitor stock levels regularly
- Reorder when low stock alerts appear
- Use Reorder Module for purchase suggestions
- Keep information updated

---

**Remember**: Accurate inventory is critical for production. Keep stock levels updated, monitor low stock alerts, and reorder before running out. The system helps you with automatic calculations and suggestions - use them to optimize your inventory management!


