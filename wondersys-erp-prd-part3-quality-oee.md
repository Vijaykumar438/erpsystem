# Wondersys ERP - PRD Part 3: Quality, OEE & SPC Modules

## ✅ Quality Inspection Module

### 7.1 Quality Inspection Screen

**URL:** `/quality/inspection`
**Access:** Admin, Operator (Create/Edit), Viewer (Read-only)

**Purpose:** Record quality inspection results for completed production batches

**Page Layout:**
```
┌─────────────────────────────────────────────────────────────────────┐
│ Quality Inspection                                                  │
│                                                                     │
│ [🔍 Search...] [PO Filter ▼] [Date ▼] [Export ▼] [+ New Inspection]│
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│ ┌───────────────────────────────────────────────────────────────────┐│
│ │ QC ID │PO ID │Product       │Insp│Pass│Fail│Pass%│Date │Status ││
│ ├───────────────────────────────────────────────────────────────────┤│
│ │ QC-045│PO-098│BOTTLE-ORANGE │100 │95  │5   │95% │11/17│✅     ││
│ │ QC-046│PO-099│BOTTLE-BLUE   │200 │188 │12  │94% │11/17│✅     ││
│ │ QC-047│PO-097│BOTTLE-GREEN  │150 │135 │15  │90% │11/16│⚠️     ││
│ │ QC-048│PO-096│BOTTLE-MIXED  │300 │255 │45  │85% │11/16│❌     ││
│ └───────────────────────────────────────────────────────────────────┘│
│                                                                     │
│ Quality Metrics Summary:                                            │
│ Average Pass Rate: 91.5%  |  Total Inspected: 750  |  Total Failed: 77 │
└─────────────────────────────────────────────────────────────────────┘
```

**Pass Rate Classification:**

| Pass Rate | Status | Color | Icon | Action Required |
|-----------|--------|-------|------|-----------------|
| >= 95% | Excellent | #52c41a | ✅ | None |
| 90-94% | Good | #73d13d | ✅ | None |
| 85-89% | Warning | #faad14 | ⚠️ | Investigate |
| < 85% | Critical | #f5222d | ❌ | Immediate Action |

---

### 7.2 Create Quality Inspection Modal

**Triggered when:** Production Order status = "Quality Check" or manually

**Layout:**
```
┌──────────────────────────────────────────────────────────────┐
│ Quality Inspection                                     [✕]   │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│ Production Order Selection                                    │
│ ────────────────────────────────────────────────────────────│
│                                                               │
│ Production Order ID *                                         │
│ [▼ Select Production Order                              ]   │
│   ├─ PO-098 | BOTTLE-ORANGE-500ML | 100 units | Completed  │
│   ├─ PO-099 | BOTTLE-BLUE-500ML | 200 units | Completed    │
│   └─ PO-100 | BOTTLE-GREEN-500ML | 150 units | Completed   │
│                                                               │
│ ┌─ Production Order Details (Auto-filled) ─────────────────┐│
│ │                                                          │ │
│ │ Product:          BOTTLE-ORANGE-500ML                    │ │
│ │ Planned Quantity: 110 units                              │ │
│ │ Produced Quantity: 105 units                             │ │
│ │ Production Date:  November 17, 2024                      │ │
│ │                                                          │ │
│ └──────────────────────────────────────────────────────────┘ │
│                                                               │
│ Inspection Results                                            │
│ ────────────────────────────────────────────────────────────│
│                                                               │
│ Inspection Date & Time *                                      │
│ [📅 Nov 17, 2024    ] [🕐 14:30        ]                   │
│ (Auto-filled with current date/time)                         │
│                                                               │
│ Inspector Name *                                              │
│ [Jane Smith (operator1@acmeplastics.com)   ] (Auto-filled)  │
│                                                               │
│ ┌──────────────┬──────────────┬──────────────┬─────────────┐│
│ │ Inspected Qty*│ Passed Qty * │ Failed Qty * │ Pass Rate   ││
│ ├──────────────┼──────────────┼──────────────┼─────────────┤│
│ │ [105     ]  │ [100     ]  │ [5       ]  │ 95.2%  ✅  ││
│ │              │              │              │ (Auto-calc) ││
│ └──────────────┴──────────────┴──────────────┴─────────────┘│
│                                                               │
│ ℹ️ Inspected + Passed + Failed must equal Produced Qty (105)│
│                                                               │
│ Defect Classification (Select all that apply)                │
│ ─────────────────────────────────────────────────────────────│
│                                                               │
│ Failed Bottles Breakdown:                                     │
│ ┌──────────────────────────────────────────────────────────┐│
│ │ [ ] Visual Defects          [2  ] units                  ││
│ │ [ ] Dimension Issues         [1  ] units                  ││
│ │ [ ] Weight Deviation         [1  ] units                  ││
│ │ [ ] Cap Defects              [0  ] units                  ││
│ │ [ ] Label Issues             [1  ] units                  ││
│ │ [ ] Other                    [0  ] units  [Specify...]   ││
│ └──────────────────────────────────────────────────────────┘│
│                                                               │
│ Remarks                                                       │
│ [____________________________________________________________]│
│ [____________________________________________________________]│
│ [____________________________________________________________]│
│                                                               │
│ Disposition                                                   │
│ ○ Accept Batch  ○ Conditional Accept  ○ Reject Batch        │
│                                                               │
├──────────────────────────────────────────────────────────────┤
│                  [Cancel]  [Save]  [Save & Complete PO]      │
└──────────────────────────────────────────────────────────────┘
```

**Field Specifications:**

| Field | Type | Required | Validation | Auto-Calculated |
|-------|------|----------|------------|-----------------|
| QC ID | text | - | - | Yes: QC-XXX |
| Production Order ID | select | Yes | Status must be "Quality Check" or "Completed" | No |
| Inspection Date | datetime | Yes | Cannot be future | Yes: Current |
| Inspector | text | Yes | - | Yes: Current user |
| Inspected Qty | number | Yes | Must = ProducedQty | Pre-filled |
| Passed Qty | number | Yes | <= Inspected Qty | No |
| Failed Qty | number | Yes | = Inspected - Passed | Yes |
| Pass Rate % | decimal | - | (Passed / Inspected) × 100 | Yes |
| Defect Breakdown | checkboxes | Optional | Sum of defect units must = Failed Qty | No |
| Remarks | textarea | Optional | Max 1000 chars | No |
| Disposition | radio | Yes | - | Default: Accept |

**Real-time Validations:**

1. **Quantity Consistency:**
   ```javascript
   if (passedQty + failedQty !== inspectedQty) {
     error: "Passed + Failed must equal Inspected Quantity"
   }
   
   if (inspectedQty !== productionOrder.producedQty) {
     warning: "Inspected Qty doesn't match Produced Qty"
   }
   ```

2. **Pass Rate Warning:**
   ```javascript
   const passRate = (passedQty / inspectedQty) * 100;
   
   if (passRate < 85) {
     showModal({
       type: "warning",
       title: "Low Pass Rate Detected",
       message: `Pass rate is ${passRate.toFixed(2)}% which is below acceptable threshold of 85%. 
                 Please verify counts and add detailed remarks.`
     });
   }
   ```

3. **Defect Breakdown Validation:**
   ```javascript
   const totalDefects = visualDefects + dimensionIssues + weightDeviation + 
                        capDefects + labelIssues + other;
   
   if (totalDefects !== failedQty) {
     error: `Defect breakdown (${totalDefects}) must equal Failed Qty (${failedQty})`
   }
   ```

**Button Actions:**

**"Save":**
- Saves Quality Inspection record
- Status remains "Quality Check"
- Can be edited later

**"Save & Complete PO":**
1. Validates all fields
2. If Pass Rate >= 85%:
   - Saves Quality Inspection
   - Updates Production Order Status = "Completed"
   - Creates SPC records
   - Updates OEE calculations
   - Enables Shipping
   - Shows success: "Quality inspection saved. Production Order PO-XXX completed successfully."
3. If Pass Rate < 85%:
   - Shows confirmation: "Pass rate is below 85%. Are you sure you want to complete this production order?"
   - If confirmed: Proceed as above
   - If cancelled: Save inspection but don't complete PO

**API Request:**
```json
POST /api/quality/inspections

{
  "productionOrderId": "PO-098",
  "inspectionDate": "2024-11-17T14:30:00Z",
  "inspector": "Jane Smith",
  "inspectedQty": 105,
  "passedQty": 100,
  "failedQty": 5,
  "passRate": 95.24,
  "defectBreakdown": {
    "visualDefects": 2,
    "dimensionIssues": 1,
    "weightDeviation": 1,
    "capDefects": 0,
    "labelIssues": 1,
    "other": 0,
    "otherDescription": null
  },
  "remarks": "Minor visual defects on 2 units due to slight color variation. All other parameters within specification.",
  "disposition": "accept",
  "status": "completed"
}
```

---

### 7.3 Quality Inspection Detail View

**URL:** `/quality/inspection/:qcId`

**Layout:**
```
┌────────────────────────────────────────────────────────────────────┐
│ ← Back to Quality Inspection                                       │
│                                                                     │
│ Quality Inspection: QC-045                         [✏️ Edit] [📄 Print]│
│                                                                     │
│ Status: ✅ Completed       Inspection Date: Nov 17, 2024 14:30    │
│ Inspector: Jane Smith (operator1@acmeplastics.com)                 │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│ ┌─ Production Order Details ─────────────────────────────────────┐│
│ │                                                                 ││
│ │ Production Order:  PO-098 (View)                               ││
│ │ Product:           BOTTLE-ORANGE-500ML (Orange Bottle 500ml)   ││
│ │ Planned Quantity:  110 units                                   ││
│ │ Produced Quantity: 105 units                                   ││
│ │ Production Date:   November 17, 2024                           ││
│ │                                                                 ││
│ └─────────────────────────────────────────────────────────────────┘│
│                                                                     │
│ ┌─ Inspection Results ────────────────────────────────────────────┐│
│ │                                                                 ││
│ │ ┌───────────────────┬──────────────────┬─────────────────────┐││
│ │ │ Inspected         │ Passed           │ Failed              │││
│ │ ├───────────────────┼──────────────────┼─────────────────────┤││
│ │ │ 105 units         │ 100 units        │ 5 units             │││
│ │ │ 100%              │ 95.24%  ✅      │ 4.76%               │││
│ │ └───────────────────┴──────────────────┴─────────────────────┘││
│ │                                                                 ││
│ │ [═══════════════════════95.24%════════════════════╍╍╍]         ││
│ │                                                                 ││
│ └─────────────────────────────────────────────────────────────────┘│
│                                                                     │
│ ┌─ Defect Analysis ───────────────────────────────────────────────┐│
│ │                                                                 ││
│ │ ┌───────────────────────────────┬────────┬──────────────────┐ ││
│ │ │ Defect Type                   │ Count  │ % of Failed     │ ││
│ │ ├───────────────────────────────┼────────┼──────────────────┤ ││
│ │ │ Visual Defects                │ 2      │ 40%             │ ││
│ │ │ Dimension Issues              │ 1      │ 20%             │ ││
│ │ │ Weight Deviation              │ 1      │ 20%             │ ││
│ │ │ Label Issues                  │ 1      │ 20%             │ ││
│ │ └───────────────────────────────┴────────┴──────────────────┘ ││
│ │                                                                 ││
│ │ [Pie Chart: Defect Distribution]                               ││
│ │                                                                 ││
│ └─────────────────────────────────────────────────────────────────┘│
│                                                                     │
│ ┌─ Inspector Remarks ─────────────────────────────────────────────┐│
│ │                                                                 ││
│ │ Minor visual defects on 2 units due to slight color variation. ││
│ │ All other parameters within specification. Recommend checking  ││
│ │ ball feeder calibration to prevent color inconsistencies.      ││
│ │                                                                 ││
│ │ Disposition: ✅ Accept Batch                                   ││
│ │                                                                 ││
│ └─────────────────────────────────────────────────────────────────┘│
│                                                                     │
│ ┌─ Historical Comparison ─────────────────────────────────────────┐│
│ │                                                                 ││
│ │ Pass Rate Trend (Last 10 Inspections):                         ││
│ │ [Line Chart showing pass rate over time]                       ││
│ │                                                                 ││
│ │ Average Pass Rate (This Product): 94.5%                        ││
│ │ This Inspection: 95.24%  (↑ 0.74% above average)              ││
│ │                                                                 ││
│ └─────────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────┘
```

---

## 📊 SPC Monitoring Module

### 8.1 SPC Monitoring Screen

**URL:** `/quality/spc`
**Access:** All Users

**Purpose:** Statistical Process Control - Monitor process parameters and detect variations

**Page Layout:**
```
┌─────────────────────────────────────────────────────────────────────┐
│ SPC Monitoring - Statistical Process Control                       │
│                                                                     │
│ [🔍 Search...] [Parameter ▼] [PO Filter ▼] [Date ▼] [+ New Entry] │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│ ┌─ Quick Stats ────────────────────────────────────────────────────┐│
│ │                                                                  ││
│ │ In Control: 245  |  Out of Control: 8  |  Warning: 15          ││
│ │                                                                  ││
│ └──────────────────────────────────────────────────────────────────┘│
│                                                                     │
│ ┌───────────────────────────────────────────────────────────────────┐│
│ │ SPC ID│PO ID │Parameter    │Value │UCL │LCL │Status    │Time   ││
│ ├───────────────────────────────────────────────────────────────────┤│
│ │ SPC-501│PO-098│Weight       │502g  │510g│490g│✅ OK     │14:30  ││
│ │ SPC-502│PO-098│Dimension-H  │25.2cm│26cm│24cm│✅ OK     │14:31  ││
│ │ SPC-503│PO-098│Cap Torque   │28Nm  │30Nm│25Nm│✅ OK     │14:32  ││
│ │ SPC-504│PO-099│Weight       │515g  │510g│490g│⚠️ Warning│14:35  ││
│ │ SPC-505│PO-099│Dimension-H  │23.5cm│26cm│24cm│❌ OOC   │14:36  ││
│ └───────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────┘
```

**Status Classification:**

| Status | Condition | Color | Icon | Action |
|--------|-----------|-------|------|--------|
| In Control | LCL <= Value <= UCL | Green | ✅ | None |
| Warning | Value within 90-100% of limits | Orange | ⚠️ | Monitor |
| Out of Control | Value < LCL or Value > UCL | Red | ❌ | Immediate Investigation |

---

### 8.2 SPC Parameters Configuration

**Parameters Tracked:**

```json
{
  "spcParameters": [
    {
      "parameterId": "PARAM-001",
      "parameterName": "Product Weight",
      "targetValue": 500,
      "ucl": 510,
      "lcl": 490,
      "unit": "grams",
      "measurementFrequency": "every_10_units"
    },
    {
      "parameterId": "PARAM-002",
      "parameterName": "Bottle Height",
      "targetValue": 25,
      "ucl": 26,
      "lcl": 24,
      "unit": "cm",
      "measurementFrequency": "every_10_units"
    },
    {
      "parameterId": "PARAM-003",
      "parameterName": "Cap Torque",
      "targetValue": 27.5,
      "ucl": 30,
      "lcl": 25,
      "unit": "Nm",
      "measurementFrequency": "every_20_units"
    },
    {
      "parameterId": "PARAM-004",
      "parameterName": "Bottle Diameter",
      "targetValue": 8,
      "ucl": 8.2,
      "lcl": 7.8,
      "unit": "cm",
      "measurementFrequency": "hourly"
    },
    {
      "parameterId": "PARAM-005",
      "parameterName": "Label Position",
      "targetValue": 0,
      "ucl": 2,
      "lcl": -2,
      "unit": "mm",
      "measurementFrequency": "every_50_units"
    }
  ]
}
```

---

### 8.3 SPC Control Chart View

**URL:** `/quality/spc/:parameterId/chart`

**Layout:**
```
┌────────────────────────────────────────────────────────────────────┐
│ ← Back to SPC                                                      │
│                                                                     │
│ SPC Control Chart: Product Weight                [📊 Export Chart] │
│                                                                     │
│ Parameter: Weight  |  Target: 500g  |  UCL: 510g  |  LCL: 490g    │
│ Period: Last 7 Days  [Change Period ▼]                            │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│ ┌─ Control Chart ──────────────────────────────────────────────────┐│
│ │                                                                  ││
│ │ 520g ┤                                                          ││
│ │ 515g ┤                        ●                                 ││
│ │ 510g ┤─────────────── UCL ────────────────────────────────     ││
│ │ 505g ┤      ●   ●        ●        ●                            ││
│ │ 500g ┤  ●  Target  ●   ●    ●   ●   ●   ●   ●   ●            ││
│ │ 495g ┤                                                          ││
│ │ 490g ┤─────────────── LCL ────────────────────────────────     ││
│ │ 485g ┤                                                          ││
│ │ 480g ┤                                            ●             ││
│ │      └───┬────┬────┬────┬────┬────┬────┬────┬────┬────        ││
│ │        11/11 11/12 11/13 11/14 11/15 11/16 11/17               ││
│ │                                                                  ││
│ │ Legend: ● Measurement  ─── Control Limits  — Target           ││
│ │                                                                  ││
│ └──────────────────────────────────────────────────────────────────┘│
│                                                                     │
│ ┌─ Process Capability Analysis ───────────────────────────────────┐│
│ │                                                                  ││
│ │ Cp (Process Capability): 1.25  ✅ (>1.33 is excellent)         ││
│ │ Cpk (Process Capability Index): 1.18  ✅                        ││
│ │                                                                  ││
│ │ Process Mean: 501.2g                                            ││
│ │ Standard Deviation: 3.8g                                        ││
│ │                                                                  ││
│ │ Out of Control Events: 2                                        ││
│ │ • Nov 13, 14:35 - Weight 515g (Above UCL)                      ││
│ │ • Nov 17, 09:20 - Weight 485g (Below LCL)                      ││
│ │                                                                  ││
│ └──────────────────────────────────────────────────────────────────┘│
│                                                                     │
│ ┌─ Violation Rules ────────────────────────────────────────────────┐│
│ │                                                                  ││
│ │ Western Electric Rules:                                         ││
│ │ ✅ Rule 1: No points outside control limits (except 2)         ││
│ │ ✅ Rule 2: No 9 consecutive points on same side of mean        ││
│ │ ⚠️ Rule 3: 6 consecutive points increasing/decreasing          ││
│ │ ✅ Rule 4: No 14 consecutive alternating up and down           ││
│ │                                                                  ││
│ └──────────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────┘
```

**Process Capability Calculations:**

```javascript
// Cp - Process Capability (measures potential capability)
const Cp = (UCL - LCL) / (6 * standardDeviation);

// Cpk - Process Capability Index (measures actual capability considering centering)
const Cpk = Math.min(
  (UCL - mean) / (3 * standardDeviation),
  (mean - LCL) / (3 * standardDeviation)
);

// Interpretation:
// Cp/Cpk >= 1.33: Process is capable (Excellent)
// Cp/Cpk = 1.00 - 1.33: Process marginally capable (Good)
// Cp/Cpk < 1.00: Process not capable (Poor)
```

---

## ⚙️ OEE Dashboard Module

### 9.1 OEE Dashboard Screen

**URL:** `/quality/oee`
**Access:** All Users

**Purpose:** Overall Equipment Effectiveness - Real-time production efficiency monitoring

**Page Layout:**
```
┌─────────────────────────────────────────────────────────────────────┐
│ OEE Dashboard - Overall Equipment Effectiveness                    │
│                                                                     │
│ [Production Line ▼] [Date Range ▼] [Refresh Every: 5s ▼] [Export] │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│ ┌─ Current OEE (Live) ─────────────────────────────────────────────┐│
│ │                                                                  ││
│ │            ┌──────────────────────────┐                         ││
│ │            │                          │                         ││
│ │            │         87.5%            │  ✅ Excellent          ││
│ │            │       OEE Score          │                         ││
│ │            │                          │                         ││
│ │            └──────────────────────────┘                         ││
│ │                                                                  ││
│ │  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐  ││
│ │  │  Availability   │ │  Performance    │ │    Quality      │  ││
│ │  │                 │ │                 │ │                 │  ││
│ │  │     92.3%       │ │     95.0%       │ │     99.8%       │  ││
│ │  │   ✅ Good      │ │   ✅ Good      │ │  ✅ Excellent  │  ││
│ │  │                 │ │                 │ │                 │  ││
│ │  │ [Progress Bar]  │ │ [Progress Bar]  │ │ [Progress Bar]  │  ││
│ │  └─────────────────┘ └─────────────────┘ └─────────────────┘  ││
│ │                                                                  ││
│ │  OEE = Availability × Performance × Quality                     ││
│ │  87.5% = 92.3% × 95.0% × 99.8%                                  ││
│ │                                                                  ││
│ └──────────────────────────────────────────────────────────────────┘│
│                                                                     │
│ ┌─ Detailed Metrics ───────────────────────────────────────────────┐│
│ │                                                                  ││
│ │ Availability Breakdown:                                         ││
│ │ • Planned Production Time: 480 minutes (8 hours)               ││
│ │ • Downtime: 37 minutes                                         ││
│ │ • Operating Time: 443 minutes                                  ││
│ │ • Availability: (443 / 480) × 100 = 92.3%                      ││
│ │                                                                  ││
│ │ Performance Breakdown:                                          ││
│ │ • Ideal Cycle Time (TACT): 30 seconds/unit                     ││
│ │ • Actual Cycle Time: 31.58 seconds/unit                        ││
│ │ • Performance: (30 / 31.58) × 100 = 95.0%                      ││
│ │                                                                  ││
│ │ Quality Breakdown:                                              ││
│ │ • Total Units Produced: 850 units                              ││
│ │ • Good Units: 848 units                                        ││
│ │ • Rejected Units: 2 units                                      ││
│ │ • Quality: (848 / 850) × 100 = 99.8%                           ││
│ │                                                                  ││
│ └──────────────────────────────────────────────────────────────────┘│
│                                                                     │
│ ┌─ Downtime Analysis ──────────────────────────────────────────────┐│
│ │                                                                  ││
│ │ Top Downtime Reasons Today:                                     ││
│ │                                                                  ││
│ │ 1. Setup/Changeover         15 min (40.5%)  [██████████░░░░░] ││
│ │ 2. Minor Stoppage           12 min (32.4%)  [████████░░░░░░░] ││
│ │ 3. Material Shortage         7 min (18.9%)  [█████░░░░░░░░░░] ││
│ │ 4. Maintenance               3 min (8.1%)   [██░░░░░░░░░░░░░] ││
│ │                                                                  ││
│ │ [View Detailed Downtime Log]                                    ││
│ │                                                                  ││
│ └──────────────────────────────────────────────────────────────────┘│
│                                                                     │
│ ┌─ OEE Trend (Last 7 Days) ────────────────────────────────────────┐│
│ │                                                                  ││
│ │ [Line Chart with 3 lines: Availability, Performance, Quality]   ││
│ │                                                                  ││
│ │ 100% ┤                                                          ││
│ │  95% ┤        Quality ──────────────────────────────           ││
│ │  90% ┤    Availability ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─             ││
│ │  85% ┤  Performance ············                               ││
│ │      └───┬────┬────┬────┬────┬────┬────┬────                  ││
│ │        11/11 11/12 11/13 11/14 11/15 11/16 11/17               ││
│ │                                                                  ││
│ │ Average OEE (7 days): 86.2%                                     ││
│ │ Today vs Average: +1.3% (Improvement)                           ││
│ │                                                                  ││
│ └──────────────────────────────────────────────────────────────────┘│
│                                                                     │
│ ┌─ Production Orders OEE Summary ──────────────────────────────────┐│
│ │                                                                  ││
│ │ ┌──────────────────────────────────────────────────────────────┐││
│ │ │ PO ID │Product       │Planned│Produced│OEE  │A%  │P%  │Q%  │││
│ │ ├──────────────────────────────────────────────────────────────┤││
│ │ │ PO-098│BOTTLE-ORANGE │110    │105     │88.5%│92% │96% │100%│││
│ │ │ PO-099│BOTTLE-BLUE   │220    │210     │86.2%│91% │95% │99% │││
│ │ │ PO-100│BOTTLE-GREEN  │165    │160     │87.8%│93% │94% │100%│││
│ │ └──────────────────────────────────────────────────────────────┘││
│ │                                                                  ││
│ └──────────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────┘
```

**OEE Calculation Formulas:**

```javascript
// 1. AVAILABILITY
// Measures the percentage of scheduled time that the operation is available to operate
const plannedProductionTime = 480; // minutes (8 hour shift)
const downtime = 37; // minutes (from SCADA StationDown events)
const operatingTime = plannedProductionTime - downtime;
const availability = (operatingTime / plannedProductionTime) * 100;
// Result: (443 / 480) × 100 = 92.3%

// 2. PERFORMANCE
// Measures the speed at which the operation runs as a percentage of its designed speed
const idealCycleTime = 30; // seconds (TACT Time from Production Order)
const totalUnitsProduced = 850;
const actualOperatingTime = 443 * 60; // convert to seconds
const actualCycleTime = actualOperatingTime / totalUnitsProduced;
const performance = (idealCycleTime / actualCycleTime) * 100;
// Result: (30 / 31.58) × 100 = 95.0%

// 3. QUALITY
// Measures what percentage of units produced meet quality standards
const goodUnits = 848; // from Quality Inspection
const totalProduced = 850;
const quality = (goodUnits / totalProduced) * 100;
// Result: (848 / 850) × 100 = 99.8%

// 4. OEE (Overall Equipment Effectiveness)
const OEE = (availability / 100) * (performance / 100) * (quality / 100) * 100;
// Result: (0.923) × (0.950) × (0.998) × 100 = 87.5%
```

**OEE Rating Scale:**

| OEE Score | Rating | Color | Description |
|-----------|--------|-------|-------------|
| >= 85% | World Class | #52c41a | Excellent - Best in class performance |
| 70-84% | Good | #73d13d | Good - Room for improvement |
| 60-69% | Fair | #faad14 | Fair - Significant losses |
| < 60% | Poor | #f5222d | Poor - Unacceptable performance |

---

**OEE Data Sources:**

1. **Availability:** From Mock SCADA
   - `StationDown` tag events → Downtime
   - Planned production time from shift schedule

2. **Performance:** From Mock SCADA + Production Order
   - `CycleTime` tag → Actual cycle time
   - `TACTTime` from Production Order → Ideal cycle time

3. **Quality:** From Quality Inspection
   - `PassedQty` / `InspectedQty` → Quality rate

---

This concludes Part 3. Continue?
