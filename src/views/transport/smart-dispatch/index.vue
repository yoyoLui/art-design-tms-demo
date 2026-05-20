<template>
  <div class="smart-dispatch-page art-full-height">
    <div class="page-header">
      <div class="page-title">
        <span class="title-marker"></span>
        <div>
        <h3>智能调度中心</h3>
        <p>AI Smart Dispatch Center</p>
        </div>
      </div>
      <div class="header-actions">
        <ElTag type="success" effect="light">AI 规则推荐</ElTag>
        <ElText type="info">数据更新时间：2024-05-10 14:02:15</ElText>
        <ElButton link type="primary" @click="loadPageData">刷新</ElButton>
      </div>
    </div>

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

    <div class="dispatch-layout">
      <ElCard class="dispatch-panel task-panel" shadow="never">
        <template #header>
          <div class="panel-header">
            <div class="panel-title">
              <span class="panel-marker"></span>
              待调度任务
              <ElTag size="small" type="primary">{{ tasks.length }}</ElTag>
            </div>
            <ElButton link type="primary" :loading="loading" @click="loadPageData">刷新</ElButton>
          </div>
        </template>

        <div class="task-tabs">
          <button
            v-for="item in taskFilterOptions"
            :key="item.value"
            :class="{ active: activeTaskFilter === item.value }"
            @click="activeTaskFilter = item.value"
          >
            {{ item.label }}
          </button>
        </div>

        <ElScrollbar height="100%">
          <div
            v-for="task in filteredTasks"
            :key="task.id"
            :class="['task-item', { active: task.id === currentTask?.id }]"
            @click="selectTask(task)"
          >
            <div class="task-main">
              <ElText class="task-no" type="primary">{{ task.waybillNo }}</ElText>
              <ElTag :type="getPriorityConfig(task.priority).type" size="small" effect="light">
                {{ getPriorityConfig(task.priority).text }}
              </ElTag>
            </div>
            <p class="task-customer">{{ task.customerName }} · {{ task.cargoName }}</p>
            <div class="task-meta">
              <span>{{ task.coldChainType }}</span>
              <span>{{ task.requiredTemperature }}</span>
            </div>
            <div class="task-footer">
              <span>计划 {{ task.planLoadTime.slice(11) }}</span>
              <ElTag :type="getTaskStatusConfig(task.status).type" size="small">
                {{ getTaskStatusConfig(task.status).text }}
              </ElTag>
            </div>
          </div>
        </ElScrollbar>
      </ElCard>

      <div class="middle-column">
        <ElCard class="dispatch-panel detail-panel" shadow="never">
          <template #header>
            <div class="panel-header">
              <div class="panel-title">
                <span class="panel-marker"></span>
                运单详情
                <ElText v-if="currentTask" type="primary">{{ currentTask.waybillNo }}</ElText>
              </div>
            </div>
          </template>

          <template v-if="currentTask">
            <ElDescriptions :column="1" border>
              <ElDescriptionsItem label="客户名称">{{ currentTask.customerName }}</ElDescriptionsItem>
              <ElDescriptionsItem label="发货地址">{{ currentTask.loadingAddress }}</ElDescriptionsItem>
              <ElDescriptionsItem label="送达地址">{{ currentTask.unloadingAddress }}</ElDescriptionsItem>
              <ElDescriptionsItem label="货物名称">{{ currentTask.cargoName }}</ElDescriptionsItem>
              <ElDescriptionsItem label="冷链类型">{{ currentTask.coldChainType }}</ElDescriptionsItem>
              <ElDescriptionsItem label="温度区间">
                <ElText type="danger">{{ currentTask.requiredTemperature }}</ElText>
              </ElDescriptionsItem>
              <ElDescriptionsItem label="货物重量">{{ currentTask.cargoWeight }}</ElDescriptionsItem>
              <ElDescriptionsItem label="计划装车">{{ currentTask.planLoadTime }}</ElDescriptionsItem>
              <ElDescriptionsItem label="计划到达">{{ currentTask.planArriveTime }}</ElDescriptionsItem>
              <ElDescriptionsItem label="客户预算">¥{{ currentTask.expectedFreight.toLocaleString() }}</ElDescriptionsItem>
            </ElDescriptions>
          </template>
        </ElCard>

        <ElCard class="dispatch-panel constraint-panel" shadow="never">
          <template #header>
            <div class="panel-header">
              <div class="panel-title">
                <span class="danger-marker"></span>
                调度约束
              </div>
            </div>
          </template>

          <template v-if="currentTask">
            <div class="constraint-list">
              <div
                v-for="item in currentTask.constraints"
                :key="item.label + item.value"
                :class="['constraint-item', { required: item.required, warning: item.warning }]"
              >
                <ArtSvgIcon :icon="item.required ? 'ri:error-warning-line' : 'ri:information-line'" />
                <div>
                  <p>{{ item.label }}</p>
                  <span>{{ item.value }}</span>
                </div>
              </div>
            </div>

            <div class="middle-actions">
              <ElButton @click="handleManualDispatch">人工派单</ElButton>
              <ElButton
                type="primary"
                :disabled="!selectedRecommendation || currentTask.status === 'dispatched'"
                @click="confirmDispatch"
              >
                确认调度
              </ElButton>
            </div>
          </template>
        </ElCard>
      </div>

      <ElCard class="dispatch-panel recommend-panel" shadow="never">
        <template #header>
          <div class="recommend-header">
            <div>
              <div class="ai-title">
                <span class="ai-icon"><ArtSvgIcon icon="ri:brain-line" /></span>
                AI 智能调度引擎
                <ElTag size="small" type="success">规则版</ElTag>
              </div>
              <p>基于距离、车型、温控、成本、司机状态、准点率综合推荐</p>
              <div class="engine-meta">
                <span>候选车辆 47</span>
                <span>候选司机 23</span>
                <span>未分单量 12</span>
                <span>计算耗时 0.8s</span>
              </div>
            </div>
            <div class="recommend-actions">
              <ElButton :loading="recommendLoading" @click="handleRegenerate">重新推荐</ElButton>
              <ElButton type="primary" :loading="recommendLoading" @click="handleRecommend">
                智能推荐
              </ElButton>
            </div>
          </div>
        </template>

        <ElScrollbar height="100%">
          <ElEmpty v-if="recommendations.length === 0" description="点击智能推荐生成调度方案" />

          <div
            v-for="(item, index) in recommendations"
            :key="item.id"
            :class="['recommend-card', { selected: selectedRecommendation?.id === item.id }]"
          >
            <div class="recommend-top">
              <div :class="['score-ring', getLevelClass(item.level)]">
                <strong>{{ item.score }}</strong>
                <span>{{ item.level }}级</span>
              </div>
              <div class="recommend-title">
                <div>
                  推荐方案 {{ String.fromCharCode(65 + index) }}
                  <ElTag size="small" :type="getCarrierConfig(item.carrierType).type" effect="light">
                    {{ getCarrierConfig(item.carrierType).text }}
                  </ElTag>
                </div>
                <p>{{ item.driverOrCarrier }}</p>
              </div>
              <ElIcon v-if="selectedRecommendation?.id === item.id" class="selected-icon">
                <CircleCheckFilled />
              </ElIcon>
            </div>

            <div class="recommend-info-grid">
              <div>
                <span>车辆</span>
                <strong>{{ item.vehicle }}</strong>
              </div>
              <div>
                <span>车型</span>
                <strong>{{ item.vehicleType }}</strong>
              </div>
              <div>
                <span>当前位置</span>
                <strong>{{ item.currentLocation }}</strong>
              </div>
              <div>
                <span>距离装货地</span>
                <strong>{{ item.distanceToPickup }} km</strong>
              </div>
              <div>
                <span>预计到场</span>
                <strong>{{ item.arrivalMinutes }} 分钟</strong>
              </div>
              <div>
                <span>预计成本</span>
                <strong>¥{{ item.estimatedCost.toLocaleString() }}</strong>
              </div>
              <div>
                <span>预计毛利</span>
                <strong>¥{{ item.estimatedProfit.toLocaleString() }}</strong>
              </div>
              <div>
                <span>毛利率</span>
                <strong>{{ item.profitRate }}%</strong>
              </div>
            </div>

            <div class="score-detail">
              <div v-for="scoreItem in getScoreItems(item)" :key="scoreItem.label">
                <span>{{ scoreItem.label }}</span>
                <ElProgress :percentage="scoreItem.value" :show-text="false" />
                <strong>{{ scoreItem.value }}</strong>
              </div>
            </div>

            <div class="reason-list">
              <ElTag
                v-for="reason in item.recommendReasons"
                :key="reason"
                size="small"
                type="success"
                effect="light"
              >
                {{ reason }}
              </ElTag>
            </div>

            <ElAlert
              v-if="item.riskTips.length"
              :title="item.riskTips.join('；')"
              type="warning"
              :closable="false"
              show-icon
            />

            <ElButton
              type="primary"
              class="select-button"
              :plain="selectedRecommendation?.id !== item.id"
              @click="selectRecommendation(item)"
            >
              {{ selectedRecommendation?.id === item.id ? '已选择此方案' : '选择此方案' }}
            </ElButton>
          </div>
        </ElScrollbar>

        <div class="confirm-bar">
          <ElButton
            type="success"
            size="large"
            :disabled="!selectedRecommendation || currentTask?.status === 'dispatched'"
            @click="confirmDispatch"
          >
            确认调度
          </ElButton>
        </div>
      </ElCard>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { CircleCheckFilled } from '@element-plus/icons-vue'
  import { ElMessageBox } from 'element-plus'
  import {
    fetchDispatchSummary,
    fetchDispatchTasks,
    generateDispatchRecommendations,
    updateTaskStatus
  } from './mock'
  import type {
    CarrierType,
    DispatchRecommendation,
    DispatchSummary,
    DispatchTask,
    DispatchTaskStatus
  } from './types'

  defineOptions({ name: 'SmartDispatch' })

  const loading = ref(false)
  const recommendLoading = ref(false)
  const tasks = ref<DispatchTask[]>([])
  const summary = ref<DispatchSummary>({
    pendingCount: 0,
    recommendedCount: 0,
    todayMatchedCount: 0,
    highRiskCount: 0
  })
  const currentTask = ref<DispatchTask | null>(null)
  const recommendations = ref<DispatchRecommendation[]>([])
  const selectedRecommendation = ref<DispatchRecommendation | null>(null)
  const activeTaskFilter = ref<'all' | DispatchTaskStatus | 'high'>('all')

  const taskFilterOptions: Array<{ label: string; value: typeof activeTaskFilter.value }> = [
    { label: '全部', value: 'all' },
    { label: '待推荐', value: 'pending' },
    { label: '已推荐', value: 'recommended' },
    { label: '已调度', value: 'dispatched' },
    { label: '高风险', value: 'high' }
  ]

  const summaryCards = computed(() => [
    {
      label: '待智能调度',
      value: summary.value.pendingCount,
      icon: 'ri:time-line',
      className: 'is-blue'
    },
    {
      label: '已推荐方案',
      value: summary.value.recommendedCount,
      icon: 'ri:thumb-up-line',
      className: 'is-green'
    },
    {
      label: '今日自动匹配',
      value: summary.value.todayMatchedCount,
      icon: 'ri:flashlight-line',
      className: 'is-purple'
    },
    {
      label: '高风险任务',
      value: summary.value.highRiskCount,
      icon: 'ri:alert-line',
      className: 'is-red'
    }
  ])

  const filteredTasks = computed(() => {
    if (activeTaskFilter.value === 'all') return tasks.value
    if (activeTaskFilter.value === 'high') {
      return tasks.value.filter((item) => item.priority === 'high')
    }
    return tasks.value.filter((item) => item.status === activeTaskFilter.value)
  })

  const getPriorityConfig = (priority: DispatchTask['priority']) => {
    const map = {
      high: { text: '高优先', type: 'danger' as const },
      medium: { text: '中优先', type: 'warning' as const },
      low: { text: '低优先', type: 'success' as const }
    }
    return map[priority]
  }

  const getTaskStatusConfig = (status: DispatchTaskStatus) => {
    const map = {
      pending: { text: '待调度', type: 'danger' as const },
      recommended: { text: '已推荐', type: 'warning' as const },
      dispatched: { text: '已调度', type: 'success' as const }
    }
    return map[status]
  }

  const getCarrierConfig = (type: CarrierType) => {
    const map = {
      owned: { text: '自有车辆', type: 'success' as const },
      fleet: { text: '外部车队', type: 'primary' as const },
      individual: { text: '散单司机', type: 'warning' as const }
    }
    return map[type]
  }

  const getLevelClass = (level: DispatchRecommendation['level']) => {
    return {
      S: 'level-s',
      A: 'level-a',
      B: 'level-b'
    }[level]
  }

  const getScoreItems = (item: DispatchRecommendation) => [
    { label: '距离', value: item.distanceScore },
    { label: '车型', value: item.vehicleTypeScore },
    { label: '温控', value: item.temperatureScore },
    { label: '成本', value: item.costScore },
    { label: '司机', value: item.driverStatusScore },
    { label: '准点', value: item.punctualityScore }
  ]

  const loadPageData = async () => {
    loading.value = true
    const [taskList, summaryData] = await Promise.all([fetchDispatchTasks(), fetchDispatchSummary()])
    tasks.value = taskList
    summary.value = summaryData
    currentTask.value = currentTask.value
      ? taskList.find((item) => item.id === currentTask.value?.id) || taskList[0] || null
      : taskList[0] || null
    loading.value = false
  }

  const selectTask = (task: DispatchTask) => {
    currentTask.value = task
    recommendations.value = []
    selectedRecommendation.value = null
  }

  const runRecommend = async (isRegenerate = false) => {
    if (!currentTask.value) return
    recommendLoading.value = true
    recommendations.value = await generateDispatchRecommendations(
      currentTask.value,
      isRegenerate ? Date.now() : currentTask.value.id
    )
    selectedRecommendation.value = null
    if (currentTask.value.status === 'pending') {
      const updated = await updateTaskStatus(currentTask.value.id, 'recommended')
      if (updated) currentTask.value = updated
      await loadPageData()
    }
    recommendLoading.value = false
    ElMessage.success(isRegenerate ? '已重新生成推荐方案' : '智能推荐方案已生成')
  }

  const handleRecommend = () => runRecommend(false)

  const handleRegenerate = () => runRecommend(true)

  const selectRecommendation = (item: DispatchRecommendation) => {
    selectedRecommendation.value = item
  }

  const handleManualDispatch = () => {
    ElMessage.info('可切换到人工派单流程，当前页面优先展示智能推荐方案')
  }

  const confirmDispatch = async () => {
    if (!currentTask.value || !selectedRecommendation.value) return

    await ElMessageBox.confirm(
      `确认选择「${selectedRecommendation.value.driverOrCarrier}」执行运单 ${currentTask.value.waybillNo} 吗？`,
      '确认调度',
      {
        confirmButtonText: '确认调度',
        cancelButtonText: '取消',
        type: 'success'
      }
    )

    const updated = await updateTaskStatus(currentTask.value.id, 'dispatched')
    if (updated) currentTask.value = updated
    await loadPageData()
    ElMessage.success('调度成功，任务状态已更新为已调度')
  }

  onMounted(() => {
    loadPageData()
  })
</script>

<style scoped>
  .smart-dispatch-page {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-height: 0;
  }

  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .page-title {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .title-marker {
    width: 4px;
    height: 28px;
    border-radius: 2px;
    background: var(--el-color-primary);
  }

  .page-header h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    color: var(--art-text-gray-900);
  }

  .page-header p {
    margin: 2px 0 0;
    font-size: 12px;
    color: var(--art-text-gray-600);
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .summary-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
  }

  .summary-card {
    border: 0;
  }

  .summary-card :deep(.el-card__body) {
    padding: 14px 18px;
  }

  .summary-content {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .summary-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 10px;
    font-size: 18px;
  }

  .summary-icon.is-blue {
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
  }

  .summary-icon.is-green {
    color: var(--el-color-success);
    background: var(--el-color-success-light-9);
  }

  .summary-icon.is-purple {
    color: #8b5cf6;
    background: rgba(139, 92, 246, 0.12);
  }

  .summary-icon.is-red {
    color: var(--el-color-danger);
    background: var(--el-color-danger-light-9);
  }

  .summary-value {
    margin: 0;
    font-size: 20px;
    font-weight: 700;
    color: var(--el-color-primary);
  }

  .summary-label {
    margin: 4px 0 0;
    font-size: 13px;
    color: var(--art-text-gray-600);
  }

  .dispatch-layout {
    display: grid;
    grid-template-columns: minmax(260px, 0.95fr) minmax(340px, 1.12fr) minmax(460px, 1.5fr);
    gap: 12px;
    min-height: 0;
    flex: 1;
    justify-content: stretch;
    align-items: stretch;
  }

  .middle-column {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-height: 0;
  }

  .dispatch-panel {
    min-height: 0;
    overflow: hidden;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 10px;
  }

  .task-panel,
  .recommend-panel {
    display: flex;
    flex-direction: column;
  }

  .task-panel :deep(.el-card__body),
  .recommend-panel :deep(.el-card__body) {
    min-height: 0;
    flex: 1;
    padding: 8px;
  }

  .dispatch-panel :deep(.el-card__header) {
    padding: 10px 12px;
  }

  .panel-header,
  .recommend-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .panel-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 700;
    font-size: 14px;
  }

  .panel-marker,
  .danger-marker {
    width: 4px;
    height: 16px;
    border-radius: 2px;
    background: var(--el-color-primary);
  }

  .danger-marker {
    background: var(--el-color-danger);
  }

  .task-tabs {
    display: flex;
    gap: 4px;
    padding: 0 2px 8px;
    overflow-x: auto;
  }

  .task-tabs button {
    flex-shrink: 0;
    padding: 4px 8px;
    font-size: 12px;
    color: var(--art-text-gray-600);
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: 6px;
  }

  .task-tabs button.active {
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
  }

  .task-item {
    padding: 10px;
    margin-bottom: 7px;
    cursor: pointer;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 10px;
    transition: all 0.2s;
  }

  .task-item:hover,
  .task-item.active {
    border-color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
  }

  .task-main,
  .task-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .task-no {
    font-weight: 700;
  }

  .task-customer {
    margin: 6px 0;
    font-size: 12px;
    color: var(--art-text-gray-800);
  }

  .task-meta {
    display: flex;
    gap: 10px;
    margin-bottom: 6px;
    font-size: 12px;
    color: var(--art-text-gray-600);
  }

  .task-footer {
    font-size: 12px;
    color: var(--art-text-gray-600);
  }

  .detail-panel :deep(.el-descriptions__label) {
    width: 82px;
  }

  .detail-panel :deep(.el-descriptions__cell) {
    padding: 8px 10px;
  }

  .constraint-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .constraint-item {
    display: flex;
    gap: 10px;
    padding: 9px;
    border-radius: 8px;
    background: var(--el-fill-color-light);
  }

  .constraint-item.required {
    color: var(--el-color-danger);
    background: var(--el-color-danger-light-9);
  }

  .constraint-item.warning {
    color: var(--el-color-warning);
    background: var(--el-color-warning-light-9);
  }

  .constraint-item p {
    margin: 0 0 3px;
    font-weight: 700;
    font-size: 13px;
  }

  .constraint-item span {
    font-size: 12px;
    color: var(--art-text-gray-700);
  }

  .middle-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    padding-top: 12px;
    margin-top: 12px;
    border-top: 1px solid var(--el-border-color-lighter);
  }

  .recommend-header {
    align-items: flex-start;
    padding: 2px 0;
  }

  .ai-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 700;
    color: #fff;
  }

  .ai-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.18);
  }

  .recommend-panel :deep(.el-card__header) {
    color: #fff;
    background: linear-gradient(135deg, #0f3f93, #0b66d8);
  }

  .recommend-header p {
    margin: 6px 0 0;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.78);
  }

  .engine-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 8px;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.82);
  }

  .recommend-actions {
    display: flex;
    gap: 8px;
  }

  .recommend-card {
    padding: 12px;
    margin-bottom: 10px;
    border: 1px solid var(--el-border-color-light);
    border-radius: 12px;
    background: var(--el-bg-color);
    transition: all 0.2s;
  }

  .recommend-card.selected {
    border-color: var(--el-color-primary);
    background: rgba(240, 249, 235, 0.72);
    box-shadow: 0 0 0 2px var(--el-color-primary-light-8);
  }

  .recommend-top {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
  }

  .score-ring {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 54px;
    height: 54px;
    border: 3px solid var(--el-color-primary);
    border-radius: 50%;
  }

  .score-ring strong {
    font-size: 18px;
    line-height: 1;
  }

  .score-ring span {
    margin-top: 4px;
    font-size: 11px;
  }

  .score-ring.level-s {
    color: var(--el-color-success);
    border-color: var(--el-color-success);
  }

  .score-ring.level-a {
    color: var(--el-color-primary);
    border-color: var(--el-color-primary);
  }

  .score-ring.level-b {
    color: var(--el-color-warning);
    border-color: var(--el-color-warning);
  }

  .recommend-title {
    flex: 1;
    min-width: 0;
  }

  .recommend-title > div {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 700;
  }

  .recommend-title p {
    margin: 4px 0 0;
    font-size: 12px;
    color: var(--art-text-gray-600);
  }

  .selected-icon {
    font-size: 22px;
    color: var(--el-color-primary);
  }

  .recommend-info-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-bottom: 10px;
  }

  .recommend-info-grid div {
    padding: 7px 8px;
    border-radius: 6px;
    background: var(--el-fill-color-light);
  }

  .recommend-info-grid span {
    display: block;
    margin-bottom: 3px;
    font-size: 12px;
    color: var(--art-text-gray-600);
  }

  .recommend-info-grid strong {
    font-size: 12px;
    color: var(--art-text-gray-900);
  }

  .score-detail {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px 12px;
    margin-bottom: 10px;
  }

  .score-detail div {
    display: grid;
    grid-template-columns: 28px 1fr 24px;
    align-items: center;
    gap: 6px;
    font-size: 12px;
  }

  .reason-list {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin-bottom: 8px;
  }

  .select-button {
    width: 100%;
    margin-top: 10px;
  }

  .confirm-bar {
    padding-top: 10px;
    border-top: 1px solid var(--el-border-color-lighter);
  }

  .confirm-bar .el-button {
    width: 100%;
  }

  @media (max-width: 1280px) {
    .dispatch-layout {
      grid-template-columns: 1fr;
    }

    .summary-grid,
    .recommend-info-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 768px) {
    .page-header,
    .header-actions,
    .recommend-header,
    .recommend-actions {
      align-items: flex-start;
      flex-direction: column;
    }

    .summary-grid,
    .recommend-info-grid,
    .score-detail {
      grid-template-columns: 1fr;
    }
  }
</style>
