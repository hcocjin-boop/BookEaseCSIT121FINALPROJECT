import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { UserPlus, User, Phone, Mail, Loader2, CheckCircle2 } from 'lucide-react';

export function CustomerForm({ onSuccess, showToast }) {
  const [formData, setFormData] = useState({ name: '', phone: '', email: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSaved(false);

    try {
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to register customer');

      const result = await response.json();
      if (result.status === 'success') {
        setFormData({ name: '', phone: '', email: '' });
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
        if (showToast) showToast('Customer registered successfully!', 'success');
        if (onSuccess) onSuccess();
      } else {
        throw new Error(result.message || 'Error from backend');
      }
    } catch (err) {
      setError(err.message);
      if (showToast) showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full bg-card border-border/50 shadow-2xl shadow-black/40 overflow-hidden">
      <div className="h-1.5 w-full bg-primary" />
      <CardHeader className="space-y-1">
        <div className="flex items-center gap-2 text-primary mb-1">
          <UserPlus className="w-5 h-5" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">New Entity</span>
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight">Customer Registration</CardTitle>
        <CardDescription className="text-muted-foreground/70">Establish a new client profile in the primary ledger.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-5">
          <div className="space-y-2 group">
            <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-muted-foreground transition-colors group-focus-within:text-primary">Full Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground/50 group-focus-within:text-primary transition-colors" />
              <Input
                id="name"
                placeholder="Ex. Juan Dela Cruz"
                className="pl-10 bg-muted/20 border-border/30 focus:border-primary/50 focus:ring-primary/20"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="space-y-2 group">
            <Label htmlFor="phone" className="text-xs font-bold uppercase tracking-wider text-muted-foreground transition-colors group-focus-within:text-primary">Contact Number</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground/50 group-focus-within:text-primary transition-colors" />
              <Input
                id="phone"
                placeholder="09xx xxxx xxx"
                className="pl-10 bg-muted/20 border-border/30 focus:border-primary/50 focus:ring-primary/20"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="space-y-2 group">
            <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground transition-colors group-focus-within:text-primary">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground/50 group-focus-within:text-primary transition-colors" />
              <Input
                id="email"
                type="email"
                placeholder="client@example.com"
                className="pl-10 bg-muted/20 border-border/30 focus:border-primary/50 focus:ring-primary/20"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
          </div>
          {error && <p className="text-xs font-bold text-rose-500 bg-rose-500/10 p-3 rounded-lg border border-rose-500/20">{error}</p>}
          {saved && (
            <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-500 text-xs font-bold animate-in fade-in slide-in-from-top-1">
              <CheckCircle2 className="w-4 h-4" />
              Customer recorded successfully.
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full h-11 font-bold tracking-widest uppercase text-xs gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all border-none" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            {loading ? "Processing..." : "Commit to Database"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
