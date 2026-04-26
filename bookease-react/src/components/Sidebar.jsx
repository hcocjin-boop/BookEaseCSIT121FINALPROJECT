import React from 'react';
import { 
  LayoutDashboard, 
  UserPlus, 
  Users, 
  CalendarPlus, 
  Footprints, 
  CalendarClock, 
  CalendarRange, 
  SquareX,
  RefreshCw,
  Clock,
  X
} from 'lucide-react';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'new-reservation', label: 'New Reservation', icon: CalendarPlus },
  { id: 'new-walkin', label: 'New Walk-In', icon: Footprints },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'register-customer', label: 'Register Client', icon: UserPlus },
  { id: 'slots', label: 'Availability', icon: Clock },
];

export function Sidebar({ activeTab, setActiveTab, className, isOpen, onClose }) {
  return (
    <div className={cn(
      "fixed inset-y-0 left-0 z-50 w-72 bg-card border-r transition-shadow transition-transform duration-500 ease-in-out flex flex-col shadow-2xl",
      isOpen ? "translate-x-0" : "-translate-x-full",
      className
    )}>
      <div className="px-6 py-8">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <CalendarRange className="w-5 h-5 text-primary-foreground" />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">BookEase</h2>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="lg:hidden h-8 w-8 text-muted-foreground hover:bg-muted/50"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-[0.2em] px-1">
          HCI Management Console
        </p>
      </div>
      
      <div className="space-y-1 px-3 flex-1">
        {navItems.map((item) => (
          <Button
            key={item.id}
            variant={activeTab === item.id ? "secondary" : "ghost"}
            className={cn(
              "w-full justify-start gap-3 h-11 px-4 transition-all duration-200",
              activeTab === item.id ? "bg-secondary text-primary font-semibold shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
            onClick={() => setActiveTab(item.id)}
          >
            <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-primary" : "text-muted-foreground")} />
            {item.label}
          </Button>
        ))}
      </div>

      <div className="px-6 py-6 border-t border-border mt-auto">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 border border-border">
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold text-primary">
            BE
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-foreground">System Admin</span>
            <span className="text-[10px] text-muted-foreground">Native C++ Engine</span>
          </div>
        </div>
      </div>
    </div>
  );
}
