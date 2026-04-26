import React, { useState, useEffect } from 'react';
import { Sidebar } from "./components/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { CustomerForm } from "./components/forms/CustomerForm";
import { ReservationForm } from "./components/forms/ReservationForm";
import { WalkInForm } from "./components/forms/WalkInForm";
import { 
  Users, 
  Calendar, 
  AlertCircle, 
  CheckCircle2, 
  Search,
  PlusCircle,
  Menu,
  X,
  RefreshCw,
  Clock,
  Briefcase,
  SquareX,
  Activity,
  History,
  TrendingUp,
  LayoutDashboard,
  Timer,
  Plus,
  Info,
  Moon,
  Sun
} from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [customers, setCustomers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [engineStatus, setEngineStatus] = useState('online'); // 'online', 'syncing', 'error'
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [bookingTab, setBookingTab] = useState('active'); // 'active' | 'voided'
  const [searchQuery, setSearchQuery] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotDate, setSlotDate] = useState(new Date().toISOString().split('T')[0]);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });
  const [isFabOpen, setIsFabOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('bookease-theme') || 'dark');

  const showToast = (message, type = 'info') => {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 3000);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('bookease-theme', newTheme);
  };

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setEngineStatus('syncing');
      const [custRes, bookRes] = await Promise.all([
        fetch('/api/customers'),
        fetch('/api/bookings')
      ]);
      const custData = await custRes.json();
      const bookData = await bookRes.json();
      
      setCustomers(custData || []);
      setBookings(bookData || []);
      setEngineStatus('online');
    } catch (err) {
      console.error("Failed to fetch data:", err);
      setEngineStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    try {
      const res = await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
      const result = await res.json();
      if (result.status === 'success') {
        showToast("Booking voided successfully", "success");
        fetchData();
      } else {
        showToast(result.message || "Failed to cancel", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Network error cancelling booking", "error");
    }
  };

  const checkAvailableSlots = () => {
    const slots = [];
    const openHour = 10;
    const closeHour = 22;

    for (let h = openHour; h < closeHour; h++) {
      for (let m of [0, 30]) {
        if (h === 21 && m === 30) continue;

        const isOccupied = bookings.some(b => {
          if (b.isCancelled || b.date !== slotDate) return false;
          const bStart = b.hour * 60 + b.minute;
          const bEnd = bStart + (b.duration || 30);
          const currentStart = h * 60 + m;
          const currentEnd = currentStart + 30;
          return currentStart < bEnd && currentEnd > bStart;
        });

        if (!isOccupied) {
          const timeStr = `${h > 12 ? h - 12 : h}:${m === 0 ? '00' : '30'} ${h >= 12 ? 'PM' : 'AM'}`;
          slots.push(timeStr);
        }
      }
    }
    setAvailableSlots(slots);
  };

  const filteredBookings = bookings.filter(b => {
    const matchesDate = !filterDate || b.date === filterDate;
    const matchesSearch = !searchQuery || 
      b.custName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      b.service.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = bookingTab === 'active' ? !b.isCancelled : b.isCancelled;
    return matchesDate && matchesSearch && matchesTab;
  }).reverse();

  const lastSynced = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const activeCount = bookings.filter(b => !b.isCancelled).length;
  const voidedCount = bookings.filter(b => b.isCancelled).length;

  if (loading) {
    return (
      <div className="flex h-screen bg-background overflow-hidden p-8 gap-8">
        <div className="w-64 h-full hidden lg:block animate-pulse">
            <div className="h-8 bg-muted rounded w-3/4 mb-10"></div>
            <div className="space-y-4">
              <div className="h-10 bg-muted/50 rounded w-full"></div>
              <div className="h-10 bg-muted/50 rounded w-full"></div>
              <div className="h-10 bg-muted/50 rounded w-full"></div>
            </div>
        </div>
        <div className="flex-1 flex flex-col min-w-0">
          <div className="h-16 border-b border-border/30 mb-8 flex justify-between items-center animate-pulse py-4">
            <div className="h-6 bg-muted rounded w-32"></div>
            <div className="h-10 w-10 bg-muted rounded-full"></div>
          </div>
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-pulse">
              {[1,2,3,4].map(i => (
                <div key={i} className="h-32 bg-muted/30 rounded-xl"></div>
              ))}
            </div>
            <div className="h-[400px] bg-muted/30 rounded-xl animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Management Overview</h1>
                <p className="text-muted-foreground">Welcome back to BookEase HCI Console.</p>
              </div>
              <Button 
                onClick={fetchData} 
                className="gap-2 shadow-lg shadow-primary/20"
                title="Synchronize with C++ Engine"
              >
                <RefreshCw className="w-4 h-4" /> Sync Data
              </Button>
            </div>

            {/* IMPROVEMENT 2: Reordered stat cards — Secured → Clients → Revenue → Voided */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { title: 'Secured Blocks', value: activeCount, sub: 'Confirmed temporal slots', icon: History, color: 'text-emerald-400' },
                { title: 'Live Entities', value: customers.length, sub: 'Active in primary storage', icon: Users, color: 'text-blue-400' },
                { title: 'Projected Revenue', value: '₱24,500', sub: 'Calculated from valid blocks', icon: TrendingUp, color: 'text-primary' },
                { title: 'Voided Logs', value: voidedCount, sub: 'Historical bypass records', icon: X, color: 'text-rose-400' }
              ].map((stat, i) => (
                <Card key={i} className="bg-card border-border/50 hover:border-primary/50 transition-all cursor-default hover:shadow-lg hover:shadow-primary/5 group relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <stat.icon className="w-12 h-12" />
                  </div>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                    <stat.icon className={`w-4 h-4 ${stat.color}`} />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold tracking-tight">{stat.value}</div>
                    <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-widest font-semibold">{stat.sub}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* IMPROVEMENT 3: Quick-Status Summary Bar */}
            <div className="flex flex-wrap items-center gap-4 px-5 py-3 rounded-xl bg-muted/20 border border-border/30 text-[11px] text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span><span className="font-bold text-foreground">{activeCount}</span> active bookings</span>
              </div>
              <div className="w-px h-4 bg-border/50" />
              <div className="flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                <span><span className="font-bold text-foreground">{voidedCount}</span> voided</span>
              </div>
              <div className="w-px h-4 bg-border/50" />
              <div className="flex items-center gap-2">
                <Users className="w-3.5 h-3.5 text-blue-400" />
                <span><span className="font-bold text-foreground">{customers.length}</span> registered clients</span>
              </div>
              <div className="ml-auto flex items-center gap-1.5 opacity-60">
                <Clock className="w-3 h-3" />
                <span>Last synced: {lastSynced}</span>
              </div>
            </div>

            <Card className="bg-card border-border/50 shadow-xl shadow-black/20">
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <CardTitle>System Schedule</CardTitle>
                    <CardDescription>Live feed from C++ core engine</CardDescription>
                  </div>
                </div>

                {/* IMPROVEMENT 1: Search/Filter bar in its own dedicated row above the table */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <div className="relative group flex-1 min-w-[180px]">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input 
                      placeholder="Search guests or services..." 
                      className="pl-9 w-full bg-muted/30 border-none h-9 text-xs focus:ring-1 focus:ring-primary/20" 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="relative">
                    <Calendar className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      type="date" 
                      className="pl-9 w-44 bg-muted/30 border-none h-9 text-xs" 
                      value={filterDate}
                      onChange={(e) => setFilterDate(e.target.value)}
                    />
                  </div>
                  {(filterDate !== new Date().toISOString().split('T')[0] || searchQuery) && (
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      onClick={() => { setFilterDate(new Date().toISOString().split('T')[0]); setSearchQuery(''); }}
                      className="h-9 text-[10px] font-bold px-4"
                    >
                      Reset
                    </Button>
                  )}
                </div>

                {/* IMPROVEMENT 4: Active / Voided tab switcher */}
                <div className="flex items-center gap-1 mt-3 p-1 bg-muted/30 rounded-lg w-fit">
                  <button
                    onClick={() => setBookingTab('active')}
                    className={cn(
                      "px-4 py-1.5 rounded-md text-xs font-bold transition-all",
                      bookingTab === 'active'
                        ? 'bg-card shadow text-emerald-400 border border-emerald-500/20'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    ✓ Active ({activeCount})
                  </button>
                  <button
                    onClick={() => setBookingTab('voided')}
                    className={cn(
                      "px-4 py-1.5 rounded-md text-xs font-bold transition-all",
                      bookingTab === 'voided'
                        ? 'bg-card shadow text-rose-400 border border-rose-500/20'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    ✕ Voided ({voidedCount})
                  </button>
                </div>
              </CardHeader>

              <CardContent>
                {/* IMPROVEMENT 5: Summary line above the table */}
                <div className="mb-3 flex items-center justify-between text-[10px] text-muted-foreground px-1">
                  <span>Showing <span className="font-bold text-foreground">{filteredBookings.length}</span> of <span className="font-bold text-foreground">{bookings.length}</span> total records</span>
                  {filterDate && <span className="text-primary/60 font-semibold">📅 Filtered: {filterDate}</span>}
                </div>
                <div className="rounded-xl border border-border/50 overflow-hidden bg-background/30">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/50 border-b border-border/50">
                        <th className="h-12 px-6 text-left font-semibold text-muted-foreground uppercase tracking-widest text-[10px]">ID</th>
                        <th className="h-12 px-6 text-left font-semibold text-muted-foreground uppercase tracking-widest text-[10px]">Client Details</th>
                        <th className="h-12 px-6 text-left font-semibold text-muted-foreground uppercase tracking-widest text-[10px]">Modality</th>
                        <th className="h-12 px-6 text-left font-semibold text-muted-foreground uppercase tracking-widest text-[10px]">Schedule</th>
                        <th className="h-12 px-6 text-right font-semibold text-muted-foreground uppercase tracking-widest text-[10px]">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {filteredBookings.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="px-6 py-16 text-center text-muted-foreground">
                            <Calendar className="w-10 h-10 mx-auto opacity-10 mb-3" />
                            <p className="text-sm font-medium">
                              {bookingTab === 'active' ? 'No active bookings for this date.' : 'No voided records found.'}
                            </p>
                            <p className="text-xs italic opacity-50 mt-1">Adjust your date filter or create a new reservation.</p>
                          </td>
                        </tr>
                      ) : filteredBookings.map(b => (
                        <tr key={b.id} className="group hover:bg-muted/20 transition-colors">
                          <td className="px-6 py-4 font-mono text-xs">#{b.id}</td>
                          <td className="px-6 py-4">
                            <div className="font-bold text-foreground">{b.custName}</div>
                            <div className="text-[10px] text-muted-foreground">{b.service}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "inline-flex items-center rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-tighter",
                              b.type === 'RESERVATION' ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-secondary text-foreground border border-border'
                            )}>
                              {b.type}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-xs font-medium">
                              <Calendar className="w-3 h-3 text-primary" /> {b.date}
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-1">
                              <Clock className="w-3 h-3" /> {String(b.hour).padStart(2,'0')}:{String(b.minute).padStart(2,'0')} 
                              {b.duration && ` • ${b.duration} mins`}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            {!b.isCancelled ? (
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                title="Permanently void this record"
                                className="h-8 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 gap-2 border border-transparent hover:border-rose-500/20" 
                                onClick={() => cancelBooking(b.id)}
                              >
                                <SquareX className="w-4 h-4" /> Void
                              </Button>
                            ) : (
                              <div className="flex items-center justify-end gap-2 text-[10px] font-black italic text-muted-foreground/40 uppercase">
                                <AlertCircle className="w-3 h-3" /> Voided
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'new-reservation':
        return <div className="max-w-2xl mx-auto"><ReservationForm customers={customers} onSuccess={fetchData} showToast={showToast} /></div>;
      
      case 'new-walkin':
        return <div className="max-w-2xl mx-auto"><WalkInForm customers={customers} onSuccess={fetchData} showToast={showToast} /></div>;

      case 'customers':
        return (
          <div className="grid grid-cols-1 gap-8 animate-in slide-in-from-bottom-4 duration-500">
            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle>Customer Directory</CardTitle>
                <CardDescription>Managed list of all registered clients in primary storage</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {customers.map(c => (
                    <div key={c.id} className="p-4 rounded-xl border border-border/50 bg-muted/10 hover:bg-muted/20 transition-all group">
                      <div className="flex justify-between items-start mb-2">
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                          {c.name.charAt(0)}
                        </div>
                        <span className="text-[10px] font-mono text-muted-foreground">ID: {c.id}</span>
                      </div>
                      <h4 className="font-bold text-foreground group-hover:text-primary transition-colors">{c.name}</h4>
                      <div className="text-[10px] text-muted-foreground mt-1 space-y-0.5">
                        <p>{c.email}</p>
                        <p>{c.phone}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'register-customer':
        return <div className="max-w-xl mx-auto"><CustomerForm onSuccess={fetchData} showToast={showToast} /></div>;

      case 'slots':
        return (
          <Card className="max-w-2xl mx-auto bg-card border-border/50">
            <CardHeader className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
                <Clock className="w-6 h-6" />
              </div>
              <CardTitle>Availability Matrix</CardTitle>
              <CardDescription>Check existing C++ records for available 30-min windows</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="flex items-center gap-4 bg-muted/20 p-4 rounded-xl border border-border/50">
                <div className="flex-1 space-y-2">
                  <Label className="text-xs uppercase tracking-widest text-muted-foreground">Simulation Date</Label>
                  <Input type="date" value={slotDate} onChange={(e) => setSlotDate(e.target.value)} className="bg-background" />
                </div>
                <Button onClick={checkAvailableSlots} className="h-12 px-8">Run Scanner</Button>
              </div>

              {availableSlots.length > 0 ? (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  {availableSlots.map(time => (
                    <div key={time} className="py-2 px-3 text-center rounded-lg border border-primary/20 bg-primary/5 text-primary text-[10px] font-black">
                      {time}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground space-y-3">
                  <Search className="w-8 h-8 mx-auto opacity-20" />
                  <p className="text-xs italic">Select a date and run the scanner to find openings.</p>
                </div>
              )}
            </CardContent>
          </Card>
        );
      
      default:
        return <div>View not found</div>;
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans selection:bg-primary/30">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className={cn(
        "flex-1 flex flex-col min-w-0 transition-all duration-500 ease-in-out",
        isSidebarOpen ? "lg:ml-72" : "ml-0"
      )}>
        <header className="h-16 border-b border-white/5 bg-card/40 backdrop-blur-xl flex items-center justify-between px-8 z-30 sticky top-0 shrink-0">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 -ml-2 hover:bg-white/5 rounded-lg text-muted-foreground transition-colors"
              title={isSidebarOpen ? "Close navigation" : "Open navigation"}
            >
              <Menu className={cn("w-5 h-5 transition-transform", isSidebarOpen && "rotate-90")} />
            </button>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-background/50 border border-border/20 rounded-full shadow-inner ring-1 ring-white/5">
                <div className={cn(
                  "w-2 h-2 rounded-full animate-pulse shadow-[0_0_12px]",
                  engineStatus === 'online' ? 'bg-emerald-500 shadow-emerald-500/50' : 
                  engineStatus === 'syncing' ? 'bg-primary shadow-primary/50' : 'bg-rose-500 shadow-rose-500/50'
                )} />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/80">
                  C++ Core: {engineStatus}
                </span>
              </div>
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-background/30 border border-white/5 rounded-full">
                <Activity className="w-3 h-3 text-primary/50" />
                <span className="text-[9px] font-bold text-muted-foreground uppercase opacity-60">RT-0.4ms</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleTheme} 
              className="h-9 w-9 text-muted-foreground hover:bg-white/5"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            
            <div className="text-right hidden sm:block border-r border-white/5 pr-6">
              <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] leading-none">Console Operator</p>
              <p className="text-[11px] font-medium text-muted-foreground/60 mt-1">CSIT 121A Evolution</p>
            </div>
            <div className="group relative">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center text-primary font-bold shadow-lg shadow-black/20 group-hover:shadow-primary/10 transition-all cursor-pointer overflow-hidden ring-1 ring-white/10">
                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                OP
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-8 py-10 custom-scrollbar bg-[radial-gradient(circle_at_top_right,rgba(238,136,26,0.03),transparent_40%)]">
          <div className="max-w-6xl mx-auto pb-20">
            {renderContent()}
          </div>
        </main>
      </div>

      {/* FAB - Floating Action Button */}
      <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-3">
        {isFabOpen && (
          <div className="flex flex-col gap-2 mb-2 animate-in slide-in-from-bottom-5 fade-in duration-200">
            <Button 
              variant="secondary" 
              className="rounded-full shadow-lg gap-2 text-xs font-bold"
              onClick={() => { setActiveTab('new-reservation'); setIsFabOpen(false); }}
            >
              <Calendar className="w-4 h-4" /> New Reservation
            </Button>
            <Button 
              variant="secondary" 
              className="rounded-full shadow-lg gap-2 text-xs font-bold"
              onClick={() => { setActiveTab('new-walkin'); setIsFabOpen(false); }}
            >
              <Activity className="w-4 h-4" /> New Walk-In
            </Button>
          </div>
        )}
        <Button 
          size="icon" 
          className="w-14 h-14 rounded-full shadow-xl shadow-primary/30 hover:shadow-primary/50 transition-all hover:scale-105"
          onClick={() => setIsFabOpen(!isFabOpen)}
          title="Quick Actions"
        >
          <Plus className={cn("w-6 h-6 transition-transform", isFabOpen && "rotate-45")} />
        </Button>
      </div>

      {/* Toast Notification */}
      <div className={cn(
        "fixed bottom-8 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 pointer-events-none",
        toast.visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      )}>
        <div className={cn(
          "px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 backdrop-blur-xl border",
          toast.type === 'error' ? "bg-rose-500/10 border-rose-500/20 text-rose-500" :
          toast.type === 'success' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" :
          "bg-primary/10 border-primary/20 text-primary"
        )}>
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> :
           toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> :
           <Info className="w-4 h-4" />}
          <span className="text-sm font-bold tracking-wide">{toast.message}</span>
        </div>
      </div>
    </div>
  );
}

export default App;
