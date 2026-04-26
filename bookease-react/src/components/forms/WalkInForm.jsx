import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, User, Clock, Briefcase, UserCheck, Loader2, CheckCircle2, ChevronDown } from 'lucide-react';

export function WalkInForm({ customers, onSuccess, showToast }) {
  const [formData, setFormData] = useState({
    custId: '',
    date: new Date().toISOString().split('T')[0],
    hour: '10',
    minute: '0',
    service: '',
    staff: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSaved(false);

    try {
      const payload = {
        ...formData,
        custId: parseInt(formData.custId),
        hour: parseInt(formData.hour),
        minute: parseInt(formData.minute)
      };

      const response = await fetch('/api/walkins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error('Failed to create walk-in');

      const result = await response.json();
      if (result.status === 'success') {
        setFormData({
            custId: '',
            date: new Date().toISOString().split('T')[0],
            hour: '10',
            minute: '0',
            service: '',
            staff: ''
        });
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
        if (showToast) showToast('Walk-in activated successfully!', 'success');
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
          <Zap className="w-5 h-5 fill-primary/20" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Immediate Dispatch</span>
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight">Rapid Walk-In</CardTitle>
        <CardDescription className="text-muted-foreground/70">Instant entry for current availability (30-min block).</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-5">
          <div className="space-y-2 group">
            <Label htmlFor="customer" className="text-xs font-bold uppercase tracking-wider text-muted-foreground group-focus-within:text-primary transition-colors">Select Client</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground/50 group-focus-within:text-primary transition-colors" />
              <select
                id="customer"
                className="flex h-11 w-full pl-10 rounded-md border border-border/30 bg-muted/20 px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary/50 appearance-none transition-all"
                value={formData.custId}
                onChange={(e) => setFormData({ ...formData, custId: e.target.value })}
                required
              >
                <option value="" className="bg-card">Identify customer...</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id} className="bg-card">{c.name} (ID: {c.id})</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-muted-foreground/50 pointer-events-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 group">
              <Label htmlFor="hour" className="text-xs font-bold uppercase tracking-wider text-muted-foreground group-focus-within:text-primary transition-colors">Entry Hour</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground/50 group-focus-within:text-primary transition-colors" />
                <Input
                  id="hour"
                  type="number"
                  min="10"
                  max="21"
                  className="pl-10 bg-muted/20 border-border/30 focus:border-primary/50"
                  value={formData.hour}
                  onChange={(e) => setFormData({ ...formData, hour: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="space-y-2 group">
              <Label htmlFor="minute" className="text-xs font-bold uppercase tracking-wider text-muted-foreground group-focus-within:text-primary transition-colors">Minutes</Label>
              <select
                id="minute"
                className="flex h-11 w-full rounded-md border border-border/30 bg-muted/20 px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary/50 appearance-none transition-all"
                value={formData.minute}
                onChange={(e) => setFormData({ ...formData, minute: e.target.value })}
                required
              >
                <option value="0" className="bg-card">:00 (Start)</option>
                <option value="30" className="bg-card">:30 (Half-past)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 group">
            <Label htmlFor="service" className="text-xs font-bold uppercase tracking-wider text-muted-foreground group-focus-within:text-primary transition-colors">Immediate Service</Label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-3 w-4 h-4 text-muted-foreground/50 group-focus-within:text-primary transition-colors" />
              <Input
                id="service"
                placeholder="Ex. Walk-in Consult, Quick Fix"
                className="pl-10 bg-muted/20 border-border/30 focus:border-primary/50"
                value={formData.service}
                onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2 group">
            <Label htmlFor="staff" className="text-xs font-bold uppercase tracking-wider text-muted-foreground group-focus-within:text-primary transition-colors">Assignee (Staff)</Label>
            <div className="relative">
              <UserCheck className="absolute left-3 top-3 w-4 h-4 text-muted-foreground/50 group-focus-within:text-primary transition-colors" />
              <Input
                id="staff"
                placeholder="Ex. Lead Operator, Alex"
                className="pl-10 bg-muted/20 border-border/30 focus:border-primary/50"
                value={formData.staff}
                onChange={(e) => setFormData({ ...formData, staff: e.target.value })}
                required
              />
            </div>
          </div>

          {error && <p className="text-xs font-bold text-rose-500 bg-rose-500/10 p-3 rounded-lg border border-rose-500/20">{error}</p>}
          {saved && (
            <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-500 text-xs font-bold animate-in fade-in slide-in-from-top-1">
              <CheckCircle2 className="w-4 h-4" />
              Walk-in recorded in active log.
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full h-11 font-bold tracking-widest uppercase text-xs gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all border-none" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            {loading ? "Registering..." : "Activate Session"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
