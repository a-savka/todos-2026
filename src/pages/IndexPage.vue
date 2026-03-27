<template>
  <q-page class="q-pa-md">
    <div class="text-h4 text-weight-bold q-mb-md">
      Мои задачи
    </div>

    <q-list separator>

      <q-item class="q-pb-lg">
        <TodoForm class="full-width" />
      </q-item>

      <q-item class="no-separator">
        <q-btn-toggle
          v-model="filter"
          toggle-color="primary"
          :options="filterOptions"
          unelevated
          class="full-width"
        />
      </q-item>

      <TodoList
        :items="filteredTodos"
        @toggle="toggle"
        @delete="remove"
      />

      <q-item class="btn-item">
        <q-btn
          label="Добавить тудушку"
          color="primary"
          icon="add"
          unelevated
          to="/create"
        />
      </q-item>
    </q-list>

  </q-page>
</template>

<script lang="ts" setup>
import { computed, toRef } from 'vue'
import { useTodoStore } from '../stores/todoStore'
import { useTodoFilter } from '../composables/useTodoFilter'
import TodoForm from '../components/TodoForm.vue'
import TodoList from '../components/TodoList.vue'

const todoStore = useTodoStore()

const todosRef = toRef(todoStore, 'todos')

const { filter, filteredTodos, setFilter } = useTodoFilter(todosRef)

const filterOptions = computed(() => [
  { label: 'Все', value: 'all' },
  { label: 'Активные', value: 'active' },
  { label: 'Выполненные', value: 'done' }
])

const toggle = (id: number): void => {
  todoStore.toggleTodo(id)
}

const remove = (id: number): void => {
  todoStore.removeTodo(id)
}
</script>


<style lang="scss" scoped>
.btn-item {
  padding-top: 20px;
}

.no-separator {
    border-top: none !important;
    padding-bottom: 30px;
    &::before {
        border-top: none !important;
    }
}
</style>
