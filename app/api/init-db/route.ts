import { NextResponse } from 'next/server';
import { initSupabaseDatabase } from '../../../lib/initSupabase';

/**
 * API路由：初始化Supabase数据库表结构
 * 访问此路由将创建必要的表和行级安全策略
 */
export async function GET() {
  try {
    const result = await initSupabaseDatabase();
    
    if (result.success) {
      return NextResponse.json({
        message: result.message,
        status: 200
      });
    } else {
      return NextResponse.json({
        message: result.message,
        error: result.error,
        status: 500
      }, { status: 500 });
    }
  } catch (error) {
    console.error('API路由执行失败:', error);
    return NextResponse.json({
      message: 'API路由执行失败',
      error: error instanceof Error ? error.message : String(error),
      status: 500
    }, { status: 500 });
  }
}