"use client";

import { useState, useEffect } from 'react';
import type { User } from '@/lib/types';
import { users as allUsers } from '@/lib/mock-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send } from 'lucide-react';

// Mock messages for demonstration
const getMockMessages = (currentUser: User, otherUser: User) => {
  return [
    { id: 1, sender: otherUser, text: 'Hey! I saw you were interested in learning Guitar. I can teach you!', timestamp: '10:00 AM' },
    { id: 2, sender: currentUser, text: 'Oh awesome! That would be great. When are you free?', timestamp: '10:01 AM' },
    { id: 3, sender: otherUser, text: 'How about this weekend? Saturday afternoon?', timestamp: '10:02 AM' },
    { id: 4, sender: currentUser, text: 'Sounds perfect! Looking forward to it.', timestamp: '10:03 AM' },
  ];
};

export default function ChatPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [conversations, setConversations] = useState<User[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<User | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    // Prevent hydration errors by ensuring this code runs only on the client
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser) as User;
      setCurrentUser(user);
      
      // Setup mock conversations - everyone except the current user
      const otherUsers = allUsers.filter(u => u.id !== user.id);
      setConversations(otherUsers);
      
      // Select the first conversation by default
      if (otherUsers.length > 0) {
        handleSelectConversation(otherUsers[0], user);
      }
    }
  }, []);

  const handleSelectConversation = (user: User, current: User | null = currentUser) => {
    if (current) {
      setSelectedConversation(user);
      setMessages(getMockMessages(current, user));
    }
  };

  const handleSendMessage = () => {
    if (newMessage.trim() === '' || !currentUser || !selectedConversation) return;
    const message = {
      id: messages.length + 1,
      sender: currentUser,
      text: newMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([...messages, message]);
    setNewMessage('');
  };
  
  if (!currentUser) {
    return <div>Loading...</div>; // Or a proper skeleton loader
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] h-[calc(100vh-100px)] gap-6">
      <Card className="flex flex-col">
        <div className="p-4 border-b">
          <h2 className="text-xl font-bold font-headline">Conversations</h2>
        </div>
        <ScrollArea className="flex-1">
          {conversations.map(user => (
            <div
              key={user.id}
              className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-muted ${selectedConversation?.id === user.id ? 'bg-muted' : ''}`}
              onClick={() => handleSelectConversation(user)}
            >
              <Avatar className="h-10 w-10">
                <AvatarImage src={user.avatarUrl} alt={user.name} />
                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-muted-foreground truncate">
                  {getMockMessages(currentUser, user).slice(-1)[0]?.text}
                </p>
              </div>
            </div>
          ))}
        </ScrollArea>
      </Card>
      
      <Card className="flex flex-col">
        {selectedConversation ? (
          <>
            <div className="p-4 border-b flex items-center gap-3">
               <Avatar className="h-10 w-10">
                <AvatarImage src={selectedConversation.avatarUrl} alt={selectedConversation.name} />
                <AvatarFallback>{selectedConversation.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <h2 className="text-xl font-bold font-headline">{selectedConversation.name}</h2>
            </div>

            <ScrollArea className="flex-1 p-4 bg-background/50">
              <div className="flex flex-col gap-4">
                {messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${msg.sender.id === currentUser.id ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.sender.id !== currentUser.id && (
                       <Avatar className="h-8 w-8">
                        <AvatarImage src={msg.sender.avatarUrl} alt={msg.sender.name} />
                        <AvatarFallback>{msg.sender.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                    )}
                    <div className={`rounded-lg px-4 py-2 max-w-xs lg:max-w-md ${
                        msg.sender.id === currentUser.id
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <p className="text-sm">{msg.text}</p>
                      <p className={`text-xs mt-1 text-right ${
                          msg.sender.id === currentUser.id
                            ? 'text-primary-foreground/70'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {msg.timestamp}
                      </p>
                    </div>
                     {msg.sender.id === currentUser.id && (
                       <Avatar className="h-8 w-8">
                        <AvatarImage src={msg.sender.avatarUrl} alt={msg.sender.name} />
                        <AvatarFallback>{msg.sender.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>

            <div className="p-4 border-t">
              <div className="flex items-center gap-2">
                <Input 
                  placeholder="Type a message..." 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <Button size="icon" onClick={handleSendMessage}>
                  <Send className="h-5 w-5"/>
                  <span className="sr-only">Send</span>
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground">Select a conversation to start chatting.</p>
          </div>
        )}
      </Card>
    </div>
  );
}
