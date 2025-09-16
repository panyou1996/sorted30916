import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// 创建一个服务端Supabase客户端
const createServerSupabaseClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
};

// 定义需要保护的路由
const protectedRoutes = ['/inbox', '/plan', '/list', '/tags', '/history', '/trash', '/settings'];

// 定义不需要保护的路由（公共路由）
const publicRoutes = ['/login', '/signup', '/forgot-password'];

/**
 * 中间件函数，用于处理路由保护
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // 如果请求的是公共路由，直接通过
  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }
  
  // 创建Supabase客户端
  const supabase = createServerSupabaseClient();
  
  // 获取当前用户，优雅处理连接错误
  let user = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch (error) {
    // 如果Supabase连接失败，记录警告但允许访问
    console.warn('Supabase连接失败，跳过认证检查:', error);
    return NextResponse.next();
  }
  
  // 如果用户已登录，直接通过
  if (user) {
    return NextResponse.next();
  }
  
  // 如果用户未登录且请求的是受保护路由，重定向到登录页
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));
  if (isProtectedRoute) {
    const loginUrl = new URL('/login', request.url);
    // 保存当前URL作为重定向目标
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }
  
  // 特殊处理根路径：如果用户未登录，重定向到登录页但不添加redirect参数
  if (pathname === '/') {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  // 其他情况直接通过
  return NextResponse.next();
}

/**
 * 配置中间件的匹配路径
 */
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)']
};