# Detailed Implementation Plan - Reports Enhancement

## Overview
This plan covers enhancements to all four reports: Production, Quality, Inventory, and OEE Reports.

**Note:** All implementation-related MD files (logs, notes, etc.) should be created in the `reportImplementation/` folder for easy cleanup later.

---

## 1. PRODUCTION REPORT ENHANCEMENTS

### 1.1 Date Range Dropdown for Efficiency Trend Chart

**File:** `app/(dashboard)/reports/production/page.tsx`

**Current State:**
- Efficiency Trend chart shows "Last 7 Days" (hardcoded)
- `generateDailyTrend()` function hardcodes 7 days
- Chart title is static: "Efficiency Trend (Last 7 Days)"
- Data fetched from `/api/production/orders` without date filtering

**Changes Required:**

#### Frontend Changes:
1. **Add State Management:**
   - Add state: `const [efficiencyDateRange, setEfficiencyDateRange] = useState<'7' | '15' | '30' | '90'>('7');`

2. **Add Dropdown Component:**
   - Place Select dropdown above the Efficiency Trend Card (before line 288)
   - Options:
     - `{ value: '7', label: '7 Days' }`
     - `{ value: '15', label: '15 Days' }`
     - `{ value: '30', label: '1 Month' }`
     - `{ value: '90', label: '90 Days' }`
   - Default value: `'7'`
   - Width: `150px` (consistent with other dropdowns)

3. **Update `generateDailyTrend()` Function:**
   - Accept parameter: `(days: number)`
   - Replace hardcoded `7` with `days` parameter
   - Calculate date range dynamically based on `days`
   - Current logic: `Array.from({ length: 7 }, ...)` → `Array.from({ length: days }, ...)`
   - Update date calculation: `dayjs().subtract(days - 1 - i, 'day')`

4. **Update Chart Title:**
   - Make title dynamic: `Efficiency Trend (Last ${efficiencyDateRange === '30' ? '1 Month' : `${efficiencyDateRange} Days`})`
   - Update on line 288

5. **Update Data Fetching:**
   - Modify `fetchProductionOrders()` to accept and pass date range
   - Calculate `startDate` and `endDate` based on selected range
   - Pass as query parameters: `?tenantId=${tenantId}&startDate=${startDate}&endDate=${endDate}`
   - Format dates as ISO strings: `dayjs().subtract(days, 'day').toISOString()`

6. **Update useEffect:**
   - Add `efficiencyDateRange` to dependency array
   - Re-fetch data when date range changes

#### Backend Changes:
**File:** `app/api/production/orders/route.ts`

1. **Add Query Parameter Parsing:**
   - Extract `startDate` and `endDate` from `request.nextUrl.searchParams`
   - Both are optional (backward compatibility)

2. **Update SQL Query:**
   - Current: `SELECT * FROM production_orders ORDER BY created_at DESC`
   - New: Add WHERE clause conditionally
   ```sql
   SELECT * FROM production_orders 
   WHERE (start_date >= ? OR start_date IS NULL)
     AND (start_date <= ? OR start_date IS NULL)
   ORDER BY created_at DESC
   ```
   - Use parameterized queries for date filtering
   - If `startDate` provided: filter by `start_date >= startDate`
   - If `endDate` provided: filter by `start_date <= endDate`
   - If both provided: filter by date range
   - If neither provided: return all (backward compatible)

3. **Date Handling:**
   - Parse ISO date strings from query params
   - Convert to MySQL date format if needed
   - Handle timezone considerations

**Validation:**
- ✅ Verify date range dropdown works (7, 15, 30, 90 days)
- ✅ Verify chart updates when range changes
- ✅ Verify API returns filtered data correctly
- ✅ Verify backward compatibility (no date params = all data)
- ✅ Verify date calculations are correct (inclusive of today)

---

### 1.2 Remove Export Button

**File:** `app/(dashboard)/reports/production/page.tsx`

**Current State:**
- Export button on line 168: `<Button type="primary" icon={<DownloadOutlined />}>Export</Button>`

**Changes Required:**
1. Remove the Export button (line 168)
2. Remove unused import: `DownloadOutlined` from line 6 (if not used elsewhere)
3. Verify no other references to DownloadOutlined in this file

---

## 2. QUALITY REPORT ENHANCEMENTS

### 2.1 Multi-Select Dropdown for QC Points in Pass Rate Trend

**File:** `app/(dashboard)/reports/quality/page.tsx`

**Current State:**
- Pass Rate Trend shows all inspections mapped to `QC-${index + 1}`
- No filtering capability
- Data structure: `passRateTrend = inspections.map((insp, index) => ({ inspection: `QC-${index + 1}`, ... }))`

**Changes Required:**

#### Frontend Changes:

1. **Add State Management:**
   - Add state: `const [selectedQCPoints, setSelectedQCPoints] = useState<string[]>([]);`
   - Initialize with top 10 most recent QC points on data load

2. **Create QC Points Options:**
   - Create function `getQCPointOptions()` that:
     - Maps inspections to options with `qualityId` as value
     - Format: `{ value: qualityId, label: `${qualityId} - ${inspectionDate}` }`
     - Sort by `inspectionDate DESC` (most recent first)
     - Return array of options

3. **Initialize Default Selection:**
   - In `useEffect` after `fetchInspections()`:
     - Sort inspections by `inspectionDate DESC`
     - Take first 10 `qualityId`s
     - Set as default: `setSelectedQCPoints(top10QualityIds)`

4. **Add Multi-Select Dropdown:**
   - Place above "Pass Rate Trend" Card (before line 152)
   - Use Ant Design Select with `mode="multiple"`
   - Props:
     - `value={selectedQCPoints}`
     - `onChange={setSelectedQCPoints}`
     - `options={getQCPointOptions()}`
     - `placeholder="Select QC Points"`
     - `showSearch={true}` (for auto-complete)
     - `filterOption={(input, option) => option.label.toLowerCase().includes(input.toLowerCase())}`
     - `style={{ width: '100%', minWidth: 300 }}`
     - `maxTagCount="responsive"` (for better UX with many selections)

5. **Update Pass Rate Trend Data:**
   - Filter `inspections` based on `selectedQCPoints` (filter by `qualityId`)
   - Map filtered inspections to chart data
   - Maintain order by `inspectionDate` (ascending for chart)
   - Update `passRateTrend` calculation to use filtered data
   - Include `qualityId` in the data structure: `{ qualityId: insp.qualityId, inspection: ..., passRate: ..., target: ... }`

6. **Update Chart:**
   - X-axis labels: Use `qualityId` instead of `QC-${index + 1}`
   - Or use: `${qualityId} - ${formattedDate}` for better readability
   - Format date: `dayjs(insp.inspectionDate).format('MMM DD')`
   - Ensure chart updates when selection changes
   - Update dataKey mapping to use `qualityId` for filtering

**Validation:**
- ✅ Verify default shows top 10 most recent QC points
- ✅ Verify multi-select works correctly
- ✅ Verify search/filter works in dropdown
- ✅ Verify chart updates when selection changes
- ✅ Verify empty selection shows empty chart (or message)
- ✅ Verify sorting is correct (most recent first in dropdown, chronological in chart)

---

### 2.2 Multi-Select Dropdown for QC Points in Product-wise Quality Analysis

**File:** `app/(dashboard)/reports/quality/page.tsx`

**Current State:**
- "Product-wise Quality Analysis" uses `passRateTrend.slice(0, 6)` (first 6 items)
- No filtering capability

**Changes Required:**

1. **Reuse Same State:**
   - Use the same `selectedQCPoints` state from Pass Rate Trend
   - This ensures consistency between both charts

2. **Add Dropdown (Optional):**
   - If user wants separate selection, add another state
   - For now, reuse same selection for both charts (simpler UX)

3. **Update Chart Data:**
   - Filter `passRateTrend` based on `selectedQCPoints`
   - Since `passRateTrend` now includes `qualityId`, filter by it
   - Update line 207: `data={passRateTrend.filter(item => selectedQCPoints.includes(item.qualityId)).slice(0, 6)}`
   - Limit to top 6 items for better chart readability (if more than 6 selected)
   - Maintain chronological order (by inspectionDate)

**Validation:**
- ✅ Verify both charts use same selection
- ✅ Verify chart updates when selection changes
- ✅ Verify data consistency between charts

---

### 2.3 Remove Export Button

**File:** `app/(dashboard)/reports/quality/page.tsx`

**Current State:**
- Export button on line 103: `<Button type="primary" icon={<DownloadOutlined />}>Export PDF</Button>`

**Changes Required:**
1. Remove Export button (line 103)
2. Remove unused import: `DownloadOutlined` from line 6 (if not used elsewhere)

---

### 2.4 Optional: Backend Date Filtering for Quality Report

**File:** `app/api/quality/inspections/route.ts`

**Note:** This is optional but recommended for consistency with Production Report pattern.

**Changes Required:**
1. Add optional `startDate` and `endDate` query parameters
2. Update SQL query to filter by `inspection_date` when provided
3. Maintain backward compatibility (no params = all data)

**Implementation:**
- Similar to Production Report backend changes
- Filter by `inspection_date` column
- Use parameterized queries

---

## 3. INVENTORY REPORT ENHANCEMENTS

### 3.1 Remove "Inventory Value by Category" Card

**File:** `app/(dashboard)/reports/inventory/page.tsx`

**Current State:**
- Pie chart card on lines 193-215
- Title: "Inventory Value by Category"
- Takes up `Col span={12}` (half width)

**Changes Required:**
1. Remove the entire `<Col span={12}>` block (lines 193-215)
2. Update "Stock by Category" card to take full width:
   - Change `Col span={12}` to `Col span={24}` on line 179
   - Or remove the Row/Col structure if only one chart remains
3. Remove unused `PieChart`, `Pie`, `Cell` imports if not used elsewhere
4. Remove `COLORS` array if only used for pie chart (or keep if used elsewhere)

**Validation:**
- ✅ Verify card is removed
- ✅ Verify "Stock by Category" chart displays correctly
- ✅ Verify no broken imports
- ✅ Verify layout looks good

---

### 3.2 Fix Low Stock Items Table

**File:** `app/(dashboard)/reports/inventory/page.tsx`

**Current State:**
- Table shows all items where `availableQty < reorderLevel` (line 222)
- `pagination={false}` (line 225)
- Shows all low stock items without pagination
- Issue: May show items that are not truly "low" or "critical"

**Changes Required:**

1. **Update Table Data Source:**
   - Current: `inventory.filter(i => i.availableQty < i.reorderLevel)`
   - New: Filter to show only LOW and CRITICAL items:
     ```typescript
     const lowAndCriticalItems = inventory.filter(i => {
       const isLow = i.availableQty < i.reorderLevel;
       const isCritical = i.availableQty < (i.reorderLevel * 0.5);
       return isLow || isCritical;
     });
     ```
   - Sort by severity: Critical first, then Low
   - Sort by `availableQty` ascending (most critical first)

2. **Add Pagination:**
   - Change `pagination={false}` to pagination configuration
   - Set `pageSize: 10`
   - Enable pagination controls
   - Add: `pagination={{ pageSize: 10, showSizeChanger: false, showTotal: (total) => `Total ${total} items` }}`

3. **Update Table Title:**
   - Current: "Low Stock Items (Below Reorder Level)"
   - New: "Low & Critical Stock Items" (more accurate)

**Validation:**
- ✅ Verify table only shows low and critical items
- ✅ Verify pagination works (10 items per page)
- ✅ Verify sorting is correct (critical first)
- ✅ Verify table matches the KPI cards (Low: 6, Critical: 4)
- ✅ Verify no items with `availableQty >= reorderLevel` appear

---

### 3.3 Remove Export Button

**File:** `app/(dashboard)/reports/inventory/page.tsx`

**Current State:**
- Export button on line 129: `<Button type="primary" icon={<DownloadOutlined />}>Export Excel</Button>`

**Changes Required:**
1. Remove Export button (line 129)
2. Remove unused import: `DownloadOutlined` from line 7 (if not used elsewhere)

---

## 4. OEE REPORT ENHANCEMENTS

### 4.1 Remove Export Button

**File:** `app/(dashboard)/reports/oee/page.tsx`

**Current State:**
- Export button on line 155: `<Button type="primary" icon={<DownloadOutlined />}>Export PDF</Button>`

**Changes Required:**
1. Remove Export button (line 155)
2. Remove unused import: `DownloadOutlined` from line 6 (if not used elsewhere)

---

## 5. IMPLEMENTATION ORDER

1. **Phase 1: Remove Export Buttons** (All 4 reports)
   - Quick win, no dependencies
   - Low risk

2. **Phase 2: Inventory Report Fixes**
   - Remove pie chart card
   - Fix low stock table (pagination + filtering)
   - Independent changes

3. **Phase 3: Production Report Date Range**
   - Frontend dropdown
   - Backend API changes
   - Test thoroughly

4. **Phase 4: Quality Report Multi-Select**
   - Frontend multi-select dropdowns
   - Optional backend changes
   - Test thoroughly

---

## 6. VALIDATION CHECKLIST

### Production Report:
- [ ] Date range dropdown appears above Efficiency Trend chart
- [ ] Default selection is "7 Days"
- [ ] All 4 options work (7, 15, 30, 90 days)
- [ ] Chart title updates dynamically
- [ ] Chart data updates when range changes
- [ ] API returns filtered data correctly
- [ ] Backward compatibility maintained (no date params = all data)
- [ ] Export button removed
- [ ] No console errors

### Quality Report:
- [ ] Multi-select dropdown appears above Pass Rate Trend
- [ ] Default shows top 10 most recent QC points
- [ ] Dropdown is searchable/filterable
- [ ] Chart updates when selection changes
- [ ] Product-wise Analysis uses same selection
- [ ] Both charts show correct filtered data
- [ ] Export button removed
- [ ] No console errors

### Inventory Report:
- [ ] "Inventory Value by Category" card removed
- [ ] "Stock by Category" chart displays correctly (full width or adjusted layout)
- [ ] Low stock table shows only low and critical items
- [ ] Table is paginated (10 items per page)
- [ ] Table sorted correctly (critical first)
- [ ] Table data matches KPI cards
- [ ] Export button removed
- [ ] No console errors

### OEE Report:
- [ ] Export button removed
- [ ] No console errors

---

## 7. TECHNICAL NOTES

### Date Handling:
- Use `dayjs` for all date calculations (already imported)
- Format dates as ISO strings for API: `dayjs().toISOString()`
- MySQL date format: `YYYY-MM-DD` or `YYYY-MM-DD HH:mm:ss`
- Handle timezone considerations if needed

### State Management:
- Use React `useState` hooks (already in use)
- Update `useEffect` dependencies appropriately
- Avoid unnecessary re-renders

### API Backward Compatibility:
- All date parameters are optional
- If not provided, return all data (current behavior)
- No breaking changes to existing functionality

### Error Handling:
- Maintain existing error handling patterns
- Add validation for date ranges (startDate < endDate)
- Handle edge cases (no data, empty selections, etc.)

### Code Quality:
- Follow existing code style and patterns
- No anti-patterns
- No hallucinations (use actual data structures)
- Revalidate all changes before moving to next phase

---

## 8. FILES TO MODIFY

1. `app/(dashboard)/reports/production/page.tsx` - Frontend changes
2. `app/api/production/orders/route.ts` - Backend API changes
3. `app/(dashboard)/reports/quality/page.tsx` - Frontend changes
4. `app/api/quality/inspections/route.ts` - Optional backend changes
5. `app/(dashboard)/reports/inventory/page.tsx` - Frontend changes
6. `app/(dashboard)/reports/oee/page.tsx` - Frontend changes

---

## 9. CONFIRMED DECISIONS

1. **Quality Report QC Points:**
   - ✅ **CONFIRMED:** Both charts (Pass Rate Trend and Product-wise Analysis) will use the same selection for consistency

2. **Quality Report Display Format:**
   - ✅ **CONFIRMED:** X-axis labels will show `qualityId - formattedDate` for better readability
   - Format: `${qualityId} - ${dayjs(inspectionDate).format('MMM DD')}`

3. **Inventory Report Layout:**
   - ✅ **CONFIRMED:** After removing pie chart, "Stock by Category" will take full width (Col span={24})

4. **Date Range Default:**
   - ✅ **CONFIRMED:** Production Report will keep 7 days as default

---

## 10. RISK ASSESSMENT

**Low Risk:**
- Removing export buttons
- Removing pie chart card
- Adding pagination to table

**Medium Risk:**
- Date range filtering (API changes)
- Multi-select dropdown (state management)

**Mitigation:**
- Test each change independently
- Maintain backward compatibility
- Validate data before and after changes
- Test edge cases (empty data, no selections, etc.)

---

**END OF PLAN**

