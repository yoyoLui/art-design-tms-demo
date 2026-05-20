<template>
  <div class="waybill-page art-full-height">
    <div class="summary-grid">
      <ElCard v-for="item in summaryCards" :key="item.label" shadow="never" class="summary-card">
        <div class="summary-content">
          <div :class="['summary-icon', item.className]">
            <ArtSvgIcon :icon="item.icon" />
          </div>
          <div>
            <p class="summary-value">{{ item.value }}</p>
            <p class="summary-label">{{ item.label }}</p>
          </div>
        </div>
      </ElCard>
    </div>

    <ArtSearchBar
      ref="searchBarRef"
      v-model="searchForm"
      :items="searchItems"
      :show-expand="true"
      :show-reset-button="true"
      :show-search-button="true"
      @search="handleSearch"
      @reset="handleReset"
    />

    <ElCard class="art-table-card" shadow="never">
      <ArtTableHeader
        v-model:columns="columnChecks"
        :loading="loading"
        layout="refresh,size,fullscreen,columns,settings"
        fullClass="art-table-card"
        @refresh="refreshData"
      >
        <template #left>
          <ElSpace wrap>
            <ElButton type="primary" @click="openFormDrawer('add')" v-ripple>
              <ElIcon><Plus /></ElIcon>
              新增运单
            </ElButton>
            <ElButton @click="handleBatchExport" v-ripple>
              <ElIcon><Download /></ElIcon>
              批量导出
            </ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
        <template #waybillNo="{ row }">
          <ElButton type="primary" link @click="openDetailDrawer(row)">
            {{ row.waybillNo }}
          </ElButton>
        </template>

        <template #route="{ row }">
          <span class="route-text">{{ row.route }}</span>
        </template>

        <template #coldChainType="{ row }">
          <ElTag effect="light">{{ row.coldChainType }}</ElTag>
        </template>

        <template #realTimeTemperature="{ row }">
          <ElText :type="getTemperatureTextType(row.tempControlStatus)">
            {{ row.realTimeTemperature }}
          </ElText>
        </template>

        <template #status="{ row }">
          <ElTag :type="getStatusConfig(row.status).type" effect="light">
            {{ getStatusConfig(row.status).text }}
          </ElTag>
        </template>

        <template #tempControlStatus="{ row }">
          <ElTag :type="getTemperatureConfig(row.tempControlStatus).type" effect="light">
            {{ getTemperatureConfig(row.tempControlStatus).text }}
          </ElTag>
        </template>

        <template #feeStatus="{ row }">
          <ElTag :type="getFeeConfig(row.feeStatus).type" effect="light">
            {{ getFeeConfig(row.feeStatus).text }}
          </ElTag>
        </template>

        <template #operation="{ row }">
          <div class="operation-list">
            <ElButton type="primary" link @click="openDetailDrawer(row)">查看详情</ElButton>
            <ElButton type="success" link @click="openFormDrawer('edit', row)">编辑</ElButton>
            <ElButton type="warning" link @click="handleDispatch(row)">调度司机</ElButton>
            <ElButton type="primary" link @click="showTrack(row)">查看轨迹</ElButton>
            <ElButton type="danger" link @click="showTemperature(row)">温控记录</ElButton>
            <ElButton type="info" link @click="handleSettlement(row)">费用结算</ElButton>
          </div>
        </template>
      </ArtTable>
    </ElCard>

    <WaybillFormDrawer
      v-model:visible="formDrawerVisible"
      :type="formDrawerType"
      :waybill-data="currentWaybill || undefined"
      @submit="handleFormSubmit"
    />

    <WaybillDetailDrawer v-model:visible="detailDrawerVisible" :waybill="currentWaybill" />
  </div>
</template>

<script setup lang="ts">
  import { Download, Plus } from '@element-plus/icons-vue'
  import { ElMessageBox } from 'element-plus'
  import { useTable } from '@/hooks/core/useTable'
  import {
    FEE_STATUS_OPTIONS,
    TEMPERATURE_STATUS_OPTIONS,
    WAYBILL_STATUS_OPTIONS,
    fetchWaybillList,
    saveWaybill
  } from './mock'
  import WaybillDetailDrawer from './modules/waybill-detail-drawer.vue'
  import WaybillFormDrawer from './modules/waybill-form-drawer.vue'
  import type {
    FeeStatus,
    TemperatureStatus,
    WaybillFormData,
    WaybillItem,
    WaybillSearchParams
  } from './types'

  defineOptions({ name: 'WaybillManagement' })

  const searchBarRef = ref()
  const formDrawerVisible = ref(false)
  const detailDrawerVisible = ref(false)
  const formDrawerType = ref<'add' | 'edit'>('add')
  const currentWaybill = ref<WaybillItem | null>(null)

  type WaybillFilterForm = Omit<WaybillSearchParams, 'current' | 'size'>

  const createSearchForm = (): WaybillFilterForm => ({
    waybillNo: '',
    customerName: '',
    driverName: '',
    plateNo: '',
    status: '',
    tempControlStatus: '',
    feeStatus: '',
    routeCity: '',
    dateRange: [] as string[]
  })

  const searchForm = ref<WaybillFilterForm>(createSearchForm())

  const statusOptions = [{ label: '全部状态', value: '' }, ...WAYBILL_STATUS_OPTIONS]
  const temperatureOptions = [{ label: '全部状态', value: '' }, ...TEMPERATURE_STATUS_OPTIONS]
  const feeOptions = [{ label: '全部状态', value: '' }, ...FEE_STATUS_OPTIONS]

  const searchItems = computed(() => [
    {
      label: '运单编号',
      key: 'waybillNo',
      type: 'input',
      props: { placeholder: '请输入运单编号', clearable: true }
    },
    {
      label: '客户名称',
      key: 'customerName',
      type: 'input',
      props: { placeholder: '请输入客户名称', clearable: true }
    },
    {
      label: '司机姓名',
      key: 'driverName',
      type: 'input',
      props: { placeholder: '请输入司机姓名', clearable: true }
    },
    {
      label: '车牌号',
      key: 'plateNo',
      type: 'input',
      props: { placeholder: '请输入车牌号', clearable: true }
    },
    {
      label: '运单状态',
      key: 'status',
      type: 'select',
      props: { placeholder: '请选择状态', options: statusOptions }
    },
    {
      label: '温控状态',
      key: 'tempControlStatus',
      type: 'select',
      props: { placeholder: '请选择温控状态', options: temperatureOptions }
    },
    {
      label: '费用状态',
      key: 'feeStatus',
      type: 'select',
      props: { placeholder: '请选择费用状态', options: feeOptions }
    },
    {
      label: '线路城市',
      key: 'routeCity',
      type: 'input',
      props: { placeholder: '请输入始发/目的城市', clearable: true }
    },
    {
      label: '创建时间',
      key: 'dateRange',
      type: 'daterange',
      props: {
        type: 'daterange',
        startPlaceholder: '开始日期',
        endPlaceholder: '结束日期',
        valueFormat: 'YYYY-MM-DD'
      }
    }
  ])

  const getStatusConfig = (status: string) => {
    const map = {
      pending_dispatch: { text: '待调度', type: 'warning' as const },
      transporting: { text: '运输中', type: 'primary' as const },
      completed: { text: '已完成', type: 'success' as const },
      exception: { text: '异常', type: 'danger' as const }
    }
    return map[status as keyof typeof map] || { text: '未知', type: 'info' as const }
  }

  const getTemperatureConfig = (status: TemperatureStatus) => {
    const map = {
      normal: { text: '正常', type: 'success' as const },
      warning: { text: '预警', type: 'warning' as const },
      abnormal: { text: '异常', type: 'danger' as const }
    }
    return map[status] || { text: '未知', type: 'info' as const }
  }

  const getFeeConfig = (status: FeeStatus) => {
    const map = {
      unsettled: { text: '未结算', type: 'info' as const },
      settling: { text: '结算中', type: 'warning' as const },
      settled: { text: '已结算', type: 'success' as const }
    }
    return map[status] || { text: '未知', type: 'info' as const }
  }

  const getTemperatureTextType = (status: TemperatureStatus) => {
    if (status === 'normal') return 'success'
    if (status === 'warning') return 'warning'
    return 'danger'
  }

  const {
    columns,
    columnChecks,
    data,
    loading,
    pagination,
    searchParams,
    getData,
    resetSearchParams,
    handleSizeChange,
    handleCurrentChange,
    refreshData,
    refreshCreate,
    refreshUpdate
  } = useTable({
    core: {
      apiFn: fetchWaybillList,
      apiParams: {
        current: 1,
        size: 10,
        ...searchForm.value
      },
      columnsFactory: () => [
        { type: 'selection', width: 50 },
        { type: 'globalIndex', label: '序号', width: 70 },
        { prop: 'waybillNo', label: '运单编号', minWidth: 150, useSlot: true, fixed: 'left' },
        { prop: 'customerName', label: '客户名称', minWidth: 120 },
        { prop: 'route', label: '运输路线', minWidth: 140, useSlot: true },
        { prop: 'cargoName', label: '货物名称', minWidth: 120 },
        { prop: 'coldChainType', label: '冷链类型', width: 100, useSlot: true },
        { prop: 'requiredTemperature', label: '要求温度', width: 110 },
        { prop: 'realTimeTemperature', label: '实时温度', width: 110, useSlot: true },
        { prop: 'driverName', label: '司机', width: 100 },
        { prop: 'plateNo', label: '车牌号', width: 110 },
        { prop: 'status', label: '运单状态', width: 110, useSlot: true },
        { prop: 'tempControlStatus', label: '温控状态', width: 110, useSlot: true },
        { prop: 'feeStatus', label: '费用状态', width: 110, useSlot: true },
        { prop: 'createTime', label: '创建时间', width: 170 },
        { prop: 'operation', label: '操作', width: 320, fixed: 'right', useSlot: true }
      ]
    }
  })

  const summaryCards = computed(() => {
    const list = data.value
    return [
      { label: '全部运单', value: pagination.total || list.length, icon: 'ri:file-list-3-line', className: 'is-blue' },
      {
        label: '待调度',
        value: list.filter((item) => item.status === 'pending_dispatch').length,
        icon: 'ri:box-3-line',
        className: 'is-cyan'
      },
      {
        label: '运输中',
        value: list.filter((item) => item.status === 'transporting').length,
        icon: 'ri:truck-line',
        className: 'is-orange'
      },
      {
        label: '温控异常',
        value: list.filter((item) => item.tempControlStatus === 'abnormal').length,
        icon: 'ri:thermometer-line',
        className: 'is-red'
      },
      {
        label: '今日完成',
        value: list.filter((item) => item.status === 'completed').length,
        icon: 'ri:shield-check-line',
        className: 'is-green'
      }
    ]
  })

  const handleSearch = async () => {
    await searchBarRef.value?.validate?.()
    Object.assign(searchParams, { ...searchForm.value, current: 1 })
    getData()
  }

  const handleReset = () => {
    searchForm.value = createSearchForm()
    resetSearchParams()
    getData()
  }

  const openFormDrawer = (type: 'add' | 'edit', row?: WaybillItem) => {
    formDrawerType.value = type
    currentWaybill.value = row || null
    formDrawerVisible.value = true
  }

  const openDetailDrawer = (row: WaybillItem) => {
    currentWaybill.value = row
    detailDrawerVisible.value = true
  }

  const handleFormSubmit = async (form: WaybillFormData) => {
    await saveWaybill(form)
    formDrawerVisible.value = false
    ElMessage.success(formDrawerType.value === 'add' ? '新增运单成功' : '编辑运单成功')
    formDrawerType.value === 'add' ? refreshCreate() : refreshUpdate()
  }

  const handleDispatch = (row: WaybillItem) => {
    ElMessageBox.confirm(`确认调度司机 ${row.driverName} 执行运单 ${row.waybillNo} 吗？`, '调度司机', {
      confirmButtonText: '确认调度',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      ElMessage.success('调度指令已发送')
    })
  }

  const showTrack = (row: WaybillItem) => {
    currentWaybill.value = row
    detailDrawerVisible.value = true
    ElMessage.info('已打开运输轨迹')
  }

  const showTemperature = (row: WaybillItem) => {
    currentWaybill.value = row
    detailDrawerVisible.value = true
    ElMessage.info('已打开温控记录')
  }

  const handleSettlement = (row: WaybillItem) => {
    ElMessageBox.confirm(`确认对运单 ${row.waybillNo} 发起费用结算吗？`, '费用结算', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'info'
    }).then(() => {
      ElMessage.success(`已发起结算，金额 ¥${row.feeAmount.toLocaleString()}`)
    })
  }

  const handleBatchExport = () => {
    ElMessage.success(`已导出当前 ${data.value.length} 条运单数据`)
  }
</script>

<style scoped>
  .waybill-page {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .summary-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 12px;
  }

  .summary-card {
    border: 0;
  }

  .summary-content {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .summary-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border-radius: 10px;
    font-size: 20px;
  }

  .summary-icon.is-blue {
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
  }

  .summary-icon.is-cyan {
    color: #14b8a6;
    background: rgba(20, 184, 166, 0.12);
  }

  .summary-icon.is-orange {
    color: var(--el-color-warning);
    background: var(--el-color-warning-light-9);
  }

  .summary-icon.is-red {
    color: var(--el-color-danger);
    background: var(--el-color-danger-light-9);
  }

  .summary-icon.is-green {
    color: var(--el-color-success);
    background: var(--el-color-success-light-9);
  }

  .summary-value {
    margin: 0;
    font-size: 20px;
    font-weight: 700;
    color: var(--art-text-gray-900);
  }

  .summary-label {
    margin: 4px 0 0;
    font-size: 12px;
    color: var(--art-text-gray-600);
  }

  .route-text {
    color: var(--el-color-primary);
  }

  .operation-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0 8px;
  }

  .operation-list :deep(.el-button) {
    margin-left: 0;
  }

  @media (max-width: 1200px) {
    .summary-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 768px) {
    .summary-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
