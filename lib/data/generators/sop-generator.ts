// SOP Generator
// Generates SOP library entries

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';

export class SOPGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Generate 10-15 SOPs
    const sopCount = this.randomInt(10, 15);

    const categories = ['station_operation', 'product', 'general', 'maintenance'];
    const titles = [
      'Injection Molding Procedure',
      'Quality Inspection Process',
      'Material Handling Guidelines',
      'Equipment Setup Procedure',
      'Safety Protocols',
      'Product Assembly Steps',
      'Packaging Standards',
      'Maintenance Checklist',
      'Troubleshooting Guide',
      'Changeover Procedure',
    ];

    const linkedEntities = ['Station 1', 'Station 2', 'Line A', 'Line B', 'Product A', 'Product B'];

    let count = 0;
    for (let i = 1; i <= sopCount; i++) {
      try {
        const sopCode = `SOP-${this.tenantId}-${String(i).padStart(3, '0')}`;
        const title = this.randomElement(titles) + ` ${i}`;
        const category = this.randomElement(categories);
        const linkedEntity = this.randomBoolean() ? this.randomElement(linkedEntities) : null;
        const version = `${this.randomInt(1, 3)}.${this.randomInt(0, 9)}`;
        const fileName = `sop-${sopCode.toLowerCase()}.pdf`;
        const filePath = `/sops/${this.tenantId}/${fileName}`;
        const fileSize = this.randomInt(100000, 5000000); // 100KB to 5MB
        const description = `Standard Operating Procedure for ${title}`;
        const status = 'active';
        const userEmail = await this.getRandomUserEmail();

        // Check if SOP exists
        const [existing]: any = await this.connection.execute(
          'SELECT * FROM sop_library WHERE sop_code = ?',
          [sopCode]
        );

        if (existing.length === 0) {
          await this.connection.execute(
            `INSERT INTO sop_library (
              sop_code, title, category, linked_entity, version,
              file_name, file_path, file_size, description, status, uploaded_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              sopCode,
              title,
              category,
              linkedEntity,
              version,
              fileName,
              filePath,
              fileSize,
              description,
              status,
              userEmail,
            ]
          );
          count++;
        }
      } catch (error: any) {
        console.warn(`Could not create SOP ${i}:`, error.message);
      }
    }

    return count;
  }
}

