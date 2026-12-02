import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Sparkles, Target, Users, Code2, Rocket } from "lucide-react";

export const metadata = {
  title: "About Us — ShopHub",
  description: "Learn more about ShopHub and our mission.",
};

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-14 md:px-6 max-w-5xl">
      {/* Hero */}
      <div className="text-center mb-16">
        <Badge variant="secondary" className="mb-4 rounded-full px-4 py-1.5">
          <Sparkles className="h-3 w-3 mr-1.5" /> About Us
        </Badge>
        <h1 className="text-3xl md:text-5xl font-bold mb-6">
          Your One-Stop <span className="text-primary">Online Store</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          ShopHub is a modern e-commerce platform built with Next.js, Tailwind
          CSS, and shadcn/ui. We&apos;re demonstrating how to build a beautiful,
          responsive shopping experience that fetches real data from a public
          API.
        </p>
      </div>

      {/* Mission */}
      <section className="mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              We believe shopping online should be simple, delightful, and
              trustworthy. Our mission is to provide a seamless experience where
              you can discover quality products, learn about them, and make
              informed decisions — all in one place.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              This website is a portfolio project showcasing modern web
              development best practices: server-side rendering, API
              integration, responsive design, accessibility, and dark mode
              support.
            </p>
          </div>
          <div className="relative aspect-video rounded-2xl overflow-hidden border bg-muted">
            <Image
              src="https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/1.webp"
              alt="Our mission"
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
        <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">What We Stand For</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Target,
              title: "Quality First",
              desc: "Every product is carefully curated to meet our high standards.",
            },
            {
              icon: Users,
              title: "Customer-Centric",
              desc: "Your experience matters. We listen, we improve, we deliver.",
            },
            {
              icon: Rocket,
              title: "Innovation",
              desc: "We embrace modern tech to build fast, beautiful experiences.",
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
        <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">Built With Modern Tech</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: "Next.js 15", desc: "App Router + RSC" },
            { name: "TypeScript", desc: "Type-safe code" },
            { name: "Tailwind CSS v4", desc: "Utility-first styling" },
            { name: "shadcn/ui", desc: "Beautiful components" },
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
          Ready to Start Shopping?
        </h2>
        <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
          Explore our full catalog of 190+ products across 25 categories.
        </p>
        <Link href="/products">
          <Button size="lg" className="rounded-full px-8 h-12 text-base font-semibold">
            Browse Products
          </Button>
        </Link>
      </section>
    </div>
  );
}
