// Static Shift Definitions
// Three fixed shifts for the ERP system

export const SHIFTS = {
  A: {
    id: 'A',
    name: 'Shift A',
    startTime: '06:00',
    endTime: '14:00',
    description: '06:00 - 14:00',
  },
  B: {
    id: 'B',
    name: 'Shift B',
    startTime: '14:00',
    endTime: '22:00',
    description: '14:00 - 22:00',
  },
  C: {
    id: 'C',
    name: 'Shift C',
    startTime: '22:00',
    endTime: '06:00',
    description: '22:00 - 06:00',
  },
} as const;

export const SHIFT_OPTIONS = [
  { value: 'A', label: 'Shift A (06:00 - 14:00)' },
  { value: 'B', label: 'Shift B (14:00 - 22:00)' },
  { value: 'C', label: 'Shift C (22:00 - 06:00)' },
];

export const VALID_SHIFT_IDS = ['A', 'B', 'C'] as const;

export type ShiftId = typeof VALID_SHIFT_IDS[number];

export function isValidShiftId(shiftId: string | null | undefined): shiftId is ShiftId {
  return shiftId !== null && shiftId !== undefined && VALID_SHIFT_IDS.includes(shiftId as ShiftId);
}

export function getShiftDescription(shiftId: string | null | undefined): string {
  if (!shiftId) return '-';
  const shift = SHIFTS[shiftId as ShiftId];
  return shift ? shift.description : shiftId;
}

