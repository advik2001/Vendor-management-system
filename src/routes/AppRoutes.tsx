import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "@/layouts/AppLayout";
import { DashboardPage } from "@/pages/dashboard/DashboardPage";
import { VendorDirectoryPage } from "@/pages/vendors/VendorDirectoryPage";
import { VendorDetailsPage } from "@/pages/vendors/VendorDetailsPage";
import { OverviewTab } from "@/pages/vendors/tabs/OverviewTab";
import { ContactsTab } from "@/pages/vendors/tabs/ContactsTab";
import { PerformanceTab } from "@/pages/vendors/tabs/PerformanceTab";
import { PurchaseHistoryTab } from "@/pages/vendors/tabs/PurchaseHistoryTab";
import { DocumentsTab } from "@/pages/vendors/tabs/DocumentsTab";
import { PaymentsTab } from "@/pages/vendors/tabs/PaymentsTab";
import { ProjectsTab } from "@/pages/vendors/tabs/ProjectsTab";
import { IssuesTab } from "@/pages/vendors/tabs/IssuesTab";
import { AuditTimelineTab } from "@/pages/vendors/tabs/AuditTimelineTab";
import { VendorFormPage } from "@/pages/vendor-form/VendorFormPage";
import { VendorPerformancePage } from "@/pages/performance/VendorPerformancePage";
import { ApprovalQueuePage } from "@/pages/approvals/ApprovalQueuePage";
import { NotificationsPage } from "@/pages/notifications/NotificationsPage";
import { VendorComparePage } from "@/pages/comparison/VendorComparePage";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />

        <Route path="vendors" element={<VendorDirectoryPage />} />
        <Route path="vendors/new" element={<VendorFormPage />} />
        <Route path="vendors/:vendorId/edit" element={<VendorFormPage />} />

        <Route path="vendors/:vendorId" element={<VendorDetailsPage />}>
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<OverviewTab />} />
          <Route path="contacts" element={<ContactsTab />} />
          <Route path="performance" element={<PerformanceTab />} />
          <Route path="purchase-history" element={<PurchaseHistoryTab />} />
          <Route path="documents" element={<DocumentsTab />} />
          <Route path="payments" element={<PaymentsTab />} />
          <Route path="projects" element={<ProjectsTab />} />
          <Route path="issues" element={<IssuesTab />} />
          <Route path="audit-timeline" element={<AuditTimelineTab />} />
        </Route>

        <Route path="performance/:vendorId" element={<VendorPerformancePage />} />

        <Route path="approvals" element={<ApprovalQueuePage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="compare" element={<VendorComparePage />} />
      </Route>
    </Routes>
  );
}
