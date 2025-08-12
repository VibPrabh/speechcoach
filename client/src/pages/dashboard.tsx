import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Clock, Trophy, TrendingUp, Target, Gavel, Users, Globe, Play, Mic, Zap } from "lucide-react";
import type { AuthUser } from "@/lib/auth";
import type { UserProgress, DebateSession } from "@shared/schema";

interface DashboardProps {
  user: AuthUser;
}

export default function Dashboard({ user }: DashboardProps) {
  const { data: progress } = useQuery<UserProgress>({
    queryKey: ["/api/progress", user.id, "lincoln_douglas"],
    enabled: !!user.id,
  });

  const { data: sessions } = useQuery<DebateSession[]>({
    queryKey: ["/api/debate-sessions/user", user.id],
    enabled: !!user.id,
  });

  const recentSessions = sessions?.slice(0, 3) || [];
  const totalPracticeTime = sessions?.reduce((acc, session) => acc + (session.duration || 0), 0) || 0;
  const practiceTimeMinutes = Math.floor(totalPracticeTime / 60);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Overview */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Your Speech Training Dashboard</h1>
          <p className="text-neutral">Track your progress and continue improving your speaking skills.</p>
        </div>

        {/* Progress Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Clock className="text-primary" />
                </div>
                <span className="text-sm text-neutral">This Week</span>
              </div>
              <div className="text-2xl font-bold text-slate-900 mb-1">{practiceTimeMinutes}m</div>
              <div className="text-sm text-neutral">Practice Time</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                  <Trophy className="text-secondary" />
                </div>
                <span className="text-sm text-neutral">Sessions</span>
              </div>
              <div className="text-2xl font-bold text-slate-900 mb-1">{sessions?.length || 0}</div>
              <div className="text-sm text-neutral">Completed</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="text-accent" />
                </div>
                <span className="text-sm text-neutral">Improvement</span>
              </div>
              <div className="text-2xl font-bold text-slate-900 mb-1">+{progress?.improvementPercentage || 0}%</div>
              <div className="text-sm text-neutral">Speech Clarity</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Target className="text-orange-600" />
                </div>
                <span className="text-sm text-neutral">Goal</span>
              </div>
              <div className="text-2xl font-bold text-slate-900 mb-1">
                {progress?.weeklyProgress || 0}/{progress?.weeklyGoal || 10}
              </div>
              <div className="text-sm text-neutral">Weekly Target</div>
            </CardContent>
          </Card>
        </div>

        {/* Training Modules */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Training Modules</h2>
            
            {/* Lincoln-Douglas Module (Featured) */}
            <Card className="border-2 border-primary/20 mb-6">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Gavel className="text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">Lincoln-Douglas Debate</h3>
                      <p className="text-neutral text-sm">Master structured argumentation and cross-examination</p>
                    </div>
                  </div>
                  <span className="bg-primary text-white px-3 py-1 rounded-full text-sm font-medium">Featured</span>
                </div>
                
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-neutral">Progress</span>
                    <span className="text-sm font-medium text-slate-900">
                      {progress?.lessonsCompleted || 0}/{progress?.totalLessons || 12} lessons completed
                    </span>
                  </div>
                  <Progress 
                    value={((progress?.lessonsCompleted || 0) / (progress?.totalLessons || 12)) * 100}
                    className="h-2"
                  />
                </div>
                
                <Link href="/ld-practice">
                  <Button className="bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                    Continue Training
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Other Modules */}
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                    <Mic className="text-secondary" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">Public Speaking</h3>
                  <p className="text-neutral text-sm mb-4">Master impromptu speeches, famous speeches, and freestyle practice</p>
                  <Link href="/public-speaking">
                    <Button className="bg-secondary text-white hover:bg-green-700 transition-colors">
                      Start Practice
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                    <Zap className="text-accent" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">Tongue Twisters</h3>
                  <p className="text-neutral text-sm mb-4">Speed and articulation challenges with leaderboard</p>
                  <Link href="/tongue-twisters">
                    <Button className="bg-accent text-white hover:bg-purple-700 transition-colors">
                      Try Challenge
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <Globe className="text-orange-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Accent Training</h3>
                <p className="text-neutral text-sm mb-4">Improve pronunciation and clarity across different accents</p>
                <Button variant="ghost" className="text-orange-600 hover:underline text-sm font-medium">
                  Coming Soon
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Recent Activity</h2>
            
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="space-y-4">
                  {recentSessions.length > 0 ? (
                    recentSessions.map((session) => (
                      <div key={session.id} className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <Play className="text-primary text-xs" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-slate-900">
                            {session.sessionType === "constructive" ? "LD Constructive Practice" : session.sessionType}
                          </div>
                          <div className="text-xs text-neutral">
                            {new Date(session.createdAt!).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-neutral text-sm">No recent activity</p>
                      <p className="text-neutral text-xs">Start practicing to see your progress here</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-primary to-accent text-white">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-2">Upgrade to Pro</h3>
                <p className="text-primary-100 text-sm mb-4">
                  Unlock advanced features and unlimited practice sessions
                </p>
                <Button className="bg-white text-primary hover:bg-slate-50 transition-colors">
                  Learn More
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
