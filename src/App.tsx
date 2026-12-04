/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import PotentialDnaPage from './pages/PotentialDnaPage';
import ExplorePathsPage from './pages/ExplorePathsPage';
import SkillProofPage from './pages/SkillProofPage';
import SimulatorPage from './pages/SimulatorPage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import CollaboratePage from './pages/CollaboratePage';
import GrowthMemoryPage from './pages/GrowthMemoryPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import AdminPage from './pages/AdminPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { firebaseUser, authLoading } = useAuth();
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#070B19] flex items-center justify-center text-sm text-slate-300">
        Verifying VYORA session...
      </div>
    );
  }
  if (!firebaseUser) {
    return <Navigate to="/auth" replace />;
  }
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { firebaseUser, workspace, authLoading, workspaceLoading } = useAuth();
  if (authLoading || workspaceLoading) {
    return (
      <div className="min-h-screen bg-[#070B19] flex items-center justify-center text-sm text-slate-300">
        Verifying permissions...
      </div>
    );
  }
  if (!firebaseUser) {
    return <Navigate to="/auth" replace />;
  }
  if (workspace?.user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/potential"
            element={
              <ProtectedRoute>
                <PotentialDnaPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/explore"
            element={
              <ProtectedRoute>
                <ExplorePathsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/skills"
            element={
              <ProtectedRoute>
                <SkillProofPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/simulator"
            element={
              <ProtectedRoute>
                <SimulatorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/opportunities"
            element={
              <ProtectedRoute>
                <OpportunitiesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/collaborate"
            element={
              <ProtectedRoute>
                <CollaboratePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/growth"
            element={
              <ProtectedRoute>
                <GrowthMemoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
