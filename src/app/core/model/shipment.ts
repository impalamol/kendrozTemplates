export interface Shipment {
  id?: number;
  buyOrderId?: number;
  buyOrderNumber?: string;
  carrier?: string;
  trackingNumber?: string;
  status?: string;
  statusLabel?: string;
  labelUrl?: string;
  estimatedDeliveryDate?: Date;
  lastError?: string;
  lastTrackedDate?: Date;
  bookingAttempts?: number;
  createDate?: Date;
  updateDate?: Date;
  deleteDate?: Date;
  createById?: number;
  updateById?: number;
  deleteById?: number;
  isDelete?: boolean;
}
