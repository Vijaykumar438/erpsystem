# Shipping Schedule - Complete User Guide

## 1. What is Shipping Schedule?

**Shipping Schedule** is where you manage the final step - getting finished products to your customers. This page handles scheduling shipments, assigning vehicles and drivers, tracking delivery, and recording which specific items (bottles) were shipped for full traceability.

### Why This Page Matters

**Final Step**: This is the last step in your manufacturing process - delivering to customers.

**Delivery Management**: Schedule when items will be shipped and track their progress.

**Traceability**: Record which specific bottles/items were shipped so you can track them if needed.

**Logistics Coordination**: Assign vehicles and drivers to handle deliveries.

### Where You Are in the Process

**Step 6 of 6**: Shipping Schedule is the final step:
1. Customer Order → 2. Sales Order → 3. Production Order → 4. Material Orders → 5. Quality → 6. **Shipping Schedule** (this page)

---

## 2. What You'll See on This Page

### 2.1 Top Section

**"Shipping Schedule" Title**: Shows you're on the right page

**"Create Shipping Schedule" Button** (green button with + icon): Click to create a new shipment

### 2.2 Shipments Table

A table showing all your shipments with these columns:

**Ship ID**: Shipping ID (e.g., "SHIP-1701234567890")
- Always visible on the left
- Unique identifier for each shipment

**Sales Order**: Which sales order this shipment is for (e.g., "SO-001")
- Links back to the sales order

**Customer Order**: Original customer order (e.g., "CO-001")
- Shows "-" if not linked
- Links back to customer order

**Product Code**: What product is being shipped
- Shows product code
- Shows "-" if not specified

**Vehicle**: Vehicle number assigned (e.g., "TN-01-AB-1234")
- Shows which vehicle is handling delivery

**Driver**: Driver name assigned
- Shows who is delivering

**Quantity**: How many units being shipped
- Shows with commas (e.g., "1,000")

**Destination**: Where it's going
- Delivery address
- Long addresses are shortened with "..."

**Dispatch Date**: When shipment was/will be dispatched
- Format: "Jan 15, 2024 14:30"
- Shows date and time
- You can sort by dispatch date

**Expected Delivery**: When customer should receive it
- Format: "Jan 16, 2024 10:00"
- Shows "-" if not set
- Estimated delivery time

**Bottles Shipped**: Which specific bottles/items were shipped
- Shows first 2 bottle IDs as blue tags
- Shows "+X more" if more than 2 bottles
- Example: "BOT-001", "BOT-002", "+3 more"
- Used for traceability

**Status**: Current shipment status
- Color-coded tags
- You can filter by status
- Statuses: Draft, Planned, In Transit, Delivered, POD Received

**Actions** (three dots menu): Click for options
- View Details - See all information
- Edit Shipment - Make changes
- Dispatch Now - Immediately dispatch (if status is Planned)
- Delete Shipment - Remove shipment (if allowed)

---

## 3. How to Create a Shipping Schedule

### Before You Start

**Prerequisite**: You must have **completed Sales Orders** first
- Go to Sales Orders page
- Complete sales orders (status should be "Completed" or "In Production")
- Only completed sales orders appear in the dropdown here

### Step-by-Step Process

**Step 1: Click "Create Shipping Schedule" Button**
- Form opens in popup window

**Step 2: Select Sales Order**

**Sales Order Selection** (required):
- Click dropdown
- Only shows sales orders with status: Completed or In Production
- Format: "SO-001 - PROD-A (1000 units)"
- **When you select it**:
  - Customer Order ID automatically fills (read-only)
  - Product Code automatically fills (read-only)
  - Quantity automatically fills
- **If dropdown is empty**: You need to complete sales orders first

**Step 3: Verify Auto-Filled Information**

**Customer Order ID** (read-only):
- Automatically filled from sales order
- Shows "-" if not available
- You cannot change this

**Product Code** (read-only):
- Automatically filled from sales order
- Shows "-" if not available
- You cannot change this

**Quantity to Ship** (required):
- Automatically filled from sales order
- You can change it if needed
- Must be at least 1

**Step 4: Set Shipping Dates**

**Dispatch Date & Time** (required):
- Select when shipment will be dispatched
- Defaults to current date and time
- You can change it
- Shows both date and time picker
- Example: "Jan 15, 2024 08:00"

**Expected Delivery Date** (optional):
- Select when customer should receive shipment
- You can set this later if not sure
- Shows both date and time picker
- Example: "Jan 16, 2024 10:00"

**Step 5: Enter Vehicle and Driver Information**

**Vehicle Number** (required):
- Enter vehicle registration number
- Example: "TN-01-AB-1234"
- This is the vehicle that will deliver

**Driver Name** (required):
- Enter name of driver handling delivery
- Example: "John Doe"

**Driver Contact** (required):
- Enter driver's phone number
- Format: Phone number
- Example: "+91-9876543210"
- Use this to contact driver if needed

**Step 6: Enter Destination**

**Destination** (required):
- Enter full delivery address
- Can be multiple lines
- Example: "123 Main Street, Chennai, Tamil Nadu 600001"
- This is where shipment is going

**Step 7: Add Traceability (Optional)**

**Bottle IDs Shipped** (optional):
- Enter or select bottle IDs that are being shipped
- Used for full traceability
- You can:
  - Type bottle IDs manually (comma-separated)
  - Select from existing bottle IDs (if available)
- Example: "BOT-20241108-001, BOT-20241108-002, BOT-20241108-003"
- **If no bottle IDs available**: Message says "Generate bottle IDs during production"
- Bottle IDs are created during production process

**Step 8: Add Notes (Optional)**

**Shipping Notes** (optional):
- Add special instructions
- Example: "Handle with care - fragile" or "Deliver to back entrance"
- Notes for delivery team

**Step 9: Create Shipment**

**Option A: Save for Later**
- Click "Save" button
- Shipment created with status "Planned"
- You can dispatch it later

**Option B: Dispatch Immediately**
- Click "Dispatch Now" button (with car icon)
- Shipment created and immediately dispatched
- Status set to "In Transit"
- Dispatch date set to current time

---

## 4. Understanding Shipment Status

### Status Flow

**Draft** (gray):
- Shipment being created
- Can edit or delete
- Not yet scheduled

**Planned** (blue):
- Shipment is scheduled
- Ready to dispatch
- Can edit or delete
- **Can dispatch** using "Dispatch Now" action

**In Transit** (blue, processing):
- Shipment is on the way
- Cannot edit or delete
- Cannot dispatch (already dispatched)
- Track delivery progress

**Delivered** (green):
- Customer received shipment
- Cannot edit or delete
- Delivery complete

**POD Received** (green):
- Proof of Delivery received
- Cannot edit or delete
- Process complete

### What Each Status Means to You

**Draft**: 
- Still creating the shipment
- Can make changes
- Not yet scheduled

**Planned**:
- Shipment is scheduled
- Ready to dispatch when vehicle/driver is ready
- Can dispatch immediately or wait

**In Transit**:
- Shipment is on the road
- Cannot make changes
- Monitor delivery progress
- Update to "Delivered" when customer receives it

**Delivered**:
- Customer has received shipment
- Update to "POD Received" when you get proof of delivery
- Process is complete

**POD Received**:
- You have proof that customer received it
- Final status
- Process complete

---

## 5. How to Dispatch a Shipment

### When to Dispatch

**Ready to Dispatch When**:
- Shipment is created and planned
- Vehicle and driver are assigned
- Items are ready to load
- You want to start delivery

### Two Ways to Dispatch

**Method 1: Dispatch During Creation**
1. Create shipping schedule
2. Fill in all required fields
3. Click **"Dispatch Now"** button (instead of "Save")
4. Shipment is created and immediately dispatched
5. Status becomes "In Transit"
6. Dispatch date set to current time

**Method 2: Dispatch Later**
1. Create shipping schedule
2. Click "Save" button
3. Status is "Planned"
4. Later, find the shipment in table
5. Click three dots (⋯) → **"Dispatch Now"**
6. Status changes to "In Transit"
7. Dispatch date updates to current time

### What Happens When You Dispatch

**Immediate Changes**:
- Status changes to "In Transit"
- Dispatch date updates to current date and time
- Shipment is on the way
- Cannot edit or delete anymore

**Next Steps**:
- Monitor delivery progress
- Contact driver if needed (using driver contact number)
- Update to "Delivered" when customer receives it
- Update to "POD Received" when you get proof

---

## 6. How to Edit a Shipment

### When You Can Edit

**You CAN edit**:
- Draft shipments
- Planned shipments

**You CANNOT edit**:
- In Transit shipments (already on the way)
- Delivered shipments
- POD Received shipments

### How to Edit

**Step 1: Find the Shipment**
- Look in table

**Step 2: Open Actions Menu**
- Click three dots (⋯)
- Click "Edit Shipment"

**Step 3: Make Changes**
- Form opens with current information
- Change any fields you need
- **You can change status** when editing

**Step 4: Save Changes**
- Click "Update Schedule"
- Changes are saved
- Success message appears

---

## 7. How to View Shipment Details

**Step 1: Find the Shipment**
- Look in table

**Step 2: Open Actions Menu**
- Click three dots (⋯)
- Click "View Details"

**Step 3: Review Information**
- Popup shows all information:
  - **Basic Information**: Ship ID, Sales Order, Customer Order, Product, Status
  - **Shipping Details**: Quantity, Destination, Dispatch Date, Expected Delivery
  - **Vehicle Information**: Vehicle Number, Driver Name, Driver Contact
  - **Bottle IDs**: List of bottle IDs shipped (for traceability)
  - **Shipping Notes**: Your notes (if any)
  - **Audit Information**: Who created it, when, last updated, when dispatched

**Step 4: Take Action**
- If shipment is not delivered or in transit, "Edit Shipment" button appears
- Click it to make changes

---

## 8. How to Delete a Shipment

### When You Can Delete

**You CAN delete**:
- Draft shipments
- Planned shipments

**You CANNOT delete**:
- In Transit shipments (already dispatched)
- Delivered shipments
- POD Received shipments

### How to Delete

**Step 1: Find the Shipment**
- Look in table

**Step 2: Open Actions Menu**
- Click three dots (⋯)
- Click "Delete Shipment" (red option)

**Step 3: Confirm**
- System asks for confirmation
- Click "Yes, Delete"
- **Warning**: Cannot be undone!

**Step 4: Shipment Removed**
- Shipment disappears from table
- Success message appears

---

## 9. Understanding Bottle IDs and Traceability

### What Are Bottle IDs?

**Bottle IDs** are unique identifiers for each individual item (bottle, unit, etc.) you produce. They allow you to track items from production to customer.

### Why Track Bottle IDs?

**Full Traceability**: If a customer reports an issue, you can track exactly which items were shipped to them.

**Quality Control**: Track which production batch items came from.

**Recall Management**: If there's a quality issue, you can identify all affected items.

### How Bottle IDs Work

**During Production**:
- Bottle IDs are generated when items are produced
- Each item gets a unique ID
- Example: "BOT-20241108-001", "BOT-20241108-002"

**When Shipping**:
- You can record which bottle IDs are in each shipment
- Enter them manually or select from list
- System stores them for tracking

**After Shipping**:
- You can look up any bottle ID to see:
  - When it was produced
  - Which shipment it was in
  - Which customer received it

### How to Add Bottle IDs

**Option 1: Type Manually**
- In "Bottle IDs Shipped" field, type IDs separated by commas
- Example: "BOT-001, BOT-002, BOT-003"

**Option 2: Select from List**
- If bottle IDs exist, they appear as suggestions
- Click to select them
- You can select multiple

**If No Bottle IDs Available**:
- Message says "Generate bottle IDs during production"
- Bottle IDs are created during the production process
- They'll be available after production starts
- You can add them later by editing the shipment

---

## 10. Common Situations and What to Do

### Situation 1: Sales Order Dropdown is Empty

**What You See**: No sales orders in dropdown when creating shipment

**What It Means**: No sales orders are completed yet

**What to Do**:
1. Go to **Orders → Sales Orders** page
2. Complete sales orders (change status to "Completed")
3. Return to Shipping Schedule page
4. Sales orders will now appear

**Why**: Only completed sales orders can be shipped

### Situation 2: Cannot Edit Shipment

**What You See**: "Edit Shipment" button is grayed out

**What It Means**: Shipment status is "Delivered" or "In Transit"

**What to Do**:
- If In Transit: Shipment is on the way, cannot change
- If Delivered: Shipment is complete, cannot change
- **Solution**: If shipment is wrong, create new shipment instead

### Situation 3: Cannot Delete Shipment

**What You See**: "Delete Shipment" button is grayed out

**What It Means**: Shipment status is not "Draft" or "Planned"

**What to Do**:
- If In Transit: Shipment is on the way, cannot delete
- If Delivered: Shipment is complete, cannot delete
- **Solution**: Only Draft or Planned shipments can be deleted

### Situation 4: Cannot Dispatch Shipment

**What You See**: "Dispatch Now" button not shown or grayed out

**What It Means**: Shipment status is not "Planned"

**What to Do**:
- Only Planned shipments can be dispatched
- If status is Draft, edit it and change to Planned first
- Then you can dispatch

### Situation 5: Bottle IDs Not Available

**What You See**: Message "No bottle IDs available. Generate bottle IDs during production."

**What It Means**: Bottle IDs haven't been created yet

**What to Do**:
- Bottle IDs are created during production
- They'll be available after production starts
- You can:
  - Create shipment without bottle IDs (they're optional)
  - Add bottle IDs later by editing the shipment
  - Or wait until production creates them

**Why**: Bottle IDs are generated when items are actually produced

---

## 11. What Happens After Creating a Shipment

### Immediate Results

**Shipment is Created**:
- Appears in table
- Gets unique Ship ID
- Status is "Planned" (if you clicked "Save")
- Status is "In Transit" (if you clicked "Dispatch Now")

### Next Steps

**If Status is "Planned"**:
1. Review shipment details
2. When ready, click "Dispatch Now" to start delivery
3. Status changes to "In Transit"

**If Status is "In Transit"**:
1. Monitor delivery progress
2. Contact driver if needed (using driver contact)
3. When customer receives it, update status to "Delivered"

**After Delivery**:
1. Get proof of delivery from customer
2. Update status to "POD Received"
3. Process is complete

---

## 12. Best Practices

### When Creating Shipments

**Verify Sales Order First**:
- Make sure sales order is complete
- Check quantities match
- Verify product is correct

**Set Realistic Dates**:
- Dispatch Date: When you can actually load and send
- Expected Delivery: Consider distance, traffic, delivery time

**Assign Reliable Drivers**:
- Use drivers you trust
- Ensure driver contact is correct
- Verify driver is available

**Record Bottle IDs**:
- Add bottle IDs for full traceability
- Helps with quality issues or recalls
- Makes tracking easier

### When Dispatching

**Dispatch When Ready**:
- Don't dispatch too early (items might not be ready)
- Don't dispatch too late (might miss delivery deadline)
- Dispatch when vehicle is loaded and ready

**Verify Information**:
- Check vehicle number is correct
- Verify driver contact works
- Confirm destination address is accurate

### Status Management

**Use Status to Track Progress**:
- "Planned" = Scheduled, ready to dispatch
- "In Transit" = On the way
- "Delivered" = Customer received it
- "POD Received" = Proof obtained

**Update Status Promptly**:
- Update to "Delivered" when customer receives
- Update to "POD Received" when you get proof
- Keeps records accurate

---

## 13. Troubleshooting

### Problem: Sales Order Dropdown Empty

**Solution**: 
1. Go to Sales Orders page
2. Complete sales orders (change to "Completed")
3. Return to Shipping Schedule
4. Sales orders will appear

### Problem: Cannot Edit/Delete Shipment

**Check Status**:
- In Transit, Delivered, POD Received cannot be edited/deleted

**Solution**:
- If shipment is wrong and cannot be changed, create new shipment

### Problem: Cannot Dispatch

**Check Status**:
- Only Planned shipments can be dispatched

**Solution**:
- If Draft, edit and change to Planned first
- Then dispatch

### Problem: Bottle IDs Not Available

**Solution**:
- Bottle IDs are optional
- They're created during production
- You can add them later by editing shipment
- Or create shipment without them

---

## 14. Quick Reference

**Status Flow**:
Draft → Planned → In Transit → Delivered → POD Received

**What You Can Do**:
- ✅ Create from completed sales orders
- ✅ Edit Draft, Planned shipments
- ✅ Delete Draft, Planned shipments
- ✅ Dispatch Planned shipments
- ❌ Cannot edit In Transit, Delivered, POD Received
- ❌ Cannot delete In Transit, Delivered, POD Received

**Prerequisites**:
- Must have completed Sales Orders first
- Products must exist

**Dispatch Options**:
- "Save" → Creates with status "Planned" (dispatch later)
- "Dispatch Now" → Creates and immediately dispatches

**Next Steps After Dispatch**:
- Monitor delivery progress
- Update to "Delivered" when customer receives
- Update to "POD Received" when proof obtained

---

**Remember**: Shipping Schedule is the final step. Make sure all information is accurate, especially destination address and driver contact, to ensure successful delivery!
