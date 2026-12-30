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
        <h1 className="text-3xl md:text-4xl font-bold mb-4">Get in Touch</h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Have questions about our products or services? We&apos;d love to hear
          from you. Reach out and we&apos;ll get back to you as soon as
          possible.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact info */}
        <div className="space-y-4">
          {[
            {
              icon: MapPin,
              title: "Visit Us",
              content: "Jl. Sudirman No. 123\nJakarta Selatan, 12190",
            },
            {
              icon: Mail,
              title: "Email Us",
              content: "hello@shophub.com\nsupport@shophub.com",
            },
            {
              icon: Phone,
              title: "Call Us",
              content: "+62 812 3456 7890\nMon-Fri, 9AM-6PM WIB",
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
                  <h3 className="text-xl font-semibold">Message Sent!</h3>
                  <p className="text-muted-foreground">
                    Thanks for reaching out. We&apos;ll get back to you soon.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => setSubmitted(false)}
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="name" className="text-sm font-medium">
                        Full Name <span className="text-destructive">*</span>
                      </label>
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        required
                        maxLength={100}
                        className="h-11 rounded-lg"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="email" className="text-sm font-medium">
                        Email Address <span className="text-destructive">*</span>
                      </label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john@example.com"
                        required
                        className="h-11 rounded-lg"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="message" className="text-sm font-medium">
                      Message <span className="text-destructive">*</span>
                    </label>
                    <Textarea
                      id="message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us how we can help…"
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
                    {sending ? "Sending…" : "Send Message"}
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
