"use client";

import { useEffect, useState } from 'react';
import { matchSkills, type MatchSkillsOutput } from '@/ai/flows/skill-matcher';
import { users } from '@/lib/mock-data';
import type { User } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { ArrowRight, UserCheck, Share, Sparkles } from 'lucide-react';

export default function SkillMatcher() {
  const [matches, setMatches] = useState<MatchSkillsOutput | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    } else {
      // Fallback to mock data if no user is in localStorage
      setCurrentUser(users[0]);
    }
  }, []);

  useEffect(() => {
    const fetchMatches = async () => {
      if (!currentUser) return;

      setLoading(true);
      // Exclude current user from the list of profiles to match against
      const otherUsers = users
        .filter(u => u.id !== currentUser.id)
        .map(u => ({
          userId: u.id,
          skills: u.skills,
          interests: u.interests,
        }));

      try {
        const result = await matchSkills({
          userSkills: currentUser.skills,
          userInterests: currentUser.interests,
          allUserProfiles: otherUsers,
        });
        setMatches(result);
      } catch (error) {
        console.error("Error fetching skill matches:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Could not fetch skill matches.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, [currentUser, toast]);

  if (loading || !currentUser) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </CardContent>
            <CardFooter>
              <Skeleton className="h-10 w-full" />
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }
  
  if (!matches || matches.length === 0) {
    return (
      <div>
        <h2 className="text-2xl font-headline font-semibold tracking-tight mb-4 flex items-center gap-2">
          <Sparkles className="text-accent h-6 w-6"/>
          Top Matches For You
        </h2>
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">No matches found. Try adding more interests to your profile to find people to learn from!</p>
          </CardContent>
        </Card>
      </div>
    )
  }


  return (
    <div>
      <h2 className="text-2xl font-headline font-semibold tracking-tight mb-4 flex items-center gap-2">
        <Sparkles className="text-accent h-6 w-6"/>
        Top Matches For You
      </h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {matches?.map((match) => {
          const matchedUser = users.find(u => u.id === match.userId);
          if (!matchedUser) return null;

          return (
            <Card key={match.userId} className="flex flex-col">
              <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-4">
                <Avatar className="h-12 w-12 border-2 border-primary/50">
                  <AvatarImage src={matchedUser.avatarUrl} alt={matchedUser.name} />
                  <AvatarFallback>{matchedUser.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="font-headline">{matchedUser.name}</CardTitle>
                  <CardDescription>Match Score: {Math.round(match.matchScore * 100)}%</CardDescription>
                  <Progress value={match.matchScore * 100} className="mt-2 h-2" />
                </div>
              </CardHeader>
              <CardContent className="flex-grow space-y-4">
                {match.skillsOffered.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-sm mb-2 flex items-center gap-2"><UserCheck className="h-4 w-4 text-primary" />Skills they can teach you:</h4>
                    <div className="flex flex-wrap gap-2">
                      {match.skillsOffered.map(skill => <Badge key={skill} variant="secondary">{skill}</Badge>)}
                    </div>
                  </div>
                )}
                {match.interestsShared.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-sm mb-2 flex items-center gap-2"><Share className="h-4 w-4 text-accent" />Shared interests:</h4>
                    <div className="flex flex-wrap gap-2">
                      {match.interestsShared.map(interest => <Badge key={interest} variant="outline">{interest}</Badge>)}
                    </div>
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90" onClick={() => toast({ title: "Session Requested!", description: `A request has been sent to ${matchedUser.name}.` })}>
                  Request Session <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
