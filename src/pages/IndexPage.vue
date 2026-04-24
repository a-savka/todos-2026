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
              v-model="filter"
              toggle-color="primary"
              :options="filterOptions"
              unelevated
              class="full-width"
            />
          </div>

          <div class="col-12 col-md">
            <q-input
              v-model="searchQuery"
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

      <TodoList
        :items="finalTodos"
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
import { computed, ref, toRef } from 'vue'
import { useTodoStore } from '../stores/todoStore'
import { useTodoFilter } from '../composables/useTodoFilter'
import { useTodoSearch } from '../composables/useTodoSearch'
import TodoForm from '../components/TodoForm.vue'
import TodoList from '../components/TodoList.vue'
import type { TodoFilter } from '../types/todo'

const todoStore = useTodoStore()

const todosRef = toRef(todoStore, 'todos')
const searchQuery = ref('')

const { filter, filteredTodos, setFilter } = useTodoFilter(todosRef)
const { searchedTodos: finalTodos } = useTodoSearch(filteredTodos, searchQuery)

const filterOptions = computed(() => [
  { label: 'Все', value: 'all' as TodoFilter },
  { label: 'Активные', value: 'active' as TodoFilter },
  { label: 'Выполненные', value: 'done' as TodoFilter }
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
