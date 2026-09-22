// Quality Inspection Generator
// Generates quality inspections linked to production orders

import { BaseGenerator } from './base-generator';
import { SAMPLE_INSPECTORS } from './sample-data-catalog';

export class QualityGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get production orders that are ready for inspection
    const [productionOrders]: any = await this.executeQuery(
      `SELECT production_order_id, produced_qty, good_count, reject_count, end_date, status
       FROM production_orders
       WHERE status IN ('completed', 'quality_check')
       AND produced_qty > 0`
    );

    if (productionOrders.length === 0) {
      return 0;
    }

    const selectedOrders = productionOrders;

    const dispositionDistribution = [
      { disposition: 'accept', weight: 70 },
      { disposition: 'conditional_accept', weight: 20 },
      { disposition: 'reject', weight: 10 },
    ];

    const capTightnessOptions = ['Tight', 'Normal', 'Loose'];
    const leakTestOptions = ['Pass', 'Pass', 'Marginal'];

    let count = 0;
    for (let i = 0; i < selectedOrders.length; i++) {
      try {
        const po = selectedOrders[i];
        const qualityId = `QI-${this.tenantId}-${String(i + 1).padStart(5, '0')}`;
        
        const inspectedQty = po.produced_qty || this.randomInt(100, 1000);
        const disposition = this.selectByWeight(dispositionDistribution);
        
        // Calculate passed/failed based on disposition
        let passed = 0;
        let failed = 0;
        if (disposition === 'accept') {
          passed = Math.floor(inspectedQty * this.randomDecimal(0.95, 1.0));
          failed = inspectedQty - passed;
        } else if (disposition === 'conditional_accept') {
          passed = Math.floor(inspectedQty * this.randomDecimal(0.85, 0.94));
          failed = inspectedQty - passed;
        } else {
          passed = Math.floor(inspectedQty * this.randomDecimal(0.70, 0.84));
          failed = inspectedQty - passed;
        }

        const passRate = inspectedQty > 0 ? (passed / inspectedQty) * 100 : 0;

        // Defect counts
        const visualDefects = Math.floor(failed * this.randomDecimal(0.2, 0.4));
        const dimensionIssues = Math.floor(failed * this.randomDecimal(0.1, 0.3));
        const weightDeviation = Math.floor(failed * this.randomDecimal(0.1, 0.2));
        const capDefects = Math.floor(failed * this.randomDecimal(0.1, 0.2));
        const labelIssues = Math.floor(failed * this.randomDecimal(0.05, 0.15));
        const otherDefects = failed - visualDefects - dimensionIssues - weightDeviation - capDefects - labelIssues;

        const inspectionDate = po.end_date ? new Date(po.end_date) : this.randomDateInPast();
        inspectionDate.setHours(inspectionDate.getHours() + 4);
        const inspector = SAMPLE_INSPECTORS[i % SAMPLE_INSPECTORS.length];
        const capTightness = this.randomElement(capTightnessOptions);
        const ballCount = 1;
        const ballColorMatch = true;
        const leakTest = this.randomElement(leakTestOptions);
        const visualDefectsText = visualDefects > 0 ? 'Surface scratches, discoloration' : null;
        const otherDescription = otherDefects > 0 ? 'Other quality issues detected' : null;
        const inspectionResult = disposition === 'reject' ? 'fail' : 'pass';
        const rejectionReason = disposition === 'reject' ? 'Quality standards not met' : null;
        const approvedForShipping = disposition !== 'reject';
        const remarks = approvedForShipping
          ? `Inspection cleared for dispatch against ${po.production_order_id}`
          : `Hold shipment until rework is completed for ${po.production_order_id}`;
        const status = 'completed';
        const userEmail = await this.getRandomUserEmail();

        // Check if inspection exists
        const [existing]: any = await this.executeQuery(
          'SELECT * FROM quality_inspections WHERE quality_id = ?',
          [qualityId]
        );

        if (existing.length === 0) {
          await this.executeQuery(
            `INSERT INTO quality_inspections (
              quality_id, production_order_id, inspection_date, inspector,
              inspected_qty, passed, failed, pass_rate, cap_tightness,
              ball_count, ball_color_match, leak_test, visual_defects,
              visual_defects_text, dimension_issues, weight_deviation,
              cap_defects, label_issues, other_defects, other_description,
              inspection_result, rejection_reason, approved_for_shipping,
              remarks, disposition, status, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              qualityId,
              po.production_order_id,
              this.formatDateTime(inspectionDate),
              inspector,
              inspectedQty,
              passed,
              failed,
              passRate,
              capTightness,
              ballCount,
              ballColorMatch,
              leakTest,
              visualDefects,
              visualDefectsText,
              dimensionIssues,
              weightDeviation,
              capDefects,
              labelIssues,
              otherDefects,
              otherDescription,
              inspectionResult,
              rejectionReason,
              approvedForShipping,
              remarks,
              disposition,
              status,
              userEmail,
            ]
          );
          count++;
        }
      } catch (error: any) {
        console.warn(`Could not create quality inspection ${i + 1}:`, error.message);
      }
    }

    return count;
  }

  private selectByWeight<T extends { weight: number; disposition?: string }>(items: T[]): string {
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;
    for (const item of items) {
      random -= item.weight;
      if (random <= 0) {
        return (item as any).disposition || (item as any).status;
      }
    }
    return (items[0] as any).disposition || (items[0] as any).status;
  }
}

