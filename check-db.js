const { createClient } = require('@supabase/supabase-js');

// 直接使用环境变量中的值
const supabaseUrl = 'https://lfkfnevaktqiksgnyrra.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxma2ZuZXZha3RxaWtzZ255cnJhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc4NDg5ODksImV4cCI6MjA3MzQyNDk4OX0.NXU6Q2Kov4sPVelagtKBWv8EMVr72rvg7dMLOzT272M';

console.log('Supabase URL:', supabaseUrl);
console.log('Supabase Anon Key exists:', !!supabaseAnonKey);

// 创建Supabase客户端
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkDatabase() {
  try {
    console.log('Checking database connection...');
    
    // 检查任务列表表
    console.log('\n1. Checking task_lists table...');
    const { data: lists, error: listsError } = await supabase
      .from('task_lists')
      .select('id, name')
      .limit(1);
      
    if (listsError) {
      console.log('Error accessing task_lists:', listsError.message);
    } else {
      console.log('task_lists table accessible, sample data:', lists);
    }
    
    // 检查任务表
    console.log('\n2. Checking tasks table...');
    const { data: tasks, error: tasksError } = await supabase
      .from('tasks')
      .select('id, text')
      .limit(1);
      
    if (tasksError) {
      console.log('Error accessing tasks:', tasksError.message);
    } else {
      console.log('tasks table accessible, sample data:', tasks);
    }
    
    // 检查标签表
    console.log('\n3. Checking tags table...');
    const { data: tags, error: tagsError } = await supabase
      .from('tags')
      .select('id, name')
      .limit(1);
      
    if (tagsError) {
      console.log('Error accessing tags:', tagsError.message);
    } else {
      console.log('tags table accessible, sample data:', tags);
    }
    
    // 检查任务标签关系表
    console.log('\n4. Checking task_tags table...');
    const { data: taskTags, error: taskTagsError } = await supabase
      .from('task_tags')
      .select('id, task_id, tag_id')
      .limit(1);
      
    if (taskTagsError) {
      console.log('Error accessing task_tags:', taskTagsError.message);
    } else {
      console.log('task_tags table accessible, sample data:', taskTags);
    }
    
    console.log('\nDatabase check completed.');
  } catch (error) {
    console.error('Database connection error:', error.message);
  }
}

checkDatabase();