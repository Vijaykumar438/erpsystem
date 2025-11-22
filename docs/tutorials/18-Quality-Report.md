# Quality Report - Complete User Guide

## 1. What is Quality Report?

**Quality Report** provides a comprehensive view of quality performance with metrics, charts, and trends. This page shows you pass rates, defect distributions, quality trends over time, and helps you identify quality issues and track improvements.

### Why This Page Matters

**Quality Tracking**: Monitor quality performance over time

**Defect Analysis**: Understand what types of defects are most common

**Trend Analysis**: Identify quality trends and patterns

**Decision Making**: Use data to improve quality processes

**Performance Monitoring**: Track if quality is improving or declining

**Reporting**: Generate quality reports for management

### Where You Are in the Process

**After Quality Inspections**: Reports are generated from inspection data

**Analysis**: Use reports to analyze quality performance

**Related To**: 
- Quality Inspection: Data comes from inspections
- SPC Monitoring: Process control affects quality
- OEE: Quality component affects OEE

---

## 2. What You'll See on This Page

### 2.1 Top Section

**"Quality Report" Title**: Shows you're on the right page

### 2.2 Summary Metrics

Four summary cards showing quality metrics:

**Total Inspections** (blue, checkmark icon):
- Count of all quality inspections
- Total number of inspections performed

**Average Pass Rate** (green/orange):
- Average pass rate across all inspections
- Format: "95.5%"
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

### 2.3 Charts Section

**Pass Rate Trend** (Line Chart):
- **Title**: "Pass Rate Trend"
- **QC Point Selector** (dropdown, multiple select):
  - Select specific QC points to view
  - Format: "QC-001 - Jan 15"
  - Shows most recent inspections first
  - Can select multiple or all
  - Default: Top 10 most recent
- **X-Axis**: Inspection ID and date
- **Y-Axis**: Pass Rate (0-100%)
- **Gray Dashed Line**: Target (95%)
- **Green Line**: Actual Pass Rate
- Shows pass rate trend over time
- Helps identify quality trends

**Defect Distribution** (Pie Chart):
- **Title**: "Defect Distribution"
- Shows breakdown of defect types
- **Colors**: Red, Orange, Light Orange, Blue, Green, Gray
- **Labels**: Percentage for each type
- **Legend Below Chart**:
  - Color dot
  - Defect type name
  - Count (number of defects)
- Defect types shown:
  - Visual Defects
  - Dimension Issues
  - Weight Deviation
  - Cap Defects
  - Label Issues
  - Other
- Only shows defect types that have values
- Helps identify most common defect types

**Product-wise Quality Analysis** (Bar Chart):
- **Title**: "Product-wise Quality Analysis"
- **X-Axis**: Inspection ID and date (top 6)
- **Y-Axis**: Pass Rate (0-100%)
- **Green Bars**: Pass Rate percentage
- Shows pass rate for recent inspections
- Helps compare quality across inspections

---

## 3. Understanding Quality Metrics

### Average Pass Rate

**What It Is**: Average of all inspection pass rates

**Formula**: Sum of all pass rates / Number of inspections

**Example**:
- Inspection 1: 95%
- Inspection 2: 90%
- Inspection 3: 98%
- Average = (95 + 90 + 98) / 3 = 94.3%

**Target**: ≥ 90% (green), < 90% (orange)

### Total Passed vs Total Failed

**Total Passed**: Sum of all units that passed inspection
- Good quality output
- Can be shipped

**Total Failed**: Sum of all units that failed inspection
- Defective output
- Cannot be shipped
- Needs rework or scrap

**Relationship**: Total Inspected = Total Passed + Total Failed

---

## 4. Understanding Defect Distribution

### What It Shows

**Defect Distribution** shows which types of defects are most common

**Defect Types**:
- **Visual Defects**: Appearance problems
- **Dimension Issues**: Size/shape problems
- **Weight Deviation**: Weight out of specification
- **Cap Defects**: Cap-related problems
- **Label Issues**: Label problems
- **Other**: Other defects

### How to Read

**Pie Chart**:
- Each slice = one defect type
- Size = number of defects
- Label = percentage
- Larger slice = more common defect type

**Legend**:
- Color dot matches chart
- Defect type name
- Count (actual number)

### What to Look For

**Largest Slice**: Most common defect type
- Focus improvement efforts here
- Address root causes

**High Percentage**: Defect type with high percentage
- Indicates problem area
- Needs attention

**Distribution**: How defects are spread
- Even distribution = multiple issues
- Concentrated = specific problem

---

## 5. How to Use Quality Report

### Daily Workflow

**Step 1: Check Summary Metrics**
- Review total inspections
- Check average pass rate
- See total passed vs failed
- Quick quality health check

**Step 2: Review Pass Rate Trend**
- Check if pass rate is above target (95%)
- Identify trends (improving/declining)
- Review specific QC points if needed

**Step 3: Analyze Defect Distribution**
- Identify most common defect types
- Focus on largest slices
- Plan improvement efforts

**Step 4: Review Product-wise Analysis**
- Compare quality across inspections
- Identify which inspections had issues
- Review patterns

### Filtering QC Points

**Select QC Points**:
- Use dropdown in Pass Rate Trend chart
- Select specific inspections to view
- Can select multiple
- Default: Top 10 most recent
- Search by QC ID or date

**Why Filter**:
- Focus on specific inspections
- Compare selected inspections
- Analyze specific time periods
- Review problem inspections

---

## 6. Understanding the Charts

### Pass Rate Trend (Line Chart)

**What It Shows**: Pass rate over time for selected QC points

**How to Read**:
- **Gray dashed line**: Target (95%)
- **Green line**: Actual pass rate
- **Above target**: Good quality
- **Below target**: Needs improvement
- **Trend direction**: Up = improving, Down = declining

**What to Look For**:
- **Above 95%**: Excellent quality
- **90-95%**: Good quality
- **Below 90%**: Needs attention
- **Upward trend**: Quality improving
- **Downward trend**: Quality declining
- **Consistent**: Stable quality

### Defect Distribution (Pie Chart)

**What It Shows**: Breakdown of defect types

**How to Read**:
- Each slice = defect type
- Size = number of defects
- Label = percentage
- Legend shows counts

**What to Look For**:
- **Largest slice**: Most common defect
- **High percentage**: Problem area
- **Distribution**: How defects spread

### Product-wise Quality Analysis (Bar Chart)

**What It Shows**: Pass rate for recent inspections

**How to Read**:
- Each bar = one inspection
- Height = pass rate percentage
- Higher bar = better quality

**What to Look For**:
- **High bars**: Good quality inspections
- **Low bars**: Problem inspections
- **Consistency**: Similar heights = consistent quality
- **Variations**: Different heights = inconsistent quality

---

## 7. Common Situations and What to Do

### Situation 1: Low Average Pass Rate

**What You See**: Average Pass Rate < 90% (orange)

**What It Means**: Quality is below target

**What to Do**:
1. Review pass rate trend chart
2. Identify which inspections had low pass rates
3. Check defect distribution
4. Investigate causes:
   - Most common defect types?
   - Specific products?
   - Time periods?
5. Take corrective action
6. Monitor improvements

**Why This Matters**: Low pass rates indicate quality issues.

### Situation 2: One Defect Type Dominates

**What You See**: Pie chart shows one large slice

**What It Means**: One defect type is most common

**What to Do**:
1. Identify the defect type
2. Investigate root causes:
   - Process issues?
   - Material problems?
   - Equipment problems?
   - Operator errors?
3. Focus improvement efforts on this type
4. Implement corrective actions
5. Monitor if defects decrease

**Why This Matters**: Focusing on most common defects has biggest impact.

### Situation 3: Declining Pass Rate Trend

**What You See**: Green line trending downward

**What It Means**: Quality is getting worse

**What to Do**:
1. Review recent changes:
   - New operators?
   - Process changes?
   - Material changes?
   - Equipment changes?
2. Check defect distribution
3. Identify what changed
4. Take corrective action
5. Monitor improvements

**Why This Matters**: Declining trends indicate problems.

### Situation 4: Pass Rate Below Target

**What You See**: Green line below gray target line (95%)

**What It Means**: Quality is below target

**What to Do**:
1. Review which QC points are below target
2. Check defect distribution
3. Identify problem areas
4. Investigate causes
5. Implement improvements
6. Aim to get above target

**Why This Matters**: Target (95%) is the quality goal.

### Situation 5: Consistent High Pass Rate

**What You See**: Green line consistently above 95%

**What It Means**: Excellent, consistent quality

**What to Do**:
1. Maintain current processes
2. Continue monitoring
3. Document what's working
4. Use as baseline
5. Share best practices

**Why This Matters**: Consistent high quality is the goal.

---

## 8. Best Practices

### Regular Review

**Check Daily**:
- Review quality report each day
- Track pass rates
- Identify issues early

**Weekly Analysis**:
- Review weekly trends
- Compare weeks
- Identify patterns

**Monthly Review**:
- Review monthly performance
- Compare months
- Set quality targets

### Using Data

**Identify Issues**:
- Use charts to spot problems
- Review trends for patterns
- Focus on most common defects

**Make Decisions**:
- Use data for quality improvements
- Focus on problem areas
- Prioritize by impact

**Track Improvements**:
- Monitor if actions improve quality
- Measure before and after
- Document what works

### Defect Management

**Focus on Most Common**:
- Address largest defect types first
- Biggest impact on quality
- Use defect distribution to prioritize

**Root Cause Analysis**:
- Don't just fix symptoms
- Find root causes
- Address underlying issues

**Continuous Improvement**:
- Use data to improve processes
- Track improvements
- Maintain high quality

---

## 9. Troubleshooting

### Problem: No Data in Charts

**Check**:
1. Are there quality inspections?
2. Have inspections been performed?

**Solution**:
- Verify inspections exist
- Perform inspections first
- Refresh page

### Problem: Pass Rate Seems Wrong

**Check**:
1. Are inspection data accurate?
2. Are pass rates calculated correctly?

**Solution**:
- Verify inspection data
- Check pass rate calculations
- Review individual inspections

### Problem: Defect Distribution Empty

**Check**:
1. Are there any failed units?
2. Are defects classified?

**Solution**:
- Defect distribution only shows if there are defects
- If all passed, no defects to show
- This is normal if quality is perfect

---

## 10. Quick Reference

**Summary Metrics**:
- Total Inspections: All inspections performed
- Average Pass Rate: Average across all inspections
- Total Passed: Sum of passed units
- Total Failed: Sum of failed units

**Charts**:
- Pass Rate Trend: Line chart (over time)
- Defect Distribution: Pie chart (by type)
- Product-wise Analysis: Bar chart (by inspection)

**Defect Types**:
- Visual Defects
- Dimension Issues
- Weight Deviation
- Cap Defects
- Label Issues
- Other

**Targets**:
- Pass Rate Target: 95%
- Average Pass Rate: ≥ 90% (green)

**What You Can Do**:
- ✅ View quality metrics
- ✅ Analyze quality trends
- ✅ Review defect distribution
- ✅ Filter by QC points
- ✅ Compare quality across inspections

**Next Steps**:
- Review reports regularly
- Focus on most common defects
- Track quality improvements
- Maintain high quality standards

---

**Remember**: Quality Report helps you understand quality performance. Review it regularly, focus on most common defects, and use the data to continuously improve quality. High pass rates and low defect rates are the goals!


