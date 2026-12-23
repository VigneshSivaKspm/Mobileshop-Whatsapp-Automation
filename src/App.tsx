import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAppStore } from './store/useAppStore';
import { DesktopShell } from './components/layout/DesktopShell';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/overview/DashboardPage';
import { WhatsAppInboxPage } from './pages/communication/WhatsAppInboxPage';
import { LiveConversationsPage } from './pages/communication/LiveConversationsPage';
import { QuickRepliesPage } from './pages/communication/QuickRepliesPage';
import { AIAssistantPage } from './pages/ai/AIAssistantPage';
import { AutomationRulesPage } from './pages/ai/AutomationRulesPage';
import { KnowledgeBasePage } from './pages/ai/KnowledgeBasePage';
import { MessageTemplatesPage } from './pages/ai/MessageTemplatesPage';
import { BrandsPage } from './pages/products/BrandsPage';
import { MobileCataloguePage } from './pages/products/MobileCataloguePage';
import {
  ModelVariantsPage,
  PricingOffersPage,
  SpecificationsPage,
} from './pages/products/ProductSubViews';
import { ComparisonEnginePage } from './pages/products/ComparisonEnginePage';
import { AccessoriesPage } from './pages/accessories/AccessoriesPage';
import { CustomersPage } from './pages/customers/CustomersPage';
import { SalesEnquiriesPage } from './pages/customers/SalesEnquiriesPage';
import { FollowUpsPage } from './pages/customers/FollowUpsPage';
import { ServiceCategoriesPage } from './pages/service/ServiceCategoriesPage';
import { RepairManagementPage } from './pages/service/RepairManagementPage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { AdminProfilePage, NotificationsPage } from './pages/system/SystemPages';
import { BranchesPage } from './pages/system/BranchesPage';
import { StaffManagementPage } from './pages/system/StaffManagementPage';
import { AttendancePage } from './pages/system/AttendancePage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isAuthenticated = useAppStore((s) => s.session.isAuthenticated);
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

export function App() {
  const theme = useAppStore((s) => s.theme);

  return (
    <BrowserRouter>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            fontSize: '12px',
            background: theme === 'dark' ? '#1e293b' : '#ffffff',
            color: theme === 'dark' ? '#f8fafc' : '#0f172a',
            border: theme === 'dark' ? '1px solid #334155' : '1px solid #e2e8f0',
          },
        }}
      />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DesktopShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          {/* Overview */}
          <Route path="dashboard" element={<DashboardPage mode="dashboard" />} />
          <Route path="analytics" element={<DashboardPage mode="analytics" />} />

          {/* Communication */}
          <Route path="inbox" element={<WhatsAppInboxPage />} />
          <Route path="live-conversations" element={<LiveConversationsPage />} />
          <Route path="quick-replies" element={<QuickRepliesPage />} />

          {/* AI Automation */}
          <Route path="ai-assistant" element={<AIAssistantPage />} />
          <Route path="automation-rules" element={<AutomationRulesPage />} />
          <Route path="knowledge-base" element={<KnowledgeBasePage />} />
          <Route path="message-templates" element={<MessageTemplatesPage />} />

          {/* Mobile Products */}
          <Route path="products/brands" element={<BrandsPage />} />
          <Route path="products/catalogue" element={<MobileCataloguePage />} />
          <Route path="products/variants" element={<ModelVariantsPage />} />
          <Route path="products/specifications" element={<SpecificationsPage />} />
          <Route path="products/pricing" element={<PricingOffersPage />} />
          <Route path="compare" element={<ComparisonEnginePage />} />

          {/* Accessories */}
          <Route path="accessories/categories" element={<AccessoriesPage viewMode="categories" />} />
          <Route path="accessories/products" element={<AccessoriesPage viewMode="products" />} />
          <Route path="accessories/pricing" element={<AccessoriesPage viewMode="pricing" />} />

          {/* Customers */}
          <Route path="customers" element={<CustomersPage />} />
          <Route path="customers/enquiries" element={<SalesEnquiriesPage />} />
          <Route path="customers/follow-ups" element={<FollowUpsPage />} />

          {/* Service & Repairs */}
          <Route path="service/categories" element={<ServiceCategoriesPage />} />
          <Route path="service/bookings" element={<RepairManagementPage mode="bookings" />} />
          <Route path="service/repairs" element={<RepairManagementPage mode="repairs" />} />
          <Route path="service/completed" element={<RepairManagementPage mode="completed" />} />

          {/* Reports */}
          <Route path="reports/enquiries" element={<ReportsPage reportType="enquiries" />} />
          <Route path="reports/ai" element={<ReportsPage reportType="ai" />} />
          <Route path="reports/service" element={<ReportsPage reportType="service" />} />

          {/* Branches & Team */}
          <Route path="system/branches" element={<BranchesPage />} />
          <Route path="system/staff" element={<StaffManagementPage />} />
          <Route path="system/attendance" element={<AttendancePage />} />
          <Route path="system/profile" element={<AdminProfilePage />} />
          <Route path="notifications" element={<NotificationsPage />} />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
