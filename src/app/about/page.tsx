import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Sparkles, Target, Users, Code2, Rocket } from "lucide-react";

export const metadata = {
  title: "Tentang Kami",
  description: "Kenali ShopHub dan tujuan kami.",
};

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-14 md:px-6 max-w-5xl">
      {/* Hero */}
      <div className="text-center mb-16">
        <Badge variant="secondary" className="mb-4 rounded-full px-4 py-1.5">
          <Sparkles className="h-3 w-3 mr-1.5" /> Tentang Kami
        </Badge>
        <h1 className="text-3xl md:text-5xl font-bold mb-6">
          Toko Online <span className="text-primary">Serba Ada</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          ShopHub adalah toko online yang dibuat dengan Next.js, Tailwind CSS,
          dan shadcn/ui. Produk, akun, dan pesanannya dikelola lewat backend dan
          database sendiri.
        </p>
      </div>

      {/* Mission */}
      <section className="mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Tujuan Kami</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Belanja online seharusnya mudah, menyenangkan, dan tepercaya. Kami
              ingin Anda dapat menemukan produk, mempelajarinya, dan memilih
              dengan yakin di satu tempat.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Situs ini adalah proyek pengembangan web yang menerapkan server-side
              rendering, API, tampilan responsif, aksesibilitas, dan mode gelap.
            </p>
          </div>
          <div className="relative aspect-video rounded-2xl overflow-hidden border bg-muted">
            <Image
              src="https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/1.webp"
              alt="Botol parfum dari katalog ShopHub"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      <Separator className="my-16" />

      {/* Values */}
      <section className="mb-16">
        <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">Nilai Kami</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Target,
              title: "Mengutamakan Kualitas",
              desc: "Setiap produk dipilih dengan cermat sesuai standar kami.",
            },
            {
              icon: Users,
              title: "Berpusat pada Pelanggan",
              desc: "Pengalaman Anda penting. Kami mendengar dan terus memperbaiki.",
            },
            {
              icon: Rocket,
              title: "Inovasi",
              desc: "Kami memakai teknologi modern agar belanja cepat dan nyaman.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <Card key={title} className="border hover:shadow-md transition-shadow">
              <CardContent className="p-6 space-y-3">
                <div className="rounded-xl bg-primary/10 w-fit p-3">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section className="mb-16">
        <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">Dibuat dengan Teknologi Modern</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: "Next.js 16", desc: "App Router + RSC" },
            { name: "TypeScript", desc: "Kode dengan tipe data" },
            { name: "Tailwind CSS v4", desc: "Pengaturan tampilan" },
            { name: "shadcn/ui", desc: "Komponen antarmuka" },
          ].map((tech) => (
            <Card key={tech.name} className="border text-center">
              <CardContent className="p-5">
                <Code2 className="h-6 w-6 text-primary mx-auto mb-2" />
                <p className="font-semibold text-sm">{tech.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{tech.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="text-center py-12 rounded-2xl bg-gradient-to-br from-primary/5 to-primary/10 border">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">
          Siap Mulai Belanja?
        </h2>
        <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
          Jelajahi lebih dari 190 produk dalam 24 kategori.
        </p>
        <Link href="/products">
          <Button size="lg" className="rounded-full px-8 h-12 text-base font-semibold">
            Lihat Produk
          </Button>
        </Link>
      </section>
    </div>
  );
}
