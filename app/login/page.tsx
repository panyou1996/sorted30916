'use client';
import React, { useEffect } from 'react';
import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, Mail, Lock, Github, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const LoginContent: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';
  
  const {
    user,
    isLoading,
    error,
    signIn,
    signInWithOAuth,
    initializeAuth,
    isInitialized
  } = useAuthStore();
  
  // 表单状态
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  
  // 初始化认证状态 - 只在组件挂载时执行一次
  useEffect(() => {
    const initAuth = async () => {
      try {
        await initializeAuth();
      } catch (error) {
        console.error('初始化认证状态失败:', error);
      }
    };
    initAuth();
  }, [initializeAuth]);
  
  // 如果用户已登录，重定向到目标页面
  // 只有在认证状态完全初始化后才执行重定向
  // 特别处理根路径重定向，避免循环
  useEffect(() => {
    // 添加一个标志防止重复重定向
    let isRedirecting = false;
    
    if (isInitialized && user && !isRedirecting) {
      isRedirecting = true;
      console.log('用户已登录，重定向到:', redirectTo);
      
      // 使用Next.js路由器进行导航，而不是window.location.replace
      // 如果redirectTo是根路径，直接重定向到/inbox避免循环
      const targetPath = redirectTo === '/' ? '/inbox' : redirectTo;
      
      // 添加一个检查，确保我们不会重定向到登录页面本身
      if (targetPath !== '/login' && targetPath !== '/signup') {
        // 添加一个小的延迟，确保认证状态完全同步
        // 这样可以避免与中间件的重定向逻辑冲突
        const redirectTimer = setTimeout(() => {
          console.log('执行延迟重定向到:', targetPath);
          router.push(targetPath);
        }, 100);
        
        // 清理函数
        return () => {
          clearTimeout(redirectTimer);
          isRedirecting = true;
        };
      } else {
        console.log('避免重定向到登录页面本身');
      }
    }
    
    // 清理函数
    return () => {
      isRedirecting = true;
    };
  }, [user, redirectTo, isInitialized, router]);
  
  // 处理表单提交
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    try {
      const success = await signIn(email, password);
      // 如果登录成功，立即重定向
      if (success) {
        console.log('登录成功，准备重定向到:', redirectTo);
        // 使用Next.js路由器进行导航
        router.push(redirectTo);
      } else {
        console.error('登录失败，请检查邮箱和密码是否正确');
      }
    } catch (error) {
      console.error('登录过程中发生错误:', error);
    }
  };
  
  // 帮助用户查看控制台日志
  useEffect(() => {
    console.log('\n=== 如何查看浏览器控制台日志 ===');
    console.log('1. 按 F12 键或右键点击页面选择"检查"打开开发者工具');
    console.log('2. 切换到"控制台"(Console)标签');
    console.log('3. 尝试登录操作，查看是否有错误信息\n');
  }, []);
  
  // 处理OAuth登录
  const handleOAuthSignIn = async (provider: 'google' | 'github') => {
    await signInWithOAuth(provider);
  };

  // 如果认证状态还未初始化，显示加载状态
  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">正在加载认证状态...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Sorted³ Web</h1>
          <p className="text-gray-600">高效生产力管理工具</p>
        </div>
        
        {/* 错误提示 */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-start">
            <AlertCircle size={20} className="mt-0.5 mr-2 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        
        {/* 登录表单 */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              邮箱地址
            </label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                required
                autoComplete="email"
              />
            </div>
          </div>
          
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              密码
            </label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-10 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          
          <button
            type="submit"
            disabled={isLoading || !email || !password}
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              '登录'
            )}
          </button>
        </form>
        
        {/* 分隔线 */}
        <div className="flex items-center my-6">
          <div className="flex-1 border-t border-gray-200" />
          <span className="px-3 text-sm text-gray-500">或通过以下方式登录</span>
          <div className="flex-1 border-t border-gray-200" />
        </div>
        
        {/* OAuth登录按钮 */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleOAuthSignIn('google')}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 py-2.5 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Mail size={18} />
            <span className="text-sm font-medium">Google</span>
          </button>
          
          <button
            onClick={() => handleOAuthSignIn('github')}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 py-2.5 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Github size={18} />
            <span className="text-sm font-medium">GitHub</span>
          </button>
        </div>
        
        {/* 注册链接 */}
        <div className="mt-6 text-center">
          <p className="text-gray-600 text-sm">
            还没有账号？
            <a href="/signup" className="text-blue-600 font-medium hover:underline ml-1">
              立即注册
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

const LoginPage: React.FC = () => {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">加载中...</div>}>
      <LoginContent />
    </Suspense>
  );
};

export default LoginPage;