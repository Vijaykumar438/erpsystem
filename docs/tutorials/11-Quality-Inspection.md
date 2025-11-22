# Quality Inspection - Complete User Guide

## 1. What is Quality Inspection?

**Quality Inspection** is where you record quality checks on produced items. After production, you inspect the output to ensure it meets quality standards - checking for defects, measuring pass rates, and deciding whether to accept or reject batches.

### Why This Page Matters

**Quality Control**: Ensure products meet standards before shipping

**Defect Tracking**: Record and categorize defects to identify problems

**Pass Rate Monitoring**: Track quality performance over time

**Batch Decisions**: Accept or reject batches based on inspection results

**Continuous Improvement**: Use inspection data to improve production processes

**Compliance**: Maintain quality records for regulatory requirements

### Where You Are in the Process

**After Production**: Inspections happen after items are produced

**Before Shipping**: Quality inspection determines if products can be shipped

**Related To**: 
- Production Orders: Inspect items from production orders
- Traceability: Can track specific bottle IDs
- Shipping: Only approved items can be shipped

---

## 2. What You'll See on This Page

### 2.1 Top Section

**"Quality Inspection" Title**: Shows you're on the right page

**"New Inspection" Button** (green button with + icon): Click to create a new quality inspection

### 2.2 Summary Cards

Four summary cards showing overall quality metrics:

**Total Inspections** (blue, checkmark icon):
- Count of all inspections performed
- Total number of inspection records

**Average Pass Rate** (green/orange):
- Average pass rate across all inspections
- Format: "95.50%"
- **Green** if ≥ 90%
- **Orange** if < 90%
- Key quality metric

**Total Passed** (green):
- Sum of all passed quantities
- Total units that passed inspection
- Green color indicates good quality

**Total Failed** (red):
- Sum of all failed quantities
- Total units that failed inspection
- Red color indicates quality issues

### 2.3 Inspections Table

A table showing all quality inspections with these columns:

**QC ID**: Unique inspection identifier
- Example: "QC-001", "QC-002"
- Always visible on the left
- Helps identify specific inspections

**PO ID**: Production Order ID
- Links to production order
- Shows which production was inspected
- Example: "PO-001"

**Inspector**: Name of person who performed inspection
- Shows inspector name
- Tracks responsibility

**Inspected**: Total quantity inspected
- Number of units checked
- You can sort by this
- Example: "100"

**Passed**: Quantity that passed
- **Green, bold text**
- Number of good units
- Example: "95"

**Failed**: Quantity that failed
- **Red, bold text**
- Number of defective units
- Example: "5"

**Pass Rate**: Percentage that passed
- Format: "95.00% Excellent"
- **Color-coded tags**:
  - **Green "Excellent"** (≥ 95%): Very good quality
  - **Green "Good"** (≥ 90%): Good quality
  - **Orange "Warning"** (≥ 85%): Below target, needs attention
  - **Red "Critical"** (< 85%): Poor quality, urgent action needed
- You can sort by pass rate

**Date**: Inspection date and time
- Format: "Jan 15, 2024 14:30"
- You can sort by date

**Disposition**: Final decision
- **"ACCEPT"** (green): Batch accepted
- **"CONDITIONAL ACCEPT"** (orange): Accepted with conditions
- **"REJECT"** (red): Batch rejected

---

## 3. Understanding Pass Rate

### What is Pass Rate?

**Pass Rate** = (Passed Quantity / Inspected Quantity) × 100

**Example**:
- Inspected: 100 units
- Passed: 95 units
- Failed: 5 units
- Pass Rate = (95 / 100) × 100 = 95%

### Pass Rate Thresholds

**Excellent** (≥ 95%, green):
- Very high quality
- Minimal defects
- Target performance

**Good** (≥ 90%, green):
- Good quality
- Acceptable defect rate
- Meets standards

**Warning** (≥ 85%, orange):
- Below target
- Higher defect rate
- Needs investigation

**Critical** (< 85%, red):
- Poor quality
- High defect rate
- Urgent action needed
- System warns before saving

### Why Pass Rate Matters

**Quality Standard**: Measures if production meets quality targets

**Process Improvement**: Low pass rates indicate production issues

**Customer Satisfaction**: High pass rates mean better products

**Cost Control**: High failure rates increase costs

---

## 4. How to Create a Quality Inspection

### When to Create Inspections

**Create Inspections When**:
- Production order is completed
- Items are ready for quality check
- Need to verify product quality
- Before shipping products

### Step-by-Step Process

**Step 1: Click "New Inspection" Button**
- Form opens in popup window
- Default values pre-filled:
  - Inspection Date: Today
  - Inspector: Your name (if logged in)
  - Disposition: Accept
  - All defect counts: 0

**Step 2: Select Production Order**

**Production Order** (required):
- Select which production order was inspected
- Format: "PO-001 - PROD-A (100 units produced)"
- Shows production order ID, product code, and produced quantity
- **Auto-fills**: Inspected Qty = Produced Qty (you can change)
- Only shows orders with status: completed, quality_check, or in_progress

**Step 3: Enter Bottle ID (Optional)**

**Bottle ID** (optional):
- For bottle-level inspection tracking
- Tooltip: "For bottle-level inspection tracking"
- Enter or select from dropdown
- Links to traceability system
- Use for specific bottle tracking

**Step 4: Set Inspection Details**

**Inspection Date & Time** (required):
- When inspection was performed
- Default: Current date/time
- Shows date and time picker
- Can set to past or future date

**Inspector Name** (required):
- Who performed the inspection
- Default: Your name (if logged in)
- Enter inspector name
- Tracks responsibility

**Step 5: Enter Inspection Results**

**Inspected Qty** (required):
- How many units were inspected
- Minimum: 1
- **Auto-filled** from production order produced quantity
- You can change if inspecting different quantity
- Example: "100"

**Passed Qty** (required):
- How many units passed inspection
- Minimum: 0
- Maximum: Inspected Qty (cannot exceed)
- **Auto-calculates**: Failed = Inspected - Passed
- Example: "95"

**Failed Qty** (auto-calculated, read-only):
- **Auto-calculated**: Inspected Qty - Passed Qty
- **Bold text** for visibility
- Cannot be edited directly
- Example: If Inspected = 100, Passed = 95, then Failed = 5

**Pass Rate %** (auto-calculated, read-only):
- **Auto-calculated**: (Passed / Inspected) × 100
- **Color-coded**:
  - Green if ≥ 85%
  - Red if < 85%
- **Bold text** for visibility
- Example: "95.00%"

**Step 6: Classify Defects (If Failed > 0)**

**Defect Classification Section** appears only if Failed > 0

**Requirement**: Total defects must equal Failed Quantity

**Defect Types**:
- **Visual Defects**: Appearance issues (scratches, discoloration, etc.)
  - Quantity: Number of units with visual defects
  - Description: Describe the visual defects
  - Maximum: Cannot exceed Failed Qty
- **Dimension Issues**: Size/shape problems
  - Quantity: Number of units with dimension issues
  - Maximum: Cannot exceed Failed Qty
- **Weight Deviation**: Weight out of specification
  - Quantity: Number of units with weight issues
  - Maximum: Cannot exceed Failed Qty
- **Cap Defects**: Cap-related problems
  - Quantity: Number of units with cap defects
  - Cap Tightness: Pass/Fail/Marginal
  - Maximum: Cannot exceed Failed Qty
- **Label Issues**: Label problems
  - Quantity: Number of units with label issues
  - Maximum: Cannot exceed Failed Qty
- **Other Defects**: Other problems not covered above
  - Quantity: Number of units with other defects
  - Description: Specify other defects (appears if Other Defects > 0)
  - Maximum: Cannot exceed Failed Qty

**Validation**: 
- System checks: Sum of all defect quantities = Failed Qty
- If mismatch: Shows error with details
- Must fix before saving

**Additional Quality Checks**:
- **Ball Count**: Number of balls (if applicable)
- **Ball Color Match**: Checkbox - do colors match?
- **Leak Test**: Pass/Fail result

**Step 7: Add Remarks**

**Remarks** (optional):
- Inspection observations
- Notes about quality
- Any additional information
- Example: "Minor visual defects on 3 units, otherwise good quality"

**Step 8: Set Inspection Result and Disposition**

**Inspection Result** (optional):
- **Pass**: Inspection passed
- **Fail**: Inspection failed
- **Conditional**: Passed with conditions

**Disposition** (required):
- **Accept Batch**: Accept the entire batch
- **Conditional Accept**: Accept with conditions
- **Reject Batch**: Reject the entire batch

**Rejection Reason** (if rejected):
- Required if disposition is "Reject"
- Explain why batch was rejected
- Example: "High defect rate, visual defects exceed tolerance"

**Step 9: Approve for Shipping**

**Approved for Shipping** (checkbox):
- Check if batch is approved for shipping
- Only checked items can be shipped
- Leave unchecked if not ready

**Step 10: Save Inspection**

**Click "Save Inspection"**:
- System validates:
  - Defect breakdown matches Failed Qty
  - Pass rate validation (warns if < 85%)
- If pass rate < 85%: System asks for confirmation
- Inspection is saved
- Success message shown
- Appears in table
- Summary cards update

---

## 5. Understanding Defect Classification

### Why Classify Defects?

**Root Cause Analysis**: Identify what types of defects are most common

**Process Improvement**: Focus improvement efforts on problem areas

**Quality Trends**: Track which defect types increase/decrease

**Compliance**: Detailed defect records for regulatory requirements

### Defect Types Explained

**Visual Defects**:
- Appearance problems
- Examples: Scratches, discoloration, surface defects, cosmetic issues
- Record quantity and description

**Dimension Issues**:
- Size or shape problems
- Examples: Too large, too small, wrong shape, out of tolerance
- Record quantity

**Weight Deviation**:
- Weight out of specification
- Examples: Too heavy, too light, weight variation
- Record quantity

**Cap Defects**:
- Cap-related problems
- Examples: Cap not sealing, cap damage, cap misalignment
- Record quantity
- **Cap Tightness**: Test result (Pass/Fail/Marginal)

**Label Issues**:
- Label problems
- Examples: Missing label, wrong label, label damage, misaligned label
- Record quantity

**Other Defects**:
- Other problems not covered above
- Examples: Leakage, contamination, structural issues
- Record quantity and description

### Defect Breakdown Validation

**Requirement**: Sum of all defect quantities = Failed Quantity

**Example**:
- Failed Qty = 5
- Visual Defects = 2
- Dimension Issues = 1
- Cap Defects = 1
- Label Issues = 1
- Other Defects = 0
- Total = 2 + 1 + 1 + 1 + 0 = 5 ✓ (matches)

**If Mismatch**:
- System shows error notification
- Displays:
  - Failed Quantity
  - Total Defects
  - Difference (over/under)
  - Breakdown of each defect type
- Must fix before saving

---

## 6. Common Situations and What to Do

### Situation 1: Low Pass Rate Warning

**What You See**: System asks "Pass rate is X% which is below acceptable threshold of 85%. Do you want to continue?"

**What It Means**: Quality is below target

**What to Do**:
1. Review inspection results
2. Check defect breakdown
3. Investigate root causes
4. Options:
   - **Continue**: Save inspection (if acceptable for this case)
   - **Cancel**: Review and correct data
   - **Investigate**: Check production process

**Why This Matters**: Low pass rates indicate production quality issues that need attention.

### Situation 2: Defect Breakdown Mismatch

**What You See**: Error: "Defect breakdown does not match Failed Quantity"

**What It Means**: Sum of defect quantities doesn't equal Failed Qty

**What to Do**:
1. Check error details:
   - Failed Quantity
   - Total Defects
   - Difference
2. Adjust defect quantities:
   - If over: Reduce defect counts
   - If under: Increase defect counts
3. Ensure total equals Failed Qty
4. Save again

**Example**:
- Failed = 5
- Total Defects = 7 (over by 2)
- Reduce any defect type by 2
- Or check if Failed should be 7

**Why This Matters**: Accurate defect classification is critical for quality analysis.

### Situation 3: All Items Passed

**What You See**: Failed Qty = 0, no Defect Classification section

**What It Means**: Perfect quality - no defects

**What to Do**:
1. Enter Passed Qty = Inspected Qty
2. Failed Qty will be 0
3. Defect Classification section won't appear
4. Set Disposition to "Accept"
5. Check "Approved for Shipping"
6. Save inspection

**Why This Matters**: Perfect quality is the goal - record it for tracking.

### Situation 4: High Defect Rate in One Category

**What You See**: One defect type has high count (e.g., Visual Defects = 8 out of 10 failed)

**What It Means**: Specific problem area

**What to Do**:
1. Record accurately in Defect Classification
2. Add description if available
3. Investigate root cause:
   - Check production process
   - Review equipment
   - Check materials
4. Take corrective action
5. Monitor in future inspections

**Why This Matters**: Identifying specific problem areas helps focus improvement efforts.

### Situation 5: Conditional Acceptance

**What You See**: Pass rate is borderline (e.g., 86%)

**What It Means**: Quality is acceptable but not ideal

**What to Do**:
1. Set Disposition to "Conditional Accept"
2. Add remarks explaining conditions
3. May need additional checks
4. Monitor closely

**Why This Matters**: Conditional acceptance allows flexibility while maintaining quality standards.

---

## 7. What Happens After Creating Inspection

### Immediate Results

**Inspection is Saved**:
- Appears in inspections table
- Summary cards update:
  - Total Inspections increases
  - Average Pass Rate recalculates
  - Total Passed/Failed updates

**Quality Metrics Updated**:
- Pass rate calculated
- Defect breakdown recorded
- Disposition recorded

### Next Steps

**If Approved for Shipping**:
- Items can be shipped
- Proceed to Shipping Schedule

**If Rejected**:
- Batch cannot be shipped
- Investigate root causes
- Take corrective action
- May need to rework or scrap

**Quality Analysis**:
- Review pass rates over time
- Identify defect trends
- Focus improvement efforts
- Use data for process improvement

---

## 8. Best Practices

### When Performing Inspections

**Be Accurate**:
- Count inspected, passed, failed accurately
- Don't estimate - count actual units
- Record defects precisely

**Classify Defects Properly**:
- Use correct defect categories
- Ensure breakdown matches failed quantity
- Add descriptions for clarity

**Record Complete Information**:
- Fill in all relevant fields
- Add remarks for context
- Note any special circumstances

### Quality Monitoring

**Track Pass Rates**:
- Monitor average pass rate
- Identify trends
- Set quality targets

**Analyze Defect Patterns**:
- Review which defect types are most common
- Focus improvement on problem areas
- Track if defects decrease over time

**Take Action on Low Quality**:
- Investigate low pass rates
- Identify root causes
- Implement corrective actions
- Monitor improvements

### Data Accuracy

**Validate Before Saving**:
- Check defect breakdown matches failed qty
- Verify pass rate calculation
- Review all entries

**Regular Reviews**:
- Review inspection data regularly
- Identify quality trends
- Adjust processes based on data

---

## 9. Troubleshooting

### Problem: Defect Breakdown Doesn't Match Failed Qty

**Error**: "Defect breakdown does not match Failed Quantity"

**Solution**:
1. Check Failed Qty (auto-calculated)
2. Sum all defect quantities
3. Adjust defect counts until total equals Failed Qty
4. Save again

### Problem: Pass Rate Calculation Seems Wrong

**Check**:
1. Inspected Qty is correct
2. Passed Qty is correct
3. Failed Qty = Inspected - Passed (auto-calculated)
4. Pass Rate = (Passed / Inspected) × 100

**Solution**:
- Verify Inspected and Passed quantities
- System calculates correctly - check your inputs

### Problem: Cannot Select Production Order

**Check**:
1. Are there production orders with status: completed, quality_check, or in_progress?
2. Have production orders been created?

**Solution**:
- Create production orders first
- Ensure production orders have appropriate status
- Refresh page if needed

### Problem: Low Pass Rate But Need to Save

**Warning**: "Pass rate is below 85%"

**Solution**:
1. Review if this is acceptable for this case
2. If yes: Click "OK" to continue
3. If no: Review and correct inspection data
4. Investigate why pass rate is low

---

## 10. Quick Reference

**Pass Rate Thresholds**:
- ≥ 95%: Excellent (green)
- ≥ 90%: Good (green)
- ≥ 85%: Warning (orange)
- < 85%: Critical (red, system warns)

**Auto-Calculations**:
- Failed Qty = Inspected Qty - Passed Qty
- Pass Rate = (Passed / Inspected) × 100

**Defect Types**:
- Visual Defects
- Dimension Issues
- Weight Deviation
- Cap Defects (with Cap Tightness)
- Label Issues
- Other Defects

**Disposition Options**:
- Accept Batch
- Conditional Accept
- Reject Batch

**Key Rules**:
- Defect breakdown must equal Failed Qty
- Pass rate < 85% triggers warning
- Only approved items can be shipped

**What You Can Do**:
- ✅ Create quality inspections
- ✅ Track pass rates
- ✅ Classify defects
- ✅ Accept/reject batches
- ✅ Approve for shipping

**Next Steps**:
- Perform inspections after production
- Monitor quality metrics
- Use data for improvement
- Approve quality items for shipping

---

**Remember**: Quality inspection ensures products meet standards before reaching customers. Record inspections accurately, classify defects properly, and use the data to continuously improve quality. High pass rates and low defect rates are the goals!


