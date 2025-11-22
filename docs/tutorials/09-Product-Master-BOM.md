# Product Master / BOM - Complete User Guide

## 1. What is Product Master / BOM?

**Product Master / BOM** is where you define your products and their recipes (Bill of Materials). A BOM is a list of all materials needed to make one unit of a product - like a recipe that tells you exactly what ingredients and how much of each you need.

### ⚠️ Important Restrictions

**Maximum 5 Raw Materials**: Each product can have a maximum of 5 raw materials in its BOM.

**Allowed Materials Only**: Only the following 5 raw materials are available:
- BTL-EMPTY (Bottle)
- BALL-GREEN
- BALL-BLUE
- BALL-ORANGE
- CAP-STD (Bottle Cap)

**Stock Validation**: During order creation, the system automatically checks inventory availability of all 5 raw materials before confirming the order.

**Product Management**: The products table has been removed. Products are now managed through BOM entries.

### Why This Page Matters

**Product Definition**: Products are defined through BOM entries (product table removed)

**Recipe Management**: Define what materials go into each product (maximum 5 materials)

**Recipe Versioning**: Handle recipe changes over time with date ranges

**Production Planning**: System uses BOM to calculate material requirements

**Auto-Material Orders**: When production orders are created, system automatically generates material orders based on BOM

**Quality Control**: Ensures consistent recipes across production

### Where You Are in the Process

**Foundation Setup**: Products and BOMs must be set up before you can create production orders.

**Used By**:
- Production Orders: Need product code and use BOM to calculate material needs
- Material Orders: Auto-generated from BOM when production orders are created
- Sales Orders: Reference products by product code
- Inventory: Materials in BOM must exist in inventory

**Recipe Versioning**: Allows you to change recipes over time while maintaining history.

---

## 2. What You'll See on This Page

### 2.1 Top Section

**"Product Master / BOM" Title**: Shows you're on the right page

**Note**: Product management UI has been removed. Products are now managed through BOM configuration.

### 2.2 Products Table

A table showing all products with these columns:

**Product Code**: Unique identifier (e.g., "BOTTLE-ORANGE-500ML", "PROD-A")
- Cannot be changed after creation
- Used throughout system to identify products
- You can sort by name

**Product Name**: Display name (e.g., "Orange Juice 500ml", "Product A")
- You can sort alphabetically
- Clear name helps identify products

**Description**: Detailed description of the product
- Shows full description
- Helps understand what the product is

**Standard Price**: Selling price per unit
- Format: "₹25.50", "₹100.00"
- Shows "-" if not set
- Used for pricing in orders

**BOM Items**: Count of materials in the BOM
- Shows number (e.g., "5" means 5 materials)
- Click "BOM" button to see/manage items

**Status**: Product status
- **"ACTIVE"** (green): Product is available for use
- **"INACTIVE"** (red): Product is not available
- Only active products can be used in orders

**Actions**: Three buttons
- **"BOM"** button: Manage BOM items for this product
- **Edit** button (pencil icon): Edit product details
- **Delete** button (trash icon): Delete product

---

## 3. Understanding BOM (Bill of Materials)

### What is a BOM?

**BOM** = List of materials needed to make one unit of a product

**Example**:
- Product: "Orange Juice 500ml"
- BOM:
  - Material: "Orange Concentrate" - Quantity: 0.2 liters
  - Material: "Water" - Quantity: 0.3 liters
  - Material: "500ml Bottle" - Quantity: 1 piece
  - Material: "Label" - Quantity: 1 piece

**Purpose**: 
- Tells production exactly what materials to use
- Calculates how much material is needed for production quantity
- Ensures consistent recipes

### How BOM is Used

**When Production Order is Created**:
1. System looks up product's BOM
2. For each material in BOM:
   - Calculates: Quantity Needed = BOM Quantity × Production Quantity
   - Checks inventory availability
   - Creates Material Order with required quantities

**Example**:
- Production Order: 100 units of "Orange Juice 500ml"
- BOM says: 0.2 liters Orange Concentrate per unit
- System calculates: 100 × 0.2 = 20 liters needed
- Creates Material Order for 20 liters Orange Concentrate

---

## 4. Understanding Recipe Versioning

### What is Recipe Versioning?

**Recipe Versioning** allows you to change a product's recipe over time while keeping history.

**Why You Need It**:
- Recipe changes (new supplier, formula improvement)
- Seasonal variations
- Cost optimization
- Regulatory compliance

### How It Works

**Date Ranges**: Each BOM item can have:
- **Effective Date**: When recipe becomes active
- **Expiry Date**: When recipe expires (optional)

**Active Recipe**: System uses the recipe that is:
- Active (isActive = true)
- Effective date is today or in the past
- Expiry date is today or in the future (or no expiry date)

**Example**:
- Old Recipe: Effective Jan 1, 2024, Expiry Dec 31, 2024
- New Recipe: Effective Jan 1, 2025, Expiry (none)
- On Jan 1, 2025, system automatically switches to new recipe

### Overlapping Recipes Prevention

**System Prevents**: Two active recipes for the same product with overlapping dates

**Why**: Prevents confusion about which recipe to use

**What Happens**: If you try to create overlapping active recipe:
- System shows error
- Displays conflicting recipe details
- You must either:
  - Deactivate old recipe first
  - Adjust date ranges to not overlap

---

## 5. How to Add a New Product

### When to Add Products

**Add Products When**:
- Creating new product line
- Adding products to system for first time
- Need to track a new product

### Step-by-Step Process

**Step 1: Click "Add Product" Button**
- Form opens in popup window

**Step 2: Enter Product Information**

**Product Code** (required):
- Unique identifier
- Format: "BOTTLE-ORANGE-500ML", "PROD-001"
- Cannot be changed after creation
- Use consistent naming
- Example: "PROD-A", "JUICE-ORANGE-500ML"

**Product Name** (required):
- Display name
- Example: "Orange Juice 500ml", "Product A"
- Clear, descriptive name

**Description** (optional):
- Detailed description
- Example: "Fresh orange juice in 500ml bottle"
- Helps identify and understand product

**Step 3: Set Price and Status**

**Standard Price** (optional):
- Selling price per unit
- Format: "25.50" (for ₹25.50)
- Minimum: 0.01
- Used in orders and pricing

**Status** (required):
- **Active**: Product is available for use
- **Inactive**: Product is not available
- Only active products can be used in orders

**Step 4: Add Product**

**Click "Add Product"**:
- Product is created
- Appears in table
- Success message shown
- Form closes

**Next Step**: After creating product, you need to add BOM items (see section 6).

---

## 6. How to Manage BOM (Bill of Materials)

### When to Manage BOM

**Manage BOM When**:
- Setting up new product (add BOM items)
- Recipe changes (add new items, update quantities)
- Recipe versioning (add new recipe version)
- Removing materials from recipe

### Step-by-Step Process

**Step 1: Open BOM Configuration**

**Find Product** in table

**Click "BOM" Button**:
- BOM Configuration modal opens
- Shows current BOM items for this product
- Form to add new BOM items

**Step 2: View Current BOM Items**

**Current BOM Items Table** shows:
- Recipe ID (if set)
- Material Code
- Component Description
- Quantity Per Unit
- Effective Date
- Expiry Date
- Active status
- Delete button

**Note**: If no materials in inventory, warning appears:
- "No materials found in inventory"
- Link to Inventory Management
- Add materials there first

**Step 3: Add BOM Item**

**Material** (required):
- Select from dropdown
- Shows: "Description (Material Code)"
- Only shows materials from Inventory Management
- If no materials: Shows warning, link to add materials
- Auto-fills Component Description when selected

**Quantity Per Unit** (required):
- How much of this material per unit of product
- Minimum: 1
- Example: "0.2" (0.2 liters), "1" (1 piece)
- This is per unit - system multiplies by production quantity

**Component Description** (optional):
- Auto-filled from inventory
- Can be edited
- Helps identify material

**Recipe ID** (optional):
- Unique identifier for this recipe version
- Format: "REC-001", "V2.0"
- Helps track recipe versions
- Tooltip: "Optional: Unique identifier for this recipe version"

**Effective Date** (optional):
- When this recipe becomes active
- Leave empty for immediate effect
- Use for future recipe changes

**Expiry Date** (optional):
- When this recipe expires
- Leave empty for no expiry
- Use for temporary recipes

**Active Recipe** (checkbox):
- Checked: Recipe is active (default)
- Unchecked: Recipe is inactive
- Only active recipes are used in production

**Step 4: Add to BOM**

**Click "Add to BOM"**:
- BOM item is added
- Appears in Current BOM Items table
- Form resets for next item
- Success message shown

**Possible Errors**:

**Duplicate BOM Entry**:
- Error: "BOM item already exists for this product and material"
- Shows existing BOM details
- Solution: Edit existing item or use different material

**Overlapping Active Recipe**:
- Error: "Cannot create overlapping active recipe"
- Shows conflicting recipe details
- Solution: Deactivate old recipe or adjust date ranges

**Step 5: Delete BOM Item (if needed)**

**Find Item** in Current BOM Items table

**Click Delete Button** (red trash icon):
- Item is removed from BOM
- Success message shown
- **Warning**: Cannot be undone

---

## 7. How to Edit a Product

### When to Edit Products

**Edit Products When**:
- Product name changes
- Description updates
- Price changes
- Status changes (activate/deactivate)

**Note**: Product Code cannot be changed after creation.

### Step-by-Step Process

**Step 1: Find the Product**
- Look in table

**Step 2: Click Edit Button**
- Form opens with current information
- Product Code is disabled (cannot change)

**Step 3: Make Changes**
- Update Product Name
- Update Description
- Update Standard Price
- Change Status (Active/Inactive)

**Step 4: Save Changes**

**Click "Update Product"**:
- Changes are saved
- Success message appears
- Table refreshes

---

## 8. How to Delete a Product

### When to Delete Products

**Delete Products When**:
- Product is discontinued
- Product was created by mistake
- Product is no longer needed

**Warning**: 
- Deleting product may affect existing orders
- Check if product is used in active orders first
- Consider setting status to "Inactive" instead

### Step-by-Step Process

**Step 1: Find the Product**
- Look in table

**Step 2: Click Delete Button**
- Red trash icon
- System asks for confirmation

**Step 3: Confirm**
- Click "Yes, Delete"
- **Warning**: Cannot be undone!

**Step 4: Product Removed**
- Product disappears from table
- Success message appears
- BOM items are also deleted

---

## 9. Common Situations and What to Do

### Situation 1: No Materials Available in BOM Dropdown

**What You See**: Dropdown shows "No materials available" or warning message

**What It Means**: No materials exist in Inventory Management

**What to Do**:
1. Click link to Inventory Management
2. Add materials there first
3. Return to Product Master / BOM
4. Materials will now appear in dropdown

**Why This Matters**: BOM can only use materials that exist in inventory.

### Situation 2: Duplicate BOM Entry Error

**What You See**: Error: "BOM item already exists for this product and material"

**What It Means**: This product already has this material in its BOM

**What to Do**:
1. Check existing BOM items in table
2. If you want to update quantity:
   - Delete old BOM item
   - Add new one with correct quantity
3. If you want different material:
   - Select different material from dropdown

**Why This Matters**: Each product-material combination can only appear once in BOM.

### Situation 3: Overlapping Active Recipe Error

**What You See**: Error: "Cannot create overlapping active recipe"

**What It Means**: You're trying to create an active recipe that overlaps with existing active recipe

**What to Do**:
1. Check conflicting recipe details in error message
2. Options:
   - **Deactivate old recipe**: Set isActive to false on old BOM items
   - **Adjust date ranges**: Make sure dates don't overlap
   - **Set new recipe as inactive**: Uncheck "Active Recipe" checkbox

**Example**:
- Old Recipe: Effective Jan 1, 2024, Expiry Dec 31, 2024
- New Recipe: Effective Jan 1, 2024, Expiry (none)
- Overlap! Either:
  - Set old recipe expiry to Dec 31, 2023
  - Set new recipe effective date to Jan 1, 2025
  - Deactivate old recipe first

**Why This Matters**: Prevents confusion about which recipe to use in production.

### Situation 4: Recipe Change Over Time

**What You Need**: Update recipe for existing product

**What to Do**:
1. Open BOM Configuration for product
2. Add new BOM items with:
   - New Effective Date (when change takes effect)
   - Old Expiry Date (when old recipe expires)
   - Or deactivate old BOM items
3. System automatically uses correct recipe based on dates

**Example**:
- Old Recipe: Effective Jan 1, 2024, Expiry Dec 31, 2024
- New Recipe: Effective Jan 1, 2025, Expiry (none)
- System uses old recipe until Dec 31, 2024
- System uses new recipe from Jan 1, 2025

**Why This Matters**: Allows recipe changes while maintaining history.

### Situation 5: Production Order Needs Materials But BOM Missing Items

**What You See**: Material orders show shortages or missing materials

**What It Means**: BOM doesn't include all required materials

**What to Do**:
1. Check BOM for the product
2. Add missing materials to BOM
3. Ensure quantities are correct
4. Re-check material orders

**Why This Matters**: Production can't proceed without all required materials.

---

## 10. What Happens After Creating Product and BOM

### Immediate Results

**Product is Created**:
- Appears in products table
- Can be used in orders

**BOM Items are Added**:
- Appear in BOM Configuration
- System can calculate material requirements

### When Production Order is Created

**System Uses BOM**:
1. Looks up product's BOM
2. For each material in BOM:
   - Calculates: Quantity Needed = BOM Quantity × Production Quantity
   - Example: BOM says 0.2 liters per unit, Production is 100 units → 20 liters needed
3. Checks inventory availability
4. Creates Material Orders automatically
5. Sets shortage flags if materials not available

**Example**:
- Product: "Orange Juice 500ml"
- BOM: 0.2L Orange Concentrate, 0.3L Water, 1 Bottle, 1 Label
- Production Order: 100 units
- System creates Material Orders:
  - 20L Orange Concentrate
  - 30L Water
  - 100 Bottles
  - 100 Labels

---

## 11. Best Practices

### When Setting Up Products

**Use Consistent Naming**:
- Product Code: Use clear format (e.g., "PROD-001", "JUICE-ORANGE-500ML")
- Product Name: Be descriptive
- Description: Include key details

**Set Realistic Prices**:
- Standard Price should reflect actual selling price
- Update when prices change
- Used for order pricing

**Status Management**:
- Set to "Active" for products in use
- Set to "Inactive" for discontinued products
- Don't delete - deactivate instead (preserves history)

### When Managing BOM

**Complete BOM**:
- Include ALL materials needed
- Don't forget packaging materials
- Include consumables if applicable

**Accurate Quantities**:
- Quantity Per Unit must be accurate
- Test recipes before setting up
- Update if recipe changes

**Recipe Versioning**:
- Use date ranges for recipe changes
- Deactivate old recipes when replacing
- Keep history for reference

**Avoid Overlaps**:
- Don't create overlapping active recipes
- Plan date ranges carefully
- Deactivate old recipes before adding new ones

### Performance Optimization

**Organize Materials**:
- Add all materials to Inventory Management first
- Then create BOM items
- Ensures materials are available

**Review BOMs Regularly**:
- Check if quantities are still accurate
- Update if recipes change
- Remove unused materials

**Test Before Production**:
- Verify BOM is complete
- Check material availability
- Ensure quantities are correct

---

## 12. Troubleshooting

### Problem: Cannot Add BOM Item - No Materials Available

**Error**: Dropdown shows "No materials available"

**Solution**:
1. Go to Inventory Management
2. Add materials there first
3. Return to Product Master / BOM
4. Materials will appear in dropdown

### Problem: Duplicate BOM Entry Error

**Error**: "BOM item already exists"

**Solution**:
1. Check Current BOM Items table
2. If material already exists:
   - Delete old item if updating
   - Or select different material
3. Each product-material combination can only appear once

### Problem: Overlapping Recipe Error

**Error**: "Cannot create overlapping active recipe"

**Solution**:
1. Check conflicting recipe in error message
2. Options:
   - Deactivate old recipe (set isActive to false)
   - Adjust date ranges to not overlap
   - Set new recipe as inactive
3. Only one active recipe per product at a time

### Problem: Production Order Shows Missing Materials

**Check**:
1. Is BOM complete for the product?
2. Are all materials in inventory?
3. Are quantities correct?

**Solution**:
1. Review BOM for the product
2. Add missing materials to BOM
3. Ensure materials exist in Inventory Management
4. Check quantities are accurate

---

## 13. Quick Reference

**Product Fields**:
- Product Code: Unique identifier (cannot change)
- Product Name: Display name
- Description: Detailed description
- Standard Price: Selling price
- Status: Active/Inactive

**BOM Fields**:
- Material: From inventory
- Quantity Per Unit: Amount per product unit
- Recipe ID: Optional version identifier
- Effective Date: When recipe becomes active
- Expiry Date: When recipe expires
- Active: Whether recipe is active

**Key Rules**:
- Materials must exist in Inventory Management
- Each product-material combination can only appear once
- Only one active recipe per product at a time (no overlaps)
- System uses BOM to calculate material requirements

**What You Can Do**:
- ✅ Create products
- ✅ Edit products (except code)
- ✅ Delete products
- ✅ Add BOM items
- ✅ Delete BOM items
- ✅ Manage recipe versions

**Next Steps**:
- Set up products before creating orders
- Complete BOM for each product
- Keep BOMs updated as recipes change
- Use recipe versioning for recipe changes

---

**Remember**: Products and BOMs are the foundation of production. Set them up correctly, keep them updated, and production will run smoothly. The system uses BOMs to automatically calculate material needs - make sure they're accurate!


