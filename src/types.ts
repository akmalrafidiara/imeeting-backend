export interface Booking {
  id?: number;
  unit: string;
  room: string;
  capacity: string;
  date: string;
  startTime: string;
  endTime: string;
  participants: number;
  consumption: string[] | string;
  consumptionNominal: number;
}
