import { useState } from 'react';
import { AdminLayout, type AdminModuleKey } from '@/admin/AdminLayout';
import { BannersModule } from '@/admin/modules/BannersModule';
import { BookingsModule } from '@/admin/modules/BookingsModule';
import { BusinessSettingsModule } from '@/admin/modules/BusinessSettingsModule';
import { CategoriesModule } from '@/admin/modules/CategoriesModule';
import { ContentModule } from '@/admin/modules/ContentModule';
import { EnquiriesModule } from '@/admin/modules/EnquiriesModule';
import { GalleryModule } from '@/admin/modules/GalleryModule';
import { OverviewModule } from '@/admin/modules/OverviewModule';
import { PortfolioModule } from '@/admin/modules/PortfolioModule';
import { SeoSettingsModule } from '@/admin/modules/SeoSettingsModule';
import { ServicesModule } from '@/admin/modules/ServicesModule';
import { SocialSettingsModule } from '@/admin/modules/SocialSettingsModule';
import { TestimonialsModule } from '@/admin/modules/TestimonialsModule';

export function AdminDashboardPage() {
  const [activeModule, setActiveModule] = useState<AdminModuleKey>('overview');

  const renderModule = () => {
    switch (activeModule) {
      case 'overview':
        return <OverviewModule onNavigate={setActiveModule} />;
      case 'services':
        return <ServicesModule />;
      case 'categories':
        return <CategoriesModule />;
      case 'gallery':
        return <GalleryModule />;
      case 'portfolio':
        return <PortfolioModule />;
      case 'bookings':
        return <BookingsModule />;
      case 'enquiries':
        return <EnquiriesModule />;
      case 'testimonials':
        return <TestimonialsModule />;
      case 'banners':
        return <BannersModule />;
      case 'content':
        return <ContentModule />;
      case 'business':
        return <BusinessSettingsModule />;
      case 'social':
        return <SocialSettingsModule />;
      case 'seo':
        return <SeoSettingsModule />;
      default:
        return <OverviewModule onNavigate={setActiveModule} />;
    }
  };

  return (
    <AdminLayout activeModule={activeModule} onSelectModule={setActiveModule}>
      {renderModule()}
    </AdminLayout>
  );
}
