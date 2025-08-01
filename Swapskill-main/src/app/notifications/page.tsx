"use client";

import { useState } from 'react';
import { notifications, users, sessions } from '@/lib/mock-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Check, X, MessageSquare, Star } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { FeedbackModal } from '@/components/feedback-modal';

export default function NotificationsPage() {
  const { toast } = useToast();
  const [isFeedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState<string | undefined>(undefined);

  const handleAccept = (notificationId: string) => {
    toast({ title: "Session Accepted!", description: "The user has been notified." });
    // Here you would update the notification and session state
  };

  const handleDecline = (notificationId: string) => {
    toast({ title: "Session Declined", description: "The user has been notified.", variant: 'destructive' });
     // Here you would update the notification and session state
  };
  
  const handleFeedbackClick = (sessionId?: string) => {
    setSelectedSessionId(sessionId);
    setFeedbackModalOpen(true);
  };

  return (
    <>
      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onOpenChange={setFeedbackModalOpen}
        sessionId={selectedSessionId}
      />
      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-headline">Notifications</h1>
          <p className="text-muted-foreground">Manage your session requests and updates here.</p>
        </div>
        <Card>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {notifications.map((notification) => {
                const session = sessions.find(s => s.id === notification.relatedSessionId);
                const fromUser = users.find(u => u.name === notification.fromUserName);

                if (!fromUser) return null; // Avoid rendering if user not found

                return (
                  <div key={notification.id} className="flex items-start gap-4 p-4 hover:bg-muted/50 transition-colors">
                    <Avatar className="h-10 w-10 border">
                      <AvatarImage src={fromUser.avatarUrl} alt={fromUser.name} />
                      <AvatarFallback>{fromUser.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="grid gap-1 flex-1">
                      <p className="text-sm font-medium">
                        <span className="font-semibold">{notification.fromUserName}</span> {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                      </p>
                      {notification.type === 'session_request' && (
                        <div className="flex gap-2 mt-2">
                          <Button size="sm" onClick={() => handleAccept(notification.id)}>
                            <Check className="h-4 w-4 mr-2" /> Accept
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleDecline(notification.id)}>
                            <X className="h-4 w-4 mr-2" /> Decline
                          </Button>
                        </div>
                      )}
                      {notification.type === 'feedback_request' && (
                        <div className="flex gap-2 mt-2">
                          <Button size="sm" onClick={() => handleFeedbackClick(session?.id)}>
                            <Star className="h-4 w-4 mr-2" /> Leave Feedback
                          </Button>
                        </div>
                      )}
                    </div>
                    {!notification.isRead && (
                      <div className="h-2.5 w-2.5 rounded-full bg-primary mt-1" />
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
