import SkillMatcher from '@/components/skill-matcher';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl tracking-tight">Welcome to SkillSwap!</CardTitle>
          <CardDescription>
            Here are your personalized skill matches. Connect with peers to learn something new or teach what you know.
          </CardDescription>
        </CardHeader>
      </Card>
      <SkillMatcher />
    </div>
  );
}
