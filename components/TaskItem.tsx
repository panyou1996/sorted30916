'use client'

import React, { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Clock, Calendar, MoreHorizontal, Edit, Trash2, Tag as TagIcon } from 'lucide-react';
import { useTaskStore } from '../store/taskStore';
import { Task } from '../lib/types';
import Button from './ui/Button';
import Badge from './ui/Badge';
import Tooltip from './ui/Tooltip';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from './ui/DropdownMenu';

interface TaskItemProps {
  task: Task;
  onDelete?: (taskId: string) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onDelete }) => {
  const { toggleTaskComplete, deleteTask } = useTaskStore();
  const [isExpanded, setIsExpanded] = useState(false);

  // 格式化日期显示
  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
    });
  };

  // 格式化时间显示
  const formatTime = (timeString?: string) => {
    if (!timeString) return '';
    return timeString;
  };

  // 处理任务状态切换
  const handleStatusToggle = async () => {
    try {
      await toggleTaskComplete(task.id);
    } catch (error) {
      console.error('切换任务状态失败:', error);
    }
  };

  // 处理任务删除
  const handleDelete = async () => {
    try {
      await deleteTask(task.id);
      onDelete?.(task.id);
    } catch (error) {
      console.error('删除任务失败:', error);
    }
  };

  return (
    <div
      className={`p-4 mb-2 rounded-lg border ${task.completed ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-200 dark:bg-gray-800 dark:border-gray-700'} transition-all duration-200 ease-in-out hover:shadow-md`}
    >
      <div className="flex items-start justify-between gap-2">
        {/* 左侧内容 */}
        <div className="flex-1">
          {/* 任务状态和内容 */}
          <div className="flex items-start gap-3">
            <button
              onClick={handleStatusToggle}
              className={`flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center transition-colors duration-200 ${task.completed ? 'bg-green-500 border-green-600 text-white' : 'border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
            >
              {task.completed && <Check size={14} />}
            </button>
            
            <div className="flex-1">
              {/* 任务文本 */}
              <p className={`text-base ${task.completed ? 'line-through text-gray-500' : 'text-gray-900 dark:text-white'}`}>
                {task.text}
              </p>
              
              {/* 任务详情 */}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                {/* 截止日期 */}
                {task.due_date && (
                  <div className="flex items-center gap-1">
                    <Calendar size={14} />
                    <span>{formatDate(task.due_date)}</span>
                  </div>
                )}
                
                {/* 提醒时间 */}
                {task.reminder && (
                  <div className="flex items-center gap-1">
                    <Clock size={14} />
                    <span>{formatTime(task.reminder)}</span>
                  </div>
                )}
                
                {/* 分类标签 */}
                {task.category && (
                  <Badge variant="outline" className="text-xs">
                    {task.category}
                  </Badge>
                )}
                
                {/* 标签列表 */}
                {task.tags && task.tags.length > 0 && (
                  <div className="flex items-center gap-1">
                    <TagIcon size={14} />
                    <div className="flex gap-1">
                      {task.tags.slice(0, isExpanded ? undefined : 2).map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag.name}
                        </Badge>
                      ))}
                      {task.tags.length > 2 && !isExpanded && (
                        <button
                          onClick={() => setIsExpanded(true)}
                          className="text-blue-500 hover:text-blue-600 text-xs"
                        >
                          +{task.tags.length - 2} 更多
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* 右侧操作区 */}
        <div className="flex flex-col items-end gap-2">
          {/* 展开/收起按钮 */}
          {task.tags && task.tags.length > 2 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              aria-label={isExpanded ? "收起标签" : "展开标签"}
            >
              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          )}
          
          {/* 编辑和删除按钮 */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal size={16} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem>
                <Edit size={16} className="mr-2" />
                <span>编辑</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDelete} className="text-red-500">
                <Trash2 size={16} className="mr-2" />
                <span>删除</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
};

export default TaskItem;