"use client"

import React, { useState } from 'react';
import { useTaskStore } from '../store/taskStore';
import Layout from '../components/Layout';
import TaskForm from '../components/TaskForm';
import { PlusCircle } from 'lucide-react';

const HomePage: React.FC = () => {
  const { tasks, selectedListId, getTotalTasksCount, getCompletedTasksCount } = useTaskStore();
  const [showAddTaskDialog, setShowAddTaskDialog] = useState(false);

  // 计算当前选中列表的任务完成情况
  const totalTasks = getTotalTasksCount(selectedListId || undefined);
  const completedTasks = getCompletedTasksCount(selectedListId || undefined);
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <Layout>
      <div className="space-y-6">
        {/* 任务进度卡片 */}
        <div className="rounded-lg bg-white p-6 shadow-sm transition-all hover:shadow-md dark:bg-gray-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">今日概览</h2>
            <button 
              className="flex items-center space-x-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
              onClick={() => setShowAddTaskDialog(true)}
            >
              <PlusCircle size={16} />
              <span>添加任务</span>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            <div className="rounded-lg border border-gray-200 p-4 transition-all hover:border-blue-300 dark:border-gray-700">
              <p className="mb-1 text-sm font-medium text-gray-500 dark:text-gray-400">总任务</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{totalTasks}</p>
            </div>
            <div className="rounded-lg border border-gray-200 p-4 transition-all hover:border-green-300 dark:border-gray-700">
              <p className="mb-1 text-sm font-medium text-gray-500 dark:text-gray-400">已完成</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{completedTasks}</p>
            </div>
            <div className="rounded-lg border border-gray-200 p-4 transition-all hover:border-purple-300 dark:border-gray-700">
              <p className="mb-1 text-sm font-medium text-gray-500 dark:text-gray-400">完成率</p>
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{completionRate}%</p>
              <div className="mt-2 h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                <div 
                  className="h-full rounded-full bg-purple-600 dark:bg-purple-400 transition-all duration-500"
                  style={{ width: `${completionRate}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 添加任务对话框 */}
      {showAddTaskDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-gray-800">
            <TaskForm onClose={() => setShowAddTaskDialog(false)} />
          </div>
        </div>
      )}
    </Layout>
  );
};

export default HomePage;
