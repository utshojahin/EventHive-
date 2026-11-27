export type BookingStatus = "confirmed" | "cancelled";

export interface IBooking {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string | number;
  status: BookingStatus;
  created_at: Date;
  updated_at: Date;
}

export interface IUserBookingListItem {
  id: number;
  event: {
    id: number;
    title: string;
    date: Date;
    location: string;
  };
  tickets_booked: number;
  total_price: string | number;
  status: BookingStatus;
  created_at: Date;
}

export interface ICreateBookingPayload {
  event_id: number;
  tickets_booked: number;
}
