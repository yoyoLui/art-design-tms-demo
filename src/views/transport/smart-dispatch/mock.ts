import type {
  CarrierType,
  DispatchCandidate,
  DispatchRecommendation,
  DispatchSummary,
  DispatchTask,
  DispatchTaskStatus,
  RecommendLevel
} from './types'

let dispatchTasks: DispatchTask[] = [
  {
    id: 1,
    waybillNo: 'WB2024051021',
    customerName: '金马鲜生',
    cargoName: '鲜活水产',
    coldChainType: '冷藏',
    requiredTemperature: '-2°C ~ 4°C',
    loadingAddress: '上海市浦东新区张江高科园区集货大道',
    unloadingAddress: '北京市朝阳区望京SOHO T1地下冷库',
    planLoadTime: '2024-05-10 14:30',
    planArriveTime: '2024-05-11 06:00',
    cargoWeight: '9.6吨',
    expectedFreight: 9500,
    status: 'pending',
    priority: 'high',
    constraints: [
      { label: '硬性约束', value: '需具备冷藏车厢，温控设备可实时回传', required: true },
      { label: '时效要求', value: '预计到场时间不得晚于 14:30', required: true },
      { label: '成本约束', value: '承运成本不高于 8,000 元', warning: true },
      { label: '客户要求', value: '次日 08:00 前送达', required: true }
    ]
  },
  {
    id: 2,
    waybillNo: 'WB2024051022',
    customerName: '叮咚买菜',
    cargoName: '冷冻牛肉',
    coldChainType: '冷冻',
    requiredTemperature: '-20°C ~ -18°C',
    loadingAddress: '广州市白云区冷链产业园 A2 仓',
    unloadingAddress: '深圳市龙岗区平湖冷库',
    planLoadTime: '2024-05-10 15:00',
    planArriveTime: '2024-05-10 20:30',
    cargoWeight: '6.8吨',
    expectedFreight: 5200,
    status: 'pending',
    priority: 'high',
    constraints: [
      { label: '硬性约束', value: '全程冷冻，车厢温度需低于 -18°C', required: true },
      { label: '司机要求', value: '近 30 天无温控异常记录', required: true },
      { label: '车辆要求', value: '7.6 米及以上冷冻车', required: true }
    ]
  },
  {
    id: 3,
    waybillNo: 'WB2024051023',
    customerName: '永辉超市',
    cargoName: '乳制品',
    coldChainType: '冷藏',
    requiredTemperature: '2°C ~ 6°C',
    loadingAddress: '武汉东西湖冷链基地 3 号库',
    unloadingAddress: '长沙雨花区配送中心',
    planLoadTime: '2024-05-10 15:30',
    planArriveTime: '2024-05-10 23:00',
    cargoWeight: '4.2吨',
    expectedFreight: 6800,
    status: 'recommended',
    priority: 'medium',
    constraints: [
      { label: '装卸要求', value: '需要尾板车，支持整托装卸', required: true },
      { label: '温控要求', value: '每 30 分钟上传一次温度记录', required: true }
    ]
  },
  {
    id: 4,
    waybillNo: 'WB2024051024',
    customerName: '顺丰冷运',
    cargoName: '海鲜拼箱',
    coldChainType: '冷藏',
    requiredTemperature: '-1°C ~ 1°C',
    loadingAddress: '青岛城阳水产批发市场',
    unloadingAddress: '济南历城区冷链集散中心',
    planLoadTime: '2024-05-10 16:00',
    planArriveTime: '2024-05-10 22:00',
    cargoWeight: '3.5吨',
    expectedFreight: 4600,
    status: 'pending',
    priority: 'low',
    constraints: [
      { label: '业务要求', value: '拼箱货物需独立分区摆放', warning: true },
      { label: '时效要求', value: '当日 22:00 前送达', required: true }
    ]
  }
]

const candidates: DispatchCandidate[] = [
  {
    id: 101,
    carrierType: 'owned',
    driverOrCarrier: '张师傅（ID: DR2021056）',
    vehicle: '沪A12345',
    vehicleType: '9.6米冷藏车',
    currentLocation: '上海嘉定区',
    distanceToPickup: 12.5,
    arrivalMinutes: 42,
    estimatedCost: 7850,
    distanceScore: 96,
    vehicleTypeScore: 98,
    temperatureScore: 96,
    costScore: 90,
    driverStatusScore: 92,
    punctualityScore: 94,
    riskFactor: 0,
    recommendReasons: ['距离装货地仅 12.5km', '车型完全匹配冷藏需求', '历史准点率 94%', '车载温控设备在线'],
    riskTips: ['当前路段拥堵指数 42%，建议提前出发']
  },
  {
    id: 102,
    carrierType: 'fleet',
    driverOrCarrier: '冷链优选车队',
    vehicle: '苏E67890',
    vehicleType: '9.6米冷藏车',
    currentLocation: '苏州昆山',
    distanceToPickup: 58.8,
    arrivalMinutes: 82,
    estimatedCost: 8200,
    distanceScore: 78,
    vehicleTypeScore: 95,
    temperatureScore: 94,
    costScore: 83,
    driverStatusScore: 88,
    punctualityScore: 91,
    riskFactor: 2,
    recommendReasons: ['外部车队履约稳定', '温控设备支持平台直连', '近 90 天投诉率低'],
    riskTips: ['跨城到场距离较远', '成本略高于预算上限']
  },
  {
    id: 103,
    carrierType: 'individual',
    driverOrCarrier: '王师傅（散单司机）',
    vehicle: '浙B45678',
    vehicleType: '7.6米冷藏车',
    currentLocation: '杭州余杭',
    distanceToPickup: 164.2,
    arrivalMinutes: 145,
    estimatedCost: 7200,
    distanceScore: 62,
    vehicleTypeScore: 82,
    temperatureScore: 88,
    costScore: 96,
    driverStatusScore: 84,
    punctualityScore: 86,
    riskFactor: 5,
    recommendReasons: ['报价较低，成本优势明显', '司机当前可接单', '冷藏设备最近一次检测正常'],
    riskTips: ['到场时间存在延误风险', '车型装载余量偏紧']
  },
  {
    id: 104,
    carrierType: 'owned',
    driverOrCarrier: '李师傅（ID: DR2021088）',
    vehicle: '粤B88991',
    vehicleType: '7.6米冷冻车',
    currentLocation: '广州白云区',
    distanceToPickup: 9.8,
    arrivalMinutes: 35,
    estimatedCost: 4300,
    distanceScore: 98,
    vehicleTypeScore: 97,
    temperatureScore: 98,
    costScore: 92,
    driverStatusScore: 95,
    punctualityScore: 93,
    riskFactor: 0,
    recommendReasons: ['距离装货仓最近', '冷冻车型与温区完全匹配', '司机当前空闲'],
    riskTips: []
  },
  {
    id: 105,
    carrierType: 'fleet',
    driverOrCarrier: '华南冷链车队',
    vehicle: '粤S30678',
    vehicleType: '9.6米冷冻车',
    currentLocation: '佛山南海',
    distanceToPickup: 31.4,
    arrivalMinutes: 60,
    estimatedCost: 4550,
    distanceScore: 88,
    vehicleTypeScore: 98,
    temperatureScore: 97,
    costScore: 89,
    driverStatusScore: 90,
    punctualityScore: 90,
    riskFactor: 1,
    recommendReasons: ['长期合作车队', '冷冻设备冗余能力强', '可承接大吨位货物'],
    riskTips: ['到场需经过城区拥堵路段']
  }
]

const wait = (time = 180) => new Promise((resolve) => setTimeout(resolve, time))

const clamp = (value: number) => Math.max(0, Math.min(100, value))

const getCarrierText = (type: CarrierType) => {
  const map: Record<CarrierType, string> = {
    owned: '自有车辆',
    fleet: '外部车队',
    individual: '散单司机'
  }
  return map[type]
}

const getLevel = (score: number): RecommendLevel => {
  if (score >= 90) return 'S'
  if (score >= 82) return 'A'
  return 'B'
}

const calculateScore = (candidate: DispatchCandidate) => {
  return Math.round(
    candidate.distanceScore * 0.2 +
      candidate.vehicleTypeScore * 0.2 +
      candidate.temperatureScore * 0.2 +
      candidate.costScore * 0.15 +
      candidate.driverStatusScore * 0.15 +
      candidate.punctualityScore * 0.1 -
      candidate.riskFactor
  )
}

const adaptCandidateForTask = (
  candidate: DispatchCandidate,
  task: DispatchTask,
  index: number,
  seed: number
): DispatchRecommendation => {
  const temperatureBonus = task.coldChainType === '冷冻' && candidate.vehicleType.includes('冷冻') ? 6 : 0
  const vehiclePenalty = task.cargoWeight.includes('9.6') && candidate.vehicleType.includes('7.6') ? 8 : 0
  const costOffset = (seed % 5) * 120 + index * 180
  const estimatedCost = Math.max(2800, candidate.estimatedCost + costOffset - task.id * 80)
  const estimatedProfit = task.expectedFreight - estimatedCost
  const profitRate = Math.round((estimatedProfit / task.expectedFreight) * 100)

  const scoredCandidate: DispatchCandidate = {
    ...candidate,
    estimatedCost,
    distanceScore: clamp(candidate.distanceScore - task.id * 2 + seed),
    vehicleTypeScore: clamp(candidate.vehicleTypeScore + temperatureBonus - vehiclePenalty),
    temperatureScore: clamp(candidate.temperatureScore + temperatureBonus),
    costScore: clamp(100 - Math.max(0, estimatedCost - task.expectedFreight * 0.72) / 80),
    arrivalMinutes: candidate.arrivalMinutes + index * 6 + task.id * 3
  }
  const score = calculateScore(scoredCandidate)

  return {
    ...scoredCandidate,
    level: getLevel(score),
    score,
    estimatedProfit,
    profitRate,
    recommendReasons: [
      ...candidate.recommendReasons,
      `${getCarrierText(candidate.carrierType)}可承接${task.coldChainType}运输`
    ],
    riskTips:
      candidate.riskTips.length > 0
        ? candidate.riskTips
        : ['暂无明显风险，建议调度后持续监控温控与到场时间']
  }
}

export async function fetchDispatchTasks() {
  await wait()
  return dispatchTasks
}

export async function fetchDispatchSummary(): Promise<DispatchSummary> {
  await wait(80)
  return {
    pendingCount: dispatchTasks.filter((item) => item.status === 'pending').length,
    recommendedCount: dispatchTasks.filter((item) => item.status === 'recommended').length,
    todayMatchedCount: dispatchTasks.filter((item) => item.status === 'dispatched').length + 46,
    highRiskCount: dispatchTasks.filter((item) => item.priority === 'high' && item.status !== 'dispatched').length
  }
}

export async function generateDispatchRecommendations(task: DispatchTask, seed = Date.now()) {
  await wait(260)
  const source = candidates
    .map((candidate, index) => adaptCandidateForTask(candidate, task, index, seed % 7))
    .sort((a, b) => b.score - a.score)

  const preferredTypes: CarrierType[] = ['owned', 'fleet', 'individual']
  return preferredTypes
    .map((type) => source.find((item) => item.carrierType === type))
    .filter(Boolean)
    .slice(0, 3) as DispatchRecommendation[]
}

export async function updateTaskStatus(taskId: number, status: DispatchTaskStatus) {
  await wait(120)
  dispatchTasks = dispatchTasks.map((item) => (item.id === taskId ? { ...item, status } : item))
  return dispatchTasks.find((item) => item.id === taskId)
}
