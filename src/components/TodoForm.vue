<template>

    <q-form ref="formRef" @submit.prevent="onSubmit">
        <div class="row q-col-gutter-md items-stretch">
            <div class="col">
                <q-input
                    v-model="title"
                    label="Что надо сделать?"
                    outlined
                    clearable
                    :rules="[val => !!val || 'Если надо что то сделать, то нельзя ничего не делать!']"
                    dense
                    lazy-rules
                />
            </div>

            <div class="col">
                <q-input
                    v-model="description"
                    label="Подробное описание"
                    outlined
                    clearable
                    dense
                />
            </div>

            <div class="col-auto flex items-start q-pt-md">
                <q-btn
                    class="submit-button"
                    type="submit"
                    color="primary"
                    icon="add"
                    label="Добавить"
                    unelevated
                    :disable="!isFormValid"
                />
            </div>
        </div>
    </q-form>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useTodoStore } from '@/stores/todoStore'

const props = defineProps();

const title = ref('')
const description = ref('')
const formRef = ref()

const store = useTodoStore();

const emit = defineEmits<{
  (e: 'add-todo', value: string): void
}>()

const isFormValid = computed(() => {
  return title.value?.trim().length ?? 0 > 0
})

const onSubmit = async () => {

  console.log('submit handler');

  const isValid = await formRef.value.validate()

  if (!isValid) return

  store.addTodo(title.value.trim(), description.value.trim());
  title.value = '';
  description.value = '';

  formRef.value.resetValidation();
}

</script>

<style lang="scss" scoped>
.submit-button {
    margin-top: 2px;
}
</style>
