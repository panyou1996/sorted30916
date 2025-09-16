import { supabase } from './supabaseClient';
import { TaskList, Task, Tag } from './types';

/**
 * 为指定用户或当前登录用户添加示例任务数据
 * 包括任务列表、标签和具体任务
 * @param userId 可选的用户ID，如果未提供则尝试获取当前登录用户
 */
export async function seedSampleData(userId?: string): Promise<boolean> {
  try {
    // 获取用户ID：优先使用传入的userId，否则尝试获取当前登录用户
    let currentUserId = userId;
    
    if (!currentUserId) {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError || !user) {
        // 如果没有提供userId且无法获取当前用户，使用默认测试用户ID
        console.warn('无法获取当前用户，使用默认测试用户ID');
        currentUserId = 'test-user-id';
      } else {
        currentUserId = user.id;
      }
    }

    const now = new Date().toISOString();
    
    console.log('为用户', currentUserId, '添加示例数据...');

    // 1. 创建示例任务列表
    const taskLists = [
      {
        name: '今日任务',
        color: '#3B82F6', // 蓝色
        created_at: now,
        updated_at: now,
        user_id: currentUserId
      },
      {
        name: '工作',
        color: '#10B981', // 绿色
        created_at: now,
        updated_at: now,
        user_id: currentUserId
      },
      {
        name: '个人',
        color: '#F59E0B', // 橙色
        created_at: now,
        updated_at: now,
        user_id: currentUserId
      },
      {
        name: '学习',
        color: '#8B5CF6', // 紫色
        created_at: now,
        updated_at: now,
        user_id: currentUserId
      }
    ];

    // 插入任务列表并返回插入的数据（包括自动生成的ID）
    const { data: insertedTaskLists, error: listsError } = await supabase
      .from('task_lists')
      .insert(taskLists)
      .select();

    if (listsError || !insertedTaskLists) {
      throw listsError || new Error('插入任务列表失败');
    }
    
    console.log('已创建示例任务列表');

    // 2. 创建示例标签
    const tags = [
      {
        name: '重要',
        color: '#EF4444', // 红色
        created_at: now,
        updated_at: now,
        user_id: currentUserId
      },
      {
        name: '紧急',
        color: '#F59E0B', // 橙色
        created_at: now,
        updated_at: now,
        user_id: currentUserId
      },
      {
        name: '待办',
        color: '#6B7280', // 灰色
        created_at: now,
        updated_at: now,
        user_id: currentUserId
      },
      {
        name: '项目',
        color: '#10B981', // 绿色
        created_at: now,
        updated_at: now,
        user_id: currentUserId
      }
    ];

    // 插入标签并返回插入的数据（包括自动生成的ID）
    const { data: insertedTags, error: tagsError } = await supabase
      .from('tags')
      .insert(tags)
      .select();

    if (tagsError || !insertedTags) {
      throw tagsError || new Error('插入标签失败');
    }
    
    console.log('已创建示例标签');

    // 3. 创建示例任务
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfterTomorrow = new Date(today);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);

    // 创建独立的日期对象用于提醒时间，避免修改原始日期
    const todayReminder1 = new Date(today);
    todayReminder1.setHours(15, 0, 0);
    
    const todayReminder2 = new Date(today);
    todayReminder2.setHours(18, 0, 0);
    
    const tomorrowReminder = new Date(tomorrow);
    tomorrowReminder.setHours(9, 0, 0);
    
    const dayAfterTomorrowReminder1 = new Date(dayAfterTomorrow);
    dayAfterTomorrowReminder1.setHours(18, 30, 0);
    
    const dayAfterTomorrowReminder2 = new Date(dayAfterTomorrow);
    dayAfterTomorrowReminder2.setHours(20, 0, 0);

    const tasks = [
      // 今日任务列表中的任务
      {
        text: '完成数学作业',
        completed: false,
        category: '学习',
        due_date: today.toISOString(),
        reminder: todayReminder1.toISOString(),
        created_at: now,
        updated_at: now,
        user_id: currentUserId,
        list_id: insertedTaskLists[0].id
      },
      {
        text: '购买晚餐食材',
        completed: false,
        category: '个人',
        due_date: today.toISOString(),
        reminder: todayReminder2.toISOString(),
        created_at: now,
        updated_at: now,
        user_id: currentUserId,
        list_id: insertedTaskLists[0].id
      },
      // 工作列表中的任务
      {
        text: '准备团队会议演示文稿',
        completed: false,
        category: '工作',
        due_date: tomorrow.toISOString(),
        reminder: tomorrowReminder.toISOString(),
        created_at: now,
        updated_at: now,
        user_id: currentUserId,
        list_id: insertedTaskLists[1].id
      },
      {
        text: '回复客户邮件',
        completed: true,
        category: '工作',
        due_date: today.toISOString(),
        created_at: now,
        updated_at: now,
        user_id: currentUserId,
        list_id: insertedTaskLists[1].id
      },
      // 个人列表中的任务
      {
        text: '去健身房锻炼',
        completed: false,
        category: '健康',
        due_date: dayAfterTomorrow.toISOString(),
        reminder: dayAfterTomorrowReminder1.toISOString(),
        created_at: now,
        updated_at: now,
        user_id: currentUserId,
        list_id: insertedTaskLists[2].id
      },
      // 学习列表中的任务
      {
        text: '阅读编程书籍第5章',
        completed: false,
        category: '学习',
        due_date: tomorrow.toISOString(),
        created_at: now,
        updated_at: now,
        user_id: currentUserId,
        list_id: insertedTaskLists[3].id
      },
      {
        text: '练习英语口语',
        completed: false,
        category: '学习',
        due_date: dayAfterTomorrow.toISOString(),
        reminder: dayAfterTomorrowReminder2.toISOString(),
        created_at: now,
        updated_at: now,
        user_id: currentUserId,
        list_id: insertedTaskLists[3].id
      }
    ];

    // 插入任务并返回插入的数据（包括自动生成的ID）
    const { data: insertedTasks, error: tasksError } = await supabase
      .from('tasks')
      .insert(tasks)
      .select();

    if (tasksError || !insertedTasks) {
      throw tasksError || new Error('插入任务失败');
    }
    
    console.log('已创建示例任务');

    // 4. 创建任务和标签的关联
    const taskTags = [
      { task_id: insertedTasks[0].id, tag_id: insertedTags[0].id }, // 数学作业 - 重要
      { task_id: insertedTasks[1].id, tag_id: insertedTags[2].id }, // 购买食材 - 待办
      { task_id: insertedTasks[2].id, tag_id: insertedTags[0].id }, // 准备演示文稿 - 重要
      { task_id: insertedTasks[2].id, tag_id: insertedTags[1].id }, // 准备演示文稿 - 紧急
      { task_id: insertedTasks[3].id, tag_id: insertedTags[3].id }, // 回复邮件 - 项目
      { task_id: insertedTasks[5].id, tag_id: insertedTags[0].id }, // 阅读书籍 - 重要
      { task_id: insertedTasks[6].id, tag_id: insertedTags[2].id }  // 练习英语 - 待办
    ];

    // 插入任务标签关联
    const { error: taskTagsError } = await supabase
      .from('task_tags')
      .insert(taskTags);

    if (taskTagsError) {
      throw taskTagsError;
    }
    
    console.log('已创建任务标签关联');

    console.log('示例数据添加成功！');
    return true;
  } catch (error) {
    console.error('添加示例数据失败:', error);
    return false;
  }
}