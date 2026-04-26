import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, User, Briefcase, FileText, Loader2, CheckCircle2, ChevronDown } from 'lucide-react';

export function ReservationForm({ customers, onSuccess, showToast }) {
  const [formData, setFormData] = useState({
    custId: '',
    date: new Date().toISOString().split('T')[0],
    hour: '10',
    minute: '0',
    duration: '30',
    service: '',
    notes: ''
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
        minute: parseInt(formData.minute),
        duration: parseInt(formData.duration)
      };

      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error('Failed to create reservation');

      const result = await response.json();
      if (result.status === 'success') {
        setFormData({
          custId: '',
          date: new Date().toISOString().split('T')[0],
          hour: '10',
          minute: '0',
          duration: '30',
          service: '',
          notes: ''
        });
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
        if (showToast) showToast('Reservation scheduled successfully!', 'success');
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
          <Calendar className="w-5 h-5" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Temporal Planning</span>
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight">New Reservation</CardTitle>
        <CardDescription className="text-muted-foreground/70">Secure a future slot (10:00 AM - 10:00 PM).</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-5">
          <div className="space-y-2 group">
            <Label htmlFor="customer" className="text-xs font-bold uppercase tracking-wider text-muted-foreground group-focus-within:text-primary transition-colors">Select Client</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground/50 group-focus-within:text-primary transition-colors" />
              <select
                id="customer"
                className="flex h-11 w-full pl-10 rounded-md border border-border/30 bg-muted/20 px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all appearance-none"
                value={formData.custId}
                onChange={(e) => setFormData({ ...formData, custId: e.target.value })}
                required
              >
                <option value="" className="bg-card">Choose from directory...</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id} className="bg-card">{c.name} (ID: {c.id})</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-muted-foreground/50 pointer-events-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 group">
              <Label htmlFor="date" className="text-xs font-bold uppercase tracking-wider text-muted-foreground group-focus-within:text-primary transition-colors">Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 w-4 h-4 text-muted-foreground/50 group-focus-within:text-primary transition-colors" />
                <Input
                  id="date"
                  type="date"
                  className="pl-10 bg-muted/20 border-border/30 focus:border-primary/50"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="space-y-2 group">
              <Label htmlFor="duration" className="text-xs font-bold uppercase tracking-wider text-muted-foreground group-focus-within:text-primary transition-colors">Duration</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground/50 group-focus-within:text-primary transition-colors" />
                <select
                  id="duration"
                  className="flex h-11 w-full pl-10 rounded-md border border-border/30 bg-muted/20 px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary/50 appearance-none transition-all"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  required
                >
                  <option value="30" className="bg-card">30 mins</option>
                  <option value="60" className="bg-card">60 mins</option>
                  <option value="90" className="bg-card">90 mins</option>
                  <option value="120" className="bg-card">120 mins</option>
                </select>
                <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-muted-foreground/50 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 group">
              <Label htmlFor="hour" className="text-xs font-bold uppercase tracking-wider text-muted-foreground group-focus-within:text-primary transition-colors">Hour (24h)</Label>
              <Input
                id="hour"
                type="number"
                min="10"
                max="21"
                className="bg-muted/20 border-border/30 focus:border-primary/50"
                value={formData.hour}
                onChange={(e) => setFormData({ ...formData, hour: e.target.value })}
                required
              />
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
                <option value="0" className="bg-card">:00 (Top of Hour)</option>
                <option value="30" className="bg-card">:30 (Half Hour)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 group">
            <Label htmlFor="service" className="text-xs font-bold uppercase tracking-wider text-muted-foreground group-focus-within:text-primary transition-colors">Service Identification</Label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-3 w-4 h-4 text-muted-foreground/50 group-focus-within:text-primary transition-colors" />
              <Input
                id="service"
                placeholder="Ex. Salon Service, Consultation"
                className="pl-10 bg-muted/20 border-border/30 focus:border-primary/50"
                value={formData.service}
                onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2 group">
            <Label htmlFor="notes" className="text-xs font-bold uppercase tracking-wider text-muted-foreground group-focus-within:text-primary transition-colors">Operational Notes</Label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 w-4 h-4 text-muted-foreground/50 group-focus-within:text-primary transition-colors" />
              <Input
                id="notes"
                placeholder="Ex. Allergic to certain products"
                className="pl-10 bg-muted/20 border-border/30 focus:border-primary/50"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>

          {error && <p className="text-xs font-bold text-rose-500 bg-rose-500/10 p-3 rounded-lg border border-rose-500/20">{error}</p>}
          {saved && (
            <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-500 text-xs font-bold animate-in fade-in slide-in-from-top-1">
              <CheckCircle2 className="w-4 h-4" />
              Temporal block secured successfully.
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full h-11 font-bold tracking-widest uppercase text-xs gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all border-none" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
            {loading ? "Allocating..." : "Finalize Scheduling"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
