<template>
  <ElDrawer v-model="drawerVisible" title="运单详情" size="720px" :lock-scroll="false">
    <template v-if="waybill">
      <ElDescriptions :column="2" border>
        <ElDescriptionsItem label="运单编号">{{ waybill.waybillNo }}</ElDescriptionsItem>
        <ElDescriptionsItem label="客户名称">{{ waybill.customerName }}</ElDescriptionsItem>
        <ElDescriptionsItem label="运输路线">{{ waybill.route }}</ElDescriptionsItem>
        <ElDescriptionsItem label="货物名称">{{ waybill.cargoName }}</ElDescriptionsItem>
        <ElDescriptionsItem label="冷链类型">{{ waybill.coldChainType }}</ElDescriptionsItem>
        <ElDescriptionsItem label="要求温度">{{ waybill.requiredTemperature }}</ElDescriptionsItem>
        <ElDescriptionsItem label="实时温度">
          <ElText :type="temperatureTextType">{{ waybill.realTimeTemperature }}</ElText>
        </ElDescriptionsItem>
        <ElDescriptionsItem label="司机">{{ waybill.driverName }}</ElDescriptionsItem>
        <ElDescriptionsItem label="司机电话">{{ waybill.driverPhone }}</ElDescriptionsItem>
        <ElDescriptionsItem label="车牌号">{{ waybill.plateNo }}</ElDescriptionsItem>
        <ElDescriptionsItem label="运单状态">
          <ElTag :type="statusConfig.type" effect="light">{{ statusConfig.text }}</ElTag>
        </ElDescriptionsItem>
        <ElDescriptionsItem label="温控状态">
          <ElTag :type="temperatureConfig.type" effect="light">{{ temperatureConfig.text }}</ElTag>
        </ElDescriptionsItem>
        <ElDescriptionsItem label="费用状态">
          <ElTag :type="feeConfig.type" effect="light">{{ feeConfig.text }}</ElTag>
        </ElDescriptionsItem>
        <ElDescriptionsItem label="运费金额">¥{{ waybill.feeAmount.toLocaleString() }}</ElDescriptionsItem>
        <ElDescriptionsItem label="创建时间">{{ waybill.createTime }}</ElDescriptionsItem>
        <ElDescriptionsItem label="备注">{{ waybill.remark || '暂无' }}</ElDescriptionsItem>
      </ElDescriptions>

      <ElTabs class="detail-tabs" model-value="track">
        <ElTabPane label="运输轨迹" name="track">
          <ElTimeline>
            <ElTimelineItem
              v-for="item in waybill.tracks"
              :key="`${item.time}-${item.title}`"
              :timestamp="item.time"
            >
              <p class="timeline-title">{{ item.title }}</p>
              <p class="timeline-desc">{{ item.description }}</p>
            </ElTimelineItem>
          </ElTimeline>
        </ElTabPane>
        <ElTabPane label="温控记录" name="temperature">
          <ElTable :data="waybill.temperatureRecords" border>
            <ElTableColumn prop="time" label="记录时间" min-width="170" />
            <ElTableColumn prop="temperature" label="温度" width="120" />
            <ElTableColumn label="状态" width="110">
              <template #default="{ row }">
                <ElTag :type="getTemperatureConfig(row.status).type" effect="light">
                  {{ getTemperatureConfig(row.status).text }}
                </ElTag>
              </template>
            </ElTableColumn>
            <ElTableColumn prop="remark" label="说明" min-width="180" />
          </ElTable>
        </ElTabPane>
      </ElTabs>
    </template>
  </ElDrawer>
</template>

<script setup lang="ts">
  import type { WaybillItem } from '../types'

  interface Props {
    visible: boolean
    waybill?: WaybillItem | null
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const drawerVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const waybill = computed(() => props.waybill)

  const getStatusConfig = (status?: string) => {
    const map = {
      pending_dispatch: { text: '待调度', type: 'warning' as const },
      transporting: { text: '运输中', type: 'primary' as const },
      completed: { text: '已完成', type: 'success' as const },
      exception: { text: '异常', type: 'danger' as const }
    }
    return map[status as keyof typeof map] || { text: '未知', type: 'info' as const }
  }

  const getTemperatureConfig = (status?: string) => {
    const map = {
      normal: { text: '正常', type: 'success' as const },
      warning: { text: '预警', type: 'warning' as const },
      abnormal: { text: '异常', type: 'danger' as const }
    }
    return map[status as keyof typeof map] || { text: '未知', type: 'info' as const }
  }

  const getFeeConfig = (status?: string) => {
    const map = {
      unsettled: { text: '未结算', type: 'info' as const },
      settling: { text: '结算中', type: 'warning' as const },
      settled: { text: '已结算', type: 'success' as const }
    }
    return map[status as keyof typeof map] || { text: '未知', type: 'info' as const }
  }

  const statusConfig = computed(() => getStatusConfig(waybill.value?.status))
  const temperatureConfig = computed(() => getTemperatureConfig(waybill.value?.tempControlStatus))
  const feeConfig = computed(() => getFeeConfig(waybill.value?.feeStatus))
  const temperatureTextType = computed(() =>
    waybill.value?.tempControlStatus === 'normal'
      ? 'success'
      : waybill.value?.tempControlStatus === 'warning'
        ? 'warning'
        : 'danger'
  )
</script>

<style scoped>
  .detail-tabs {
    margin-top: 18px;
  }

  .timeline-title {
    margin: 0;
    font-weight: 600;
    color: var(--art-text-gray-900);
  }

  .timeline-desc {
    margin: 6px 0 0;
    color: var(--art-text-gray-600);
  }
</style>
