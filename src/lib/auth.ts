import { User } from '../types';
import { localDbService } from './localDatabase';
import { getSupabaseClient } from './supabase';

// Check if we're in local DB mode
const isLocalDb = process.env.NEXT_PUBLIC_USE_LOCAL_DB === 'true';

export class AuthService {
  private get supabase() {
    return getSupabaseClient();
  }

  // Login user
  async login(email: string, password: string): Promise<User | null> {
    if (isLocalDb) {
      return await localDbService.loginUser(email, password);
    }
    
    // Supabase authentication with custom password check
    try {
      const { data: users, error } = await this.supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .eq('password', password)
        .limit(1);

      if (error) throw error;
      
      if (users && users.length > 0) {
        const user = users[0];
        // Store user session in localStorage for this demo
        localStorage.setItem('currentUser', JSON.stringify({
          id: user.id,
          email: user.email,
          name: user.name,
          password: user.password,
          createdAt: user.created_at || new Date().toISOString()
        }));
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          password: user.password,
          createdAt: user.created_at || new Date().toISOString()
        };
      }
      return null;
    } catch (error) {
      console.error('Login error:', error);
      return null;
    }
  }

  // Create new user
  async createUser(email: string, name: string, password: string): Promise<User | null> {
    if (isLocalDb) {
      return await localDbService.createUser(email, name, password);
    }
    
    // Supabase user creation
    try {
      const { data, error } = await this.supabase
        .from('users')
        .insert({
          email,
          name,
          password
        })
        .select()
        .single();

      if (error) throw error;
      
      return {
        id: data.id,
        email: data.email,
        name: data.name,
        password: data.password,
        createdAt: data.created_at || new Date().toISOString()
      };
    } catch (error) {
      console.error('User creation error:', error);
      return null;
    }
  }

  // Get current user
  async getCurrentUser(): Promise<User | null> {
    if (isLocalDb) {
      return await localDbService.getCurrentUser();
    }
    
    // Get user from localStorage for this demo
    try {
      const userStr = localStorage.getItem('currentUser');
      if (userStr) {
        return JSON.parse(userStr);
      }
      return null;
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  }

  // Logout user
  async logout(): Promise<void> {
    if (isLocalDb) {
      await localDbService.logout();
      return;
    }
    
    // Clear user session
    localStorage.removeItem('currentUser');
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    const user = await this.getCurrentUser();
    return user !== null;
  }
}

export const authService = new AuthService();
