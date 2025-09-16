const { createClient } = require('@supabase/supabase-js');

// Supabase配置
const supabaseUrl = 'https://lfkfnevaktqiksgnyrra.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxma2ZuZXZha3RxaWtzZ255cnJhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc4NDg5ODksImV4cCI6MjA3MzQyNDk4OX0.NXU6Q2Kov4sPVelagtKBWv8EMVr72rvg7dMLOzT272M';

// 创建Supabase客户端
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 测试连接
async function testConnection() {
  try {
    console.log('Testing Supabase connection...');
    const { data, error } = await supabase.from('users').select('id').limit(1);
    
    if (error) {
      console.log('Connection error:', error.message);
      return;
    }
    
    console.log('Connection successful!');
  } catch (error) {
    console.log('Connection failed:', error.message);
  }
}

testConnection();