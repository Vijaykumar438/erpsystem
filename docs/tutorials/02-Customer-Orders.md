# Customer Orders - Complete User Guide

## 1. What is Customer Orders?

**Customer Orders** is where you record orders that come in from your customers. This is the **first step** in your entire manufacturing process. Every order you receive from a customer starts here.

### Why This Page Matters

**Starting Point**: All production begins with a customer order. Without customer orders, there's nothing to produce.

**Order Tracking**: You can see all your orders in one place and track their progress through the system.

**Foundation for Everything**: Once you create a customer order here, it flows through the entire system:
- Customer Order → Sales Order → Production Order → Material Orders → Quality → Shipping

### Where You Are in the Process

**Step 1 of 6**: Customer Orders is the beginning of your manufacturing journey:
1. **Customer Order** (this page) - You are here
2. Sales Order - Convert approved customer orders
3. Production Order - Schedule production
4. Material Orders - Prepare materials
5. Quality - Inspect finished items
6. Shipping - Deliver to customer

---

## 2. What You'll See on This Page

### 2.1 Top Section

**"Customer Orders" Title**: Shows you're on the right page

**"New Order" Button** (green button with + icon): Click this to create a new customer order

### 2.2 Orders Table

A table showing all your customer orders with these columns:

**Order ID**: Unique number for each order (e.g., "CO-001", "CO-002")
- Always visible on the left side
- Helps you identify specific orders

**Customer Name**: Who placed the order
- You can sort alphabetically by clicking the column header
- Shows the customer's name

**Product**: What product they ordered
- Shows the product name
- If product name isn't available, shows product code

**Quantity**: How many units they want
- Shows number with commas (e.g., "1,000")
- You can sort by quantity (smallest to largest or vice versa)

**Total Price**: Total amount of the order
- Shows in Rupees (₹) with commas (e.g., "₹50,000")
- You can sort by price

**Order Date**: When the order was placed
- Format: "Jan 15, 2024"
- You can sort by date (oldest to newest or vice versa)

**Delivery Date**: When customer expects delivery
- Format: "Jan 30, 2024"
- Shows the deadline

**Status**: Current status of the order
- Color-coded tags so you can see status at a glance
- You can filter by status using the dropdown
- Statuses: Draft, Submitted, Approved, In Production, Completed, Cancelled

**Actions** (three dots menu): Click to see options
- View Details - See all order information
- Edit Order - Make changes
- Delete Order - Remove order (only if allowed)

---

## 3. How to Create a Customer Order

### Step-by-Step Process

**Step 1: Click "New Order" Button**
- The form opens in a popup window

**Step 2: Fill in Customer Information**

**Customer Name** (required):
- Type the customer's name
- Must be 3-100 characters
- Example: "ABC Corporation"

**Order Date** (required):
- Select the date when order was received
- Defaults to today's date
- Click calendar icon to pick a date

**Delivery Date** (required):
- Select when customer expects delivery
- **Important**: Must be on or after Order Date
- Cannot be before Order Date
- Click calendar icon to pick a date

**Delivery Location** (required):
- Start typing the location (e.g., "Chennai")
- System shows suggestions as you type
- You can select from previous locations or type a new one
- New locations are automatically saved for future use
- Example: "Mumbai, Maharashtra" or "Delhi, NCR"

**Step 3: Select Product**

**Product** (required):
- Click the dropdown
- Select the product customer wants
- Shows as "Product Name (Product Code)"
- Example: "Product A (PROD-A)"
- **Important**: If dropdown is empty, you must add products first in Product Master page

**Step 4: Enter Order Details**

**Quantity** (required):
- Enter how many units customer wants
- Must be at least 1
- Maximum 100,000
- Example: "1000"

**Price (per unit)** (required):
- Price for one unit
- Automatically fills from product's standard price
- You can change it if needed
- Shows ₹ symbol
- Example: "₹50.00"

**Tax Amount (₹)** (required):
- Enter tax amount in Rupees
- **Important**: Enter the actual amount, NOT a percentage
- Example: If tax is ₹5,000, enter "5000" not "5%"
- Default is 0
- Example: "₹5,000"

**Payment Terms** (required):
- Describe payment conditions
- Example: "Net 30 days" or "50% advance, 50% on delivery"
- Maximum 255 characters

**Step 5: Optional Information**

**Internal Notes** (optional):
- Add any notes for your team
- Not visible to customer
- Example: "Rush order - prioritize" or "Special packaging required"
- Maximum 500 characters

**Step 6: Review and Create**

**Before Clicking "Create Order"**:
- Check the **Subtotal** (Price × Quantity) - shown in blue box
- Check the **Total Amount** (Subtotal + Tax) - shown at bottom
- Verify all information is correct

**Click "Create Order"**:
- System validates all fields
- Order is created with status "Draft"
- You'll see a success message
- Order appears in the table
- Form closes automatically

---

## 4. Understanding Order Status

### Status Flow

Orders move through these statuses in order:

**Draft** (gray tag):
- Order is being created or just created
- You can still edit or delete it
- Not yet submitted for processing

**Submitted** (blue tag):
- Order has been submitted for approval
- You can still edit or delete it
- Waiting for approval

**Approved** (green tag):
- Order has been approved
- Ready to be converted to Sales Order
- You can still edit (with limitations)
- Cannot delete once approved

**In Production** (orange tag):
- Order is being produced
- Cannot edit or delete
- Production has started

**Completed** (green tag):
- Order is finished and delivered
- Cannot edit or delete
- Process is complete

**Cancelled** (red tag):
- Order was cancelled
- Cannot edit or delete
- Process stopped

### What Each Status Means to You

**Draft**: 
- Still working on the order
- Can make changes
- Not yet in the system workflow

**Submitted**:
- Order is in the system
- Waiting for someone to approve it
- Can still make changes if needed

**Approved**:
- Order is ready for next step
- Can now create Sales Order from it
- Should not be changed unless necessary

**In Production**:
- Manufacturing has started
- Order is locked - cannot change
- Monitor progress in Production Orders page

**Completed**:
- Order is done
- Customer received the items
- Order is closed

**Cancelled**:
- Order was stopped
- Will not be produced
- Order is closed

---

## 5. How to Edit an Order

### When You Can Edit

**You CAN edit**:
- Draft orders
- Submitted orders
- Approved orders (with limitations)

**You CANNOT edit**:
- In Production orders
- Completed orders
- Cancelled orders

### How to Edit

**Step 1: Find the Order**
- Look in the table for the order you want to edit
- Use filters or sorting to find it quickly

**Step 2: Open Actions Menu**
- Click the three dots (⋯) in the Actions column
- Click "Edit Order"

**Step 3: Make Changes**
- Form opens with current information filled in
- Change any fields you need
- **You can change status** when editing (e.g., Draft → Approved)

**Step 4: Save Changes**
- Click "Update Order"
- Changes are saved
- You'll see a success message

---

## 6. How to View Order Details

**Step 1: Find the Order**
- Look in the table

**Step 2: Open Actions Menu**
- Click the three dots (⋯)
- Click "View Details"

**Step 3: Review Information**
- Popup shows all order information organized in sections:
  - **Basic Information**: Order ID, Customer, Product, Status
  - **Order Details**: Dates, Location, Quantity, Prices
  - **Payment Information**: Payment Terms
  - **Internal Notes**: Your team's notes (if any)
  - **Audit Information**: Who created it, when, last updated

**Step 4: Take Action (if needed)**
- If order is not completed or cancelled, you'll see "Edit Order" button
- Click it to make changes

---

## 7. How to Delete an Order

### When You Can Delete

**You CAN delete**:
- Draft orders
- Submitted orders
- Approved orders

**You CANNOT delete**:
- In Production orders (production has started)
- Completed orders (order is finished)

### How to Delete

**Step 1: Find the Order**
- Look in the table

**Step 2: Open Actions Menu**
- Click the three dots (⋯)
- Click "Delete Order" (red option)

**Step 3: Confirm Deletion**
- System asks: "Are you sure you want to delete order CO-001?"
- Click "Yes, Delete" to confirm
- **Warning**: This cannot be undone!

**Step 4: Order is Removed**
- Order disappears from table
- You'll see a success message

---

## 8. Understanding the Calculations

### Subtotal

**What It Is**: Price per unit × Quantity

**Example**:
- Price: ₹50 per unit
- Quantity: 1000 units
- Subtotal: ₹50,000

**Where You See It**: Blue information box in the form

### Tax Amount

**What It Is**: Tax you need to charge

**Important**: Enter the **actual amount in Rupees**, not a percentage

**Example**:
- If tax is 10% on ₹50,000
- Calculate: ₹50,000 × 10% = ₹5,000
- Enter: **₹5,000** (not "10%")

### Total Amount

**What It Is**: Subtotal + Tax Amount

**Example**:
- Subtotal: ₹50,000
- Tax: ₹5,000
- Total: ₹55,000

**Where You See It**: Large bold number at bottom of form (read-only, calculated automatically)

**Updates Automatically**: As you type Price, Quantity, or Tax, the Total updates instantly

---

## 9. Common Situations and What to Do

### Situation 1: Product Dropdown is Empty

**What You See**: No products in the dropdown when creating order

**What It Means**: You haven't added any products yet

**What to Do**:
1. Go to **Inventory → Product Master / BOM** page
2. Add products there first
3. Return to Customer Orders
4. Products will now appear in dropdown

**Why This Happens**: System needs to know what products exist before you can create orders

### Situation 2: Cannot Edit Order

**What You See**: "Edit Order" button is grayed out or not available

**What It Means**: Order status is "In Production", "Completed", or "Cancelled"

**What to Do**:
- If order is In Production: You cannot edit it. Production has started.
- If order is Completed: Order is finished, no changes needed.
- If order is Cancelled: Order is closed, cannot change.
- **Solution**: If you need changes, create a new order instead

### Situation 3: Cannot Delete Order

**What You See**: "Delete Order" button is grayed out

**What It Means**: Order status is "In Production" or "Completed"

**What to Do**:
- If In Production: Production has started, cannot delete. Cancel production first if needed.
- If Completed: Order is finished, cannot delete.
- **Solution**: If order is wrong, you may need to cancel it first (if status allows)

### Situation 4: Delivery Date Error

**What You See**: Error message "Delivery date must be on or after order date"

**What It Means**: You selected a delivery date that's before the order date

**What to Do**:
- Select a delivery date that is the same as or after the order date
- Example: If Order Date is Jan 15, Delivery Date must be Jan 15 or later

### Situation 5: Total Amount Looks Wrong

**What You See**: Total doesn't match what you expect

**What to Check**:
1. Verify Price per unit is correct
2. Verify Quantity is correct
3. Verify Tax Amount is correct (remember: enter amount, not percentage)
4. Calculation: (Price × Quantity) + Tax = Total

**What to Do**:
- Check each field
- Total updates automatically as you type
- If still wrong, recalculate manually and adjust fields

### Situation 6: Delivery Location Not Saving

**What You See**: Location you typed doesn't appear in suggestions next time

**What It Means**: Location might be too short or too long

**What to Do**:
- Ensure location is between 3-100 characters
- System saves locations automatically when you create an order
- Try typing it again - it should appear in suggestions

---

## 10. What Happens After Creating an Order

### Immediate Results

**Order is Created**:
- Appears in the table with status "Draft"
- Gets a unique Order ID (e.g., "CO-001")
- All information is saved

**Delivery Location is Saved**:
- If you entered a new location, it's saved automatically
- Will appear in suggestions for future orders

### Next Steps in Your Process

**Step 1: Review Order**
- Check all details are correct
- Edit if needed (while status is Draft)

**Step 2: Submit Order** (optional)
- Change status to "Submitted" if you want to mark it for approval
- Or keep it as "Draft" until ready

**Step 3: Approve Order**
- Change status to "Approved"
- Order is now ready for next step

**Step 4: Create Sales Order**
- Go to **Orders → Sales Orders** page
- Create Sales Order from this approved Customer Order
- Sales Order will link to this Customer Order

**Step 5: Production Begins**
- Sales Order creates Production Order automatically
- Production Order creates Material Orders automatically
- Manufacturing process starts

**Step 6: Quality & Shipping**
- Items are produced
- Quality inspection happens
- Items are shipped to customer
- Order status becomes "Completed"

---

## 11. Best Practices

### When Creating Orders

**Double-Check Before Creating**:
- Verify customer name is spelled correctly
- Ensure delivery date is realistic
- Check product selection is correct
- Verify quantity and prices
- Review total amount

**Use Clear Payment Terms**:
- Be specific (e.g., "Net 30 days" not just "30 days")
- Include any special conditions

**Add Internal Notes**:
- Note any special requirements
- Mark rush orders
- Add customer-specific instructions

### Status Management

**Don't Rush to Approve**:
- Keep orders as "Draft" until you're sure everything is correct
- Review all details before changing to "Approved"

**Use Status to Track Progress**:
- "Draft" = Still working on it
- "Submitted" = Waiting for approval
- "Approved" = Ready for Sales Order
- "In Production" = Being manufactured
- "Completed" = Done

### Organization Tips

**Use Filters**:
- Filter by status to see orders at each stage
- Example: Filter by "Approved" to see orders ready for Sales Orders

**Use Sorting**:
- Sort by Order Date to see newest/oldest orders
- Sort by Total Price to see largest/smallest orders
- Sort by Customer Name to find specific customers

**Use Search** (if available):
- Search by Order ID to find specific orders quickly
- Search by Customer Name to see all orders from one customer

---

## 12. Troubleshooting

### Problem: Can't Create Order - Product Dropdown Empty

**Solution**: 
1. Go to **Inventory → Product Master / BOM**
2. Add at least one product
3. Return to Customer Orders
4. Products will appear

### Problem: Can't Edit Order

**Check Status**:
- If status is "In Production", "Completed", or "Cancelled" - you cannot edit
- Only Draft, Submitted, and Approved orders can be edited

**Solution**: 
- If order is wrong and cannot be edited, create a new order instead

### Problem: Delivery Date Error

**Error Message**: "Delivery date must be on or after order date"

**Solution**: 
- Select a delivery date that is the same day or later than order date
- Cannot deliver before order is placed!

### Problem: Total Amount Calculation Wrong

**Check**:
1. Price per unit × Quantity = Subtotal (shown in blue box)
2. Subtotal + Tax = Total (shown at bottom)

**Common Mistake**: 
- Entering tax as percentage instead of amount
- Example: If tax is 10%, calculate the amount first (₹5,000), then enter that amount

**Solution**: 
- Recalculate manually
- Adjust Price, Quantity, or Tax fields
- Total updates automatically

### Problem: Order Not Appearing in Table

**Possible Reasons**:
- Page needs refresh
- Order was deleted
- Filter is hiding it

**Solution**: 
1. Click refresh or reload page
2. Check if any filters are active
3. Clear filters to see all orders
4. Check if order was accidentally deleted

---

## 13. Quick Reference

**Order Statuses** (in order):
1. Draft → 2. Submitted → 3. Approved → 4. In Production → 5. Completed
   (Can be Cancelled at any time before In Production)

**What You Can Do**:
- ✅ Create new orders
- ✅ Edit Draft, Submitted, Approved orders
- ✅ Delete Draft, Submitted, Approved orders
- ✅ View all order details
- ❌ Cannot edit In Production, Completed, Cancelled orders
- ❌ Cannot delete In Production, Completed orders

**Required Fields**:
- Customer Name
- Order Date
- Delivery Date
- Delivery Location
- Product
- Quantity
- Price (per unit)
- Tax Amount
- Payment Terms

**Optional Fields**:
- Internal Notes

**Calculations**:
- Subtotal = Price × Quantity
- Total = Subtotal + Tax Amount

**Next Step After Approval**:
- Go to **Orders → Sales Orders**
- Create Sales Order from approved Customer Order

---

**Remember**: Customer Orders is where everything begins. Make sure all information is accurate because it flows through your entire manufacturing process!
