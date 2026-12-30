"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Mail, MapPin, Phone, Send, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
        signal: AbortSignal.timeout(20_000),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Pesan gagal dikirim. Silakan coba lagi.");
        return;
      }
      setSubmitted(true);
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setError("Pesan gagal dikirim. Periksa koneksi internet lalu coba lagi.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-14 md:px-6 max-w-6xl">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">Hubungi Kami</h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Punya pertanyaan tentang produk atau layanan kami? Kirim pesan, dan
          kami akan membalas secepatnya.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact info */}
        <div className="space-y-4">
          {[
            {
              icon: MapPin,
              title: "Alamat",
              content: "Jl. Sudirman No. 123\nJakarta Selatan, 12190",
            },
            {
              icon: Mail,
              title: "Email",
              content: "hello@shophub.com\nsupport@shophub.com",
            },
            {
              icon: Phone,
              title: "Telepon",
              content: "+62 812 3456 7890\nSenin-Jumat, 09.00-18.00 WIB",
            },
          ].map(({ icon: Icon, title, content }) => (
            <Card key={title} className="border">
              <CardContent className="p-5 flex gap-4">
                <div className="rounded-xl bg-primary/10 p-3 h-fit">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{title}</h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-line">
                    {content}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Form */}
        <div className="lg:col-span-2">
          <Card className="border">
            <CardContent className="p-6 md:p-8">
              {submitted ? (
                <div role="status" className="py-16 text-center space-y-4">
                  <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto" />
                  <h3 className="text-xl font-semibold">Pesan Terkirim!</h3>
                  <p className="text-muted-foreground">
                    Terima kasih sudah menghubungi kami. Kami akan segera membalas.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => setSubmitted(false)}
                  >
                    Kirim Pesan Lain
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="name" className="text-sm font-medium">
                        Nama Lengkap <span className="text-destructive">*</span>
                      </label>
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Dewi Lestari"
                        required
                        maxLength={100}
                        className="h-11 rounded-lg"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="email" className="text-sm font-medium">
                        Alamat Email <span className="text-destructive">*</span>
                      </label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="dewi@contoh.com"
                        required
                        className="h-11 rounded-lg"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="message" className="text-sm font-medium">
                      Pesan <span className="text-destructive">*</span>
                    </label>
                    <Textarea
                      id="message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tulis pertanyaan Anda…"
                      required
                      maxLength={2000}
                      rows={6}
                      className="rounded-lg resize-none"
                    />
                  </div>
                  {error && (
                    <p role="alert" className="text-sm text-[#b91c1c] dark:text-destructive">
                      {error}
                    </p>
                  )}
                  <Button
                    type="submit"
                    disabled={sending}
                    size="lg"
                    className="w-full rounded-full h-12 font-semibold"
                  >
                    <Send className="mr-2 h-4 w-4" />{" "}
                    {sending ? "Mengirim…" : "Kirim Pesan"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
