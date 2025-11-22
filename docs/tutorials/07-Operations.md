# Operations - Complete User Guide

## 1. What is Operations?

**Operations** tracks individual work operations that happen during production. Think of it as a detailed log of what happens at each work station - who did what, when they started, when they finished, and how long it took.

### Why This Page Matters

**Detailed Tracking**: See exactly what happens at each station during production.

**Performance Monitoring**: Compare planned time vs actual time to see if operations are on schedule.

**Operator Tracking**: Know which operator handled which operation.

**Downtime Recording**: Track when and why production stopped.

**Production Analysis**: Understand where time is spent and identify bottlenecks.

### Where You Are in the Process

**During Production**: Operations are created and tracked while production is running. This page provides detailed visibility into what's happening at the shop floor level.

**Related To**: Production Orders - operations are the detailed steps within a production order.

---

## 2. What You'll See on This Page

### 2.1 Top Section

**"Operations" Title**: Shows you're on the right page

**"Create Operation" Button** (green button with + icon): Click to create a new operation record

### 2.2 Operations Table

A table showing all operations with these columns:

**Operation ID**: Unique identifier (e.g., "OP-001", "OP-002")
- Always visible on the left
- Helps identify specific operations

**Production Order**: Which production order this operation belongs to (e.g., "PO-001")
- Links to the production order
- Shows "-" if not linked
- Helps see which operations are part of which production

**Note**: Station ID column has been removed. Production flows sequentially through all 6 fixed stations (Bottle Feeding, Sorting and Filling, Capping, Inspection, Storing, COBOT Station).

**Operator**: Who performed this operation
- Shows operator name
- Shows "-" if not set
- Tracks responsibility

**Start Time**: When operation started
- Format: "Jan 15, 2024 08:30"
- Shows "-" if not set
- You can sort by start time

**End Time**: When operation finished
- Format: "Jan 15, 2024 09:15"
- Shows "-" if not set
- Duration = End Time - Start Time

**Planned Cycle Time**: How long it should take (in mm:ss format)
- Format: "1:30" (1 minute 30 seconds)
- Shows "-" if not set
- Your target time
- Stored as decimal minutes (e.g., 1.5 = 1 min 30 sec)

**Actual Cycle Time**: How long it actually took (in mm:ss format)
- Format: "1:28" (1 minute 28 seconds)
- Shows "-" if not measured
- **Color indicator**:
  - Green "Under" tag if faster than planned
  - Red "Over" tag if slower than planned
- Compares to planned time

**Downtime**: How long operation was stopped (in minutes)
- Format: "15 min"
- Shows "-" if no downtime
- Tracks interruptions

**Status**: Current operation status
- Color-coded tags
- You can filter by status
- Statuses: Pending, In Progress, Completed, Paused, Cancelled

**Actions** (three dots menu): Click for options
- Edit Operation - Make changes
- Delete Operation - Remove record

---

## 3. How to Create an Operation

### When to Create Operations

**Create Operations To**:
- Track individual work steps during production
- Record what happens at each station
- Monitor operator performance
- Track downtime and interruptions
- Analyze production efficiency

### Step-by-Step Process

**Step 1: Click "Create Operation" Button**
- Form opens in popup window

**Step 2: Link to Production Order (Optional)**

**Production Order** (optional):
- Select which production order this operation belongs to
- Format: "PO-001 - PROD-A"
- You can leave this empty if operation is standalone
- Helps link operations to production orders

**Step 3: Enter Station and Operator Information**

**Note**: Station ID field has been removed. Production flows sequentially through all 6 fixed stations (Bottle Feeding, Sorting and Filling, Capping, Inspection, Storing, COBOT Station).

**Operator Name** (optional):
- Enter name of operator who performed the operation
- Example: "John Doe"
- Tracks who did the work

**Step 4: Set Times**

**Start Time** (optional):
- Select when operation started
- Shows both date and time picker
- Example: "Jan 15, 2024 08:30"
- Leave empty if operation hasn't started yet

**End Time** (optional):
- Select when operation finished
- Shows both date and time picker
- Example: "Jan 15, 2024 09:15"
- Leave empty if operation is still running

**Step 5: Enter Cycle Times**

**Planned Cycle Time** (optional):
- How long the operation should take (in mm:ss format)
- Your target time
- Example: "1:30" (1 minute 30 seconds)
- Format: minutes:seconds (e.g., "0:30" for 30 seconds, "2:15" for 2 min 15 sec)
- Stored as decimal minutes (e.g., 1.5 = 1 min 30 sec)

**Actual Cycle Time** (optional):
- How long it actually took (in mm:ss format)
- Measured time
- Example: "1:28" (1 minute 28 seconds)
- Format: minutes:seconds
- System compares this to planned time
- Shows "Under" (green) if faster, "Over" (red) if slower

**Step 6: Record Downtime (Optional)**

**Downtime** (optional):
- How long the operation was stopped (in minutes)
- Tracks interruptions
- Example: "15" (15 minutes)
- Only count actual downtime, not breaks

**Step 7: Set Status**

**Status** (required):
- Select current status
- Options:
  - **Pending**: Not started yet
  - **In Progress**: Currently running
  - **Completed**: Finished
  - **Paused**: Temporarily stopped
  - **Cancelled**: Cancelled

**Step 8: Create Operation**

**Click "Create Operation"**:
- Operation is created
- Appears in table
- Success message shown
- Form closes

---

## 4. Understanding Operation Status

### Status Values

**Pending** (gray):
- Operation not started yet
- Scheduled or planned
- Can edit or delete

**In Progress** (blue, processing):
- Operation is currently running
- Can edit to update times
- Can delete

**Completed** (green, success):
- Operation is finished
- Can edit (to correct data)
- Can delete

**Paused** (orange, warning):
- Operation temporarily stopped
- Can resume later
- Can edit or delete

**Cancelled** (red, error):
- Operation was cancelled
- Will not be completed
- Can edit or delete

### What Each Status Means to You

**Pending**: 
- Operation is planned but not started
- Waiting to begin

**In Progress**:
- Operation is happening right now
- Update times as it progresses
- Record actual cycle time when done

**Completed**:
- Operation is finished
- All data should be recorded
- Ready for analysis

**Paused**:
- Operation stopped temporarily
- Can resume later
- Record downtime if applicable

**Cancelled**:
- Operation won't be completed
- Process stopped
- Don't count toward production

---

## 5. Understanding Cycle Times

### Planned Cycle Time

**What It Is**: How long the operation should take (your target)

**Example**: 1:30 (1 minute 30 seconds) per unit

**Purpose**:
- Planning: Estimate how long production will take
- Performance: Compare to actual time
- Efficiency: Identify if operations are on target

**Where You Set It**: When creating or editing operation

### Actual Cycle Time

**What It Is**: How long it actually took (measured)

**Example**: 1:28 (1 minute 28 seconds) per unit

**Purpose**:
- Performance tracking: See if you're meeting targets
- Efficiency analysis: Identify slow operations
- Improvement: Find ways to speed up

**Where You Enter It**: When editing operation (after it's done)

### Comparing Planned vs Actual

**If Actual < Planned**:
- Operation is faster than expected
- Green "Under" tag appears
- Good! Ahead of schedule
- Example: Planned 1:30, Actual 1:28

**If Actual = Planned**:
- Operation is on target
- Perfect! Meeting expectations
- Example: Planned 1:30, Actual 1:30

**If Actual > Planned**:
- Operation is slower than expected
- Red "Over" tag appears
- Behind schedule
- Investigate why (equipment issues, material problems, etc.)
- Example: Planned 1:30, Actual 1:35

---

## 6. Understanding Downtime

### What is Downtime?

**Downtime** is when production stops - equipment breaks, material runs out, quality issues, etc.

### Why Track Downtime?

**Identify Problems**: See what's causing production to stop

**Improve Efficiency**: Reduce downtime to increase production

**Root Cause Analysis**: Understand why operations stop

**Performance Metrics**: Downtime affects OEE and efficiency

### When to Record Downtime

**Record Downtime For**:
- Equipment breakdowns
- Material shortages
- Quality issues requiring stop
- Setup/changeover time
- Maintenance

**Don't Record As Downtime**:
- Scheduled breaks
- Shift changes
- Planned maintenance (record separately)

### How to Record

**Enter Downtime**:
- In minutes
- Example: "15" means 15 minutes
- Only count actual stopped time
- Be accurate - affects performance metrics

---

## 7. How to Edit an Operation

### When You Can Edit

**You CAN edit**:
- All operations (no restrictions)
- Use this to update times, cycle times, status, etc.

### How to Edit

**Step 1: Find the Operation**
- Look in table

**Step 2: Open Actions Menu**
- Click three dots (⋯)
- Click "Edit Operation"

**Step 3: Make Changes**
- Form opens with current information
- Update any fields:
  - Times (start, end)
  - Cycle times (planned, actual)
  - Downtime
  - Status
  - Station, operator, production order

**Step 4: Save Changes**
- Click "Update Operation"
- Changes are saved
- Success message appears

**Common Updates**:
- Update End Time when operation finishes
- Enter Actual Cycle Time after measuring
- Record Downtime if operation stopped
- Change Status as operation progresses

---

## 8. How to Delete an Operation

### When You Can Delete

**You CAN delete**:
- Any operation (no restrictions)
- Use this to remove incorrect records

### How to Delete

**Step 1: Find the Operation**
- Look in table

**Step 2: Open Actions Menu**
- Click three dots (⋯)
- Click "Delete Operation" (red option)

**Step 3: Confirm**
- System asks for confirmation
- Click "Yes, Delete"
- **Warning**: Cannot be undone!

**Step 4: Operation Removed**
- Operation disappears from table
- Success message appears

---

## 9. Common Situations and What to Do

### Situation 1: Operation Taking Longer Than Planned

**What You See**: Actual Cycle Time shows red "Over" tag

**What It Means**: Operation is slower than expected

**What to Do**:
1. Investigate why:
   - Is equipment working properly?
   - Are materials adequate?
   - Is operator trained?
   - Are there quality issues?
2. Record downtime if operation stopped
3. Update Actual Cycle Time accurately
4. Use this data to improve processes

**Why This Matters**: Slow operations delay production and affect delivery dates.

### Situation 2: Operation Faster Than Planned

**What You See**: Actual Cycle Time shows green "Under" tag

**What It Means**: Operation is faster than expected

**What to Do**:
1. This is good! Operation is efficient
2. Review if planned time should be adjusted
3. See if this efficiency can be replicated
4. Update planned times if consistently faster

**Why This Matters**: Faster operations mean more production capacity.

### Situation 3: High Downtime

**What You See**: Many operations have high downtime values

**What It Means**: Production is stopping frequently

**What to Do**:
1. Review what's causing downtime:
   - Equipment breakdowns?
   - Material shortages?
   - Quality issues?
   - Setup problems?
2. Address root causes
3. Reduce downtime to improve efficiency

**Why This Matters**: Downtime directly affects how much you can produce.

### Situation 4: Missing Times or Cycle Times

**What You See**: Operations show "-" for times or cycle times

**What It Means**: Information hasn't been entered yet

**What to Do**:
1. Edit the operation
2. Enter missing information:
   - Start/End times when known
   - Actual Cycle Time after measuring
   - Planned Cycle Time for planning
3. Complete records for accurate tracking

**Why This Matters**: Incomplete data makes analysis difficult.

---

## 10. What Happens After Creating an Operation

### Immediate Results

**Operation is Created**:
- Appears in table
- Gets unique Operation ID
- All information saved

### Next Steps

**Step 1: Update As Operation Progresses**
- When operation starts: Update Start Time, change Status to "In Progress"
- During operation: Record any downtime
- When operation finishes: Update End Time, enter Actual Cycle Time, change Status to "Completed"

**Step 2: Analyze Performance**
- Compare Actual vs Planned Cycle Time
- Review downtime patterns
- Identify bottlenecks
- Improve processes

**Step 3: Use for Production Tracking**
- Operations link to Production Orders
- See detailed breakdown of production
- Track operator performance
- Monitor station efficiency

---

## 11. Best Practices

### When Creating Operations

**Be Specific**:
- Use clear Station IDs
- Record accurate operator names
- Link to Production Orders when applicable

**Set Realistic Planned Times**:
- Based on historical data
- Account for setup and changeover
- Don't set unrealistic targets

**Record Accurately**:
- Enter actual times precisely
- Don't estimate - measure if possible
- Record downtime accurately

### When Tracking Operations

**Update Regularly**:
- Update times as operations progress
- Don't wait until end to enter all data
- Keep records current

**Record Downtime Properly**:
- Only count actual stopped time
- Don't include breaks or shift changes
- Be specific about causes

**Compare Planned vs Actual**:
- Review differences regularly
- Adjust planned times if consistently off
- Investigate if actual is much slower

### Performance Analysis

**Review Cycle Times**:
- Identify consistently slow operations
- Find operations that are faster than planned
- Adjust processes based on data

**Monitor Downtime**:
- Track what causes downtime
- Address root causes
- Reduce downtime to increase efficiency

**Operator Performance**:
- Track which operators are efficient
- Identify training needs
- Recognize good performance

---

## 12. Troubleshooting

### Problem: Cannot Find Operation

**Solution**: 
1. Check if filters are active
2. Clear filters to see all operations
3. Use sorting to find specific operations
4. Refresh page if needed

### Problem: Times Look Wrong

**Check**:
1. Verify timezone is correct
2. Ensure Start Time is before End Time
3. Check if times are in correct format

**Solution**:
- Edit operation and correct times
- Ensure times are logical (start before end)

### Problem: Cycle Time Comparison Not Showing

**Check**:
1. Both Planned and Actual Cycle Time must be entered
2. System only compares if both exist

**Solution**:
- Enter both Planned and Actual Cycle Time
- Comparison appears automatically

---

## 13. Quick Reference

**Status Values**:
- Pending: Not started
- In Progress: Currently running
- Completed: Finished
- Paused: Temporarily stopped
- Cancelled: Cancelled

**What You Can Do**:
- ✅ Create operations to track work
- ✅ Edit any operation
- ✅ Delete any operation
- ✅ Link to production orders
- ✅ Track cycle times and downtime

**Key Metrics**:
- Planned Cycle Time: Target time
- Actual Cycle Time: Measured time
- Downtime: Stopped time (minutes)

**Performance Indicators**:
- Green "Under": Faster than planned (good)
- Red "Over": Slower than planned (needs attention)

**Next Steps**:
- Update operations as work progresses
- Analyze performance data
- Use insights to improve processes

---

**Remember**: Operations provide detailed visibility into production. Record information accurately and update regularly to get meaningful insights for improving efficiency!


