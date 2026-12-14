// Hand-kept circuit facts that no API provides, keyed by OpenF1 / MultiViewer circuit_key.
//
// FAN_NAMES: what drivers and fans call the place.
// LAP_RECORDS: the official lap record (fastest race lap on the current layout).
//   `since` is the year the current layout was first raced, so older laps never count.
//   The app also checks OpenF1 race laps (2023 onwards) and shows a faster one if found,
//   so a record broken after this table was written still appears.
//   Last checked: December 2026. Verify against the FIA / F1 figures when updating.

export const FAN_NAMES: Record<number, string> = {
  2: 'Silverstone',
  4: 'Hungaroring',
  7: 'Spa',
  9: 'COTA',
  10: 'Albert Park',
  12: 'Sepang',
  14: 'Interlagos',
  15: 'Barcelona',
  19: 'Red Bull Ring',
  22: 'Monaco',
  23: 'Gilles Villeneuve',
  39: 'Monza',
  46: 'Suzuka',
  49: 'Shanghai',
  55: 'Zandvoort',
  61: 'Marina Bay',
  63: 'Bahrain',
  65: 'Hermanos Rodríguez',
  70: 'Yas Marina',
  144: 'Baku',
  149: 'Jeddah Corniche',
  150: 'Lusail',
  151: 'Miami',
  152: 'Las Vegas Strip',
  153: 'Madring',
}

export interface LapRecord {
  /** Seconds. */
  time: number
  driver: string
  year: number
  /** First year of the current layout. */
  since: number
}

export const LAP_RECORDS: Record<number, LapRecord> = {
  2: { time: 87.097, driver: 'Max Verstappen', year: 2020, since: 2011 },
  4: { time: 76.627, driver: 'Lewis Hamilton', year: 2020, since: 2003 },
  7: { time: 104.701, driver: 'Sergio Pérez', year: 2024, since: 2007 },
  9: { time: 96.169, driver: 'Charles Leclerc', year: 2019, since: 2012 },
  10: { time: 79.813, driver: 'Charles Leclerc', year: 2024, since: 2022 },
  14: { time: 70.54, driver: 'Valtteri Bottas', year: 2018, since: 1990 },
  15: { time: 75.743, driver: 'Oscar Piastri', year: 2025, since: 2023 },
  19: { time: 65.619, driver: 'Carlos Sainz', year: 2020, since: 1997 },
  22: { time: 72.909, driver: 'Lewis Hamilton', year: 2021, since: 2015 },
  23: { time: 73.078, driver: 'Valtteri Bottas', year: 2019, since: 2002 },
  39: { time: 80.901, driver: 'Lando Norris', year: 2025, since: 2000 },
  46: { time: 90.965, driver: 'Kimi Antonelli', year: 2025, since: 2003 },
  49: { time: 92.238, driver: 'Michael Schumacher', year: 2004, since: 2004 },
  55: { time: 71.097, driver: 'Lewis Hamilton', year: 2021, since: 2020 },
  61: { time: 93.808, driver: 'Lewis Hamilton', year: 2025, since: 2023 },
  63: { time: 91.447, driver: 'Pedro de la Rosa', year: 2005, since: 2005 },
  65: { time: 77.774, driver: 'Valtteri Bottas', year: 2021, since: 2015 },
  70: { time: 85.637, driver: 'Kevin Magnussen', year: 2024, since: 2021 },
  144: { time: 103.009, driver: 'Charles Leclerc', year: 2019, since: 2016 },
  149: { time: 90.734, driver: 'Lewis Hamilton', year: 2021, since: 2021 },
  150: { time: 82.384, driver: 'Lando Norris', year: 2024, since: 2023 },
  151: { time: 89.708, driver: 'Max Verstappen', year: 2023, since: 2022 },
  152: { time: 94.876, driver: 'Lando Norris', year: 2024, since: 2023 },
}

export function fanName(circuitKey: number, fallback: string): string {
  return FAN_NAMES[circuitKey] ?? fallback
}

/** Lap length (km) and scheduled Grand Prix laps. Not in OpenF1; f1api.dev's figures were too unreliable (checked 2026-12). */
export interface TrackFacts {
  km: number
  laps: number
}

export const TRACK: Record<number, TrackFacts> = {
  2: { km: 5.891, laps: 52 },
  4: { km: 4.381, laps: 70 },
  6: { km: 4.909, laps: 63 },
  7: { km: 7.004, laps: 44 },
  9: { km: 5.513, laps: 56 },
  10: { km: 5.278, laps: 58 },
  14: { km: 4.309, laps: 71 },
  15: { km: 4.657, laps: 66 },
  19: { km: 4.318, laps: 71 },
  22: { km: 3.337, laps: 78 },
  23: { km: 4.361, laps: 70 },
  39: { km: 5.793, laps: 53 },
  46: { km: 5.807, laps: 53 },
  49: { km: 5.451, laps: 56 },
  55: { km: 4.259, laps: 72 },
  61: { km: 4.94, laps: 62 },
  63: { km: 5.412, laps: 57 },
  65: { km: 4.304, laps: 71 },
  70: { km: 5.281, laps: 58 },
  144: { km: 6.003, laps: 51 },
  149: { km: 6.174, laps: 50 },
  150: { km: 5.419, laps: 57 },
  151: { km: 5.412, laps: 57 },
  152: { km: 6.201, laps: 50 },
  153: { km: 5.474, laps: 57 },
}
