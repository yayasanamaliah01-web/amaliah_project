import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  LogOut,
  Settings,
  Menu,
  X,
  MessageSquare,
  Bell,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export interface AdminMenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: string;
}

export interface AdminMenuGroup {
  id: string;
  label: string;
}

export interface DetailHeaderConfig {
  title: string;
  subtitle?: string;
  backLabel?: string;
  onBack: () => void;
}

interface AdminDetailContextValue {
  setDetailHeader: (config: DetailHeaderConfig | null) => void;
}

const AdminDetailContext = createContext<AdminDetailContextValue>({
  setDetailHeader: () => {},
});

export function useAdminDetail() {
  return useContext(AdminDetailContext);
}

interface AdminLayoutProps {
  menuGroups: AdminMenuGroup[];
  menuItems: AdminMenuItem[];
  quickRailIds: string[];
  activePage: string;
  onSelectPage: (id: string) => void;
  onExit: () => void;
  children: React.ReactNode;
}

/**
 * Shared layout shell for the Admin Portal with aligned header & left icon rail,
 * adaptive detail-page header (hides sidebar on detail pages), stable scrollbar gutter,
 * and smooth page transitions.
 */
export default function AdminLayout({
  menuGroups,
  menuItems,
  quickRailIds,
  activePage,
  onSelectPage,
  onExit,
  children,
}: AdminLayoutProps) {
  const { tasks } = useAppContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [readNotifIds, setReadNotifIds] = useState<string[]>([]);
  const [detailHeader, setDetailHeader] = useState<DetailHeaderConfig | null>(null);

  const notifications = useMemo(() => {
    const list: Array<{
      id: string;
      title: string;
      description: string;
      time: string;
      type: 'warning' | 'info' | 'success';
      targetPage: string;
    }> = [];

    tasks.forEach((t) => {
      if (t.status === 'Menunggu Persetujuan') {
        list.push({
          id: `task-approve-${t.id}`,
          title: `Persetujuan Penyaluran: ${t.program}`,
          description: `${t.recipient} (${t.amount}) menunggu persetujuan admin.`,
          time: t.date || 'Baru saja',
          type: 'warning',
          targetPage: 'penyaluran',
        });
      } else if (t.status === 'Menunggu Laporan') {
        list.push({
          id: `task-report-${t.id}`,
          title: `Menunggu Laporan LPJ: ${t.program}`,
          description: `Amil lapangan belum mengunggah bukti penyaluran (${t.amount}).`,
          time: t.date || 'Hari ini',
          type: 'info',
          targetPage: 'penyaluran',
        });
      }
    });

    list.push({
      id: 'sys-storage',
      title: 'Garage S3 & Database Aktif',
      description: 'Penyimpanan object storage dan PostgreSQL berjalan normal.',
      time: 'Sistem',
      type: 'success',
      targetPage: 'pengaturan',
    });

    return list;
  }, [tasks]);

  const unreadCount = notifications.filter((n) => !readNotifIds.includes(n.id)).length;

  useEffect(() => {
    setDetailHeader(null);
  }, [activePage]);

  const activeItem = menuItems.find((m) => m.id === activePage) || menuItems[0];
  const activeGroupId = activeItem.group;
  const activeGroupItems = menuItems.filter((m) => m.group === activeGroupId);
  const quickRailItems = quickRailIds
    .map((id) => menuItems.find((m) => m.id === id))
    .filter((item): item is AdminMenuItem => Boolean(item));

  const handleSelect = (id: string) => {
    setDetailHeader(null);
    onSelectPage(id);
    setMobileMenuOpen(false);
  };

  const handleGroupClick = (groupId: string) => {
    const firstItem = menuItems.find((m) => m.group === groupId);
    if (firstItem) {
      handleSelect(firstItem.id);
    }
  };

  const isDetailMode = Boolean(detailHeader);

  return (
    <AdminDetailContext.Provider value={{ setDetailHeader }}>
      <div
        className="min-h-screen bg-slate-50 font-sans flex flex-col text-slate-900"
        style={{ scrollbarGutter: 'stable' }}
      >
        {/* Top Minimalist Header — consistent across all views */}
        <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40">
          <div className="max-w-[1440px] w-full mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
            {/* Brand */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden cursor-pointer"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
              <button
                onClick={() => handleSelect('dashboard')}
                className="flex items-center gap-2.5 text-left cursor-pointer"
              >
                <div className="w-10 h-10 bg-emerald-700 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0">
                  SI
                </div>
                <div className="hidden sm:block">
                  <span className="font-bold text-slate-900 text-sm tracking-tight block leading-none">
                    Amaliah
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium block mt-0.5">
                    Admin Portal
                  </span>
                </div>
              </button>
            </div>

            {/* Center Top Pill Navigation */}
            <nav className="hidden lg:flex items-center bg-slate-100/80 border border-slate-200/80 rounded-full p-1 gap-0.5">
              {menuGroups.map((group) => {
                const isGroupActive = activeGroupId === group.id;
                return (
                  <button
                    key={group.id}
                    onClick={() => handleGroupClick(group.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 cursor-pointer ${
                      isGroupActive
                        ? 'bg-white text-slate-900 border border-slate-200/80'
                        : 'text-slate-500 hover:text-slate-800 border border-transparent'
                    }`}
                  >
                    {group.label}
                  </button>
                );
              })}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleSelect('chat')}
                title="Live Chat Donatur"
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  activePage === 'chat'
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800 hover:border-slate-300'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsNotifOpen(true)}
                title="Notifikasi"
                className={`relative w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  isNotifOpen
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800 hover:border-slate-300'
                }`}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && !isNotifOpen && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-600 ring-2 ring-white" />
                )}
              </button>
              <div className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-white border border-slate-200">
                <div className="w-7 h-7 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 font-bold text-xs">
                  A
                </div>
                <div className="hidden md:block text-left">
                  <div className="text-xs font-semibold text-slate-800 leading-none">Admin Utama</div>
                  <div className="text-[10px] text-slate-400 mt-0.5 leading-none">Super Admin</div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Dropdown Navigation (hidden in detail mode) */}
        {!isDetailMode && mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-3 z-30">
            <div className="flex flex-wrap gap-1.5">
              {menuItems.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-emerald-700 border-emerald-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <item.icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                onClick={onExit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-rose-600 border border-rose-200 bg-rose-50/50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar Admin</span>
              </button>
            </div>
          </div>
        )}

        {/* Main Shell — aligned exactly with header max-w-[1440px] & px-4 lg:px-8 */}
        <div className="flex-1 flex max-w-[1440px] w-full mx-auto px-4 lg:px-8 py-6 gap-6 lg:gap-8">
          {/* Slim Grouped Left Icon Rail (hidden in detail mode for clean focus) */}
          {!isDetailMode && (
            <aside className="hidden lg:flex flex-col justify-between shrink-0 w-12 sticky top-22 h-[calc(100vh-7rem)]">
              <div className="flex flex-col gap-3">
                {/* Group 1: Active Section Icons */}
                <div className="bg-white border border-slate-200/90 rounded-full p-1.5 flex flex-col items-center gap-1">
                  {activeGroupItems.map((item) => {
                    const isActive = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelect(item.id)}
                        title={item.label}
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                          isActive
                            ? 'bg-emerald-700 text-white'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                        }`}
                      >
                        <item.icon className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>

                {/* Group 2: Quick Jump Icons */}
                <div className="bg-white border border-slate-200/90 rounded-full p-1.5 flex flex-col items-center gap-1">
                  {quickRailItems.map((item) => {
                    const isActive = activePage === item.id;
                    return (
                      <button
                        key={`quick-${item.id}`}
                        onClick={() => handleSelect(item.id)}
                        title={item.label}
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                        }`}
                      >
                        <item.icon className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Group 3: Settings & Exit */}
              <div className="bg-white border border-slate-200/90 rounded-full p-1.5 flex flex-col items-center gap-1">
                <button
                  onClick={() => handleSelect('pengaturan')}
                  title="Pengaturan & Audit"
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                    activePage === 'pengaturan'
                      ? 'bg-emerald-700 text-white'
                      : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                </button>
                <button
                  onClick={onExit}
                  title="Keluar Admin"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors duration-150 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </aside>
          )}

          {/* Main Content Area */}
          <main className="flex-1 min-w-0 flex flex-col">
            <div className="flex-1 min-w-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePage}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                >
                  {children}
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
        </div>

        {/* Slide-over Notification Drawer (Right to Left) */}
        <AnimatePresence>
          {isNotifOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setIsNotifOpen(false)}
                className="fixed inset-0 bg-slate-900/20 backdrop-blur-[1px] z-50"
              />
              <motion.aside
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', stiffness: 360, damping: 34 }}
                className="fixed top-0 right-0 h-full w-full max-w-sm bg-white border-l border-slate-200 z-50 flex flex-col"
              >
                <div className="h-16 px-5 border-b border-slate-200/80 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-emerald-700" />
                    <h3 className="text-sm font-semibold text-slate-800">Notifikasi</h3>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {unreadCount} baru
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button
                        onClick={() => setReadNotifIds(notifications.map((n) => n.id))}
                        className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                      >
                        Tandai dibaca
                      </button>
                    )}
                    <button
                      onClick={() => setIsNotifOpen(false)}
                      className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 cursor-pointer"
                      aria-label="Tutup Notifikasi"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                  {notifications.map((notif) => {
                    const isRead = readNotifIds.includes(notif.id);
                    return (
                      <button
                        key={notif.id}
                        onClick={() => {
                          setReadNotifIds((prev) =>
                            prev.includes(notif.id) ? prev : [...prev, notif.id]
                          );
                          setIsNotifOpen(false);
                          handleSelect(notif.targetPage);
                        }}
                        className={`w-full text-left p-3.5 rounded-2xl border transition-colors cursor-pointer ${
                          isRead
                            ? 'bg-white border-slate-200/80 opacity-75 hover:opacity-100'
                            : 'bg-slate-50/70 border-slate-200 hover:border-emerald-300'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                              notif.type === 'warning'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : notif.type === 'success'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-sky-50 text-sky-700 border border-sky-200'
                            }`}
                          >
                            {notif.type === 'warning' ? (
                              <AlertCircle className="w-3.5 h-3.5" />
                            ) : notif.type === 'success' ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-slate-800 truncate">
                                {notif.title}
                              </span>
                              {!isRead && (
                                <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                              {notif.description}
                            </p>
                            <div className="flex items-center justify-between mt-2 text-[10px] text-slate-400">
                              <span>{notif.time}</span>
                              <span className="inline-flex items-center gap-0.5 text-emerald-700 font-semibold">
                                Buka <ArrowRight className="w-3 h-3" />
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </div>
    </AdminDetailContext.Provider>
  );
}
