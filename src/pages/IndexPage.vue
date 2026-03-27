<template>
  <q-page class="q-pa-md">
    <div class="text-h4 text-weight-bold q-mb-md">
      Мои задачи
    </div>

    <q-list separator>

      <q-item class="q-pb-lg">
        <TodoForm class="full-width" />
      </q-item>

      <TodoList
        :items="todoStore.todos"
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
import { useTodoStore } from '../stores/todoStore'
import TodoForm from '../components/TodoForm.vue';
import TodoList from '../components/TodoList.vue';

const todoStore = useTodoStore()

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
</style>