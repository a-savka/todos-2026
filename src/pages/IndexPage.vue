<template>
  <q-page class="q-pa-md">
    <div class="text-h4 text-weight-bold q-mb-md">
      Мои задачи
    </div>

    <q-list v-if="todoStore.todos.length > 0" separator>
      <TodoItem
        v-for="todo in todoStore.todos"
        :key="todo.id"
        :todo="todo"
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

    <div v-else class="text-center q-mt-xl text-grey-6">
      <q-icon name="assignment" size="64px" />
      <div class="text-h6 q-mt-md">
        Задач пока что нет
      </div>
      <div class="text-body2">
        Добавь свою первую задачу
      </div>
    </div>
  </q-page>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { useTodoStore } from '../stores/todoStore'
import TodoItem from '../components/TodoItem.vue'

export default defineComponent({
  name: 'IndexPage',

  components: {
    TodoItem
  },

  setup() {
    const todoStore = useTodoStore()

    return {
      todoStore
    }
  }
})
</script>


<style lang="scss" scoped>
.btn-item {
  padding-top: 20px;
}
</style>