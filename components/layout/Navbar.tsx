"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { ShoppingBag, User } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";

export default function Navbar() {
  const { data: session } = useSession();
  const count = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));

  return (
    <header className="sticky top-0 z-50 px-4 pt-4">
      <nav className="glass-panel mx-auto flex max-w-6xl items-center justify-between rounded-full px-6 py-3">
        <Link href="/shop" data-cursor="hover" className="font-display text-xl italic text-gradient-aurora">
          BBS
        </Link>

        <div className="hidden gap-8 text-sm text-white/70 md:flex">
          <Link href="/shop?category=dresses" data-cursor="hover" className="hover:text-white">
            Dresses
          </Link>
          <Link href="/shop?category=outerwear" data-cursor="hover" className="hover:text-white">
            Outerwear
          </Link>
          <Link href="/shop?category=accessories" data-cursor="hover" className="hover:text-white">
            Accessories
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/cart" data-cursor="hover" className="relative">
            <ShoppingBag className="h-5 w-5 text-white/80" />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-aurora-pink text-[0.6rem] font-semibold text-white">
                {count}
              </span>
            )}
          </Link>
          {session?.user?.role === "admin" && (
            <Link href="/admin" data-cursor="hover" className="text-xs text-champagne">
              Admin
            </Link>
          )}
          <Link href="/account" data-cursor="hover">
            <User className="h-5 w-5 text-white/80" />
          </Link>
          <button
            data-cursor="hover"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-xs text-white/50 hover:text-white"
          >
            Sign out
          </button>
        </div>
      </nav>
    </header>
  );
}
