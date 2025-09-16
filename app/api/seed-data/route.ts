import { NextResponse } from 'next/server';
import { seedSampleData } from '../../../lib/seedData';

/**
 * 用于添加示例任务数据的API路由
 * 通过访问此路由，系统将为用户添加预设的示例任务、列表和标签
 */
export async function GET() {
  try {
    // 调用seedSampleData函数添加示例数据
    // 传递测试用户ID以确保示例数据可以添加
    const success = await seedSampleData('test-user-id');
    
    if (success) {
      return NextResponse.json(
        { message: '示例数据添加成功！' },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        { message: '添加示例数据失败' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('添加示例数据时发生错误:', error);
    return NextResponse.json(
      { message: '添加示例数据失败', error: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}