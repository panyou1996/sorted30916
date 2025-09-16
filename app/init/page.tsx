"use client"

import React, { useState } from 'react';
import { initSupabaseDatabase } from '../../lib/initSupabase';
// 检查路径是否正确，尝试添加文件扩展名
import Button from '../../components/ui/Button';

const InitPage: React.FC = () => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleInitialize = async () => {
    setStatus('loading');
    setMessage('正在初始化数据库...');
    
    try {
      const result = await initSupabaseDatabase();
      if (result.success) {
        setStatus('success');
        setMessage('数据库初始化成功！现在可以关闭此页面并返回主应用。');
      } else {
        setStatus('error');
        setMessage(`初始化失败: ${result.message}`);
      }
    } catch (error: any) {
      setStatus('error');
      setMessage(`发生错误: ${error.message || '未知错误'}`);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 dark:bg-gray-900">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
        <h1 className="mb-4 text-2xl font-bold text-center text-gray-900 dark:text-white">
          Sorted3 数据库初始化
        </h1>
        <p className="mb-6 text-center text-gray-600 dark:text-gray-300">
          此页面将创建应用所需的数据库表结构和安全策略。
          只需点击下方按钮一次即可完成初始化。
        </p>
        
        <div className={`mb-4 rounded-lg p-4 ${getStatusClass(status)}`}>
          <p className="text-center font-medium text-white">{message}</p>
        </div>
        
        <Button
          className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          onClick={handleInitialize}
          disabled={status === 'loading'}
        >
          {status === 'loading' ? '初始化中...' : '开始初始化数据库'}
        </Button>
        
        {status === 'success' && (
          <div className="mt-6 text-center">
            <a 
              href="/" 
              className="text-blue-600 underline hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              前往应用首页
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

// 根据状态返回对应的CSS类名
function getStatusClass(status: string): string {
  switch (status) {
    case 'loading':
      return 'bg-yellow-600';
    case 'success':
      return 'bg-green-600';
    case 'error':
      return 'bg-red-600';
    default:
      return 'bg-gray-200 dark:bg-gray-700';
  }
}

export default InitPage;