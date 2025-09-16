import { User } from '../lib/types';
import { supabase } from '../lib/supabaseClient';
import { create } from 'zustand';

interface AuthStore {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  isInitialized: boolean; // 添加初始化标志
  initializeAuth: () => Promise<void>;
  signUp: (email: string, password: string, name?: string) => Promise<boolean>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signInWithOAuth: (provider: 'google' | 'github') => Promise<boolean>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isLoading: false,
  error: null,
  isInitialized: false, // 初始化状态标志
  
  // 注册用户
  signUp: async (email: string, password: string, name?: string) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: name ? { name } : {}
        }
      });
      
      if (error) throw error;
      
      if (data.user) {
        // 从Supabase用户对象映射到我们的User类型
        const userData: User = {
          id: data.user.id,
          email: data.user.email || null,
          name: data.user.user_metadata?.name as string | null,
          avatar_url: data.user.user_metadata?.avatar_url as string | null,
          created_at: data.user.created_at
        };
        set({ user: userData });
        return true;
      }
      
      set({ user: null });
      return false;
    } catch (error: any) {
      set({ error: error.message || '注册失败' });
      console.error('注册失败:', error);
      return false;
    } finally {
      set({ isLoading: false });
    }
  },
  
  // 登录用户
  signIn: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) throw error;
      
      if (data.user) {
        // 从Supabase用户对象映射到我们的User类型
        const userData: User = {
          id: data.user.id,
          email: data.user.email || null,
          name: data.user.user_metadata?.name as string | null,
          avatar_url: data.user.user_metadata?.avatar_url as string | null,
          created_at: data.user.created_at
        };
        set({ user: userData });
        return true;
      }
      
      set({ user: null });
      return false;
    } catch (error: any) {
      set({ error: error.message || '登录失败' });
      console.error('登录失败:', error);
      return false;
    } finally {
      set({ isLoading: false });
    }
  },
  
  // OAuth登录
  signInWithOAuth: async (provider: 'google' | 'github') => {
    set({ isLoading: true, error: null });
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/callback`
        }
      });
      
      if (error) throw error;
      return true;
    } catch (error: any) {
      set({ error: error.message || 'OAuth登录失败' });
      console.error('OAuth登录失败:', error);
      return false;
    } finally {
      set({ isLoading: false });
    }
  },
  
  // 退出登录
  signOut: async () => {
    set({ isLoading: true, error: null });
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) throw error;
      set({ user: null });
    } catch (error: any) {
      set({ error: error.message || '退出登录失败' });
      console.error('退出登录失败:', error);
    } finally {
      set({ isLoading: false });
    }
  },
  
  // 刷新用户信息
  refreshUser: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase.auth.getUser();
      
      if (error) {
        // 如果是网络连接错误，提供更友好的错误信息
        if (error.message.includes('Failed to fetch') || error.message.includes('ERR_ABORTED')) {
          set({ error: '网络连接失败，请检查网络连接后重试', user: null });
        } else {
          set({ user: null });
        }
        return;
      }
      
      if (data.user) {
        // 从Supabase用户对象映射到我们的User类型
        const userData: User = {
          id: data.user.id,
          email: data.user.email || null,
          name: data.user.user_metadata?.name as string | null,
          avatar_url: data.user.user_metadata?.avatar_url as string | null,
          created_at: data.user.created_at
        };
        set({ user: userData });
      } else {
        set({ user: null });
      }
    } catch (error: any) {
      // 捕获网络连接异常
      if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
        set({ error: '网络连接失败，请检查网络连接', user: null });
      } else {
        set({ error: error.message || '刷新用户信息失败', user: null });
      }
      console.error('刷新用户信息失败:', error);
    } finally {
      set({ isLoading: false });
    }
  },
  
  // 初始化认证状态
  initializeAuth: async () => {
    // 如果已经初始化过，直接返回
    if (useAuthStore.getState().isInitialized) {
      return;
    }
    
    set({ isLoading: true, error: null });
    try {
      // 监听认证状态变化
      supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          // 从Supabase用户对象映射到我们的User类型
          const userData: User = {
              id: session.user.id,
              email: session.user.email || null,
              name: session.user.user_metadata?.name as string | null,
              avatar_url: session.user.user_metadata?.avatar_url as string | null,
              created_at: session.user.created_at
            };
          set({ user: userData });
        } else {
          set({ user: null });
        }
      });
      
      // 获取当前用户，但优雅处理未登录情况
      try {
        const { data } = await supabase.auth.getUser();
        
        if (data.user) {
          // 从Supabase用户对象映射到我们的User类型
          const userData: User = {
            id: data.user.id,
            email: data.user.email || null,
            name: data.user.user_metadata?.name as string | null,
            avatar_url: data.user.user_metadata?.avatar_url as string | null,
            created_at: data.user.created_at
          };
          set({ user: userData });
        } else {
          set({ user: null });
        }
      } catch (error: any) {
        // 优雅处理网络连接错误，不阻止应用运行
        console.warn('初始化认证状态时出现网络问题:', error);
        set({ user: null });
      }
      
      // 标记为已初始化
      set({ isInitialized: true });
    } catch (error: any) {
      // 处理初始化过程中的其他错误
      console.error('初始化认证状态失败:', error);
      set({ error: error.message || '初始化认证失败' });
    } finally {
      set({ isLoading: false });
    }
  }
}));