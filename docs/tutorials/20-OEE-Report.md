# OEE Report - Complete User Guide

## 1. What is OEE Report?

**OEE Report** provides a comprehensive view of Overall Equipment Effectiveness with metrics, trends, and component breakdowns. This page shows you average OEE, component performance (Availability, Performance, Quality), trends over time, and downtime analysis.

### Why This Page Matters

**Performance Tracking**: Monitor OEE performance over time

**Component Analysis**: Understand which OEE component needs improvement

**Trend Analysis**: Identify OEE trends and patterns

**Downtime Analysis**: See what causes downtime

**Decision Making**: Use data to improve efficiency

**Reporting**: Generate OEE reports for management

### Where You Are in the Process

**After Production**: Reports are generated from OEE data

**Analysis**: Use reports to analyze efficiency

**Related To**: 
- OEE Dashboard: Real-time OEE monitoring
- Production Orders: OEE calculated from production
- Operations: Operations data affects OEE

---

## 2. What You'll See on This Page

### 2.1 Top Section

**"OEE Report" Title**: Shows you're on the right page

**Period Selector** (dropdown):
- Filter by time period
- Options: "Last 7 Days", "Last 30 Days"
- Filters all data to selected period

### 2.2 Summary Metrics

Four summary cards showing average OEE components:

**Average OEE** (green/orange, lightning icon):
- Average OEE across selected period
- Format: "85.5%"
- **Green** if ≥ 85% (World Class)
- **Orange** if < 85%
- Overall efficiency metric

**Avg Availability** (blue, clock icon):
- Average availability percentage
- Format: "90.2%"
- How often equipment runs

**Avg Performance** (orange, lightning icon):
- Average performance percentage
- Format: "88.5%"
- How fast equipment runs

**Avg Quality** (green, shield icon):
- Average quality percentage
- Format: "95.0%"
- How good the output is

### 2.3 OEE Trend Chart

**Title**: "OEE Trend (Last X Days)"

**Line Chart** showing:
- **X-Axis**: Dates
- **Y-Axis**: Percentage (0-100%)
- **Blue Line**: Availability %
- **Orange Line**: Performance %
- **Green Line**: Quality %
- **Purple Dashed Line**: OEE %
- Shows all components and OEE over time
- Helps identify trends and patterns

### 2.4 Component Breakdown and Downtime

**OEE Component Breakdown** (Bar Chart):
- **Title**: "OEE Component Breakdown"
- **X-Axis**: Component names (Availability, Performance, Quality)
- **Y-Axis**: Percentage (0-100%)
- **Colored Bars**:
  - Blue: Availability
  - Orange: Performance
  - Green: Quality
- Shows average value for each component
- Helps identify weakest component

**Downtime Analysis** (Pie Chart):
- **Title**: "Downtime Analysis"
- Shows breakdown of downtime by reason
- **Colors**: Blue, Orange, Green, Red, Gray
- **Labels**: Reason and percentage
- **Legend Below Chart**:
  - Color dot
  - Reason name
  - Minutes
- Downtime reasons:
  - Setup/Changeover
  - Minor Stoppage
  - Material Shortage
  - Maintenance
- **Note**: Breakdown is estimated from total downtime

---

## 3. Understanding OEE Report Metrics

### Average OEE

**What It Is**: Average OEE across selected period

**Formula**: Sum of all OEE values / Number of records

**Target**: ≥ 85% (World Class)

**Ratings**:
- ≥ 85%: World Class (green)
- ≥ 70%: Good
- ≥ 60%: Fair
- < 60%: Poor

### Component Averages

**Avg Availability**: Average availability across period
- Target: ≥ 90%

**Avg Performance**: Average performance across period
- Target: ≥ 90%

**Avg Quality**: Average quality across period
- Target: ≥ 95%

**Purpose**: Identify which component needs improvement

---

## 4. How to Use OEE Report

### Daily Workflow

**Step 1: Select Period**
- Choose "Last 7 Days" or "Last 30 Days"
- All data filters to selected period

**Step 2: Check Summary Metrics**
- Review average OEE
- Check component averages
- Identify weakest component

**Step 3: Review OEE Trend**
- Check if OEE is improving or declining
- Review component trends
- Identify patterns

**Step 4: Analyze Component Breakdown**
- See which component is lowest
- Focus improvement efforts there

**Step 5: Review Downtime Analysis**
- Identify main downtime causes
- Plan to reduce downtime

### Period Selection

**Last 7 Days**:
- Recent performance
- Short-term trends
- Quick analysis

**Last 30 Days**:
- Longer-term trends
- Monthly performance
- More data points

**When to Use**:
- 7 Days: Recent performance, quick check
- 30 Days: Trend analysis, monthly review

---

## 5. Understanding the Charts

### OEE Trend (Line Chart)

**What It Shows**: OEE and components over time

**How to Read**:
- **Blue Line**: Availability trend
- **Orange Line**: Performance trend
- **Green Line**: Quality trend
- **Purple Dashed Line**: OEE trend
- All lines together show complete picture

**What to Look For**:
- **Upward trends**: Improving performance
- **Downward trends**: Declining performance
- **Stable trends**: Consistent performance
- **Component relationships**: How components affect OEE

### Component Breakdown (Bar Chart)

**What It Shows**: Average value for each component

**How to Read**:
- Each bar = one component
- Height = average percentage
- Color = component type

**What to Look For**:
- **Lowest bar**: Weakest component (focus here)
- **All high**: Good performance
- **One low**: Specific problem area

### Downtime Analysis (Pie Chart)

**What It Shows**: Breakdown of downtime by reason

**How to Read**:
- Each slice = downtime reason
- Size = minutes of downtime
- Label = reason and percentage

**What to Look For**:
- **Largest slice**: Main downtime cause
- **High percentage**: Problem area
- **Distribution**: How downtime is spread

---

## 6. Common Situations and What to Do

### Situation 1: Low Average OEE

**What You See**: Average OEE < 85% (orange)

**What It Means**: Efficiency is below World Class target

**What to Do**:
1. Check component breakdown
2. Identify weakest component:
   - Low Availability? Focus on reducing downtime
   - Low Performance? Focus on speed improvements
   - Low Quality? Focus on reducing defects
3. Review downtime analysis
4. Take corrective action
5. Monitor improvements

**Why This Matters**: Low OEE means equipment not used efficiently.

### Situation 2: One Component is Low

**What You See**: One bar in component breakdown is much lower

**What It Means**: Specific component needs improvement

**What to Do**:
1. Identify the low component
2. Focus improvement efforts there
3. Review trend chart for that component
4. Investigate causes
5. Implement improvements

**Why This Matters**: Improving weakest component has biggest impact.

### Situation 3: Declining OEE Trend

**What You See**: Purple OEE line trending downward

**What It Means**: Efficiency is declining

**What to Do**:
1. Check which component is declining
2. Review recent changes
3. Investigate causes
4. Take corrective action
5. Monitor improvements

**Why This Matters**: Declining trends indicate problems.

### Situation 4: High Downtime in One Category

**What You See**: Pie chart shows one large slice

**What It Means**: One downtime reason dominates

**What to Do**:
1. Identify the reason
2. Investigate causes
3. Focus on reducing that downtime type
4. Implement improvements
5. Monitor if downtime decreases

**Why This Matters**: Reducing main downtime cause has biggest impact.

### Situation 5: All Components High

**What You See**: All bars high, OEE ≥ 85%

**What It Means**: Excellent, World Class performance

**What to Do**:
1. Maintain current processes
2. Continue monitoring
3. Document what's working
4. Share best practices

**Why This Matters**: World Class OEE is the goal.

---

## 7. Best Practices

### Regular Review

**Check Weekly**:
- Review OEE report weekly
- Track trends
- Identify issues early

**Monthly Analysis**:
- Review monthly performance
- Compare months
- Set improvement targets

### Using Data

**Focus on Weakest Component**:
- Identify lowest component
- Focus improvement efforts there
- Biggest impact on OEE

**Address Downtime**:
- Review downtime analysis
- Focus on largest downtime cause
- Reduce downtime to improve availability

**Track Improvements**:
- Monitor if actions improve OEE
- Measure before and after
- Document what works

---

## 8. Troubleshooting

### Problem: No Data in Charts

**Check**:
1. Are there OEE records in selected period?
2. Has OEE been calculated?

**Solution**:
- Verify OEE data exists
- Check if production orders have OEE
- Adjust period if needed

### Problem: OEE Seems Wrong

**Check**:
1. Are component values accurate?
2. Is OEE calculated correctly?

**Solution**:
- Verify OEE calculation: OEE = Availability × Performance × Quality
- Check component values
- Review OEE Dashboard for details

---

## 9. Quick Reference

**Summary Metrics**:
- Average OEE: Overall efficiency
- Avg Availability: Equipment uptime
- Avg Performance: Speed efficiency
- Avg Quality: Quality percentage

**OEE Targets**:
- ≥ 85%: World Class (green)
- ≥ 70%: Good
- ≥ 60%: Fair
- < 60%: Poor

**Component Targets**:
- Availability: ≥ 90%
- Performance: ≥ 90%
- Quality: ≥ 95%

**Charts**:
- OEE Trend: Line chart (all components)
- Component Breakdown: Bar chart (averages)
- Downtime Analysis: Pie chart (by reason)

**What You Can Do**:
- ✅ View OEE metrics
- ✅ Analyze OEE trends
- ✅ Review component breakdown
- ✅ Analyze downtime
- ✅ Filter by period

**Next Steps**:
- Review reports regularly
- Focus on weakest component
- Address main downtime causes
- Track improvements
- Aim for World Class OEE

---

**Remember**: OEE Report helps you understand equipment efficiency. Review it regularly, focus on the weakest component, and use the data to continuously improve. World Class OEE (≥ 85%) is the goal!


