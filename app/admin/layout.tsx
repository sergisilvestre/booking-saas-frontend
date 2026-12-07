import DashboardAuthGuard from "@/components/admin/dashboard/DashboardAuthGuard";
import DashboardSidebar from "@/components/admin/dashboard/DashboardSidebar";

type Props = {
    children: React.ReactNode;
};

export default function DashboardLayout({
    children,
}: Props) {
    return (
        <DashboardAuthGuard>
            <div className="flex min-h-screen bg-gray-50 text-gray-900 antialiased">
                <DashboardSidebar />

                <main className="min-w-0 flex-1 pt-14 lg:pt-0">
                    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                        {children}
                    </div>
                </main>
            </div>
        </DashboardAuthGuard>
    );
}
