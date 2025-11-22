// Station Name Constants
// Six fixed stations for the production line

export const STATIONS = {
  BOTTLE_FEEDING: 'Bottle Feeding station',
  SORTING_FILLING: 'Sorting and filling station',
  CAPPING: 'Capping Station',
  INSPECTION: 'Inspection station',
  STORING: 'Storing station',
  COBOT: 'COBOT Station',
} as const;

export const STATION_LIST = [
  STATIONS.BOTTLE_FEEDING,
  STATIONS.SORTING_FILLING,
  STATIONS.CAPPING,
  STATIONS.INSPECTION,
  STATIONS.STORING,
  STATIONS.COBOT,
] as const;

export const STATION_OPTIONS = STATION_LIST.map(station => ({
  value: station,
  label: station,
}));

export function isValidStation(station: string | null | undefined): boolean {
  return station !== null && station !== undefined && STATION_LIST.includes(station as typeof STATION_LIST[number]);
}

