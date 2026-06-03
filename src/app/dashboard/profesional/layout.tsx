import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, User, Images, MessageSquare, Star, DollarSign, Settings } from "lucide-react";

const navItems = [
  { href: "/dashboard/profesional", label: "Resumen", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/profesional/perfil", label: "Mi perfil", icon: User },
  { href: "/dashboard/profesional/portafolio", label: "Portafolio", icon: Images },
  { href: "/dashboard/profesional/solicitudes", label: "Solicitudes", icon: MessageSquare },
  { href: "/dashboard/profesional/resenas", label: "Reseñas", icon: Star },
  { href: "/dashboard/profesional/pagos", label: "Pagos", icon: DollarSign },
];

export default function ProfessionalDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-56 shrink-0">
          <nav className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Panel profesional</p>
            </div>
            <div className="p-2 space-y-0.5">
              {navItems.map((item) => (
                <SidebarLink key={item.href} {...item} />
              ))}
            </div>
          </nav>
        </aside>

        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}

function SidebarLink({
  href,
  label,
  icon: Icon,
  exact,
}: {
  href: string;
  label: string;
  icon: React.ElementType;
  exact?: boolean;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
    >
      <Icon className="h-4 w-4 shrink-0" />
      {label}
    </Link>
  );
}
