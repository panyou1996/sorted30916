-- Sorted3 Web 数据库初始化脚本
-- 这个脚本可以在 Supabase 控制台的 SQL 编辑器中直接运行

-- 创建扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 创建任务列表表
drop table if exists task_lists;
CREATE TABLE task_lists (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  color VARCHAR(7) DEFAULT '#E5E7EB',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  user_id UUID
);

-- 创建任务表
drop table if exists tasks;
CREATE TABLE tasks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  text TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  category VARCHAR(50),
  due_date TIMESTAMP,
  reminder TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  user_id UUID,
  list_id UUID REFERENCES task_lists(id)
);

-- 创建标签表
drop table if exists tags;
CREATE TABLE tags (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  color VARCHAR(7) DEFAULT '#E5E7EB',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  user_id UUID
);

-- 创建任务-标签关系表
drop table if exists task_tags;
CREATE TABLE task_tags (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  UNIQUE(task_id, tag_id)
);

-- 启用行级安全策略
ALTER TABLE task_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_tags ENABLE ROW LEVEL SECURITY;

-- 创建任务列表的安全策略
do $$
begin
  if not exists (select 1 from pg_policies where policyname = '任务列表只能由创建者查看') then
    CREATE POLICY "任务列表只能由创建者查看" ON task_lists FOR SELECT USING (
      auth.uid() = user_id
    );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where policyname = '任务列表只能由创建者创建') then
    CREATE POLICY "任务列表只能由创建者创建" ON task_lists FOR INSERT WITH CHECK (
      auth.uid() = user_id
    );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where policyname = '任务列表只能由创建者更新') then
    CREATE POLICY "任务列表只能由创建者更新" ON task_lists FOR UPDATE USING (
      auth.uid() = user_id
    );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where policyname = '任务列表只能由创建者删除') then
    CREATE POLICY "任务列表只能由创建者删除" ON task_lists FOR DELETE USING (
      auth.uid() = user_id
    );
  end if;
end $$;

-- 创建任务的安全策略
do $$
begin
  if not exists (select 1 from pg_policies where policyname = '任务只能由创建者查看') then
    CREATE POLICY "任务只能由创建者查看" ON tasks FOR SELECT USING (
      auth.uid() = user_id
    );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where policyname = '任务只能由创建者创建') then
    CREATE POLICY "任务只能由创建者创建" ON tasks FOR INSERT WITH CHECK (
      auth.uid() = user_id
    );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where policyname = '任务只能由创建者更新') then
    CREATE POLICY "任务只能由创建者更新" ON tasks FOR UPDATE USING (
      auth.uid() = user_id
    );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where policyname = '任务只能由创建者删除') then
    CREATE POLICY "任务只能由创建者删除" ON tasks FOR DELETE USING (
      auth.uid() = user_id
    );
  end if;
end $$;

-- 创建标签的安全策略
do $$
begin
  if not exists (select 1 from pg_policies where policyname = '标签只能由创建者查看') then
    CREATE POLICY "标签只能由创建者查看" ON tags FOR SELECT USING (
      auth.uid() = user_id
    );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where policyname = '标签只能由创建者创建') then
    CREATE POLICY "标签只能由创建者创建" ON tags FOR INSERT WITH CHECK (
      auth.uid() = user_id
    );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where policyname = '标签只能由创建者更新') then
    CREATE POLICY "标签只能由创建者更新" ON tags FOR UPDATE USING (
      auth.uid() = user_id
    );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where policyname = '标签只能由创建者删除') then
    CREATE POLICY "标签只能由创建者删除" ON tags FOR DELETE USING (
      auth.uid() = user_id
    );
  end if;
end $$;

-- 创建任务-标签关系的安全策略
do $$
begin
  if not exists (select 1 from pg_policies where policyname = '任务标签关系只能由任务或标签的创建者查看') then
    CREATE POLICY "任务标签关系只能由任务或标签的创建者查看" ON task_tags FOR SELECT USING (
      EXISTS (
        SELECT 1 FROM tasks WHERE tasks.id = task_tags.task_id AND tasks.user_id = auth.uid()
      ) OR EXISTS (
        SELECT 1 FROM tags WHERE tags.id = task_tags.tag_id AND tags.user_id = auth.uid()
      )
    );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where policyname = '任务标签关系只能由任务或标签的创建者创建') then
    CREATE POLICY "任务标签关系只能由任务或标签的创建者创建" ON task_tags FOR INSERT WITH CHECK (
      EXISTS (
        SELECT 1 FROM tasks WHERE tasks.id = task_tags.task_id AND tasks.user_id = auth.uid()
      ) OR EXISTS (
        SELECT 1 FROM tags WHERE tags.id = task_tags.tag_id AND tags.user_id = auth.uid()
      )
    );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where policyname = '任务标签关系只能由任务或标签的创建者删除') then
    CREATE POLICY "任务标签关系只能由任务或标签的创建者删除" ON task_tags FOR DELETE USING (
      EXISTS (
        SELECT 1 FROM tasks WHERE tasks.id = task_tags.task_id AND tasks.user_id = auth.uid()
      ) OR EXISTS (
        SELECT 1 FROM tags WHERE tags.id = task_tags.tag_id AND tags.user_id = auth.uid()
      )
    );
  end if;
end $$;

-- 创建一个可公开访问的函数，用于执行SQL
CREATE OR REPLACE FUNCTION public.execute_sql(sql text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  EXECUTE sql;
END;
$$;

-- 为测试用户添加示例数据
do $$
DECLARE
  test_user_id UUID := '00000000-0000-0000-0000-000000000001'; -- 测试用户ID
  list_id1 UUID;
  list_id2 UUID;
  list_id3 UUID;
  tag_id1 UUID;
  tag_id2 UUID;
  tag_id3 UUID;
  task_id UUID;
BEGIN
  -- 创建示例任务列表
  INSERT INTO task_lists (name, color, user_id) VALUES
    ('今日任务', '#3B82F6', test_user_id) RETURNING id INTO list_id1;
  INSERT INTO task_lists (name, color, user_id) VALUES
    ('明日任务', '#10B981', test_user_id) RETURNING id INTO list_id2;
  INSERT INTO task_lists (name, color, user_id) VALUES
    ('重要事项', '#EF4444', test_user_id) RETURNING id INTO list_id3;

  -- 创建示例标签
  INSERT INTO tags (name, color, user_id) VALUES
    ('工作', '#3B82F6', test_user_id) RETURNING id INTO tag_id1;
  INSERT INTO tags (name, color, user_id) VALUES
    ('个人', '#10B981', test_user_id) RETURNING id INTO tag_id2;
  INSERT INTO tags (name, color, user_id) VALUES
    ('紧急', '#EF4444', test_user_id) RETURNING id INTO tag_id3;

  -- 创建示例任务
  INSERT INTO tasks (text, completed, category, due_date, user_id, list_id) 
  VALUES ('完成项目提案', false, '工作', NOW(), test_user_id, list_id1) 
  RETURNING id INTO task_id;
  INSERT INTO task_tags (task_id, tag_id) VALUES (task_id, tag_id1);

  INSERT INTO tasks (text, completed, category, due_date, user_id, list_id) 
  VALUES ('回复重要邮件', false, '工作', NOW(), test_user_id, list_id1) 
  RETURNING id INTO task_id;
  INSERT INTO task_tags (task_id, tag_id) VALUES (task_id, tag_id1), (task_id, tag_id3);

  INSERT INTO tasks (text, completed, category, due_date, user_id, list_id) 
  VALUES ('购买日用品', false, '个人', NOW() + INTERVAL '1 day', test_user_id, list_id2) 
  RETURNING id INTO task_id;
  INSERT INTO task_tags (task_id, tag_id) VALUES (task_id, tag_id2);

  INSERT INTO tasks (text, completed, category, due_date, user_id, list_id) 
  VALUES ('健身锻炼', false, '个人', NOW() + INTERVAL '1 day', test_user_id, list_id2) 
  RETURNING id INTO task_id;
  INSERT INTO task_tags (task_id, tag_id) VALUES (task_id, tag_id2);

  INSERT INTO tasks (text, completed, category, due_date, user_id, list_id) 
  VALUES ('准备会议材料', false, '工作', NOW() + INTERVAL '2 days', test_user_id, list_id3) 
  RETURNING id INTO task_id;
  INSERT INTO task_tags (task_id, tag_id) VALUES (task_id, tag_id1), (task_id, tag_id3);

  INSERT INTO tasks (text, completed, category, due_date, user_id, list_id) 
  VALUES ('支付账单', true, '个人', NOW() - INTERVAL '1 day', test_user_id, list_id3) 
  RETURNING id INTO task_id;
  INSERT INTO task_tags (task_id, tag_id) VALUES (task_id, tag_id2);

  RAISE NOTICE '示例数据添加成功，测试用户ID: %', test_user_id;
END $$;