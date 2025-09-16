import React from 'react';
import { TaskList } from '../lib/types';
import { ListIcon, SearchIcon, PlusIcon, HomeIcon, CalendarIcon, TagIcon, SettingsIcon, LogOutIcon } from 'lucide-react';
import Button from './ui/Button';
import Input from './ui/Input';

interface SidebarProps {
  taskLists: TaskList[];
  currentList: string | null;
  onListChange: (list: TaskList) => void;
  onCreateList: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ taskLists, currentList, onListChange, onCreateList }) => {
  return (
    <div className="flex h-full flex-col bg-white dark:bg-gray-900">
      {/* 搜索栏 */}
      <div className="sticky top-0 z-10 flex items-center border-b p-4 dark:border-gray-800">
        <div className="relative w-full">
          <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500 dark:text-gray-400" />
          <Input
            type="search"
            placeholder="搜索列表..."
            className="w-full pl-9 rounded-lg border-gray-300 bg-gray-50 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
          />
        </div>
      </div>

      {/* 主导航 */}
      <nav className="px-3 py-2">
        <div className="mb-2 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider dark:text-gray-400">
          主导航
        </div>
        <ul className="space-y-1">
          <li>
            <Button variant="ghost" className="w-full justify-start gap-3 rounded-lg">
              <HomeIcon className="h-5 w-5" />
              主页
            </Button>
          </li>
          <li>
            <Button variant="ghost" className="w-full justify-start gap-3 rounded-lg">
              <CalendarIcon className="h-5 w-5" />
              日历
            </Button>
          </li>
          <li>
            <Button variant="ghost" className="w-full justify-start gap-3 rounded-lg">
              <TagIcon className="h-5 w-5" />
              标签
            </Button>
          </li>
        </ul>
      </nav>

      {/* 任务列表 */}
      <nav className="flex-1 overflow-y-auto px-3 py-2">
        <div className="mb-2 flex items-center justify-between px-3">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider dark:text-gray-400">
            任务列表
          </span>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onCreateList}>
            <PlusIcon className="h-4 w-4" />
          </Button>
        </div>
        <ul className="space-y-1">
          {taskLists.map((list) => (
            <li key={list.id}>
              <Button
                variant={currentList === list.id ? 'default' : 'ghost'}
                className={`w-full justify-start gap-3 rounded-lg ${currentList === list.id ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400' : ''}`}
                onClick={() => onListChange(list)}
              >
                <div className="flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium">
                  <ListIcon className="h-4 w-4" />
                </div>
                <span className="truncate">{list.name}</span>
              </Button>
            </li>
          ))}

          {taskLists.length === 0 && (
            <li className="px-3 py-4 text-center">
              <div className="mx-auto mb-2 h-10 w-10 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                <ListIcon className="h-5 w-5 text-gray-400" />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                还没有创建任何任务列表
              </p>
              <Button
                variant="ghost"
                className="mt-2 text-xs text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-950/20"
                onClick={onCreateList}
              >
                创建第一个列表
              </Button>
            </li>
          )}
        </ul>
      </nav>

      {/* 底部设置 */}
      <div className="border-t p-3 dark:border-gray-800">
        <Button variant="ghost" className="w-full justify-start gap-3 rounded-lg">
          <SettingsIcon className="h-5 w-5" />
          设置
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;