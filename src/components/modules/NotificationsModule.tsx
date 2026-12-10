'use client';

import React from 'react';
import { Bell, CheckCheck, MessageCircle } from 'lucide-react';
import { UserRole } from '@/types';
import { useSystemStore } from '@/stores/useSystemStore';
import { buildWhatsAppLink } from '@/lib/utils';
import { Badge, Button, Card, EmptyState, PageHeader } from '@/components/ui/Primitives';

export function NotificationsModule({ role }: { role: UserRole }) {
  const notifications = useSystemStore((s) => s.notifications);
  const markNotificationRead = useSystemStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useSystemStore((s) => s.markAllNotificationsRead);

  const scoped = notifications.filter(
    (n) => n.roleTarget === role || n.roleTarget === 'all' || role === 'owner'
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications & WhatsApp Alerts"
        description="In-app submission alerts, wallet recharge events, and WhatsApp share templates."
        actions={
          <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </Button>
        }
      />

      {scoped.length === 0 ? (
        <EmptyState
          title="All caught up"
          description="You have no new notifications right now."
        />
      ) : (
        <div className="space-y-3">
          {scoped.map((item) => (
            <Card
              key={item.id}
              className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                !item.read ? 'border-brand-200 bg-brand-50/20' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 rounded-xl p-2 shrink-0 ${
                    !item.read ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                    {!item.read && <Badge variant="info">New</Badge>}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">{item.message}</p>
                  <p className="mt-1 text-[11px] text-slate-400">{item.createdAt}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {item.whatsappPreview && (
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() =>
                      window.open(
                        buildWhatsAppLink('', item.whatsappPreview || item.message),
                        '_blank',
                        'noopener,noreferrer'
                      )
                    }
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                    WhatsApp
                  </Button>
                )}
                {!item.read && (
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => markNotificationRead(item.id)}
                  >
                    Mark Read
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
