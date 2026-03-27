<template>
  <q-item>
    <q-item-section avatar class="top-aligned">
      <q-checkbox
        :model-value="todo.done"
        @update:model-value="toggle"
        color="primary"
      />
    </q-item-section>

    <q-item-section>
      <q-item-label :class="{ 'text-decoration-line-through text-grey-6': todo.done }">
        {{ todo.title }}
      </q-item-label>
      <q-item-label caption lines="2">
        {{ formatDate(todo.date) }} {{ todo.description || '\u00A0' }}
      </q-item-label>
    </q-item-section>

    <q-item-section side>
      <q-btn
        flat
        round
        dense
        icon="delete"
        color="negative"
        @click="remove"
      />
    </q-item-section>
  </q-item>
</template>

<script setup lang="ts">

import type { ITodoItem } from '../types/ITodoItem'
import { Dialog } from 'quasar'

interface Props {
  todo: ITodoItem
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'toggle', id: number): void
  (e: 'delete', id: number): void
}>()

const toggle = () => {
  emit('toggle', props.todo.id)
}

const remove = () => {
  Dialog.create({
    title: 'Подтверждение',
    message: `Удалить задачу "${props.todo.title}"?`,
    persistent: true,
    ok: {
      label: 'Удалить',
      color: 'negative'
    },
    cancel: {
      label: 'Отмена',
      flat: true
    }
  }).onOk(() => {
    emit('delete', props.todo.id)
  })
}

const formatDate = (date: Date | undefined) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('en-GB')
}


</script>

<style land="scss" scoped>

.text-decoration-line-through {
    text-decoration: line-through;
}

.top-aligned {
    align-items: flex-start;
    margin-top: -12px;
}

</style>