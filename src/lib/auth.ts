import { User } from '../types';
import { localDbService } from './localDatabase';

// Check if we're in local DB mode
const isLocalDb = process.env.NEXT_PUBLIC_USE_LOCAL_DB === 'true';

export class AuthService {
  // Login user
  async login(email: string, password: string): Promise<User | null> {
    if (isLocalDb) {
      return await localDbService.loginUser(email, password);
    }
    
    // TODO: Implement Supabase authentication
    // For now, we'll just use the local DB service
    return await localDbService.loginUser(email, password);
  }

  // Create new user
  async createUser(email: string, name: string, password: string): Promise<User | null> {
    if (isLocalDb) {
      return await localDbService.createUser(email, name, password);
    }
    
    // TODO: Implement Supabase user creation
    // For now, we'll just use the local DB service
    return await localDbService.createUser(email, name, password);
  }

  // Get current user
  async getCurrentUser(): Promise<User | null> {
    if (isLocalDb) {
      return await localDbService.getCurrentUser();
    }
    
    // TODO: Implement Supabase current user
    // For now, we'll just use the local DB service
    return await localDbService.getCurrentUser();
  }

  // Logout user
  async logout(): Promise<void> {
    if (isLocalDb) {
      await localDbService.logout();
    }
    
    // TODO: Implement Supabase logout
    // For now, we'll just use the local DB service
    await localDbService.logout();
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    const user = await this.getCurrentUser();
    return user !== null;
  }
}

export const authService = new AuthService();
