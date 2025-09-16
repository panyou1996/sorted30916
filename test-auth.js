const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// 从.env.local文件读取配置
function getEnvVar(varName) {
  try {
    const envContent = fs.readFileSync('.env.local', 'utf8');
    const match = envContent.match(new RegExp(`${varName}\\s*=\\s*(.*)`));
    return match ? match[1].trim() : null;
  } catch (error) {
    console.error('读取.env.local文件失败:', error.message);
    return null;
  }
}

const supabaseUrl = getEnvVar('NEXT_PUBLIC_SUPABASE_URL');
const supabaseAnonKey = getEnvVar('NEXT_PUBLIC_SUPABASE_ANON_KEY');

console.log('Supabase URL:', supabaseUrl);
console.log('Supabase Anon Key exists:', !!supabaseAnonKey);

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('缺少Supabase配置');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testAuth() {
  try {
    console.log('尝试登录...');
    const { data, error } = await supabase.auth.signInWithPassword({
      email: 'panyouxg@163.com',
      password: '99953xplq'
    });

    if (error) {
      console.error('登录失败:', error.message);
      return;
    }

    console.log('登录成功!');
    console.log('用户信息:', data.user?.email);
    
    // 测试获取用户信息
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError) {
      console.error('获取用户信息失败:', userError.message);
    } else {
      console.log('当前用户:', userData.user?.email);
    }
    
    // 测试退出登录
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      console.error('退出登录失败:', signOutError.message);
    } else {
      console.log('退出登录成功');
    }
  } catch (error) {
    console.error('认证测试过程中发生错误:', error.message);
  }
}

testAuth();