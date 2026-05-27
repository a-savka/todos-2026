<template>
  <q-page class="q-pa-md">
    <div class="text-h4 text-weight-bold q-mb-md">
      Мои задачи
    </div>

    <q-list separator>

      <q-item class="q-pb-lg">
        <TodoForm class="full-width" />
      </q-item>

      <q-item class="no-separator q-py-md">
        <div class="row q-col-gutter-md items-center full-width">
          <div class="col-12 col-md-auto">
            <q-btn-toggle
              v-model="filterModel"
              toggle-color="primary"
              :options="filterOptions"
              unelevated
              class="full-width"
            />
          </div>

          <div class="col-12 col-md">
            <q-input
              v-model="searchModel"
              outlined
              dense
              placeholder="Поиск задач..."
              clearable
            >
              <template v-slot:prepend>
                <q-icon name="search" />
              </template>
            </q-input>
          </div>
        </div>
      </q-item>

      <div v-if="todoStore.loading" class="text-center q-mt-xl">
        <q-spinner color="primary" size="40px" />
      </div>

      <TodoList
        v-else
        :items="searchedTodos"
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
import { computed } from 'vue'
import { useTodoStore } from '../stores/todoStore'
import TodoForm from '../components/TodoForm.vue'
import TodoList from '../components/TodoList.vue'
import type { TodoFilter } from '../types/todo'

const todoStore = useTodoStore()

const filterModel = computed({
  get: () => todoStore.filter,
  set: (val: TodoFilter) => todoStore.setFilter(val)
})

const searchModel = computed({
  get: () => todoStore.searchQuery,
  set: (val: string | null) => todoStore.setSearchQuery(val ?? '')
})

const searchedTodos = computed(() => todoStore.searchedTodos)

const filterOptions = computed(() => [
  { label: 'Все', value: 'all' as TodoFilter },
  { label: 'Активные', value: 'active' as TodoFilter },
  { label: 'Выполненные', value: 'done' as TodoFilter }
])

const toggle = async (id: number): Promise<void> => {
  await todoStore.toggleTodo(id)
}

const remove = async (id: number): Promise<void> => {
  await todoStore.removeTodo(id)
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
