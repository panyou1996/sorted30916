"use client"
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../store/authStore';
import { useTaskStore } from '../store/taskStore';
import Sidebar from './Sidebar';
import TaskBoard from './TaskBoard';
import { Bell, Search, PlusCircle, Settings, User, LogOut, Menu, X } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const router = useRouter();
  const { user, isLoading: authLoading, initializeAuth, signOut } = useAuthStore();
  const { initializeData, cleanup, selectedListId, taskLists, setSelectedList, addTaskList, tasks } = useTaskStore();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  // 处理列表切换
  const handleListChange = (list: any) => {
    setSelectedList(list.id);
  };

  // 处理创建列表
  const handleCreateList = () => {
    const listName = prompt('请输入新列表名称:');
    if (listName && listName.trim()) {
      addTaskList(listName.trim());
    }
  };

  // 初始化认证
  useEffect(() => {
    const initialize = async () => {
      try {
        // 初始化认证状态
        await initializeAuth();
      } catch (error) {
        console.error('初始化认证失败:', error);
      }
    };

    initialize();

    // 清理函数
    return () => {
      cleanup();
    };
  }, [initializeAuth, cleanup]);

  // 处理用户状态变化
  useEffect(() => {
    // 当认证状态加载完成后检查用户状态
    if (!authLoading) {
      if (user) {
        // 用户已登录，初始化任务数据
        initializeData().catch(error => {
          console.error('初始化数据失败:', error);
        });
      }
      // 移除了用户未登录时的重定向逻辑，让中间件处理重定向
      // 这样可以避免与中间件的重定向逻辑冲突
    }
  }, [user, authLoading, initializeData, router]);

  // 处理退出登录
  const handleSignOut = async () => {
    try {
      await signOut();
      router.push('/login');
    } catch (error) {
      console.error('退出登录失败:', error);
    }
  };

  // 如果认证状态正在加载，显示加载状态
  if (authLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-2xl font-bold text-gray-800 dark:text-white">加载中...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-gray-50 dark:bg-gray-900">
      {/* 移动端菜单覆盖层 */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* 侧边栏 - 桌面版 */}
      <aside 
        className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed lg:relative z-50 flex h-full w-64 flex-col border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 transition-transform duration-300 ease-in-out`}
      >
        <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4 dark:border-gray-800">
          <div className="flex items-center space-x-2">
            <span className="text-xl font-bold text-blue-600 dark:text-blue-400">Sorted3</span>
          </div>
          <button 
            className="lg:hidden" 
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        {/* 导航菜单 */}
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-2">
            <li>
              <a 
                href="/" 
                className="flex items-center space-x-2 rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors"
              >
                <Bell size={18} />
                <span>总览</span>
              </a>
            </li>
            <li>
              <a 
                href="/tasks" 
                className="flex items-center space-x-2 rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors"
              >
                <Search size={18} />
                <span>任务</span>
              </a>
            </li>
            <li>
              <button 
                className="flex items-center justify-between w-full rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <PlusCircle size={18} />
                  <span>项目</span>
                </div>
                <button 
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCreateList();
                  }}
                >
                  <PlusCircle size={16} />
                </button>
              </button>
            </li>
            <li>
              <a 
                href="/settings" 
                className="flex items-center space-x-2 rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors"
              >
                <Settings size={18} />
                <span>设置</span>
              </a>
            </li>
          </ul>

          {/* 任务列表 */}
          {taskLists && (
            <div className="mt-6 space-y-2">
              <h3 className="px-3 text-sm font-medium text-gray-500 dark:text-gray-400">我的列表</h3>
              <ul>
                {taskLists.map((list) => (
                  <li key={list.id}>
                    <button 
                      className={`flex items-center space-x-2 w-full rounded-lg px-3 py-2 text-left ${selectedListId === list.id ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'} transition-colors`}
                      onClick={() => handleListChange(list)}
                    >
                      <div className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-500"></div>
                      <span>{list.name}</span>
                      <span className="ml-auto text-xs font-medium text-gray-500 dark:text-gray-400">
                        {tasks.filter(task => task.category === list.id).length}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </nav>

        {/* 用户信息和退出按钮 */}
        <div className="border-t border-gray-200 p-4 dark:border-gray-800">
          {user ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300">
                  <User size={16} />
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{user.email}</span>
              </div>
              <button 
                className="text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
                onClick={handleSignOut}
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="text-center text-sm text-gray-500 dark:text-gray-400">未登录</div>
          )}
        </div>
      </aside>

      {/* 移动端菜单按钮 */}
      <div className="fixed bottom-4 left-4 z-40 lg:hidden">
        <button 
          className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 transition-colors"
          onClick={() => setIsMobileMenuOpen(true)}
        >
          <Menu size={20} />
        </button>
      </div>

      {/* 主内容区域 */}
      <main className="flex-1 overflow-y-auto p-6">
        {children}
      </main>
    </div>
  );
};

export default Layout;