<template>
  <ElDrawer v-model="drawerVisible" :title="drawerTitle" size="620px" :lock-scroll="false">
    <ElForm ref="formRef" :model="formData" :rules="rules" label-width="96px">
      <ElDivider content-position="left">基础信息</ElDivider>
      <ElRow :gutter="16">
        <ElCol :span="12">
          <ElFormItem label="运单编号" prop="waybillNo">
            <ElInput v-model="formData.waybillNo" placeholder="请输入运单编号" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="客户名称" prop="customerName">
            <ElInput v-model="formData.customerName" placeholder="请输入客户名称" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="始发地" prop="origin">
            <ElInput v-model="formData.origin" placeholder="请输入始发地" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="目的地" prop="destination">
            <ElInput v-model="formData.destination" placeholder="请输入目的地" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="货物名称" prop="cargoName">
            <ElInput v-model="formData.cargoName" placeholder="请输入货物名称" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="货物重量" prop="cargoWeight">
            <ElInput v-model="formData.cargoWeight" placeholder="如 5.2 吨" />
          </ElFormItem>
        </ElCol>
      </ElRow>

      <ElDivider content-position="left">冷链与车辆</ElDivider>
      <ElRow :gutter="16">
        <ElCol :span="12">
          <ElFormItem label="冷链类型" prop="coldChainType">
            <ElSelect v-model="formData.coldChainType" placeholder="请选择冷链类型">
              <ElOption label="冷藏" value="冷藏" />
              <ElOption label="冷冻" value="冷冻" />
              <ElOption label="保鲜" value="保鲜" />
              <ElOption label="常温" value="常温" />
            </ElSelect>
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="要求温度" prop="requiredTemperature">
            <ElInput v-model="formData.requiredTemperature" placeholder="如 -2~4°C" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="实时温度" prop="realTimeTemperature">
            <ElInput v-model="formData.realTimeTemperature" placeholder="如 2.1°C" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="温控状态" prop="tempControlStatus">
            <ElSelect v-model="formData.tempControlStatus" placeholder="请选择温控状态">
              <ElOption
                v-for="item in temperatureStatusOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </ElSelect>
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="司机" prop="driverName">
            <ElInput v-model="formData.driverName" placeholder="请输入司机姓名" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="司机电话" prop="driverPhone">
            <ElInput v-model="formData.driverPhone" placeholder="请输入司机电话" maxlength="11" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="车牌号" prop="plateNo">
            <ElInput v-model="formData.plateNo" placeholder="请输入车牌号" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="车辆类型" prop="vehicleType">
            <ElInput v-model="formData.vehicleType" placeholder="如 9.6米冷藏车" />
          </ElFormItem>
        </ElCol>
      </ElRow>

      <ElDivider content-position="left">状态与费用</ElDivider>
      <ElRow :gutter="16">
        <ElCol :span="12">
          <ElFormItem label="运单状态" prop="status">
            <ElSelect v-model="formData.status" placeholder="请选择运单状态">
              <ElOption
                v-for="item in waybillStatusOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </ElSelect>
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="费用状态" prop="feeStatus">
            <ElSelect v-model="formData.feeStatus" placeholder="请选择费用状态">
              <ElOption
                v-for="item in feeStatusOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </ElSelect>
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="运费金额" prop="feeAmount">
            <ElInputNumber v-model="formData.feeAmount" :min="0" :precision="2" class="full-width" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="24">
          <ElFormItem label="备注">
            <ElInput v-model="formData.remark" type="textarea" :rows="3" placeholder="请输入备注" />
          </ElFormItem>
        </ElCol>
      </ElRow>
    </ElForm>

    <template #footer>
      <ElButton @click="drawerVisible = false">取消</ElButton>
      <ElButton type="primary" :loading="submitting" @click="handleSubmit">提交</ElButton>
    </template>
  </ElDrawer>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import {
    FEE_STATUS_OPTIONS,
    TEMPERATURE_STATUS_OPTIONS,
    WAYBILL_STATUS_OPTIONS
  } from '../mock'
  import type { WaybillFormData, WaybillItem } from '../types'

  interface Props {
    visible: boolean
    type: 'add' | 'edit'
    waybillData?: Partial<WaybillItem>
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit', value: WaybillFormData): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const formRef = ref<FormInstance>()
  const submitting = ref(false)

  const drawerVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const drawerTitle = computed(() => (props.type === 'add' ? '新增运单' : '编辑运单'))
  const waybillStatusOptions = WAYBILL_STATUS_OPTIONS
  const temperatureStatusOptions = TEMPERATURE_STATUS_OPTIONS
  const feeStatusOptions = FEE_STATUS_OPTIONS

  const defaultFormData = (): WaybillFormData => ({
    waybillNo: `WB${Date.now().toString().slice(-10)}`,
    customerName: '',
    route: '',
    origin: '',
    destination: '',
    cargoName: '',
    cargoWeight: '',
    coldChainType: '冷藏',
    requiredTemperature: '',
    realTimeTemperature: '',
    driverName: '',
    driverPhone: '',
    plateNo: '',
    vehicleType: '',
    status: 'pending_dispatch',
    tempControlStatus: 'normal',
    feeStatus: 'unsettled',
    feeAmount: 0,
    remark: ''
  })

  const formData = reactive<WaybillFormData>(defaultFormData())

  const rules: FormRules = {
    waybillNo: [{ required: true, message: '请输入运单编号', trigger: 'blur' }],
    customerName: [{ required: true, message: '请输入客户名称', trigger: 'blur' }],
    origin: [{ required: true, message: '请输入始发地', trigger: 'blur' }],
    destination: [{ required: true, message: '请输入目的地', trigger: 'blur' }],
    cargoName: [{ required: true, message: '请输入货物名称', trigger: 'blur' }],
    coldChainType: [{ required: true, message: '请选择冷链类型', trigger: 'change' }],
    requiredTemperature: [{ required: true, message: '请输入要求温度', trigger: 'blur' }],
    driverName: [{ required: true, message: '请输入司机姓名', trigger: 'blur' }],
    plateNo: [{ required: true, message: '请输入车牌号', trigger: 'blur' }],
    status: [{ required: true, message: '请选择运单状态', trigger: 'change' }],
    tempControlStatus: [{ required: true, message: '请选择温控状态', trigger: 'change' }],
    feeStatus: [{ required: true, message: '请选择费用状态', trigger: 'change' }]
  }

  const fillForm = () => {
    const source = props.type === 'edit' && props.waybillData ? props.waybillData : defaultFormData()
    Object.assign(formData, defaultFormData(), source, {
      route: source.origin && source.destination ? `${source.origin} → ${source.destination}` : source.route
    })
  }

  watch(
    () => [props.visible, props.type, props.waybillData],
    ([visible]) => {
      if (!visible) return
      fillForm()
      nextTick(() => formRef.value?.clearValidate())
    },
    { immediate: true }
  )

  watch(
    () => [formData.origin, formData.destination],
    ([origin, destination]) => {
      formData.route = origin && destination ? `${origin} → ${destination}` : ''
    }
  )

  const handleSubmit = async () => {
    if (!formRef.value) return

    await formRef.value.validate((valid) => {
      if (!valid) return
      submitting.value = true
      emit('submit', { ...formData })
      submitting.value = false
    })
  }
</script>

<style scoped>
  .full-width {
    width: 100%;
  }
</style>
