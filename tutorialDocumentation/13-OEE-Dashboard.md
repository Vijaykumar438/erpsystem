# OEE Dashboard - Complete User Guide

## 1. What is OEE Dashboard?

**OEE Dashboard** (Overall Equipment Effectiveness) shows you how efficiently your production equipment is running. OEE combines three factors - Availability, Performance, and Quality - into one number that tells you how well you're using your equipment.

### Why This Page Matters

**Efficiency Measurement**: See how efficiently equipment is being used

**Performance Tracking**: Monitor production performance over time

**Bottleneck Identification**: Find what's limiting your production

**Continuous Improvement**: Use data to improve efficiency

**Resource Optimization**: Maximize use of equipment and resources

**Benchmarking**: Compare performance to industry standards

### Where You Are in the Process

**Real-Time Monitoring**: OEE is calculated continuously during production

**After Production**: OEE data is available after production orders complete

**Related To**: 
- Production Orders: OEE calculated for each production order
- Operations: Operations data feeds into OEE calculations
- Quality Inspection: Quality data affects OEE quality component

---

## 2. Understanding OEE

### What is OEE?

**OEE** = Availability × Performance × Quality

**Range**: 0% to 100%

**Meaning**: Percentage of perfect production time

**Example**:
- Availability = 90%
- Performance = 85%
- Quality = 95%
- OEE = 90% × 85% × 95% = 72.7%

### OEE Components

**Availability** (How often equipment runs):
- Formula: (Operating Time / Planned Production Time) × 100
- Measures: Equipment uptime vs planned time
- Affected by: Downtime, breakdowns, setup time

**Performance** (How fast equipment runs):
- Formula: (Ideal Cycle Time / Actual Cycle Time) × 100
- Measures: Actual speed vs ideal speed
- Affected by: Slow cycles, minor stoppages, speed losses

**Quality** (How good the output is):
- Formula: (Good Units / Total Units) × 100
- Measures: Percentage of good quality output
- Affected by: Defects, rejects, rework

### OEE Ratings

**World Class** (≥ 85%, green):
- Excellent performance
- Industry best practice
- Target for world-class manufacturing

**Good** (≥ 70%, light green):
- Good performance
- Above average
- Acceptable for most operations

**Fair** (≥ 60%, orange):
- Average performance
- Room for improvement
- Below target

**Poor** (< 60%, red):
- Poor performance
- Significant issues
- Urgent improvement needed

---

## 3. What You'll See on This Page

### 3.1 Top Section

**"OEE Dashboard" Title**: Shows you're on the right page

**Filters**:
- **Shift Filter**: Filter by shift (All Shifts, Shift 1, Shift 2, etc.)
- **Line Filter**: Filter by production line (All Lines, Line 1, Line 2, Line 3)

### 3.2 Current OEE Score (Live)

**Large Circular Display**:
- Shows current OEE percentage
- **Color-coded border** based on rating:
  - Green: World Class (≥ 85%)
  - Light green: Good (≥ 70%)
  - Orange: Fair (≥ 60%)
  - Red: Poor (< 60%)
- Large number for visibility
- Rating tag below (World Class, Good, Fair, Poor)

**Three Component Cards**:

**Availability Card** (clock icon):
- **Percentage**: Availability %
- **Progress Bar**: Visual indicator
- **Color**: Green if ≥ 90%, Orange if < 90%
- **Details**: Operating Time / Planned Production Time (minutes)
- Example: "450/500 min"

**Performance Card** (lightning icon):
- **Percentage**: Performance %
- **Progress Bar**: Visual indicator
- **Color**: Green if ≥ 90%, Orange if < 90%
- **Details**: Ideal Cycle Time / Actual Cycle Time (seconds)
- Example: "30s / 35.3s cycle time"

**Quality Card** (shield icon):
- **Percentage**: Quality %
- **Progress Bar**: Visual indicator
- **Color**: Green if ≥ 95%, Orange if < 95%
- **Details**: Good Units / Total Units
- Example: "950/1000 good units"

**OEE Formula Display**:
- Shows: "OEE = Availability × Performance × Quality"
- Shows actual calculation with current values
- Example: "72.7% = 90.0% × 85.0% × 95.0%"

### 3.3 Downtime Analysis

**Title**: "Downtime Analysis"

**Downtime Breakdown**:
- List of downtime reasons with:
  - Reason name (e.g., "Setup/Changeover")
  - Minutes and percentage
  - Progress bar showing percentage
- Common reasons:
  - Setup/Changeover
  - Minor Stoppage
  - Material Shortage
  - Maintenance

**Note**: Downtime breakdown is estimated. For accurate breakdown, downtime reasons need to be tracked in operations.

### 3.4 OEE Trend Chart

**Title**: "OEE Trend (Last 7 Days)"

**Line Chart** showing:
- **X-Axis**: Date (last 7 days)
- **Y-Axis**: Percentage (0-100%)
- **Blue Line**: Availability %
- **Orange Line**: Performance %
- **Green Line**: Quality %
- Shows trends over time

**Average OEE**: Shows average OEE for 7 days below chart

### 3.5 Production Orders OEE Summary

**Title**: "Production Orders OEE Summary"

**Table** showing production orders with OEE data:

**PO ID**: Production Order ID

**Product**: Product name (from product code)

**Planned**: Planned quantity

**Produced**: Produced quantity

**OEE**: OEE percentage
- **Color-coded tag** based on rating
- Green: World Class
- Light green: Good
- Orange: Fair
- Red: Poor

**A%**: Availability percentage

**P%**: Performance percentage

**Q%**: Quality percentage

**Shift ID**: Shift identifier (if available)

---

## 4. How to Use OEE Dashboard

### Daily Workflow

**Step 1: Check Current OEE**
- Look at large circular display
- See current OEE score and rating
- Quick health check

**Step 2: Review Components**
- Check Availability, Performance, Quality
- Identify which component is lowest
- Focus improvement on weakest area

**Step 3: Review Downtime**
- Check downtime breakdown
- Identify main downtime causes
- Plan to reduce downtime

**Step 4: Check Trends**
- Review trend chart
- See if OEE is improving or declining
- Identify patterns

**Step 5: Review Production Orders**
- Check OEE for each production order
- Identify orders with low OEE
- Investigate causes

### Filtering

**Filter by Shift**:
- Select shift from dropdown
- View OEE for specific shift
- Compare shifts

**Filter by Line**:
- Select production line
- View OEE for specific line
- Compare lines

**Use Filters To**:
- Focus on specific areas
- Compare performance
- Identify problem areas

---

## 5. Understanding OEE Components in Detail

### Availability

**What It Measures**: How often equipment is running

**Formula**: (Operating Time / Planned Production Time) × 100

**Example**:
- Planned Time: 500 minutes
- Operating Time: 450 minutes
- Availability = (450 / 500) × 100 = 90%

**What Affects Availability**:
- Equipment breakdowns
- Setup/changeover time
- Material shortages
- Maintenance
- Unplanned downtime

**How to Improve**:
- Reduce setup time
- Prevent breakdowns
- Ensure material availability
- Schedule maintenance efficiently

### Performance

**What It Measures**: How fast equipment runs compared to ideal

**Formula**: (Ideal Cycle Time / Actual Cycle Time) × 100

**Example**:
- Ideal Cycle Time: 30 seconds
- Actual Cycle Time: 35.3 seconds
- Performance = (30 / 35.3) × 100 = 85%

**What Affects Performance**:
- Slow cycles
- Minor stoppages
- Speed losses
- Operator efficiency
- Equipment wear

**How to Improve**:
- Reduce cycle times
- Eliminate minor stoppages
- Optimize speed
- Train operators
- Maintain equipment

### Quality

**What It Measures**: Percentage of good quality output

**Formula**: (Good Units / Total Units) × 100

**Example**:
- Total Units: 1,000
- Good Units: 950
- Quality = (950 / 1,000) × 100 = 95%

**What Affects Quality**:
- Defects
- Rejects
- Rework
- Process issues
- Material quality

**How to Improve**:
- Reduce defects
- Improve process control
- Better materials
- Operator training
- Quality checks

---

## 6. Common Situations and What to Do

### Situation 1: Low OEE Score

**What You See**: OEE below 60% (Poor rating, red)

**What It Means**: Equipment efficiency is low

**What to Do**:
1. Check which component is lowest:
   - Low Availability? Focus on reducing downtime
   - Low Performance? Focus on speed improvements
   - Low Quality? Focus on reducing defects
2. Review downtime breakdown
3. Check trend chart for patterns
4. Investigate root causes
5. Take corrective action

**Why This Matters**: Low OEE means equipment is not being used efficiently.

### Situation 2: Low Availability

**What You See**: Availability < 90%, orange color

**What It Means**: Too much downtime

**What to Do**:
1. Review downtime breakdown
2. Identify main downtime causes:
   - Setup/Changeover? Reduce setup time
   - Material Shortage? Improve material planning
   - Maintenance? Schedule better
   - Minor Stoppage? Investigate causes
3. Focus on reducing largest downtime category
4. Track improvements

**Why This Matters**: Low availability means equipment is not running enough.

### Situation 3: Low Performance

**What You See**: Performance < 90%, orange color

**What It Means**: Equipment running slower than ideal

**What to Do**:
1. Check actual vs ideal cycle time
2. Investigate why cycles are slow:
   - Equipment issues?
   - Operator efficiency?
   - Process problems?
   - Material issues?
3. Optimize cycle times
4. Eliminate minor stoppages
5. Train operators

**Why This Matters**: Low performance means equipment is not running fast enough.

### Situation 4: Low Quality

**What You See**: Quality < 95%, orange color

**What It Means**: Too many defects

**What to Do**:
1. Check good units vs total units
2. Review quality inspection data
3. Identify defect types
4. Investigate root causes:
   - Process issues?
   - Material problems?
   - Equipment problems?
   - Operator errors?
5. Take corrective action
6. Improve quality processes

**Why This Matters**: Low quality means too much waste and rework.

### Situation 5: Declining Trend

**What You See**: OEE trend chart showing downward trend

**What It Means**: Performance is getting worse

**What to Do**:
1. Check which component is declining
2. Review recent changes:
   - New operators?
   - Equipment changes?
   - Process changes?
   - Material changes?
3. Investigate causes
4. Take corrective action
5. Monitor improvements

**Why This Matters**: Declining trends indicate problems that need attention.

---

## 7. Best Practices

### Regular Monitoring

**Check Daily**:
- Review OEE dashboard each day
- Track trends
- Identify issues early

**Set Targets**:
- Aim for World Class (≥ 85%)
- Set component targets:
  - Availability ≥ 90%
  - Performance ≥ 90%
  - Quality ≥ 95%

**Track Improvements**:
- Monitor if actions improve OEE
- Measure before and after
- Document what works

### Focus on Weakest Component

**Identify Weakest**:
- Check which component (A, P, Q) is lowest
- Focus improvement efforts there
- Biggest impact on OEE

**Improve Systematically**:
- Don't try to improve everything at once
- Focus on one component
- Measure improvements
- Move to next component

### Use Data for Decisions

**Analyze Trends**:
- Review trend charts
- Identify patterns
- Predict problems

**Compare**:
- Compare shifts
- Compare lines
- Compare time periods
- Learn from best performers

**Take Action**:
- Don't just monitor - act
- Investigate low OEE
- Implement improvements
- Track results

---

## 8. Troubleshooting

### Problem: OEE Seems Too Low

**Check**:
1. Are all components calculated correctly?
2. Are planned times realistic?
3. Are ideal cycle times accurate?

**Solution**:
- Review OEE calculation components
- Verify data accuracy
- Adjust targets if unrealistic
- Focus on improving actual performance

### Problem: Availability Always Low

**Check**:
1. Is planned time too high?
2. Are there too many breakdowns?
3. Is setup time too long?

**Solution**:
- Review planned production time
- Reduce downtime causes
- Optimize setup/changeover
- Improve maintenance

### Problem: Performance Always Low

**Check**:
1. Is ideal cycle time realistic?
2. Are cycles actually slow?
3. Are there many minor stoppages?

**Solution**:
- Verify ideal cycle time is achievable
- Investigate slow cycles
- Eliminate minor stoppages
- Optimize speed

### Problem: Quality Always Low

**Check**:
1. Are quality standards too high?
2. Are there actual quality issues?
3. Is quality data accurate?

**Solution**:
- Review quality standards
- Investigate actual quality issues
- Verify quality data accuracy
- Improve quality processes

---

## 9. Quick Reference

**OEE Formula**:
- OEE = Availability × Performance × Quality

**OEE Ratings**:
- ≥ 85%: World Class (green)
- ≥ 70%: Good (light green)
- ≥ 60%: Fair (orange)
- < 60%: Poor (red)

**Component Targets**:
- Availability: ≥ 90%
- Performance: ≥ 90%
- Quality: ≥ 95%

**Availability Formula**:
- (Operating Time / Planned Production Time) × 100

**Performance Formula**:
- (Ideal Cycle Time / Actual Cycle Time) × 100

**Quality Formula**:
- (Good Units / Total Units) × 100

**What You Can Do**:
- ✅ View current OEE score
- ✅ Monitor OEE components
- ✅ Review downtime breakdown
- ✅ Track OEE trends
- ✅ Filter by shift/line
- ✅ Compare production orders

**Next Steps**:
- Monitor OEE regularly
- Focus on weakest component
- Take action on low OEE
- Track improvements
- Aim for World Class performance

---

**Remember**: OEE is a key performance indicator for manufacturing efficiency. Monitor it regularly, understand the components, focus on the weakest area, and continuously improve. World Class OEE (≥ 85%) is the goal - it means you're using equipment efficiently and producing quality output!


