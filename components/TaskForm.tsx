'use client'

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Calendar, Clock, X } from 'lucide-react';
import { useTaskStore } from '../store/taskStore';
import { Task, TaskList, Tag } from '../lib/types';
import Button from './ui/Button';
import Input from './ui/Input';
import Textarea from './ui/Textarea';
import Label from './ui/Label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './ui/Select';
import Badge from './ui/Badge';

interface TaskFormProps {
  onClose?: () => void;
}

interface TaskFormData {
  text: string;
  category: string;
  listId: string;
  dueDate: string;
  reminderTime: string;
}

const TaskForm: React.FC<TaskFormProps> = ({ onClose }) => {
  const { addTask, taskLists } = useTaskStore();
  const [selectedTags, setSelectedTags] = useState<Partial<Tag>[]>([]);
  const [tagInput, setTagInput] = useState('');

  // 示例标签列表，可以从状态管理中获取
  const availableTags = [
    '重要',
    '紧急',
    '工作',
    '学习',
    '个人',
    '健康',
    '家人',
    '朋友',
    '项目A',
    '项目B',
  ];

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<TaskFormData>({ 
    defaultValues: { 
      text: '', 
      category: '', 
      listId: taskLists.length > 0 ? taskLists[0].id : '', 
      dueDate: '', 
      reminderTime: '', 
    } 
  });

  const onFormSubmit = async (data: TaskFormData) => {
    try {
      await addTask({
        ...data,
        tags: selectedTags,
        completed: false,
        created_at: new Date().toISOString(),
      });
      // 重置表单
      reset();
      setSelectedTags([]);
      setTagInput('');
      // 如果提供了关闭回调，调用它
      onClose?.();
    } catch (error) {
      console.error('添加任务失败:', error);
    }
  };

  const handleTagToggle = (tagName: string) => {
    const tagId = tagName.toLowerCase().replace(/\s+/g, '-');
    const existingTag = selectedTags.find(t => t.id === tagId);
    
    if (existingTag) {
      setSelectedTags(selectedTags.filter(t => t.id !== tagId));
    } else {
      setSelectedTags([...selectedTags, { id: tagId, name: tagName }]);
    }
  };

  const handleAddCustomTag = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !selectedTags.some(t => t.name === trimmedTag)) {
      const tagId = trimmedTag.toLowerCase().replace(/\s+/g, '-');
      setSelectedTags([...selectedTags, { id: tagId, name: trimmedTag }]);
      setTagInput('');
    }
  };

  // 检查标签是否已选择
  const isTagSelected = (tagName: string) => {
    const tagId = tagName.toLowerCase().replace(/\s+/g, '-');
    return selectedTags.some(t => t.id === tagId);
  };

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">创建新任务</h2>
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
        {/* 任务内容 */}
        <div className="space-y-2">
          <Label htmlFor="text">任务内容</Label>
          <Textarea
            id="text"
            placeholder="请输入任务内容..."
            className="min-h-[100px]"
            {...register('text', {
              required: '请输入任务内容',
            })}
          />
          {errors.text && (
            <p className="text-red-500 text-sm">{errors.text.message}</p>
          )}
        </div>

        {/* 任务分类 */}
        <div className="space-y-2">
          <Label htmlFor="category">任务分类</Label>
          <Select
            onValueChange={(value: string) => setValue('category', value)}
          >
            <SelectTrigger id="category">
              <SelectValue placeholder="选择任务分类" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="工作">工作</SelectItem>
              <SelectItem value="学习">学习</SelectItem>
              <SelectItem value="个人">个人</SelectItem>
              <SelectItem value="其他">其他</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 任务列表选择 */}
        <div className="space-y-2">
          <Label htmlFor="listId">任务列表</Label>
          <Select
            onValueChange={(value: string) => setValue('listId', value)}
          >
            <SelectTrigger id="listId">
              <SelectValue placeholder="选择任务列表" />
            </SelectTrigger>
            <SelectContent>
              {taskLists.map((list: TaskList) => (
                <SelectItem key={list.id} value={list.id}>{list.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 截止日期 */}
        <div className="space-y-2">
          <Label htmlFor="dueDate">截止日期</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={18} />
            <Input
              id="dueDate"
              type="date"
              className="pl-10"
              {...register('dueDate')}
            />
          </div>
        </div>
          
        {/* 提醒时间 */}
        <div className="space-y-2">
          <Label htmlFor="reminderTime">提醒时间</Label>
          <div className="relative">
            <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={18} />
            <Input
              id="reminderTime"
              type="time"
              className="pl-10"
              {...register('reminderTime')}
            />
          </div>
        </div>
          
        {/* 标签选择 */}
        <div className="space-y-2">
          <Label>标签</Label>
          <div className="flex flex-wrap gap-2 mb-2">
            {availableTags.map((tag) => (
              <Badge
                key={tag}
                className={`cursor-pointer ${isTagSelected(tag) ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200'}`}
                onClick={() => handleTagToggle(tag)}
              >
                {tag}
              </Badge>
            ))}
          </div>
            
          {/* 自定义标签输入 */}
          <form onSubmit={handleAddCustomTag} className="flex gap-2">
            <Input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="添加自定义标签..."
            />
            <Button type="submit" size="sm">添加</Button>
          </form>
            
          {/* 已选标签显示 */}
          {selectedTags.length > 0 && (
            <div className="mt-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">已选标签：</p>
              <div className="flex flex-wrap gap-2 mt-1">
                {selectedTags.map((tag) => (
                  <Badge key={tag.id} className="bg-blue-500 text-white">
                    {tag.name}
                    <X 
                      size={14}
                      className="ml-1 cursor-pointer"
                      onClick={() => setSelectedTags(selectedTags.filter(t => t.id !== tag.id))}
                    />
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
          
        {/* 提交按钮 */}
        <div className="flex justify-end gap-2 pt-2">
          {onClose && (
            <Button type="button" variant="ghost" onClick={onClose}>
              取消
            </Button>
          )}
          <Button type="submit">创建任务</Button>
        </div>
      </form>
    </div>
  );
};

export default TaskForm;