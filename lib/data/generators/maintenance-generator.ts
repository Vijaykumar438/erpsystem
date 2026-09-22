// Maintenance Generator
// Generates maintenance records

import { BaseGenerator } from './base-generator';

export class MaintenanceGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Generate 15-25 maintenance records
    // Scale count based on months: 6 months = 15-25, 12 months = 30-50, 18 months = 45-75
    const baseMin = 15;
    const baseMax = 25;
    const multiplier = this.months / 6;
    const minCount = Math.max(1, Math.floor(baseMin * multiplier));
    const maxCount = Math.max(minCount, Math.floor(baseMax * multiplier));
    const maintenanceCount = this.randomInt(
      minCount,
      maxCount
    );

    const equipmentNames = [
      'Injection Molding Machine 1',
      'Injection Molding Machine 2',
      'Blow Molding Machine',
      'Assembly Line A',
      'Assembly Line B',
      'Packaging Machine',
      'Quality Testing Equipment',
      'Conveyor Belt System',
    ];

    const maintenanceTypes = ['preventive', 'corrective', 'predictive'];
    const technicians = ['Tech 1', 'Tech 2', 'Maintenance Manager', 'John Doe', 'Jane Smith'];
    const statuses = ['completed', 'in_progress', 'scheduled', 'cancelled'];

    const statusDistribution = [
      { status: 'completed', weight: 60 },
      { status: 'in_progress', weight: 15 },
      { status: 'scheduled', weight: 20 },
      { status: 'cancelled', weight: 5 },
    ];

    let count = 0;
    for (let i = 1; i <= maintenanceCount; i++) {
      try {
        const maintenanceId = `MNT-${this.tenantId}-${String(i).padStart(3, '0')}`;
        const equipmentName = this.randomElement(equipmentNames);
        const maintenanceType = this.randomElement(maintenanceTypes);
        const status = this.selectByWeight(statusDistribution);
        
        const startDate = this.randomDateInPast(); // Uses this.months from constructor
        const endDate = new Date(startDate);
        endDate.setHours(endDate.getHours() + this.randomInt(2, 24));
        
        const plannedStartDate = new Date(startDate);
        plannedStartDate.setHours(plannedStartDate.getHours() - this.randomInt(0, 2));
        
        const plannedEndDate = new Date(endDate);
        plannedEndDate.setHours(plannedEndDate.getHours() + this.randomInt(0, 2));
        
        let actualStartDate = null;
        let actualEndDate = null;
        let completedAt = null;
        
        if (status === 'completed' || status === 'in_progress') {
          actualStartDate = startDate;
          actualEndDate = endDate;
        }
        if (status === 'completed') {
          completedAt = endDate;
        }

        const estimatedDuration = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60));
        const description = `${maintenanceType} maintenance for ${equipmentName}`;
        const assignedTechnician = status !== 'scheduled' ? this.randomElement(technicians) : null;
        const userEmail = await this.getRandomUserEmail();

        // Check if maintenance exists
        const [existing]: any = await this.executeQuery(
          'SELECT * FROM maintenance WHERE maintenance_id = ?',
          [maintenanceId]
        );

        if (existing.length === 0) {
          await this.executeQuery(
            `INSERT INTO maintenance (
              maintenance_id, equipment_name, maintenance_type,
              planned_start_date, planned_end_date, actual_start_date, actual_end_date,
              start_date, end_date, estimated_duration, description,
              assigned_technician, status, created_by, completed_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              maintenanceId,
              equipmentName,
              maintenanceType,
              this.formatDateTime(plannedStartDate),
              this.formatDateTime(plannedEndDate),
              actualStartDate ? this.formatDateTime(actualStartDate) : null,
              actualEndDate ? this.formatDateTime(actualEndDate) : null,
              this.formatDateTime(startDate),
              this.formatDateTime(endDate),
              estimatedDuration,
              description,
              assignedTechnician,
              status,
              userEmail,
              completedAt ? this.formatDateTime(completedAt) : null,
            ]
          );
          count++;
        }
      } catch (error: any) {
        console.warn(`Could not create maintenance ${i}:`, error.message);
      }
    }

    return count;
  }

  private selectByWeight<T extends { weight: number; status: string }>(items: T[]): string {
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;
    for (const item of items) {
      random -= item.weight;
      if (random <= 0) {
        return item.status;
      }
    }
    return items[0].status;
  }
}

