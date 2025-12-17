import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = (email, password) => {
    // Check if master account
    const master = JSON.parse(localStorage.getItem('master') || 'null');
    if (master && master.email === email && master.password === password) {
      const masterUser = {
        id: master.id,
        email: master.email,
        name: master.name,
        role: 'master'
      };
      setCurrentUser(masterUser);
      localStorage.setItem('currentUser', JSON.stringify(masterUser));
      return { success: true, user: masterUser };
    }

    // Check regular users
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
      // Remove password before storing in state
      const { password: _, ...userWithoutPassword } = user;
      setCurrentUser(userWithoutPassword);
      localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
      
      // Set the user's company as current company
      if (user.companyId) {
        localStorage.setItem('currentCompanyId', user.companyId);
      }
      
      return { success: true, user: userWithoutPassword };
    }
    
    return { success: false, error: 'Invalid email or password' };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  };

  const registerMaster = (masterData) => {
    // Check if master already exists
    const existingMaster = localStorage.getItem('master');
    if (existingMaster) {
      return { success: false, error: 'Master account already exists' };
    }

    const master = {
      id: `master_${Date.now()}`,
      email: masterData.email,
      password: masterData.password,
      name: masterData.name,
      role: 'master',
      createdAt: new Date().toISOString()
    };

    localStorage.setItem('master', JSON.stringify(master));
    return { success: true, user: master };
  };

  const createUser = (userData) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if email already exists
    if (users.some(u => u.email === userData.email)) {
      return { success: false, error: 'Email already exists' };
    }
    
    // Create new user with company assignment
    const newUser = {
      id: `user_${Date.now()}`,
      name: userData.name,
      email: userData.email,
      password: userData.password,
      companyId: userData.companyId,
      role: 'user',
      createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    return { success: true, user: newUser };
  };

  const updateUser = (userId, updates) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex !== -1) {
      users[userIndex] = { ...users[userIndex], ...updates };
      localStorage.setItem('users', JSON.stringify(users));
      
      // Update current user if it's the same user
      if (currentUser && currentUser.id === userId) {
        const { password: _, ...userWithoutPassword } = users[userIndex];
        setCurrentUser(userWithoutPassword);
        localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
      }
      
      return { success: true };
    }
    
    return { success: false, error: 'User not found' };
  };

  const deleteUser = (userId) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const filteredUsers = users.filter(u => u.id !== userId);
    localStorage.setItem('users', JSON.stringify(filteredUsers));
    return { success: true };
  };

  const getAllUsers = () => {
    return JSON.parse(localStorage.getItem('users') || '[]');
  };

  const getUsersByCompany = (companyId) => {
    const users = getAllUsers();
    return users.filter(u => u.companyId === companyId);
  };

  const isMaster = () => {
    return currentUser?.role === 'master';
  };

  const getMasterAccount = () => {
    return JSON.parse(localStorage.getItem('master') || 'null');
  };

  const value = {
    currentUser,
    login,
    logout,
    registerMaster,
    createUser,
    updateUser,
    deleteUser,
    getAllUsers,
    getUsersByCompany,
    isMaster,
    getMasterAccount,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};