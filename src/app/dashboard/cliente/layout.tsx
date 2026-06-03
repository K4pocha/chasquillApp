import Link from "next/link";
import { LayoutDashboard, MessageSquare, Star } from "lucide-react";

const navItems = [
  { href: "/dashboard/cliente", label: "Resumen", icon: LayoutDashboard },
  { href: "/dashboard/cliente/solicitudes", label: "Mis solicitudes", icon: MessageSquare },
  { href: "/dashboard/cliente/resenas", label: "Mis reseñas", icon: Star },
];

export default function ClientDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-56 shrink-0">
          <nav className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Mi cuenta</p>
            </div>
            <div className="p-2 space-y-0.5">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        </aside>
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
