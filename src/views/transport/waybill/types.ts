export type WaybillStatus = 'pending_dispatch' | 'transporting' | 'completed' | 'exception'

export type TemperatureStatus = 'normal' | 'warning' | 'abnormal'

export type FeeStatus = 'unsettled' | 'settling' | 'settled'

export interface WaybillTrackRecord {
  time: string
  title: string
  description: string
}

export interface WaybillTemperatureRecord {
  time: string
  temperature: string
  status: TemperatureStatus
  remark: string
}

export interface WaybillItem {
  id: number
  waybillNo: string
  customerName: string
  route: string
  origin: string
  destination: string
  cargoName: string
  cargoWeight: string
  coldChainType: string
  requiredTemperature: string
  realTimeTemperature: string
  driverName: string
  driverPhone: string
  plateNo: string
  vehicleType: string
  status: WaybillStatus
  tempControlStatus: TemperatureStatus
  feeStatus: FeeStatus
  feeAmount: number
  createTime: string
  remark: string
  tracks: WaybillTrackRecord[]
  temperatureRecords: WaybillTemperatureRecord[]
}

export interface WaybillSearchParams {
  current: number
  size: number
  waybillNo?: string
  customerName?: string
  driverName?: string
  plateNo?: string
  status?: WaybillStatus | ''
  tempControlStatus?: TemperatureStatus | ''
  feeStatus?: FeeStatus | ''
  routeCity?: string
  dateRange?: string[]
}

export type WaybillFormData = Omit<
  WaybillItem,
  'id' | 'tracks' | 'temperatureRecords' | 'createTime' | 'realTimeTemperature'
> & {
  id?: number
  createTime?: string
  realTimeTemperature?: string
}
