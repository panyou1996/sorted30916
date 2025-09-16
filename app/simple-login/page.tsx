'use client';
import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';

export default function SimpleLoginPage() {
  const [email, setEmail] = useState('panyouxg@163.com');
  const [password, setPassword] = useState('99953xplq');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signIn, user, signOut, error } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('正在登录...');
    
    try {
      const success = await signIn(email, password);
      if (success) {
        setMessage(`登录成功! 欢迎 ${email}`);
      } else {
        setMessage('登录失败，请检查邮箱和密码');
      }
    } catch (error) {
      setMessage(`登录过程中发生错误: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      setMessage('已退出登录');
    } catch (error) {
      setMessage(`退出登录时发生错误: ${error}`);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '500px', margin: '0 auto' }}>
      <h1>简化版登录测试</h1>
      
      {!user ? (
        <form onSubmit={handleLogin} style={{ marginBottom: '20px' }}>
          <div style={{ marginBottom: '10px' }}>
            <label>邮箱: </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ padding: '8px', width: '100%' }}
            />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <label>密码: </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ padding: '8px', width: '100%' }}
            />
          </div>
          <button 
            type="submit" 
            disabled={isLoading}
            style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            {isLoading ? '登录中...' : '登录'}
          </button>
        </form>
      ) : (
        <div style={{ marginBottom: '20px' }}>
          <p>当前用户: {user.email}</p>
          <button 
            onClick={handleLogout}
            style={{ padding: '10px 20px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            退出登录
          </button>
        </div>
      )}
      
      {error && (
        <div style={{ padding: '10px', backgroundColor: '#f8d7da', border: '1px solid #f5c6cb', borderRadius: '4px', color: '#721c24' }}>
          错误: {error}
        </div>
      )}
      
      {message && (
        <div style={{ padding: '10px', backgroundColor: '#d1ecf1', border: '1px solid #bee5eb', borderRadius: '4px', color: '#0c5460' }}>
          {message}
        </div>
      )}
      
      <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#e9ecef', borderRadius: '4px' }}>
        <h3>调试信息:</h3>
        <p>Supabase URL: {process.env.NEXT_PUBLIC_SUPABASE_URL}</p>
        <p>环境变量加载状态: {process.env.NEXT_PUBLIC_SUPABASE_URL ? '已加载' : '未加载'}</p>
      </div>
    </div>
  );
}