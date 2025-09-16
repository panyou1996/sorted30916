// 任务类型定义
export interface Task {
  id: string;
  text: string;
  completed: boolean;
  category: string;
  tags?: Partial<Tag>[];
  due_date?: string;
  reminder?: string;
  created_at: string;
  updated_at: string;
  user_id: string;
}

// 任务列表类型定义
export interface TaskList {
  id: string;
  name: string;
  color?: string;
  created_at: string;
  updated_at: string;
  user_id: string;
}

// 标签类型定义
export interface Tag {
  id: string;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
  user_id: string;
}

// 任务-标签关联类型定义
export interface TaskTag {
  id: string;
  task_id: string;
  tag_id: string;
}

// 用户认证状态类型定义
export interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

// 用户类型定义
export interface User {
  id: string;
  email: string | null;
  name: string | null;
  avatar_url: string | null;
  created_at: string;
}