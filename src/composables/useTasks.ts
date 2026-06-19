import { ref, computed } from 'vue';
import { store, addTask, updateTask, deleteTask } from '../store/store';
import type { Task, TaskPriority, TaskStatus, TaskType } from '../types/models';

export function useTasks() {
  const isAddModalOpen = ref(false);
  const isEditModalOpen = ref(false);
  const selectedSubjectFilter = ref('all');

  // Form fields
  const formTaskId = ref('');
  const formTitle = ref('');
  const formDesc = ref('');
  const formDueDate = ref('');
  const formSubjectId = ref('');
  const formPriority = ref<TaskPriority>('Medium');
  const formStatus = ref<TaskStatus>('Todo');
  const formType = ref<TaskType>('task');
  const formSyllabus = ref('');
  const formEmailNotification = ref(false);
  const formEmailAddress = ref('');

  // Computed filters
  const filteredTasks = computed(() => {
    if (selectedSubjectFilter.value === 'all') return store.tasks;
    return store.tasks.filter(t => t.subjectId === selectedSubjectFilter.value);
  });

  // Kanban columns
  const todoTasks = computed(() => filteredTasks.value.filter(t => t.status === 'Todo'));
  const doingTasks = computed(() => filteredTasks.value.filter(t => t.status === 'Doing'));
  const doneTasks = computed(() => filteredTasks.value.filter(t => t.status === 'Done'));

  const getTasksForDate = (dateString: string) => {
    return filteredTasks.value.filter(t => t.dueDate === dateString);
  };

  const getSubjectForTask = (task: Task) => {
    return store.subjects.find(s => s.id === task.subjectId) || { name: 'Desconocido', code: 'DESC', color: '#6b7280' };
  };

  const isOverdue = (task: Task) => {
    if (task.status === 'Done') return false;
    return new Date(task.dueDate) < new Date();
  };

  const openAddModal = (initialStatus: 'Todo' | 'Doing' | 'Done' = 'Todo', dateStr?: string) => {
    formTaskId.value = '';
    formTitle.value = '';
    formDesc.value = '';
    formDueDate.value = dateStr || new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    formSubjectId.value = store.subjects.length > 0 ? store.subjects[0].id : '';
    formPriority.value = 'Medium';
    formStatus.value = initialStatus;
    formType.value = 'task';
    formSyllabus.value = '';
    formEmailNotification.value = false;
    formEmailAddress.value = store.session.isLoggedIn ? 'axel.gonzalez@alumnos.uni.cl' : '';
    
    isAddModalOpen.value = true;
  };

  const openEditModal = (task: Task) => {
    formTaskId.value = task.id;
    formTitle.value = task.title;
    formDesc.value = task.description || '';
    formDueDate.value = task.dueDate;
    formSubjectId.value = task.subjectId;
    formPriority.value = task.priority;
    formStatus.value = task.status;
    formType.value = task.type || 'task';
    formSyllabus.value = task.syllabus || '';
    formEmailNotification.value = task.emailNotification || false;
    formEmailAddress.value = task.emailAddress || '';
    
    isEditModalOpen.value = true;
  };

  const handleAddTask = () => {
    if (!formTitle.value.trim()) return;
    
    addTask({
      title: formTitle.value.trim(),
      description: formDesc.value.trim(),
      dueDate: formDueDate.value,
      subjectId: formSubjectId.value,
      priority: formPriority.value,
      status: formStatus.value,
      type: formType.value,
      syllabus: formType.value === 'exam' ? formSyllabus.value.trim() : '',
      emailNotification: formEmailNotification.value,
      emailAddress: formEmailNotification.value ? formEmailAddress.value.trim() : ''
    });
    
    isAddModalOpen.value = false;
  };

  const handleUpdateTask = () => {
    if (!formTitle.value.trim()) return;
    
    updateTask(formTaskId.value, {
      title: formTitle.value.trim(),
      description: formDesc.value.trim(),
      dueDate: formDueDate.value,
      subjectId: formSubjectId.value,
      priority: formPriority.value,
      status: formStatus.value,
      type: formType.value,
      syllabus: formType.value === 'exam' ? formSyllabus.value.trim() : '',
      emailNotification: formEmailNotification.value,
      emailAddress: formEmailNotification.value ? formEmailAddress.value.trim() : ''
    });
    
    isEditModalOpen.value = false;
  };

  const handleDeleteTask = (id: string) => {
    if (confirm('¿Estás seguro de que deseas eliminar esta tarea o prueba?')) {
      deleteTask(id);
      isEditModalOpen.value = false;
    }
  };

  const moveTaskStatus = (task: Task, direction: 'forward' | 'backward', event?: Event) => {
    if (event) event.stopPropagation();
    
    let newStatus: 'Todo' | 'Doing' | 'Done' = task.status;
    if (task.status === 'Todo' && direction === 'forward') newStatus = 'Doing';
    else if (task.status === 'Doing' && direction === 'forward') newStatus = 'Done';
    else if (task.status === 'Doing' && direction === 'backward') newStatus = 'Todo';
    else if (task.status === 'Done' && direction === 'backward') newStatus = 'Doing';
    
    updateTask(task.id, { status: newStatus });
  };

  const toggleTaskQuickDone = (task: Task, event?: Event) => {
    if (event) event.stopPropagation();
    const nextStatus = task.status === 'Done' ? 'Todo' : 'Done';
    updateTask(task.id, { status: nextStatus });
  };

  return {
    isAddModalOpen,
    isEditModalOpen,
    selectedSubjectFilter,
    
    formTaskId,
    formTitle,
    formDesc,
    formDueDate,
    formSubjectId,
    formPriority,
    formStatus,
    formType,
    formSyllabus,
    formEmailNotification,
    formEmailAddress,

    todoTasks,
    doingTasks,
    doneTasks,
    filteredTasks,

    getTasksForDate,
    getSubjectForTask,
    isOverdue,

    openAddModal,
    openEditModal,
    handleAddTask,
    handleUpdateTask,
    handleDeleteTask,
    moveTaskStatus,
    toggleTaskQuickDone
  };
}
