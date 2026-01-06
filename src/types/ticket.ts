export interface Ticket {
  app_id: string;
  app_date: string | null;
  result_date: string | null;
  event_name: string | null;
  event_date: string | null;
  amount: number;
  pay_flg: boolean;
  result: number;
}
