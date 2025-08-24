import AppSidebar from '@/components/AppSidebar';
import { AppProvider } from '@/context/AppContext';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppProvider>
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-background text-foreground">
          <AppSidebar />
          <SidebarInset>
            <div className="w-full p-4 sm:p-6 md:p-8">
              {children}
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </AppProvider>
  );
}
