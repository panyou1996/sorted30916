import React from 'react';
import { Task } from '../lib/types';
import TaskItem from './TaskItem';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { PlusIcon } from 'lucide-react';
import Button from './ui/Button';

interface TaskBoardProps {
  tasks: Task[];
}

const TaskBoard: React.FC<TaskBoardProps> = ({ tasks }) => {
  // 按状态分组任务
  const todoTasks = tasks.filter(task => !task.completed);
  const completedTasks = tasks.filter(task => task.completed);

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {/* 待办任务列 */}
      <Card className="dark:bg-gray-800">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg font-medium">待办任务</CardTitle>
          <Badge variant="outline" className="text-xs">
            {todoTasks.length}
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {todoTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center dark:border-gray-700 dark:bg-gray-800/50">
                <div className="mb-2 h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center dark:bg-gray-700">
                  <PlusIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                </div>
                <h3 className="mb-1 text-sm font-medium text-gray-900 dark:text-gray-200">没有待办任务</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  添加新任务开始追踪你的进度
                </p>
              </div>
            ) : (
              todoTasks.map(task => (
                <TaskItem key={task.id} task={task} />
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* 已完成任务列 */}
      {completedTasks.length > 0 && (
        <Card className="dark:bg-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-medium">已完成任务</CardTitle>
            <Badge variant="outline" className="text-xs">
              {completedTasks.length}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {completedTasks.map(task => (
                <TaskItem key={task.id} task={task} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 添加列表列 */}
      <Card className="dark:bg-gray-800">
        <CardContent className="p-6">
          <div className="flex flex-col items-center justify-center h-full rounded-md border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center dark:border-gray-700 dark:bg-gray-800/50">
            <div className="mb-2 h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center dark:bg-gray-700">
              <PlusIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            </div>
            <h3 className="mb-1 text-sm font-medium text-gray-900 dark:text-gray-200">添加新列表</h3>
            <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
              创建自定义列表来组织你的任务
            </p>
            <Button variant="ghost" className="text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-950">
              创建列表
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TaskBoard;

// 工具组件：Badge
interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'outline';
  className?: string;
}

const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className = '' }) => {
  const baseClasses = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium';
  const variantClasses = {
    default: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100',
    outline: 'border border-gray-200 bg-transparent text-gray-700 dark:border-gray-700 dark:text-gray-300',
  }[variant];

  return (
    <span className={`${baseClasses} ${variantClasses} ${className}`}>
      {children}
    </span>
  );
};