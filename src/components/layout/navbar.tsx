"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun, ShoppingCart, Search, Menu, X, Heart, Package, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { CART_EVENT } from "@/lib/client";
import type { CurrentUser } from "@/lib/server/auth";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [user, setUser] = useState<CurrentUser | null>(null);
  const [cartCount, setCartCount] = useState(0);

  // Dibaca ulang saat pindah halaman atau saat isi keranjang berubah.
  useEffect(() => {
    const controller = new AbortController();
    const load = () => {
      fetch("/api/auth/me", { signal: controller.signal })
        .then((res) => (res.ok ? res.json() : { user: null, cartCount: 0 }))
        .then((data) => {
          setUser(data.user);
          setCartCount(data.cartCount);
        })
        .catch(() => {});
    };
    load();
    window.addEventListener(CART_EVENT, load);
    return () => {
      controller.abort();
      window.removeEventListener(CART_EVENT, load);
    };
  }, [pathname]);

  const handleLogout = async () => {
    const res = await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    if (!res?.ok) return;
    setUser(null);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  const navLinks = [
    { href: "/", label: "Beranda" },
    { href: "/products", label: "Produk" },
    { href: "/about", label: "Tentang" },
    { href: "/contact", label: "Kontak" },
  ];

  const accountLinks =
    user?.role === "admin"
      ? [{ href: "/admin/products", label: "Admin", icon: Settings }]
      : [
          { href: "/wishlist", label: "Wishlist", icon: Heart },
          ...(user ? [{ href: "/orders", label: "Pesanan", icon: Package }] : []),
          { href: "/cart", label: cartCount ? `Keranjang (${cartCount})` : "Keranjang", icon: ShoppingCart },
        ];

  // The form submits natively to /products?q=…; only block empty searches.
  const handleSearch = (e: React.FormEvent) => {
    if (!searchQuery.trim()) e.preventDefault();
  };

  return (
    <>
      {/* Top accent line — slides in on load */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="origin-left h-[2px] w-full bg-gradient-to-r from-primary via-primary/60 to-transparent"
      />

      <motion.nav
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
        className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      >
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 font-bold text-xl">
              <ShoppingCart className="h-6 w-6 text-primary" />
              <span>ShopHub</span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.3 }}
                >
                  <Link
                    href={link.href}
                    className={`relative rounded-md px-4 py-2 text-sm font-medium transition-colors after:absolute after:bottom-0 after:left-1/2 after:h-[2px] after:w-0 after:-translate-x-1/2 after:bg-primary after:transition-all hover:after:w-full ${
                      pathname === link.href
                        ? "text-primary after:w-full"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Right side actions */}
            <div className="flex items-center gap-2">
              {/* Search bar desktop */}
              <form action="/products" onSubmit={handleSearch} className="hidden sm:flex md:hidden lg:flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    name="q"
                    placeholder="Cari produk…"
                    className="w-52 h-9 pl-9 rounded-lg text-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </form>

              {/* Account */}
              <div className="hidden md:flex items-center gap-1 text-sm font-medium">
                {accountLinks.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    aria-label={label}
                    title={label}
                    className="relative rounded-md p-2 hover:bg-accent"
                  >
                    <Icon className="h-5 w-5" />
                    {href === "/cart" && cartCount > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-primary px-1 text-center text-[10px] font-bold leading-4 text-primary-foreground">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                ))}
                {user ? (
                  <>
                    <span className="hidden xl:block max-w-32 truncate px-2" title={user.name}>
                      {user.name}
                    </span>
                    <Button variant="ghost" onClick={handleLogout}>
                      Keluar
                    </Button>
                  </>
                ) : (
                  <Link href="/login" className="rounded-md px-3 py-2 hover:bg-accent">
                    Masuk
                  </Link>
                )}
              </div>

              {/* Theme toggle */}
              <motion.div
                whileHover={{ scale: 1.1, rotate: 15 }}
                whileTap={{ scale: 0.9 }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                  aria-label="Ganti tema"
                  className="rounded-lg"
                >
                  <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                </Button>
              </motion.div>

              {/* Mobile menu button */}
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden rounded-lg"
                  onClick={() => setMobileOpen(!mobileOpen)}
                  aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
                >
                  {mobileOpen ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile menu with AnimatePresence */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="md:hidden overflow-hidden border-t bg-background"
          >
            <div className="px-4 py-4 space-y-2">
              <form action="/products" onSubmit={handleSearch} className="mb-3 sm:hidden">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    name="q"
                    placeholder="Cari produk…"
                    className="w-full h-10 pl-9 rounded-lg text-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </form>
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.06, duration: 0.2 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-md px-4 py-3 text-sm font-medium transition-colors ${
                      pathname === link.href
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <div className="border-t pt-2">
                {accountLinks.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-md px-4 py-3 text-sm font-medium hover:bg-accent"
                  >
                    <Icon className="h-4 w-4" /> {label}
                  </Link>
                ))}
                {user ? (
                  <div className="flex items-center justify-between gap-2 px-4">
                    <span className="truncate text-sm font-medium">{user.name}</span>
                    <Button variant="ghost" className="h-11" onClick={handleLogout}>
                      Keluar
                    </Button>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-md px-4 py-3 text-sm font-medium hover:bg-accent"
                  >
                    Masuk
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
