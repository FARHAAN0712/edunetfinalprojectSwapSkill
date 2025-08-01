"use client"

import { useEffect, useState } from 'react';
import type { User } from '@/lib/types';
import { users as mockUsers } from '@/lib/mock-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { X, PlusCircle, Star, Save } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    // In a real app, this would come from a server-side session
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      // Fallback to mock data if no user is in localStorage, then store it.
      const fallbackUser = mockUsers[0];
      localStorage.setItem('currentUser', JSON.stringify(fallbackUser));
      setUser(fallbackUser);
    }
  }, []);

  const handleSaveChanges = () => {
     if (user) {
      const storedUsers = JSON.parse(localStorage.getItem('users') || JSON.stringify(mockUsers));
      const userIndex = storedUsers.findIndex((u: User) => u.id === user.id);
      
      if (userIndex > -1) {
        storedUsers[userIndex] = user;
      } else {
        storedUsers.push(user);
      }
      
      localStorage.setItem('users', JSON.stringify(storedUsers));
      localStorage.setItem('currentUser', JSON.stringify(user));
      
      toast({ title: "Profile Saved!", description: "Your changes have been successfully saved." });
    }
  };

  const handleAddSkill = () => {
    if (user && skillInput && !user.skills.includes(skillInput)) {
      setUser({ ...user, skills: [...user.skills, skillInput] });
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    if (user) {
      setUser({ ...user, skills: user.skills.filter(skill => skill !== skillToRemove) });
    }
  };

  const handleAddInterest = () => {
    if (user && interestInput && !user.interests.includes(interestInput)) {
      setUser({ ...user, interests: [...user.interests, interestInput] });
      setInterestInput('');
    }
  };

  const handleRemoveInterest = (interestToRemove: string) => {
    if (user) {
      setUser({ ...user, interests: user.interests.filter(interest => interest !== interestToRemove) });
    }
  };

  if (!isClient || !user) {
    return (
       <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-1 flex flex-col gap-8">
            <Card>
                <CardHeader className="items-center text-center">
                    <Skeleton className="w-24 h-24 rounded-full mb-4" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2 mt-2" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-10 w-full mt-4" />
                </CardContent>
            </Card>
        </div>
        <div className="md:col-span-2 flex flex-col gap-8">
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-10 w-full" />
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-10 w-full" />
                </CardContent>
            </Card>
        </div>
    </div>
    )
  }

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="md:col-span-1 flex flex-col gap-8">
        <Card>
          <CardHeader className="items-center text-center">
            <Avatar className="w-24 h-24 mb-4 border-4 border-primary/50">
              <AvatarImage src={user.avatarUrl} alt={user.name} />
              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <CardTitle className="text-2xl font-headline">{user.name}</CardTitle>
            {user.reviews > 0 && (
              <div className="flex items-center text-muted-foreground">
                <Star className="w-4 h-4 mr-1 fill-yellow-400 text-yellow-500" />
                {user.rating} ({user.reviews} reviews)
              </div>
            )}
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
                 <Textarea 
                  value={user.bio}
                  onChange={(e) => setUser({...user, bio: e.target.value})}
                  placeholder="Tell us about yourself..."
                  rows={4}
                />
                 <Input 
                    id="name" 
                    value={user.name}
                    onChange={(e) => setUser({...user, name: e.target.value})}
                  />
            </div>
           
          </CardContent>
        </Card>
      </div>

      <div className="md:col-span-2 flex flex-col gap-8">
        <Card>
          <CardHeader>
            <CardTitle>My Skills</CardTitle>
            <CardDescription>The skills you can teach others. Add your skills and click Save Changes.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 mb-4">
              <Input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="e.g. React"
                onKeyDown={(e) => {if(e.key === 'Enter'){ handleAddSkill(); e.preventDefault();}}}
              />
              <Button onClick={handleAddSkill} size="icon"><PlusCircle className="h-4 w-4"/></Button>
            </div>
            <div className="flex flex-wrap gap-2 min-h-[40px]">
              {user.skills.map(skill => (
                <Badge key={skill} variant="default" className="text-sm py-1 pl-3 pr-1">
                  {skill}
                  <button onClick={() => handleRemoveSkill(skill)} className="ml-2 rounded-full hover:bg-primary/80 p-0.5"><X className="h-3 w-3"/></button>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>My Interests</CardTitle>
            <CardDescription>The skills you want to learn. Add your interests and click Save Changes.</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="flex gap-2 mb-4">
              <Input
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                placeholder="e.g. Guitar"
                onKeyDown={(e) => {if(e.key === 'Enter'){ handleAddInterest(); e.preventDefault();}}}
              />
              <Button onClick={handleAddInterest} size="icon"><PlusCircle className="h-4 w-4"/></Button>
            </div>
            <div className="flex flex-wrap gap-2 min-h-[40px]">
              {user.interests.map(interest => (
                 <Badge key={interest} variant="secondary" className="text-sm py-1 pl-3 pr-1">
                  {interest}
                  <button onClick={() => handleRemoveInterest(interest)} className="ml-2 rounded-full hover:bg-secondary-foreground/20 p-0.5"><X className="h-3 w-3"/></button>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
         <Button className="w-full mt-4" onClick={handleSaveChanges}><Save className="mr-2 h-4 w-4"/>Save All Changes</Button>
      </div>
    </div>
  );
}
