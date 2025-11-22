// Raw Material Constants
// Five predefined raw materials for the ERP system

export const RAW_MATERIALS = {
  BOTTLE: {
    code: 'BTL-EMPTY',
    name: 'Bottle',
    description: 'Empty Bottle',
  },
  BALL_GREEN: {
    code: 'BALL-GREEN',
    name: 'Ball-Green',
    description: 'Green Balls',
  },
  BALL_BLUE: {
    code: 'BALL-BLUE',
    name: 'Ball-Blue',
    description: 'Blue Balls',
  },
  BALL_ORANGE: {
    code: 'BALL-ORANGE',
    name: 'Ball-Orange',
    description: 'Orange Balls',
  },
  CAP: {
    code: 'CAP-STD',
    name: 'Bottle Cap',
    description: 'Standard Bottle Cap',
  },
} as const;

export const RAW_MATERIAL_CODES = [
  RAW_MATERIALS.BOTTLE.code,
  RAW_MATERIALS.BALL_GREEN.code,
  RAW_MATERIALS.BALL_BLUE.code,
  RAW_MATERIALS.BALL_ORANGE.code,
  RAW_MATERIALS.CAP.code,
] as const;

export const RAW_MATERIAL_LIST = Object.values(RAW_MATERIALS);

export const MAX_BOM_MATERIALS = 5;

export function isValidRawMaterialCode(code: string): boolean {
  return RAW_MATERIAL_CODES.includes(code as typeof RAW_MATERIAL_CODES[number]);
}

export function getRawMaterialByCode(code: string) {
  return RAW_MATERIAL_LIST.find(material => material.code === code);
}

