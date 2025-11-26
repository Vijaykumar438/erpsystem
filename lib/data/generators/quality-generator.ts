// Quality Inspection Generator
// Generates quality inspections linked to production orders

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';

export class QualityGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get production orders that are completed or in progress
    const [productionOrders]: any = await this.connection.execute(
      `SELECT production_order_id, produced_qty, good_count, reject_count
       FROM production_orders
       WHERE status IN ('completed', 'quality_check', 'in_progress')
       AND produced_qty > 0`
    );

    if (productionOrders.length === 0) {
      return 0;
    }

    // Scale count based on months: 6 months = 400-800, 12 months = 800-1600, 18 months = 1200-2400
    // Increased for load testing
    const baseMin = 400;
    const baseMax = 800;
    const multiplier = this.months / 6;
    const inspectionCount = Math.min(
      this.randomInt(
        Math.floor(baseMin * multiplier),
        Math.floor(baseMax * multiplier)
      ),
      productionOrders.length
    );
    const selectedOrders = this.shuffleArray([...productionOrders]).slice(0, inspectionCount);

    const dispositionDistribution = [
      { disposition: 'accept', weight: 70 },
      { disposition: 'conditional_accept', weight: 20 },
      { disposition: 'reject', weight: 10 },
    ];

    const inspectors = ['Quality Inspector 1', 'Quality Inspector 2', 'John Doe', 'Jane Smith', 'QA Manager'];
    const capTightnessOptions = ['Tight', 'Normal', 'Loose'];
    const leakTestOptions = ['Pass', 'Fail', 'Marginal'];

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

        const inspectionDate = this.randomDateInPast(); // Uses this.months from constructor
        const inspector = this.randomElement(inspectors);
        const capTightness = this.randomElement(capTightnessOptions);
        const ballCount = this.randomInt(0, 5);
        const ballColorMatch = this.randomBoolean();
        const leakTest = this.randomElement(leakTestOptions);
        const visualDefectsText = visualDefects > 0 ? 'Surface scratches, discoloration' : null;
        const otherDescription = otherDefects > 0 ? 'Other quality issues detected' : null;
        const inspectionResult = disposition === 'accept' ? 'PASS' : disposition === 'conditional_accept' ? 'CONDITIONAL' : 'FAIL';
        const rejectionReason = disposition === 'reject' ? 'Quality standards not met' : null;
        const approvedForShipping = disposition !== 'reject';
        const remarks = this.randomBoolean() ? `Quality inspection notes for ${po.production_order_id}` : null;
        const status = 'completed';
        const userEmail = await this.getRandomUserEmail();

        // Check if inspection exists
        const [existing]: any = await this.connection.execute(
          'SELECT * FROM quality_inspections WHERE quality_id = ?',
          [qualityId]
        );

        if (existing.length === 0) {
          await this.connection.execute(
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

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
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

