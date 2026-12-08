<template>
  <el-dialog v-model="show" :title="t('recipientForwarding')" width="min(92vw, 680px)" @open="loadRules">
    <p>{{ t('forwardingDestinationHelp') }}</p>
    <el-table v-loading="loading" :data="rows">
      <el-table-column prop="recipient" :label="t('forwardingRecipient')" show-overflow-tooltip/>
      <el-table-column prop="destination" :label="t('forwardingDestination')" show-overflow-tooltip/>
      <el-table-column width="118">
        <template #default="{row}">
          <el-button link type="primary" :disabled="loading" @click="editRule(row)">
            {{ t('editForwardingRule') }}
          </el-button>
          <el-button link type="danger" :disabled="loading" @click="saveRule(row.recipient, '')">
            {{ t('delete') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-form label-position="top" class="rule-form" @submit.prevent="submitRule">
      <el-form-item :label="t('forwardingRecipient')">
        <el-input v-model.trim="recipient" type="email" autocomplete="off" :disabled="loading"/>
      </el-form-item>
      <el-form-item :label="t('forwardingDestination')">
        <el-input v-model.trim="destination" type="email" autocomplete="off" :disabled="loading"/>
      </el-form-item>
      <el-button type="primary" native-type="submit" :loading="loading" :disabled="!recipient || !destination">
        {{ t('save') }}
      </el-button>
    </el-form>
  </el-dialog>
</template>

<script setup>
import {computed, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {getRecipientForwarding, updateRecipientForwarding} from '@/request/setting.js'

const show = defineModel({type: Boolean})
const {t} = useI18n()
const rules = ref({})
const rows = computed(() => Object.entries(rules.value).map(([recipient, destination]) => ({recipient, destination})))
const loading = ref(false)
const recipient = ref('')
const destination = ref('')

async function loadRules() {
  recipient.value = ''
  destination.value = ''
  rules.value = {}
  loading.value = true
  try {
    const data = await getRecipientForwarding().catch(() => null)
    if (data) rules.value = data
  } finally {
    loading.value = false
  }
}

function editRule(row) {
  recipient.value = row.recipient
  destination.value = row.destination
}

function submitRule() {
  if (recipient.value && destination.value) saveRule(recipient.value, destination.value)
}

async function saveRule(address, target) {
  if (loading.value) return
  loading.value = true
  try {
    const data = await updateRecipientForwarding(address, target).catch(() => null)
    if (!data) return
    rules.value = data
    recipient.value = ''
    destination.value = ''
    ElMessage.success(t('saveSuccessMsg'))
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.rule-form {
  margin-top: 20px;
}
</style>
