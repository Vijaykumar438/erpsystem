# Maintenance - Complete User Guide

## 1. What is Maintenance?

**Maintenance** is where you schedule and track equipment maintenance. This page helps you plan preventive maintenance, record corrective maintenance, and ensure equipment is properly maintained to prevent breakdowns and keep production running smoothly.

### Why This Page Matters

**Prevent Breakdowns**: Schedule preventive maintenance to avoid equipment failures

**Track Maintenance**: Record all maintenance activities for equipment

**Plan Production**: Know when equipment will be unavailable

**Maintenance History**: Keep records of all maintenance work

**Compliance**: Maintain maintenance records for regulatory requirements

**Cost Control**: Track maintenance costs and optimize schedules

### Where You Are in the Process

**Before Production**: Schedule maintenance to avoid production disruptions

**During Maintenance**: Track maintenance progress

**After Maintenance**: Record completion and results

**Related To**: 
- Production Orders: Maintenance blocks production
- Operations: Equipment downtime affects operations
- OEE: Maintenance affects availability component

---

## 2. What You'll See on This Page

### 2.1 Top Section

**"Preventive Maintenance" Title**: Shows you're on the right page

**"Schedule Maintenance" Button** (green button with + icon): Click to schedule new maintenance

**Active Maintenance Alert** (yellow, if active maintenance exists):
- Shows: "⚠️ Active Maintenance: [ID] ([Equipment]) until [Time]"
- Message: "Production is currently blocked."
- Appears when maintenance is in progress
- Warns that production is blocked

### 2.2 Maintenance Table

A table showing all maintenance records with these columns:

**ID**: Maintenance ID
- Example: "MNT-001", "MNT-002"
- Unique identifier

**Equipment ID**: Equipment identifier
- Example: "EQ-001"
- Shows "-" if not set
- Optional identifier

**Equipment**: Equipment name
- Example: "Production Line 1", "Capping Machine"
- Which equipment needs maintenance

**Type**: Maintenance type
- **"PREVENTIVE"**: Scheduled preventive maintenance
- **"CORRECTIVE"**: Fixing problems
- **"PREDICTIVE"**: Based on condition monitoring
- You can filter by type

**Planned Start**: When maintenance was planned to start
- Format: "Jan 15, 2024 08:00"
- Shows "-" if not set
- Original plan

**Actual Start**: When maintenance actually started
- Format: "Jan 15, 2024 08:30"
- When work began
- You can sort by this

**Actual End**: When maintenance finished
- Format: "Jan 15, 2024 12:00"
- When work completed

**Technician**: Assigned technician name
- Who performed the maintenance
- Shows "-" if not assigned

**Status**: Current status
- **"SCHEDULED"** (blue): Planned but not started
- **"IN PROGRESS"** (blue, processing): Currently being performed
- **"COMPLETED"** (green, success): Finished
- **"CANCELLED"** (red, error): Cancelled
- You can filter by status

**Actions** (three dots menu): Click for options
- Edit Maintenance - Make changes (disabled if completed)
- Delete Maintenance - Remove record (disabled if in_progress or completed)

---

## 3. Understanding Maintenance Types

### Preventive Maintenance

**What It Is**: Scheduled maintenance to prevent problems

**When to Use**: Regular maintenance based on time or usage

**Examples**:
- Monthly equipment inspection
- Quarterly lubrication
- Annual overhaul
- Regular cleaning

**Purpose**: Prevent breakdowns before they happen

### Corrective Maintenance

**What It Is**: Fixing problems that have occurred

**When to Use**: When equipment breaks down or has issues

**Examples**:
- Repairing broken parts
- Fixing malfunctions
- Replacing failed components
- Emergency repairs

**Purpose**: Restore equipment to working condition

### Predictive Maintenance

**What It Is**: Maintenance based on condition monitoring

**When to Use**: When monitoring indicates maintenance is needed

**Examples**:
- Replacing parts based on wear indicators
- Maintenance based on vibration analysis
- Oil analysis-based maintenance
- Temperature monitoring-based maintenance

**Purpose**: Optimize maintenance timing based on actual condition

---

## 4. Understanding Maintenance Status

### Status: Scheduled

**What It Means**: Maintenance is planned but not started

**Color**: Blue

**What You Can Do**:
- Edit maintenance details
- Delete maintenance
- Start maintenance (change status to "In Progress")

**When to Use**: When scheduling future maintenance

### Status: In Progress

**What It Means**: Maintenance is currently being performed

**Color**: Blue (processing)

**What You Can Do**:
- Edit some details
- Cannot delete
- Complete maintenance (change status to "Completed")

**When to Use**: When maintenance work has started

**Note**: Production is blocked during this time

### Status: Completed

**What It Means**: Maintenance is finished

**Color**: Green (success)

**What You Can Do**:
- View details
- Cannot edit or delete
- Historical record

**When to Use**: When maintenance work is done

### Status: Cancelled

**What It Means**: Maintenance was cancelled

**Color**: Red (error)

**What You Can Do**:
- View details
- Cannot edit or delete
- Historical record

**When to Use**: When maintenance is no longer needed

---

## 5. How to Schedule Maintenance

### When to Schedule Maintenance

**Schedule Maintenance When**:
- Planning preventive maintenance
- Equipment needs repair
- Scheduling regular maintenance
- Planning maintenance windows

### Step-by-Step Process

**Step 1: Click "Schedule Maintenance" Button**
- Form opens in popup window
- Default values:
  - Start Date: Today
  - Estimated Duration: 2 hours

**Step 2: Enter Equipment Information**

**Equipment ID** (optional):
- Unique identifier for equipment
- Tooltip: "Optional: Unique identifier for the equipment"
- Example: "EQ-001"
- Can leave empty

**Equipment/Line** (required):
- Select equipment from dropdown
- Options:
  - Production Line 1
  - Production Line 2
  - Production Line 3
  - Production Line 4
  - Capping Machine
  - Label Applicator
- Select which equipment needs maintenance

**Step 3: Set Maintenance Type**

**Maintenance Type** (required):
- Select type:
  - **Preventive**: Scheduled preventive maintenance
  - **Corrective**: Fixing problems
  - **Predictive**: Condition-based maintenance

**Step 4: Set Planned Schedule (Optional)**

**Planned Start Date** (optional):
- When maintenance was originally planned
- Shows date and time picker
- Can be different from actual start

**Planned End Date** (optional):
- When maintenance was originally planned to end
- Shows date and time picker
- Can be different from actual end

**Step 5: Set Actual Schedule**

**Actual Start Date & Time** (required):
- When maintenance actually starts
- Shows date and time picker
- Default: Today
- This is when work begins

**Duration (hours)** (required):
- How long maintenance will take
- Minimum: 0.5 hours
- Step: 0.5 hours
- Example: "2" (2 hours), "4.5" (4.5 hours)
- **Auto-calculates**: End Date = Start Date + Duration

**Actual End Date & Time** (auto-calculated, read-only):
- **Auto-calculated** from Start Date + Duration
- Cannot be edited directly
- Updates automatically when Start Date or Duration changes

**Step 6: Enter Description**

**Maintenance Description** (required):
- Describe the maintenance work
- What needs to be done
- Example: "Monthly lubrication and inspection", "Replace worn belt", "Clean and calibrate"
- Be specific

**Step 7: Assign Technician**

**Assigned Technician** (optional):
- Who will perform the maintenance
- Enter technician name
- Example: "John Doe", "Maintenance Team A"
- Helps track responsibility

**Step 8: Review Warning**

**Warning Alert** (yellow):
- Message: "Warning: Production will be blocked during this time"
- Description: Shows active production orders count
- Notes that production orders will be paused automatically
- Important: Maintenance blocks production

**Step 9: Schedule Maintenance**

**Click "Schedule Maintenance"**:
- System validates:
  - Checks for schedule conflicts
  - Validates all required fields
- If conflict: Shows detailed error with troubleshooting
- Maintenance is scheduled
- Success message shown
- Appears in table with "Scheduled" status

---

## 6. How to Edit Maintenance

### When to Edit Maintenance

**Edit Maintenance When**:
- Plans change
- Need to update dates
- Change technician assignment
- Update description
- Change status

**Note**: Cannot edit completed maintenance

### Step-by-Step Process

**Step 1: Find the Maintenance**
- Look in table

**Step 2: Open Actions Menu**
- Click three dots (⋯) on the row
- Click "Edit Maintenance"
- **Note**: Disabled if status is "Completed"

**Step 3: Make Changes**
- Form opens with current information
- Update any fields:
  - Equipment
  - Maintenance Type
  - Planned dates
  - Actual dates
  - Duration
  - Description
  - Technician
  - Status (if editing)

**Step 4: Additional Fields (When Editing)**

**Actual Start Date** (read-only):
- Set automatically when status changes to "in_progress"
- Placeholder: "Set when status changes to in_progress"
- Cannot edit directly

**Actual End Date** (read-only):
- Set automatically when status changes to "completed"
- Placeholder: "Set when status changes to completed"
- Cannot edit directly

**Status** (if editing):
- Change status:
  - Scheduled → In Progress → Completed
  - Can cancel at any time
- Status changes update actual dates automatically

**Step 5: Save Changes**

**Click "Update Maintenance"**:
- Changes are saved
- System validates:
  - Checks for schedule conflicts
  - Validates required fields
- Success message appears
- Table refreshes

---

## 7. How to Delete Maintenance

### When to Delete Maintenance

**Delete Maintenance When**:
- Maintenance was created by mistake
- No longer needed
- Duplicate entry

**Note**: Cannot delete if status is "In Progress" or "Completed"

### Step-by-Step Process

**Step 1: Find the Maintenance**
- Look in table

**Step 2: Open Actions Menu**
- Click three dots (⋯) on the row
- Click "Delete Maintenance" (red option)
- **Note**: Disabled if status is "In Progress" or "Completed"

**Step 3: Confirm**
- System asks for confirmation
- Click "Yes, Delete"
- **Warning**: Cannot be undone!

**Step 4: Maintenance Removed**
- Maintenance disappears from table
- Success message appears

---

## 8. Understanding Schedule Conflicts

### What is a Schedule Conflict?

**Schedule Conflict**: Another maintenance is already scheduled for the same equipment during overlapping times

**Example**:
- Maintenance 1: Production Line 1, Jan 15, 8:00 AM - 12:00 PM
- Maintenance 2: Production Line 1, Jan 15, 10:00 AM - 2:00 PM
- Conflict! Overlapping times for same equipment

### What Happens

**System Detects Conflict**:
- Shows error: "Schedule Conflict Detected"
- Displays detailed conflict information:
  - Equipment ID
  - Equipment Name
  - Planned Start/End times
  - Assigned Technician
- Provides troubleshooting tips

**Cannot Save**: Maintenance cannot be scheduled until conflict is resolved

### How to Resolve

**Options**:
1. **Adjust Dates**: Change start/end dates to avoid overlap
2. **Change Equipment**: Use different equipment if available
3. **Reschedule**: Reschedule one of the conflicting maintenances
4. **Cancel**: Cancel one of the conflicting maintenances

**Example**:
- Original: Jan 15, 10:00 AM - 2:00 PM (conflicts)
- Solution: Change to Jan 15, 2:00 PM - 6:00 PM (no conflict)

---

## 9. Common Situations and What to Do

### Situation 1: Schedule Conflict Error

**What You See**: Error: "Schedule Conflict Detected"

**What It Means**: Another maintenance is scheduled for same equipment at overlapping time

**What to Do**:
1. Check conflict details in error message
2. Review existing maintenance schedules
3. Options:
   - Adjust dates to avoid overlap
   - Change equipment
   - Reschedule one maintenance
4. Try saving again

**Why This Matters**: Only one maintenance can run on equipment at a time.

### Situation 2: Active Maintenance Alert

**What You See**: Yellow alert: "Active Maintenance: [ID] ([Equipment]) until [Time]"

**What It Means**: Maintenance is currently in progress, production is blocked

**What to Do**:
1. Check which equipment is down
2. See when maintenance will complete
3. Plan production around maintenance
4. Wait for maintenance to complete

**Why This Matters**: Production cannot run during maintenance.

### Situation 3: Maintenance Taking Longer Than Planned

**What You See**: Actual End Date is later than Planned End Date

**What It Means**: Maintenance took longer than expected

**What to Do**:
1. Update Actual End Date when maintenance completes
2. Change status to "Completed"
3. Review why it took longer
4. Adjust future estimates if needed

**Why This Matters**: Accurate records help plan future maintenance better.

### Situation 4: Need to Cancel Scheduled Maintenance

**What You See**: Maintenance in "Scheduled" status

**What It Means**: Maintenance is planned but not started

**What to Do**:
1. Edit the maintenance
2. Change status to "Cancelled"
3. Add note in description if needed
4. Save changes

**Why This Matters**: Cancelled maintenance is recorded but doesn't block production.

### Situation 5: Forgot to Start Maintenance

**What You See**: Maintenance still "Scheduled" but start time has passed

**What It Means**: Maintenance should have started

**What to Do**:
1. Edit the maintenance
2. Update Actual Start Date to when it actually started
3. Change status to "In Progress"
4. Update other details as needed

**Why This Matters**: Accurate records ensure proper maintenance tracking.

---

## 10. What Happens After Scheduling Maintenance

### Immediate Results

**Maintenance is Scheduled**:
- Appears in table with "Scheduled" status
- Equipment is planned for maintenance
- Production can continue until maintenance starts

### When Maintenance Starts

**Status Changes to "In Progress"**:
- Actual Start Date is set automatically
- Production is blocked for that equipment
- Active Maintenance alert appears
- Equipment unavailable for production

### When Maintenance Completes

**Status Changes to "Completed"**:
- Actual End Date is set automatically
- Production can resume
- Active Maintenance alert disappears
- Maintenance record is complete

### Production Impact

**During Maintenance**:
- Equipment is unavailable
- Production orders using that equipment are paused
- System automatically blocks production
- Alert shows active maintenance

**After Maintenance**:
- Equipment is available again
- Production can resume
- Maintenance history is recorded

---

## 11. Best Practices

### When Scheduling Maintenance

**Plan Ahead**:
- Schedule preventive maintenance in advance
- Avoid peak production times
- Coordinate with production schedules
- Plan maintenance windows

**Be Specific**:
- Clear equipment identification
- Detailed descriptions
- Accurate time estimates
- Assign technicians

**Avoid Conflicts**:
- Check existing schedules
- Plan around other maintenance
- Coordinate with production
- Use different equipment if needed

### Maintenance Tracking

**Update Status Promptly**:
- Change to "In Progress" when starting
- Change to "Completed" when finishing
- Update actual dates accurately
- Record any delays or issues

**Keep Records Complete**:
- Fill in all relevant fields
- Add detailed descriptions
- Record technician assignments
- Note any special circumstances

**Review Regularly**:
- Check maintenance history
- Identify patterns
- Adjust schedules based on experience
- Optimize maintenance frequency

### Production Coordination

**Communicate**:
- Notify production team of maintenance
- Plan production around maintenance
- Coordinate maintenance windows
- Minimize production impact

**Optimize Timing**:
- Schedule during low production periods
- Batch maintenance when possible
- Minimize downtime
- Plan efficient maintenance windows

---

## 12. Troubleshooting

### Problem: Schedule Conflict Error

**Error**: "Schedule Conflict Detected"

**Solution**:
1. Check conflict details in error
2. Review existing maintenance for same equipment
3. Adjust dates to avoid overlap
4. Or change equipment/reschedule

### Problem: Cannot Edit Completed Maintenance

**Check**: Is status "Completed"?

**Solution**:
- Completed maintenance cannot be edited
- This is by design to preserve history
- Create new maintenance if needed
- Or contact admin if correction needed

### Problem: Cannot Delete In Progress Maintenance

**Check**: Is status "In Progress"?

**Solution**:
- In Progress maintenance cannot be deleted
- Complete or cancel the maintenance first
- Then you can delete if needed

### Problem: End Date Not Calculating

**Check**:
1. Is Start Date set?
2. Is Duration entered?

**Solution**:
- End Date auto-calculates from Start Date + Duration
- Ensure both are entered
- System calculates automatically

---

## 13. Quick Reference

**Maintenance Types**:
- **Preventive**: Scheduled to prevent problems
- **Corrective**: Fixing existing problems
- **Predictive**: Condition-based maintenance

**Status Values**:
- **Scheduled**: Planned but not started
- **In Progress**: Currently being performed
- **Completed**: Finished
- **Cancelled**: Cancelled

**Auto-Calculations**:
- End Date = Start Date + Duration (hours)
- Actual Start Date: Set when status → "In Progress"
- Actual End Date: Set when status → "Completed"

**Key Rules**:
- Only one maintenance per equipment at a time
- Production is blocked during maintenance
- Completed maintenance cannot be edited/deleted
- Schedule conflicts prevent saving

**What You Can Do**:
- ✅ Schedule maintenance
- ✅ Edit scheduled maintenance
- ✅ Delete scheduled maintenance
- ✅ Track maintenance progress
- ✅ View maintenance history

**Next Steps**:
- Schedule preventive maintenance regularly
- Track all maintenance activities
- Coordinate with production
- Optimize maintenance schedules

---

**Remember**: Proper maintenance prevents breakdowns and keeps production running. Schedule maintenance proactively, track it accurately, and coordinate with production to minimize disruptions. Well-maintained equipment means reliable production!


