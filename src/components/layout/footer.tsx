import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-gray-50 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <span className="text-xl font-black text-indigo-600">Chasquilla</span>
            <p className="mt-2 text-sm text-gray-500 max-w-xs">
              Conectamos a personas con los mejores profesionales de servicios cerca de ti.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">Explorar</h3>
            <ul className="mt-4 space-y-2">
              {[
                { label: "Todos los servicios", href: "/profesionales" },
                { label: "Categorías", href: "/categorias" },
                { label: "Profesionales verificados", href: "/profesionales?verified=true" },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-gray-500 hover:text-indigo-600">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">Para profesionales</h3>
            <ul className="mt-4 space-y-2">
              {[
                { label: "Ofrece tus servicios", href: "/auth/registro?role=PROFESSIONAL" },
                { label: "Cómo funciona", href: "/como-funciona" },
                { label: "Preguntas frecuentes", href: "/faq" },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-gray-500 hover:text-indigo-600">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">Legal</h3>
            <ul className="mt-4 space-y-2">
              {[
                { label: "Términos de uso", href: "/terminos" },
                { label: "Privacidad", href: "/privacidad" },
                { label: "Contacto", href: "/contacto" },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-gray-500 hover:text-indigo-600">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-200 pt-8 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} Chasquilla. Todos los derechos reservados.
          </p>
          <p className="text-xs text-gray-400">Hecho con ❤️ para Latinoamérica</p>
        </div>
      </div>
    </footer>
  );
}
