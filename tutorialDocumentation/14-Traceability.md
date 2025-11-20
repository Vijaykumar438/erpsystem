# Traceability - Complete User Guide

## 1. What is Traceability?

**Traceability** lets you track a specific bottle (or product) from production to delivery. Enter a Bottle ID and see its complete journey - when it was produced, quality inspection results, shipping details, and current location.

### Why This Page Matters

**Product Tracking**: Track any product from production to customer

**Quality Assurance**: Verify quality inspection status for specific items

**Recall Management**: Quickly identify affected products if issues arise

**Compliance**: Maintain traceability records for regulatory requirements

**Customer Service**: Answer customer questions about specific products

**Supply Chain Visibility**: See complete product journey

### Where You Are in the Process

**After Production**: Bottle IDs are generated during production

**Throughout Lifecycle**: Traceability tracks products through:
- Production
- Quality Inspection
- Shipping
- Delivery

**Related To**: 
- Production Orders: Bottles linked to production orders
- Quality Inspection: Quality status tracked
- Shipping Schedule: Shipping information tracked

---

## 2. What You'll See on This Page

### 2.1 Search Section

**Search Box**:
- Large search input
- Placeholder: "Enter ID (e.g., BOT-20241108-001)"
- Search button with search icon
- Enter Bottle ID and click Search

**Example IDs**:
- Shows up to 4 example Bottle IDs
- Clickable tags
- Click to search that ID
- Helps you see available IDs

### 2.2 Traceability Details (When Bottle Found)

**Header Section**:
- **Bottle ID**: Large, bold display
- **Product Code**: Product identifier
- **Current Status Tag**: Large blue tag showing current location/status
  - Example: "Warehouse", "In Transit", "Delivered"

**Detailed Information** (Descriptions table):

**Production Information**:
- **Production Order**: Production Order ID
- **Product Code**: Product identifier
- **Production Date**: When bottle was produced
- **Production Station**: Which station produced it
- **Shift ID**: Shift identifier (if available)
- **Operator Name**: Who produced it (if available)

**Quality Information**:
- **Quality Status**: 
  - **"PASSED"** (green, checkmark): Passed quality inspection
  - **"FAILED"** (red, clock icon): Failed quality inspection
  - **"PENDING"** (gray): Not yet inspected
- **Quality Inspection ID**: QC ID (if inspected)

**Shipping Information**:
- **Shipping Status**:
  - **"DELIVERED"** (green, checkmark): Delivered to customer
  - **"SHIPPED"** (blue, car icon): In transit
  - **"PENDING"** (gray): Not yet shipped
- **Shipment Date**: When shipped (if shipped)
- **Shipping Schedule ID**: Shipping ID (if shipped)

**Traceability Status**:
- Current traceability status (if available)

**Materials Used** (if available):
- Card showing materials used in production
- Material Order IDs as clickable tags
- Link to view Material Orders details

**Lifecycle Timeline**:
- Visual timeline showing bottle's journey
- **Production Start** (green, tool icon):
  - Date and time
  - Production Order ID
  - Production Station
  - Operator and Shift
- **Quality Inspection** (green/red, shield icon):
  - Date
  - QC ID
  - Inspector
  - Status (Passed/Failed)
- **Shipped** (green, car icon):
  - Date
  - Shipping Schedule ID
  - Vehicle
  - Destination
- **Delivered** (green, checkmark):
  - Date
  - Delivery confirmation
- **Awaiting Shipment** (gray, clock icon):
  - If not yet shipped

**Action Buttons**:
- **Print Label**: Print traceability label
- **View Reports**: View related reports
- **Export**: Export traceability data

### 2.3 Empty State (When No Bottle Selected)

**Empty Card**:
- Message: "Enter an ID to view traceability information"
- Simple empty state icon
- Appears when:
  - Page first loads
  - No bottle ID entered
  - Search returns no results

---

## 3. How to Search for a Bottle

### Step-by-Step Process

**Step 1: Enter Bottle ID**
- Type Bottle ID in search box
- Format: "BOT-20241108-001" (example)
- Can use example IDs shown below search box

**Step 2: Click Search**
- Click Search button or press Enter
- System searches for bottle
- Loading indicator shows while searching

**Step 3: View Results**
- **If Found**: Detailed traceability information appears
- **If Not Found**: Error message: "ID 'XXX' not found"
- Empty state shown if not found

### Using Example IDs

**Click Example Tags**:
- Example IDs shown as clickable tags
- Click any tag to search that ID
- Quick way to see traceability data
- Helps understand available IDs

---

## 4. Understanding Traceability Information

### Production Information

**Production Order**: Which production order this bottle belongs to
- Links to production order
- Helps track batch information

**Production Date**: When bottle was produced
- Format: "Nov 17, 2024"
- Shows creation date

**Production Station**: Which station produced the bottle
- Example: "Station 3"
- Identifies production location

**Shift ID**: Which shift produced it
- Example: "Shift-1"
- Helps track shift performance

**Operator Name**: Who produced it
- Operator responsible
- Tracks accountability

### Quality Information

**Quality Status**:
- **PASSED**: Bottle passed quality inspection
  - Green tag, checkmark icon
  - Can be shipped
- **FAILED**: Bottle failed quality inspection
  - Red tag, clock icon
  - Should not be shipped
- **PENDING**: Not yet inspected
  - Gray tag
  - Awaiting inspection

**Quality Inspection ID**: QC ID if inspected
- Links to quality inspection record

### Shipping Information

**Shipping Status**:
- **DELIVERED**: Delivered to customer
  - Green tag, checkmark icon
  - Final status
- **SHIPPED**: In transit
  - Blue tag, car icon
  - On the way to customer
- **PENDING**: Not yet shipped
  - Gray tag
  - Awaiting shipment

**Shipment Date**: When shipped
- Format: "Nov 17, 2024"
- Shows when left warehouse

**Shipping Schedule ID**: Shipping ID
- Links to shipping schedule
- Tracks shipment details

### Current Status

**Current Location/Status Tag**:
- Large blue tag at top
- Shows current status
- Examples:
  - "Warehouse" (not shipped)
  - "In Transit" (shipped)
  - "Delivered" (delivered)

---

## 5. Understanding the Lifecycle Timeline

### Timeline Stages

**1. Production Start** (green, tool icon):
- First stage
- When bottle was produced
- Shows:
  - Date and time
  - Production Order ID
  - Production Station
  - Operator and Shift

**2. Quality Inspection** (green/red, shield icon):
- Second stage (if inspected)
- Quality check results
- Shows:
  - Date
  - QC ID
  - Inspector
  - Status (Passed/Failed)
- **Green**: Passed
- **Red**: Failed
- **Not shown**: If not yet inspected

**3. Shipped** (green, car icon):
- Third stage (if shipped)
- When bottle was shipped
- Shows:
  - Date
  - Shipping Schedule ID
  - Vehicle
  - Destination

**4. Delivered** (green, checkmark):
- Final stage (if delivered)
- Delivery confirmation
- Shows:
  - Date
  - Delivery status

**5. Awaiting Shipment** (gray, clock icon):
- If not yet shipped
- Shows bottle is ready but not shipped

### Timeline Flow

**Complete Journey**:
1. Production Start → 2. Quality Inspection (Passed) → 3. Shipped → 4. Delivered

**Partial Journey**:
- Production Start → Quality Inspection (Pending) → Awaiting Shipment
- Production Start → Quality Inspection (Failed) → (Stopped)

---

## 6. Common Situations and What to Do

### Situation 1: Bottle ID Not Found

**What You See**: Error: "ID 'XXX' not found"

**What It Means**: Bottle ID doesn't exist in system

**What to Do**:
1. Check if ID is correct
2. Verify ID format
3. Try example IDs to see format
4. Check if bottle was actually produced
5. Contact support if ID should exist

**Why This Matters**: Invalid IDs won't return results.

### Situation 2: Quality Status is Pending

**What You See**: Quality Status shows "PENDING" (gray)

**What It Means**: Bottle hasn't been inspected yet

**What to Do**:
1. Bottle is waiting for quality inspection
2. Proceed to Quality Inspection page
3. Inspect the bottle
4. Status will update after inspection

**Why This Matters**: Bottles should be inspected before shipping.

### Situation 3: Quality Status is Failed

**What You See**: Quality Status shows "FAILED" (red)

**What It Means**: Bottle failed quality inspection

**What to Do**:
1. Bottle should not be shipped
2. Review quality inspection details
3. Determine if rework is possible
4. May need to scrap bottle

**Why This Matters**: Failed bottles should not reach customers.

### Situation 4: Shipping Status is Pending

**What You See**: Shipping Status shows "PENDING" (gray)

**What It Means**: Bottle hasn't been shipped yet

**What to Do**:
1. Bottle is ready for shipping
2. Go to Shipping Schedule page
3. Create shipping entry
4. Status will update when shipped

**Why This Matters**: Bottles need to be shipped to reach customers.

### Situation 5: Complete Traceability

**What You See**: Timeline shows all stages (Production → Quality → Shipped → Delivered)

**What It Means**: Complete traceability from production to delivery

**What to Do**:
1. This is ideal - complete tracking
2. Use for customer inquiries
3. Use for compliance records
4. Export if needed

**Why This Matters**: Complete traceability ensures full visibility.

---

## 7. Best Practices

### When Searching

**Use Correct Format**:
- Enter exact Bottle ID
- Check format from examples
- Case-sensitive (usually uppercase)

**Verify Results**:
- Check all information displayed
- Verify dates and statuses
- Ensure information is current

**Use for Customer Service**:
- Quick lookup for customer inquiries
- Provide complete information
- Export if customer needs details

### Traceability Management

**Ensure Complete Data**:
- Make sure all stages are recorded
- Update shipping status when shipped
- Update delivery status when delivered

**Use for Recalls**:
- Quickly identify affected products
- Track all bottles in a batch
- Export data for recall management

**Compliance**:
- Maintain traceability records
- Export for regulatory requirements
- Keep historical data

---

## 8. Troubleshooting

### Problem: Cannot Find Bottle ID

**Check**:
1. Is ID format correct?
2. Does bottle actually exist?
3. Was bottle ID generated?

**Solution**:
- Verify ID format from examples
- Check if bottle was produced
- Contact support if should exist

### Problem: Information Seems Incomplete

**Check**:
1. Has bottle gone through all stages?
2. Are stages recorded in system?

**Solution**:
- Some information may not be available yet
- Bottle may be in early stages
- Information updates as bottle progresses

### Problem: Timeline Missing Stages

**Check**:
1. Has bottle reached that stage?
2. Was stage recorded in system?

**Solution**:
- Timeline only shows completed stages
- Stages appear as bottle progresses
- Some stages may not be applicable

---

## 9. Quick Reference

**Bottle ID Format**:
- Example: "BOT-20241108-001"
- Format may vary by system

**Quality Status**:
- **PASSED**: Green, can ship
- **FAILED**: Red, do not ship
- **PENDING**: Gray, not inspected

**Shipping Status**:
- **DELIVERED**: Green, at customer
- **SHIPPED**: Blue, in transit
- **PENDING**: Gray, not shipped

**Timeline Stages**:
1. Production Start
2. Quality Inspection
3. Shipped
4. Delivered

**What You Can Do**:
- ✅ Search for bottles by ID
- ✅ View complete traceability
- ✅ See lifecycle timeline
- ✅ Check quality and shipping status
- ✅ View materials used
- ✅ Print labels
- ✅ Export data

**Next Steps**:
- Use for customer inquiries
- Track product journey
- Maintain compliance records
- Support recall management

---

**Remember**: Traceability provides complete visibility into a product's journey from production to delivery. Use it to answer customer questions, support recalls, and maintain compliance. Complete traceability ensures you can track any product at any time!


