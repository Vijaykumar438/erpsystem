# SPC Monitoring - Complete User Guide

## 1. What is SPC Monitoring?

**SPC Monitoring** (Statistical Process Control) shows you real-time quality measurements in a control chart. It helps you see if your production process is stable and within control limits - like a quality dashboard that shows if measurements are on target or drifting.

### Why This Page Matters

**Process Stability**: See if production process is stable and predictable

**Early Warning**: Detect problems before they become defects

**Control Limits**: Know when measurements go outside acceptable ranges

**Trend Analysis**: Identify patterns and trends in quality measurements

**Continuous Improvement**: Use data to improve processes

**Quality Assurance**: Ensure consistent quality output

### Where You Are in the Process

**During Production**: SPC data is collected continuously during production

**Real-Time Monitoring**: View current process status

**Related To**: 
- Quality Inspection: SPC helps predict quality issues
- Production Orders: Measurements linked to production orders
- OEE: Process stability affects OEE

---

## 2. What You'll See on This Page

### 2.1 Summary Statistics

Three summary cards showing overall status:

**In Control** (green, checkmark icon):
- Count of measurements within control limits
- Process is stable
- Green color indicates good status

**Warning** (orange, warning icon):
- Count of measurements in warning zone
- Process is approaching limits
- Orange color indicates attention needed

**Out of Control** (red, X icon):
- Count of measurements outside control limits
- Process is unstable
- Red color indicates urgent action needed

### 2.2 Control Chart

A line chart showing quality measurements over time with:

**Chart Title**: "SPC Control Chart"

**Parameter Selector** (dropdown):
- Select which parameter to view
- Options:
  - Product Weight (grams)
  - Bottle Height (cm)
  - Cap Torque (Nm)
- Chart updates when parameter changes

**Chart Elements**:
- **X-Axis**: Time (HH:mm format)
- **Y-Axis**: Measured Value
- **Green Line**: Measured values over time
- **Red Dashed Line (UCL)**: Upper Control Limit
- **Red Dashed Line (LCL)**: Lower Control Limit
- **Blue Dashed Line (Target)**: Target value

**Data Points**:
- **Green dots**: In control (within limits)
- **Red dots**: Out of control (outside limits)
- **Red dots are larger**: Easier to spot problems

**Control Limits Summary** (below chart):
- **Target**: Target value (blue)
- **UCL**: Upper Control Limit (red)
- **LCL**: Lower Control Limit (red)
- **Data Points**: Number of measurements shown

### 2.3 SPC Data Table

A table showing all SPC measurements with these columns:

**SPC ID**: Unique measurement identifier
- Example: "SPC-001", "SPC-002"
- Helps identify specific measurements

**PO ID**: Production Order ID
- Links to production order
- Shows which production this measurement belongs to

**Parameter**: Parameter name
- Example: "Product Weight (grams)"
- What was measured

**Recorded Value**: Actual measured value
- **Bold text** for visibility
- The actual measurement
- Example: "502.5"

**Target**: Target value
- What the value should be
- Example: "500"

**UCL**: Upper Control Limit
- Maximum acceptable value
- Example: "510"
- Values above this are out of control

**LCL**: Lower Control Limit
- Minimum acceptable value
- Example: "490"
- Values below this are out of control

**Status**: Current status
- **"OK"** (green, checkmark): In control
- **"WARNING"** (orange, warning icon): Warning zone
- **"OUT OF CONTROL"** (red, X icon): Out of control
- **"OUT OF CONTROL"** red tag if outOfControl flag is set
- You can filter by status

**Control Chart Type**: Type of control chart
- Example: "X-Bar", "R Chart"
- Shows "-" if not set

**Time**: When measurement was taken
- Format: "14:30" (HH:mm)
- Time of day

---

## 3. Understanding Control Limits

### What are Control Limits?

**Control Limits** define the acceptable range for measurements.

**UCL (Upper Control Limit)**: Maximum acceptable value
- Values above UCL are out of control
- Red dashed line on chart

**LCL (Lower Control Limit)**: Minimum acceptable value
- Values below LCL are out of control
- Red dashed line on chart

**Target**: Ideal value
- What you want measurements to be
- Blue dashed line on chart
- Usually between UCL and LCL

### How Control Limits Work

**In Control** (between LCL and UCL):
- Measurement is acceptable
- Process is stable
- Green status

**Warning** (approaching limits):
- Close to UCL or LCL
- Process may be drifting
- Orange status
- Investigate cause

**Out of Control** (outside limits):
- Above UCL or below LCL
- Process is unstable
- Red status
- Urgent action needed

### Example

**Product Weight**:
- Target: 500 grams
- UCL: 510 grams
- LCL: 490 grams
- **In Control**: 490-510 grams
- **Out of Control**: < 490 or > 510 grams

---

## 4. How to Read the Control Chart

### Chart Interpretation

**Green Line (Measured Values)**:
- Shows actual measurements over time
- Should stay between UCL and LCL
- Should be close to Target line

**Red Dashed Lines (UCL/LCL)**:
- Boundaries of acceptable range
- Values should not cross these lines
- Crossing = out of control

**Blue Dashed Line (Target)**:
- Ideal value
- Measurements should cluster around this
- Consistent distance from target = good control

**Data Points**:
- **Green dots**: In control (good)
- **Red dots**: Out of control (problem)
- Red dots are larger for visibility

### What to Look For

**Good Control**:
- Green line stays between UCL and LCL
- Green line is close to Target
- Mostly green dots
- Consistent pattern

**Warning Signs**:
- Green line approaching UCL or LCL
- Orange dots appearing
- Trend toward limits
- Increasing variation

**Out of Control**:
- Green line crosses UCL or LCL
- Red dots appear
- Sudden jumps or drops
- Consistent drift

### Patterns to Watch

**Stable Process**:
- Measurements cluster around target
- Small variation
- No trends
- All green dots

**Drifting Process**:
- Gradual trend up or down
- Moving toward limits
- May cross limits soon
- Mix of green and orange/red

**Unstable Process**:
- Large variation
- Frequent crossing of limits
- Many red dots
- No clear pattern

---

## 5. How to Use SPC Monitoring

### Daily Workflow

**Step 1: Check Summary Cards**
- See overall status
- Count of in control vs out of control
- Quick health check

**Step 2: Select Parameter**
- Choose which parameter to monitor
- Focus on critical parameters
- Switch between parameters as needed

**Step 3: Review Control Chart**
- Look at the green line
- Check if it stays within limits
- Look for trends or patterns
- Identify red dots (out of control)

**Step 4: Review Table**
- Check individual measurements
- Filter by status if needed
- Identify which production orders have issues
- Review times of out-of-control measurements

**Step 5: Take Action**
- If out of control: Investigate and fix
- If warning: Monitor closely
- If stable: Continue monitoring

### Parameter Selection

**Available Parameters**:
- **Product Weight (grams)**: Weight of finished product
- **Bottle Height (cm)**: Height of bottles
- **Cap Torque (Nm)**: Torque applied to caps

**How to Select**:
- Use dropdown in chart title
- Chart updates automatically
- Table shows all parameters (filter if needed)

**When to Switch**:
- Monitor different parameters
- Focus on problem areas
- Review all parameters regularly

---

## 6. Understanding Status Values

### Status: OK (In Control)

**What It Means**: Measurement is within control limits

**Visual**: Green checkmark icon, green tag

**Action**: No action needed - process is stable

**Example**: Value = 502, UCL = 510, LCL = 490 → OK (between limits)

### Status: Warning

**What It Means**: Measurement is approaching control limits

**Visual**: Orange warning icon, orange tag

**Action**: Monitor closely - may become out of control

**Example**: Value = 508, UCL = 510, LCL = 490 → Warning (close to UCL)

### Status: Out of Control

**What It Means**: Measurement is outside control limits

**Visual**: Red X icon, red tag, "OUT OF CONTROL" tag

**Action**: Urgent - investigate and fix process

**Example**: Value = 515, UCL = 510, LCL = 490 → Out of Control (above UCL)

---

## 7. Common Situations and What to Do

### Situation 1: Many Out of Control Measurements

**What You See**: High count in "Out of Control" card, many red dots on chart

**What It Means**: Process is unstable

**What to Do**:
1. Review control chart for patterns
2. Check which parameter has issues
3. Identify root causes:
   - Equipment problems?
   - Material issues?
   - Operator errors?
   - Process changes?
4. Take corrective action
5. Monitor improvements

**Why This Matters**: Out of control processes produce defects.

### Situation 2: Gradual Drift Toward Limits

**What You See**: Green line gradually moving toward UCL or LCL

**What It Means**: Process is drifting

**What to Do**:
1. Identify the trend direction
2. Investigate cause:
   - Equipment wear?
   - Material changes?
   - Environmental factors?
3. Adjust process before it goes out of control
4. Prevent problems proactively

**Why This Matters**: Early detection prevents out-of-control situations.

### Situation 3: Sudden Jump in Values

**What You See**: Green line suddenly jumps up or down

**What It Means**: Something changed in the process

**What to Do**:
1. Check when jump occurred
2. Review what changed:
   - New operator?
   - Material change?
   - Equipment adjustment?
   - Process change?
3. Determine if change was intentional
4. Take corrective action if needed

**Why This Matters**: Sudden changes indicate process issues.

### Situation 4: All Measurements In Control

**What You See**: All green dots, high "In Control" count

**What It Means**: Process is stable and well-controlled

**What to Do**:
1. Continue monitoring
2. Maintain current process
3. Document what's working
4. Use as baseline for other parameters

**Why This Matters**: Stable processes produce consistent quality.

### Situation 5: High Variation But Within Limits

**What You See**: Green line has large swings but stays within limits

**What It Means**: Process is in control but has high variation

**What to Do**:
1. Process is acceptable but could be better
2. Investigate sources of variation
3. Reduce variation for better consistency
4. Improve process capability

**Why This Matters**: Lower variation = better quality and less waste.

---

## 8. Best Practices

### Regular Monitoring

**Check Daily**:
- Review SPC charts each day
- Check summary statistics
- Identify issues early

**Monitor All Parameters**:
- Don't focus on just one
- Review all parameters regularly
- Identify which need attention

**Track Trends**:
- Look for patterns over time
- Identify recurring issues
- Track improvements

### Taking Action

**Respond Quickly**:
- Act on out-of-control measurements immediately
- Don't wait for multiple occurrences
- Prevent defects

**Investigate Root Causes**:
- Don't just fix symptoms
- Find why process went out of control
- Address root causes

**Document Actions**:
- Record what you did
- Track if actions were effective
- Learn from experience

### Process Improvement

**Use Data for Improvement**:
- Identify problem areas
- Focus improvement efforts
- Measure improvements

**Set Targets**:
- Use control limits as targets
- Aim for stable processes
- Reduce variation

**Continuous Monitoring**:
- SPC is ongoing
- Don't stop monitoring
- Maintain vigilance

---

## 9. Troubleshooting

### Problem: No Data in Chart

**Check**:
1. Are SPC measurements being collected?
2. Is parameter selected correctly?
3. Are there measurements for selected parameter?

**Solution**:
- Ensure SPC data collection is working
- Check if measurements exist for parameter
- Select different parameter if needed

### Problem: Control Limits Seem Wrong

**Check**:
1. Are limits set correctly for this parameter?
2. Are limits appropriate for your process?

**Solution**:
- Review control limit settings
- Adjust if needed (may require system configuration)
- Consult quality engineer if unsure

### Problem: Too Many Out of Control Measurements

**Check**:
1. Is process actually unstable?
2. Are control limits too tight?
3. Is measurement equipment working?

**Solution**:
- Investigate process issues
- Review control limit settings
- Check measurement equipment
- Take corrective action

---

## 10. Quick Reference

**Control Limits**:
- **UCL**: Upper Control Limit (maximum)
- **LCL**: Lower Control Limit (minimum)
- **Target**: Ideal value

**Status Values**:
- **OK**: In control (green)
- **Warning**: Approaching limits (orange)
- **Out of Control**: Outside limits (red)

**Chart Elements**:
- **Green Line**: Measured values
- **Red Dashed Lines**: UCL and LCL
- **Blue Dashed Line**: Target
- **Green Dots**: In control
- **Red Dots**: Out of control

**What to Look For**:
- Stable process: Green line between limits, close to target
- Warning: Approaching limits
- Out of control: Crossing limits

**What You Can Do**:
- ✅ View control charts
- ✅ Monitor process stability
- ✅ Identify out-of-control situations
- ✅ Track trends over time
- ✅ Filter by status

**Next Steps**:
- Monitor SPC charts regularly
- Respond to out-of-control situations
- Use data for process improvement
- Maintain stable processes

---

**Remember**: SPC Monitoring helps you maintain process stability and catch problems early. Monitor regularly, respond quickly to out-of-control situations, and use the data to continuously improve your processes. Stable processes produce consistent quality!


