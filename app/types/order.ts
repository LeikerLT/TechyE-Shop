import type { RowDataPacket } from "mysql2";

export interface OrderItemProps extends RowDataPacket {
  Id: number;
  OrderId: number;
  ProductId: number;
  Price: number;
  Quantity: number;
  Name?: string;
  ImageUrl?: string;
}

export interface OrderProps extends RowDataPacket {
  Id: number;
  UserId: number;
  OrderStatus: string;
  StripeSessionId?: string | null;
  TotalAmount: number;
  Timestamp?: string | null;
  TrackingNumber?: string | null;
  TrackingUrl?: string | null;
  items?: string | null;
}
