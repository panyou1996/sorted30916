'use client';
import React, { useEffect, useState } from 'react';

export default function EnvTestPage() {
  const [envVars, setEnvVars] = useState({
    url: '',
    key: ''
  });

  useEffect(() => {
    // 在客户端检查环境变量
    setEnvVars({
      url: process.env.NEXT_PUBLIC_SUPABASE_URL || '未设置',
      key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '未设置'
    });
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>环境变量测试</h1>
      <div>
        <h2>Supabase环境变量</h2>
        <p><strong>URL:</strong> {envVars.url}</p>
        <p><strong>Anon Key:</strong> {envVars.key}</p>
      </div>
      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
        <h3>说明</h3>
        <p>如果环境变量正确加载，你应该能看到Supabase的URL和Anon Key。</p>
        <p>如果显示"未设置"，则说明环境变量没有正确加载。</p>
      </div>
    </div>
  );
}