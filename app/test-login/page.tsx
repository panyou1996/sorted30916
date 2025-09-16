'use client';
import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';

export default function TestLoginPage() {
  const [email, setEmail] = useState('panyouxg@163.com');
  const [password, setPassword] = useState('99953xplq');
  const [message, setMessage] = useState('');
  const { signIn, user, isLoading, error, signOut } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('正在登录...');
    const success = await signIn(email, password);
    if (success) {
      setMessage('登录成功!');
    } else {
      setMessage('登录失败: ' + (error || '未知错误'));
    }
  };

  const handleLogout = async () => {
    await signOut();
    setMessage('已退出登录');
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>测试登录功能</h1>
      
      {user ? (
        <div>
          <p>当前用户: {user.email}</p>
          <button 
            onClick={handleLogout}
            style={{ padding: '10px 20px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            退出登录
          </button>
        </div>
      ) : (
        <form onSubmit={handleLogin} style={{ marginBottom: '20px' }}>
          <div style={{ marginBottom: '10px' }}>
            <label>邮箱: </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ padding: '8px', width: '300px' }}
            />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <label>密码: </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ padding: '8px', width: '300px' }}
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
      )}
      
      {message && (
        <div style={{ padding: '10px', backgroundColor: '#f8f9fa', border: '1px solid #dee2e6', borderRadius: '4px' }}>
          {message}
        </div>
      )}
      
      {error && (
        <div style={{ padding: '10px', backgroundColor: '#f8d7da', color: '#721c24', border: '1px solid #f5c6cb', borderRadius: '4px', marginTop: '10px' }}>
          错误: {error}
        </div>
      )}
    </div>
  );
}