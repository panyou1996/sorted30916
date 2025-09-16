'use client';
import React, { useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';

const CallbackPage: React.FC = () => {
  const { refreshUser, user } = useAuthStore();

  useEffect(() => {
    // 刷新用户信息，确保登录状态正确更新
    const handleCallback = async () => {
      await refreshUser();
    };

    handleCallback();
  }, [refreshUser]);

  useEffect(() => {
    // 如果用户已登录，使用setTimeout和原生方法重定向到主页，避免CSP问题
    if (user) {
      setTimeout(() => {
        window.location.replace('/');
      }, 50);
    }
  }, [user]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">正在处理登录...</h1>
        <p className="text-gray-600">请稍候，我们正在验证您的身份并准备应用程序。</p>
        <div className="mt-8 flex justify-center">
          <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        </div>
      </div>
    </div>
  );
};

export default CallbackPage;