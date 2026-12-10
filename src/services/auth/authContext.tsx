'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { AuthUser, UserRole } from '@/types';
import { DEFAULT_SUB_ADMIN_PERMISSIONS } from '@/services/api/mockData';

const DEMO_USERS: Record<UserRole, AuthUser> = {
  owner: {
    id: 'own-1',
    name: 'Vikramaditya Rao',
    email: 'owner@cardexa.com',
    mobile: '+91 98100 00001',
    role: 'owner',
    roleTitle: 'Platform Owner',
    businessName: 'CARDEXA Technologies',
    avatarInitials: 'VR',
  },
  admin: {
    id: 'adm-1',
    name: 'Aarav Sharma',
    email: 'aarav@sharmapress.in',
    mobile: '+91 98390 45120',
    role: 'admin',
    roleTitle: 'Platform Admin',
    businessName: 'Sharma Digital Printing Press',
    avatarInitials: 'AS',
    adminId: 'adm-1',
  },
  sub_admin: {
    id: 'sub-1',
    name: 'Karan Mehta',
    email: 'karan@sharmapress.in',
    mobile: '+91 97930 11890',
    role: 'sub_admin',
    roleTitle: 'Sub-Admin Operator',
    businessName: 'Sharma Digital Printing Press',
    avatarInitials: 'KM',
    adminId: 'adm-1',
    permissions: {
      ...DEFAULT_SUB_ADMIN_PERMISSIONS,
      approveData: true,
      viewWalletBalance: true,
    },
  },
  school: {
    id: 'sch-user-1',
    name: 'Dr. Meenakshi Awasthi',
    email: 'office@cmalucknow.edu.in',
    mobile: '+91 98390 12001',
    role: 'school',
    roleTitle: 'School Coordinator',
    businessName: 'City Montessori Academy',
    avatarInitials: 'MA',
  },
};

interface AuthContextValue {
  user: AuthUser | null;
  loginAsRole: (role: UserRole, identifier?: string) => AuthUser;
  logout: () => void;
  updateProfile: (patch: Partial<AuthUser>) => void;
  getRoleHomePath: (role: UserRole) => string;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(DEMO_USERS.admin);

  const loginAsRole = useCallback((role: UserRole, identifier?: string) => {
    const base = DEMO_USERS[role];
    const nextUser: AuthUser = {
      ...base,
      email: identifier && identifier.includes('@') ? identifier : base.email,
    };
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const updateProfile = useCallback((patch: Partial<AuthUser>) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const getRoleHomePath = useCallback((role: UserRole) => {
    switch (role) {
      case 'owner':
        return '/owner/dashboard';
      case 'admin':
        return '/admin/dashboard';
      case 'sub_admin':
        return '/sub-admin/dashboard';
      case 'school':
        return '/school/form/CMA-LKO-2026-TOKEN';
    }
  }, []);

  const value = useMemo(
    () => ({ user, loginAsRole, logout, updateProfile, getRoleHomePath }),
    [user, loginAsRole, logout, updateProfile, getRoleHomePath]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
