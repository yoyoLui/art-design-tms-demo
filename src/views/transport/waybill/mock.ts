import type {
  FeeStatus,
  TemperatureStatus,
  WaybillFormData,
  WaybillItem,
  WaybillSearchParams,
  WaybillStatus
} from './types'

export const WAYBILL_STATUS_OPTIONS: Array<{ label: string; value: WaybillStatus }> = [
  { label: '待调度', value: 'pending_dispatch' },
  { label: '运输中', value: 'transporting' },
  { label: '已完成', value: 'completed' },
  { label: '异常', value: 'exception' }
]

export const TEMPERATURE_STATUS_OPTIONS: Array<{ label: string; value: TemperatureStatus }> = [
  { label: '正常', value: 'normal' },
  { label: '预警', value: 'warning' },
  { label: '异常', value: 'abnormal' }
]

export const FEE_STATUS_OPTIONS: Array<{ label: string; value: FeeStatus }> = [
  { label: '未结算', value: 'unsettled' },
  { label: '结算中', value: 'settling' },
  { label: '已结算', value: 'settled' }
]

const createTracks = (route: string, status: WaybillStatus) => {
  const base = [
    { time: '2024-05-10 08:30:00', title: '运单创建', description: '客户下单成功，等待调度' },
    { time: '2024-05-10 09:15:00', title: '调度司机', description: '已分配车辆与司机' },
    { time: '2024-05-10 10:20:00', title: '装货完成', description: `${route} 冷链货物已完成装车` }
  ]

  if (status === 'completed') {
    return [
      ...base,
      { time: '2024-05-10 18:40:00', title: '到达目的地', description: '车辆已到达收货城市' },
      { time: '2024-05-10 20:10:00', title: '签收完成', description: '货物卸货完成并签收' }
    ]
  }

  if (status === 'exception') {
    return [
      ...base,
      { time: '2024-05-10 13:25:00', title: '温控异常', description: '车厢温度超过预警范围' }
    ]
  }

  if (status === 'transporting') {
    return [
      ...base,
      { time: '2024-05-10 14:35:00', title: '运输中', description: '车辆正在按计划运输' }
    ]
  }

  return base.slice(0, 2)
}

const createTemperatureRecords = (
  requiredTemperature: string,
  realTimeTemperature: string,
  status: TemperatureStatus
) => [
  { time: '2024-05-10 10:00:00', temperature: requiredTemperature, status: 'normal' as const, remark: '装车前温度正常' },
  { time: '2024-05-10 12:00:00', temperature: realTimeTemperature, status, remark: status === 'normal' ? '运输温度稳定' : '温度偏离要求区间' },
  { time: '2024-05-10 14:00:00', temperature: realTimeTemperature, status, remark: '已同步车载温控设备记录' }
]

let waybillMockList: WaybillItem[] = [
  {
    id: 1,
    waybillNo: 'WB2024051001',
    customerName: '金马鲜生',
    route: '上海 → 北京',
    origin: '上海',
    destination: '北京',
    cargoName: '鲜活水产',
    cargoWeight: '5.2 吨',
    coldChainType: '冷藏',
    requiredTemperature: '-2~4°C',
    realTimeTemperature: '2.1°C',
    driverName: '张建国',
    driverPhone: '13800138001',
    plateNo: '沪A12345',
    vehicleType: '9.6米冷藏车',
    status: 'transporting',
    tempControlStatus: 'normal',
    feeStatus: 'settling',
    feeAmount: 12800,
    createTime: '2024-05-10 08:32:11',
    remark: '全程冷链，优先派送。',
    tracks: createTracks('上海 → 北京', 'transporting'),
    temperatureRecords: createTemperatureRecords('-2~4°C', '2.1°C', 'normal')
  },
  {
    id: 2,
    waybillNo: 'WB2024051002',
    customerName: '京东物流',
    route: '广州 → 深圳',
    origin: '广州',
    destination: '深圳',
    cargoName: '冷冻鸡肉',
    cargoWeight: '3.8 吨',
    coldChainType: '冷冻',
    requiredTemperature: '-18~-15°C',
    realTimeTemperature: '-16.5°C',
    driverName: '李文强',
    driverPhone: '13800138002',
    plateNo: '粤B56789',
    vehicleType: '7.6米冷冻车',
    status: 'completed',
    tempControlStatus: 'normal',
    feeStatus: 'settled',
    feeAmount: 4200,
    createTime: '2024-05-10 09:15:00',
    remark: '城市短驳配送。',
    tracks: createTracks('广州 → 深圳', 'completed'),
    temperatureRecords: createTemperatureRecords('-18~-15°C', '-16.5°C', 'normal')
  },
  {
    id: 3,
    waybillNo: 'WB2024051003',
    customerName: '顺丰冷运',
    route: '成都 → 重庆',
    origin: '成都',
    destination: '重庆',
    cargoName: '新鲜蔬菜',
    cargoWeight: '2.6 吨',
    coldChainType: '保鲜',
    requiredTemperature: '0~8°C',
    realTimeTemperature: '10.2°C',
    driverName: '王晓峰',
    driverPhone: '13800138003',
    plateNo: '川A78901',
    vehicleType: '4.2米保鲜车',
    status: 'transporting',
    tempControlStatus: 'warning',
    feeStatus: 'unsettled',
    feeAmount: 3600,
    createTime: '2024-05-10 10:05:33',
    remark: '温控接近上限，需持续关注。',
    tracks: createTracks('成都 → 重庆', 'transporting'),
    temperatureRecords: createTemperatureRecords('0~8°C', '10.2°C', 'warning')
  },
  {
    id: 4,
    waybillNo: 'WB2024051004',
    customerName: '永辉超市',
    route: '武汉 → 长沙',
    origin: '武汉',
    destination: '长沙',
    cargoName: '乳制品',
    cargoWeight: '4.5 吨',
    coldChainType: '冷藏',
    requiredTemperature: '2~6°C',
    realTimeTemperature: '8.7°C',
    driverName: '陈志新',
    driverPhone: '13800138004',
    plateNo: '鄂C23456',
    vehicleType: '9.6米冷藏车',
    status: 'exception',
    tempControlStatus: 'abnormal',
    feeStatus: 'unsettled',
    feeAmount: 6800,
    createTime: '2024-05-10 10:30:00',
    remark: '温度异常，已通知调度处理。',
    tracks: createTracks('武汉 → 长沙', 'exception'),
    temperatureRecords: createTemperatureRecords('2~6°C', '8.7°C', 'abnormal')
  },
  {
    id: 5,
    waybillNo: 'WB2024051005',
    customerName: '盒马鲜生',
    route: '杭州 → 南京',
    origin: '杭州',
    destination: '南京',
    cargoName: '进口水果',
    cargoWeight: '3.1 吨',
    coldChainType: '保鲜',
    requiredTemperature: '4~8°C',
    realTimeTemperature: '5.6°C',
    driverName: '赵海',
    driverPhone: '13800138005',
    plateNo: '浙D77889',
    vehicleType: '6.8米保鲜车',
    status: 'pending_dispatch',
    tempControlStatus: 'normal',
    feeStatus: 'unsettled',
    feeAmount: 5600,
    createTime: '2024-05-10 11:12:42',
    remark: '等待司机确认。',
    tracks: createTracks('杭州 → 南京', 'pending_dispatch'),
    temperatureRecords: createTemperatureRecords('4~8°C', '5.6°C', 'normal')
  }
]

const wait = (time = 220) => new Promise((resolve) => setTimeout(resolve, time))

const includes = (source: string, keyword?: string) =>
  !keyword || source.toLowerCase().includes(keyword.toLowerCase())

export async function fetchWaybillList(
  params: WaybillSearchParams
): Promise<Api.Common.PaginatedResponse<WaybillItem>> {
  await wait()

  const filtered = waybillMockList.filter((item) => {
    const [startTime, endTime] = Array.isArray(params.dateRange) ? params.dateRange : []
    const createDate = item.createTime.slice(0, 10)

    return (
      includes(item.waybillNo, params.waybillNo) &&
      includes(item.customerName, params.customerName) &&
      includes(item.driverName, params.driverName) &&
      includes(item.plateNo, params.plateNo) &&
      includes(`${item.origin}${item.destination}${item.route}`, params.routeCity) &&
      (!params.status || item.status === params.status) &&
      (!params.tempControlStatus || item.tempControlStatus === params.tempControlStatus) &&
      (!params.feeStatus || item.feeStatus === params.feeStatus) &&
      (!startTime || createDate >= startTime) &&
      (!endTime || createDate <= endTime)
    )
  })

  const current = params.current || 1
  const size = params.size || 10
  const start = (current - 1) * size

  return {
    records: filtered.slice(start, start + size),
    total: filtered.length,
    current,
    size
  }
}

export async function saveWaybill(payload: WaybillFormData) {
  await wait(160)

  if (payload.id) {
    waybillMockList = waybillMockList.map((item) =>
      item.id === payload.id
        ? {
            ...item,
            ...payload,
            tracks: createTracks(payload.route, payload.status),
            temperatureRecords: createTemperatureRecords(
              payload.requiredTemperature,
              payload.realTimeTemperature || item.realTimeTemperature,
              payload.tempControlStatus
            )
          }
        : item
    )
    return
  }

  const nextId = Math.max(...waybillMockList.map((item) => item.id)) + 1
  const now = new Date()
  const createTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`

  waybillMockList.unshift({
    ...payload,
    id: nextId,
    createTime,
    realTimeTemperature: payload.realTimeTemperature || payload.requiredTemperature,
    tracks: createTracks(payload.route, payload.status),
    temperatureRecords: createTemperatureRecords(
      payload.requiredTemperature,
      payload.realTimeTemperature || payload.requiredTemperature,
      payload.tempControlStatus
    )
  } as WaybillItem)
}
