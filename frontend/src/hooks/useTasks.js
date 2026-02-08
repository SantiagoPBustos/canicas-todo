import { useSelector, useDispatch } from 'react-redux'
import {
  selectAllTasks,
  selectSelectedTask,
  selectTasksLoading,
  selectTasksError,
  selectTask,
  createTaskAsync,
  deleteTaskAsync,
  fetchTasks,
} from '../features/tasks/tasksSlice'

export const useTasks = () => {
  const dispatch = useDispatch()
  const tasks = useSelector(selectAllTasks)
  const selectedTask = useSelector(selectSelectedTask)
  const loading = useSelector(selectTasksLoading)
  const error = useSelector(selectTasksError)

  return {
    tasks,
    selectedTask,
    loading,
    error,
    loadTasks: () => dispatch(fetchTasks()),
    createTask: (taskData) => dispatch(createTaskAsync(taskData)),
    deleteTask: (taskId) => dispatch(deleteTaskAsync(taskId)),
    selectTask: (task) => dispatch(selectTask(task)),
  }
}
