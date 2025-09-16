import { Task, TaskList, Tag, TaskTag } from '../lib/types';
import { supabase } from '../lib/supabaseClient';
import { useAuthStore } from './authStore';
import { produce } from 'immer';
import { create } from 'zustand';

interface TaskStore {
  tasks: Task[];
  taskLists: TaskList[];
  tags: Tag[];
  selectedListId: string | null;
  isLoading: boolean;
  error: string | null;

  // 任务操作
  fetchTasks: (listId?: string) => Promise<void>;
  addTask: (taskData: Partial<Task>) => Promise<void>;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  toggleTaskComplete: (taskId: string) => Promise<void>;

  // 任务列表操作
  fetchTaskLists: () => Promise<void>;
  addTaskList: (name: string) => Promise<void>;
  updateTaskList: (listId: string, updates: Partial<TaskList>) => Promise<void>;
  deleteTaskList: (listId: string) => Promise<void>;

  // 标签操作
  fetchTags: () => Promise<void>;
  addTag: (tagData: Partial<Tag>) => Promise<void>;
  addTaskTag: (taskId: string, tagId: string) => Promise<void>;
  removeTaskTag: (taskId: string, tagId: string) => Promise<void>;

  // 过滤和选择
  setSelectedList: (listId: string | null) => void;
  getTasksByList: (listId: string) => Task[];
  getCompletedTasksCount: (listId?: string) => number;
  getTotalTasksCount: (listId?: string) => number;

  // 排序
  sortTasksByDueDate: (listId?: string) => Task[];
  sortTasksByPriority: (listId?: string) => Task[];

  // 实时更新订阅
  subscribeToChanges: () => void;
  unsubscribeFromChanges: () => void;

  // 数据初始化和清理
  initializeData: () => Promise<boolean>;
  cleanup: () => void;

  // ... existing code ...
}

// 创建Zustand存储
export const useTaskStore = create<TaskStore>((set, get) => {
  let subscription: any = null;
  
  return {
    // 初始状态
    tasks: [],
    taskLists: [],
    tags: [],
    selectedListId: null,
    isLoading: false,
    error: null,

    // 任务操作
    fetchTasks: async (listId?: string) => {
      const { user } = useAuthStore.getState();
      if (!user) {
        set({ error: '用户未登录' });
        return;
      }

      set({ isLoading: true, error: null });

      try {
        let query = supabase
          .from('tasks')
          .select(`
            id, 
            text, 
            completed, 
            category, 
            due_date, 
            reminder, 
            created_at, 
            updated_at, 
            user_id, 
            list_id,
            task_tags (
              id, 
              tag_id,
              tags: tags (id, name, color)
            )
          `)
          .eq('user_id', user.id);

        if (listId) {
          query = query.eq('list_id', listId);
        }

        const { data, error } = await query;
        
        if (error) {
          throw error;
        }

        // 处理任务数据，将标签信息扁平化
        const processedTasks: Task[] = data.map((task: any) => ({
          id: task.id,
          text: task.text,
          completed: task.completed,
          category: task.category,
          due_date: task.due_date,
          reminder: task.reminder,
          created_at: task.created_at,
          updated_at: task.updated_at,
          user_id: task.user_id,
          list_id: task.list_id,
          tags: task.task_tags.map((tt: any) => ({
            id: tt.tag_id,
            name: tt.tags?.name || '',
            color: tt.tags?.color || '#3b82f6',
          })),
        }));

        set({ tasks: processedTasks, isLoading: false });
      } catch (error: any) {
        set({ error: error.message, isLoading: false });
        console.error('获取任务失败:', error);
      }
    },

    addTask: async (taskData: Partial<Task>) => {
      const { user } = useAuthStore.getState();
      if (!user) {
        set({ error: '用户未登录' });
        return;
      }

      set({ isLoading: true, error: null });

      try {
        // 提取标签信息，以便后续添加关联
        const { tags, ...taskWithoutTags } = taskData;
        
        const { data, error } = await supabase
          .from('tasks')
          .insert({
            ...taskWithoutTags,
            user_id: user.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (error) {
          throw error;
        }

        // 如果有标签，添加任务标签关联
        if (tags && tags.length > 0) {
          for (const tag of tags) {
            // 检查标签是否已存在
            const { data: existingTag } = await supabase
              .from('tags')
              .select()
              .eq('user_id', user.id)
              .eq('id', tag.id)
              .single();

            if (!existingTag && typeof tag.id === 'string') {
              // 如果标签不存在，创建新标签
              await supabase.from('tags').insert({
                id: tag.id,
                name: tag.name || tag.id,
                color: tag.color || '#3b82f6',
                user_id: user.id,
              });
            }

            // 创建任务和标签的关联
            await supabase.from('task_tags').insert({
              task_id: data.id,
              tag_id: tag.id,
            });
          }
        }

        // 更新本地状态
        set(produce((state: TaskStore) => {
          const newTask: Task = {
            ...data,
            tags: tags || [],
          };
          state.tasks.push(newTask);
        }));

        set({ isLoading: false });
      } catch (error: any) {
        set({ error: error.message, isLoading: false });
        console.error('添加任务失败:', error);
      }
    },

    updateTask: async (taskId: string, updates: Partial<Task>) => {
      const { user } = useAuthStore.getState();
      if (!user) {
        set({ error: '用户未登录' });
        return;
      }

      set({ isLoading: true, error: null });

      try {
        // 提取标签信息，以便后续处理
        const { tags, ...updateWithoutTags } = updates;
        
        const { data: taskData, error: taskError } = await supabase
          .from('tasks')
          .update({
            ...updateWithoutTags,
            updated_at: new Date().toISOString(),
          })
          .eq('id', taskId)
          .eq('user_id', user.id)
          .select()
          .single();

        if (taskError) {
          throw taskError;
        }

        // 如果有标签更新，处理标签关联
        if (tags !== undefined) {
          // 删除现有的所有标签关联
          await supabase
            .from('task_tags')
            .delete()
            .eq('task_id', taskId);

          // 添加新的标签关联
          if (tags && tags.length > 0) {
            for (const tag of tags) {
              // 检查标签是否已存在
              const { data: existingTag } = await supabase
                .from('tags')
                .select()
                .eq('user_id', user.id)
                .eq('id', tag.id)
                .single();

              if (!existingTag && typeof tag.id === 'string') {
                // 如果标签不存在，创建新标签
                await supabase.from('tags').insert({
                  id: tag.id,
                  name: tag.name || tag.id,
                  color: tag.color || '#3b82f6',
                  user_id: user.id,
                });
              }

              // 创建任务和标签的关联
              await supabase.from('task_tags').insert({
                task_id: taskId,
                tag_id: tag.id,
              });
            }
          }
        }

        // 更新本地状态
        set(produce((state: TaskStore) => {
          const taskIndex = state.tasks.findIndex(t => t.id === taskId);
          if (taskIndex !== -1) {
            state.tasks[taskIndex] = {
              ...state.tasks[taskIndex],
              ...taskData,
              tags: tags || state.tasks[taskIndex].tags,
            };
          }
        }));

        set({ isLoading: false });
      } catch (error: any) {
        set({ error: error.message, isLoading: false });
        console.error('更新任务失败:', error);
      }
    },

    deleteTask: async (taskId: string) => {
      const { user } = useAuthStore.getState();
      if (!user) {
        set({ error: '用户未登录' });
        return;
      }

      set({ isLoading: true, error: null });

      try {
        // 先删除任务标签关联
        await supabase
          .from('task_tags')
          .delete()
          .eq('task_id', taskId);

        // 再删除任务
        const { error } = await supabase
          .from('tasks')
          .delete()
          .eq('id', taskId)
          .eq('user_id', user.id);

        if (error) {
          throw error;
        }

        // 更新本地状态
        set(produce((state: TaskStore) => {
          state.tasks = state.tasks.filter(task => task.id !== taskId);
        }));

        set({ isLoading: false });
      } catch (error: any) {
        set({ error: error.message, isLoading: false });
        console.error('删除任务失败:', error);
      }
    },

    toggleTaskComplete: async (taskId: string) => {
      const { tasks } = get();
      const task = tasks.find(t => t.id === taskId);
      if (!task) return;

      try {
        await get().updateTask(taskId, { completed: !task.completed });
      } catch (error) {
        console.error('切换任务完成状态失败:', error);
      }
    },

    // 任务列表操作
    fetchTaskLists: async () => {
      const { user } = useAuthStore.getState();
      if (!user) {
        set({ error: '用户未登录' });
        return;
      }

      set({ isLoading: true, error: null });

      try {
        const { data, error } = await supabase
          .from('task_lists')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true });

        if (error) {
          throw error;
        }

        set({ taskLists: data, isLoading: false });

        // 如果有列表但没有选中的列表，默认选中第一个
        if (data.length > 0 && !get().selectedListId) {
          set({ selectedListId: data[0].id });
        }
      } catch (error: any) {
        set({ error: error.message, isLoading: false });
        console.error('获取任务列表失败:', error);
      }
    },

    addTaskList: async (name: string) => {
      const { user } = useAuthStore.getState();
      if (!user) {
        set({ error: '用户未登录' });
        return;
      }

      set({ isLoading: true, error: null });

      try {
        const { data, error } = await supabase
          .from('task_lists')
          .insert({
            name,
            user_id: user.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (error) {
          throw error;
        }

        // 更新本地状态
        set(produce((state: TaskStore) => {
          state.taskLists.push(data);
        }));

        set({ isLoading: false });
      } catch (error: any) {
        set({ error: error.message, isLoading: false });
        console.error('添加任务列表失败:', error);
      }
    },

    updateTaskList: async (listId: string, updates: Partial<TaskList>) => {
      const { user } = useAuthStore.getState();
      if (!user) {
        set({ error: '用户未登录' });
        return;
      }

      set({ isLoading: true, error: null });

      try {
        const { data, error } = await supabase
          .from('task_lists')
          .update({
            ...updates,
            updated_at: new Date().toISOString(),
          })
          .eq('id', listId)
          .eq('user_id', user.id)
          .select()
          .single();

        if (error) {
          throw error;
        }

        // 更新本地状态
        set(produce((state: TaskStore) => {
          const listIndex = state.taskLists.findIndex(l => l.id === listId);
          if (listIndex !== -1) {
            state.taskLists[listIndex] = { ...state.taskLists[listIndex], ...data };
          }
        }));

        set({ isLoading: false });
      } catch (error: any) {
        set({ error: error.message, isLoading: false });
        console.error('更新任务列表失败:', error);
      }
    },

    deleteTaskList: async (listId: string) => {
      const { user } = useAuthStore.getState();
      if (!user) {
        set({ error: '用户未登录' });
        return;
      }

      set({ isLoading: true, error: null });

      try {
        // 先删除与该列表相关的所有任务
        await supabase
          .from('tasks')
          .delete()
          .eq('list_id', listId)
          .eq('user_id', user.id);

        // 再删除列表
        const { error } = await supabase
          .from('task_lists')
          .delete()
          .eq('id', listId)
          .eq('user_id', user.id);

        if (error) {
          throw error;
        }

        // 更新本地状态
        set(produce((state: TaskStore) => {
          state.taskLists = state.taskLists.filter(list => list.id !== listId);
          // 如果删除的是当前选中的列表，设置为null
          if (state.selectedListId === listId) {
            state.selectedListId = null;
          }
        }));

        set({ isLoading: false });
      } catch (error: any) {
        set({ error: error.message, isLoading: false });
        console.error('删除任务列表失败:', error);
      }
    },

    // 标签操作
    fetchTags: async () => {
      const { user } = useAuthStore.getState();
      if (!user) {
        set({ error: '用户未登录' });
        return;
      }

      set({ isLoading: true, error: null });

      try {
        const { data, error } = await supabase
          .from('tags')
          .select('*')
          .eq('user_id', user.id);

        if (error) {
          throw error;
        }

        set({ tags: data, isLoading: false });
      } catch (error: any) {
        set({ error: error.message, isLoading: false });
        console.error('获取标签失败:', error);
      }
    },

    addTag: async (tagData: Partial<Tag>) => {
      const { user } = useAuthStore.getState();
      if (!user) {
        set({ error: '用户未登录' });
        return;
      }

      set({ isLoading: true, error: null });

      try {
        const { data, error } = await supabase
          .from('tags')
          .insert({
            ...tagData,
            user_id: user.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (error) {
          throw error;
        }

        // 更新本地状态
        set(produce((state: TaskStore) => {
          state.tags.push(data);
        }));

        set({ isLoading: false });
      } catch (error: any) {
        set({ error: error.message, isLoading: false });
        console.error('添加标签失败:', error);
      }
    },

    addTaskTag: async (taskId: string, tagId: string) => {
      try {
        const { error } = await supabase
          .from('task_tags')
          .insert({
            task_id: taskId,
            tag_id: tagId,
          });

        if (error) {
          throw error;
        }

        // 刷新任务列表以更新标签
        await get().fetchTasks();
      } catch (error: any) {
        set({ error: error.message });
        console.error('添加任务标签失败:', error);
      }
    },

    removeTaskTag: async (taskId: string, tagId: string) => {
      try {
        const { error } = await supabase
          .from('task_tags')
          .delete()
          .eq('task_id', taskId)
          .eq('tag_id', tagId);

        if (error) {
          throw error;
        }

        // 刷新任务列表以更新标签
        await get().fetchTasks();
      } catch (error: any) {
        set({ error: error.message });
        console.error('移除任务标签失败:', error);
      }
    },

    // 过滤和选择
    setSelectedList: (listId: string | null) => {
      set({ selectedListId: listId });
    },

    getTasksByList: (listId: string) => {
      const { tasks } = get();
      return tasks.filter(task => task.category === listId);
    },

    getCompletedTasksCount: (listId?: string) => {
      const { tasks } = get();
      if (listId) {
        return tasks.filter(task => task.category === listId && task.completed).length;
      }
      return tasks.filter(task => task.completed).length;
    },

    getTotalTasksCount: (listId?: string) => {
      const { tasks } = get();
      if (listId) {
        return tasks.filter(task => task.category === listId).length;
      }
      return tasks.length;
    },

    // 排序
    sortTasksByDueDate: (listId?: string) => {
      let tasks = listId ? get().getTasksByList(listId) : get().tasks;
      return [...tasks].sort((a, b) => {
        if (!a.due_date && !b.due_date) return 0;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      });
    },

    sortTasksByPriority: (listId?: string) => {
      // 简单实现优先级排序：重要紧急 > 重要不紧急 > 紧急不重要 > 不重要不紧急
      let tasks = listId ? get().getTasksByList(listId) : get().tasks;
      return [...tasks].sort((a, b) => {
        const aIsImportant = a.tags && a.tags.some(tag => tag.id === 'important');
        const aIsUrgent = a.tags && a.tags.some(tag => tag.id === 'urgent');
        const bIsImportant = b.tags && b.tags.some(tag => tag.id === 'important');
        const bIsUrgent = b.tags && b.tags.some(tag => tag.id === 'urgent');

        if (aIsImportant && aIsUrgent && !(bIsImportant && bIsUrgent)) return -1;
        if (!(aIsImportant && aIsUrgent) && bIsImportant && bIsUrgent) return 1;
        if (aIsImportant && !aIsUrgent && !(bIsImportant && !bIsUrgent)) return -1;
        if (!(aIsImportant && !aIsUrgent) && bIsImportant && !bIsUrgent) return 1;
        if (!aIsImportant && aIsUrgent && !(!bIsImportant && bIsUrgent)) return -1;
        if (!(!aIsImportant && aIsUrgent) && !bIsImportant && bIsUrgent) return 1;
        return 0;
      });
    },
    
    // 实时更新订阅
    subscribeToChanges: () => {
        const { user } = useAuthStore.getState();
        if (!user) return () => {};

        // 取消之前的订阅
        if (subscription) {
          get().unsubscribeFromChanges();
        }

      // 创建新的订阅
      subscription = supabase
        .channel(`tasks_${user.id}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'tasks', filter: `user_id=eq.${user.id}` },
          (payload: any) => {
            const { eventType, new: newTask, old: oldTask } = payload;
            
            if (eventType === 'INSERT') {
              set(produce((state: TaskStore) => {
                state.tasks.push(newTask);
              }));
            } else if (eventType === 'UPDATE') {
              set(produce((state: TaskStore) => {
                const taskIndex = state.tasks.findIndex(t => t.id === oldTask.id);
                if (taskIndex !== -1) {
                  state.tasks[taskIndex] = newTask;
                }
              }));
            } else if (eventType === 'DELETE') {
              set(produce((state: TaskStore) => {
                state.tasks = state.tasks.filter((t) => t.id !== oldTask.id);
              }));
            }
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'task_lists', filter: `user_id=eq.${user.id}` },
          (payload: any) => {
            const { eventType, new: newList, old: oldList } = payload;
            
            if (eventType === 'INSERT') {
              set(produce((state: TaskStore) => {
                state.taskLists.push(newList);
              }));
            } else if (eventType === 'UPDATE') {
              set(produce((state: TaskStore) => {
                const listIndex = state.taskLists.findIndex(l => l.id === oldList.id);
                if (listIndex !== -1) {
                  state.taskLists[listIndex] = newList;
                }
              }));
            } else if (eventType === 'DELETE') {
              set(produce((state: TaskStore) => {
                state.taskLists = state.taskLists.filter((l) => l.id !== oldList.id);
                // 如果删除的是当前选中的列表，设置为null
                if (state.selectedListId === oldList.id) {
                  state.selectedListId = null;
                }
              }));
            }
          }
        )
        .subscribe();

      return () => get().unsubscribeFromChanges();
    },

    unsubscribeFromChanges: () => {
      if (subscription) {
        supabase.removeChannel(subscription);
        subscription = null;
      }
    },

    // 初始化所有数据
    initializeData: async () => {
      const { user } = useAuthStore.getState();
      if (!user) {
        set({ error: '用户未登录' });
        return false;
      }

      try {
        // 并行获取所有数据
        await Promise.all([
          get().fetchTaskLists(),
          get().fetchTags(),
          get().fetchTasks()
        ]);

        // 开始订阅实时更新
        get().subscribeToChanges();

        return true;
      } catch (error) {
        console.error('初始化数据失败:', error);
        set({ error: '初始化数据失败' });
        return false;
      }
    },

    // 清理资源
    cleanup: () => {
      get().unsubscribeFromChanges();
    }
  };
});