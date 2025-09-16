'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function TestSupabasePage() {
  const [message, setMessage] = useState('');
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 检查Supabase连接状态
  useEffect(() => {
    const checkConnection = async () => {
      setIsLoading(true);
      try {
        // 尝试获取当前会话
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          setMessage(`获取会话时出错: ${error.message}`);
        } else if (session) {
          setUser(session.user);
          setMessage(`已连接到Supabase，当前用户: ${session.user.email}`);
        } else {
          setMessage('已连接到Supabase，但未登录');
        }
      } catch (error) {
        setMessage(`连接Supabase时发生错误: ${error}`);
      } finally {
        setIsLoading(false);
      }
    };

    checkConnection();
  }, []);

  const handleTestLogin = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: 'panyouxg@163.com',
        password: '99953xplq'
      });
      
      if (error) {
        setMessage(`登录失败: ${error.message}`);
      } else if (data.user) {
        setUser(data.user);
        setMessage(`登录成功! 用户: ${data.user.email}`);
      }
    } catch (error) {
      setMessage(`登录过程中发生错误: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        setMessage(`退出登录失败: ${error.message}`);
      } else {
        setUser(null);
        setMessage('已退出登录');
      }
    } catch (error) {
      setMessage(`退出登录时发生错误: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '600px', margin: '0 auto' }}>
      <h1>Supabase连接测试</h1>
      
      <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
        <h2>环境变量检查</h2>
        <p>Supabase URL: {process.env.NEXT_PUBLIC_SUPABASE_URL ? '✓ 已设置' : '✗ 未设置'}</p>
        <p>Supabase Anon Key: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✓ 已设置' : '✗ 未设置'}</p>
        {process.env.NEXT_PUBLIC_SUPABASE_URL && (
          <p>URL值: {process.env.NEXT_PUBLIC_SUPABASE_URL}</p>
        )}
      </div>
      
      <div style={{ marginBottom: '20px' }}>
        {user ? (
          <div>
            <p>当前用户: {user.email}</p>
            <button 
              onClick={handleSignOut}
              disabled={isLoading}
              style={{ padding: '10px 20px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              {isLoading ? '处理中...' : '退出登录'}
            </button>
          </div>
        ) : (
          <button 
            onClick={handleTestLogin}
            disabled={isLoading}
            style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            {isLoading ? '处理中...' : '测试登录'}
          </button>
        )}
      </div>
      
      {message && (
        <div style={{ padding: '15px', backgroundColor: '#d1ecf1', border: '1px solid #bee5eb', borderRadius: '4px', color: '#0c5460' }}>
          <strong>状态:</strong> {message}
        </div>
      )}
      
      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#fff3cd', border: '1px solid #ffeaa7', borderRadius: '4px', color: '#856404' }}>
        <h3>调试说明:</h3>
        <p>1. 检查环境变量是否正确加载</p>
        <p>2. 确认Supabase URL和Anon Key是否正确</p>
        <p>3. 查看控制台是否有网络错误</p>
      </div>
    </div>
  );
}