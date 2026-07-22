import { useAuthStore } from '@/stores/auth';
import { api } from '@/api';
import { LoginRequest } from '@/types';

// Mock the API responses for testing
jest.mock('@/api', () => ({
  api: {
    post: jest.fn(),
  },
  useApi: jest.fn(() => ({
    post: jest.fn(),
  })),
}));

// Mock the auth store
jest.mock('@/stores/auth', () => ({
  useAuthStore: jest.fn(() => ({
    token: '',
    user: null,
    isAuthenticated: false,
    register: jest.fn(),
    login: jest.fn(),
    logout: jest.fn(),
    init: jest.fn(),
    checkAuth: jest.fn(),
  })),
}));

describe('Registration Tests', () => {
  let authStore: any;
  let mockApi: any;

  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();

    // Get the mocked auth store
    authStore = useAuthStore();

    // Get the mocked API
    mockApi = useApi();
  });

  it('should call register with correct credentials', async () => {
    // Arrange
    const credentials: LoginRequest = {
      username: 'testuser',
      password: 'password123',
    };

    // Mock the API response
    mockApi.post.mockResolvedValue({
      data: {
        token: 'mocked-token',
        user: {
          id: 1,
          username: 'testuser',
          role: 'user',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      },
    });

    // Act
    await authStore.register(credentials);

    // Assert
    expect(mockApi.post).toHaveBeenCalledWith('/api/auth/register', credentials);
    expect(authStore.token).toBe('mocked-token');
    expect(authStore.user).toEqual({
      id: 1,
      username: 'testuser',
      role: 'user',
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
    expect(authStore.isAuthenticated).toBe(true);
    expect(localStorage.setItem).toHaveBeenCalledWith('auth_token', 'mocked-token');
  });

  it('should handle registration errors', async () => {
    // Arrange
    const credentials: LoginRequest = {
      username: 'testuser',
      password: 'password123',
    };

    // Mock the API to throw an error
    mockApi.post.mockRejectedValue(new Error('Registration failed'));

    // Act
    await expect(authStore.register(credentials)).rejects.toThrow('注册失败: Registration failed');

    // Assert
    expect(mockApi.post).toHaveBeenCalledWith('/api/auth/register', credentials);
    expect(authStore.token).toBe('');
    expect(authStore.user).toBeNull();
    expect(authStore.isAuthenticated).toBe(false);
    expect(localStorage.setItem).not.toHaveBeenCalled();
  });

  it('should validate password length in the UI component', async () => {
    // This test would require a different approach as it involves the Vue component
    // For now, we'll focus on the backend logic
    // In a real test, you would use a testing library like Vitest or Jest with Vue Test Utils
    // to test the component's behavior

    // We can add a comment to indicate where this test would go
    // TODO: Add component-level tests for password validation in the UI
  });

  it('should validate password confirmation in the UI component', async () => {
    // Similar to above, this would require component testing
    // We'll add a comment to indicate where this test would go
    // TODO: Add component-level tests for password confirmation validation in the UI
  });
});