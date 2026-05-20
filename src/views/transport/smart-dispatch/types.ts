export type DispatchTaskStatus = 'pending' | 'recommended' | 'dispatched'

export type CarrierType = 'owned' | 'fleet' | 'individual'

export type RecommendLevel = 'S' | 'A' | 'B'

export interface DispatchConstraint {
  label: string
  value: string
  required?: boolean
  warning?: boolean
}

export interface DispatchTask {
  id: number
  waybillNo: string
  customerName: string
  cargoName: string
  coldChainType: string
  requiredTemperature: string
  loadingAddress: string
  unloadingAddress: string
  planLoadTime: string
  planArriveTime: string
  cargoWeight: string
  expectedFreight: number
  status: DispatchTaskStatus
  priority: 'high' | 'medium' | 'low'
  constraints: DispatchConstraint[]
}

export interface DispatchCandidate {
  id: number
  carrierType: CarrierType
  driverOrCarrier: string
  vehicle: string
  vehicleType: string
  currentLocation: string
  distanceToPickup: number
  arrivalMinutes: number
  estimatedCost: number
  distanceScore: number
  vehicleTypeScore: number
  temperatureScore: number
  costScore: number
  driverStatusScore: number
  punctualityScore: number
  riskFactor: number
  recommendReasons: string[]
  riskTips: string[]
}

export interface DispatchRecommendation extends DispatchCandidate {
  level: RecommendLevel
  score: number
  estimatedProfit: number
  profitRate: number
}

export interface DispatchSummary {
  pendingCount: number
  recommendedCount: number
  todayMatchedCount: number
  highRiskCount: number
}
