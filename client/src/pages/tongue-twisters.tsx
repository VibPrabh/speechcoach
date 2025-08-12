import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AudioVisualizer } from "@/components/ui/audio-visualizer";
import { ArrowLeft, Trophy, Timer, Star, Play, Pause, RotateCcw, Crown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { AuthUser } from "@/lib/auth";
import type { TongueTwisterSession } from "@shared/schema";

interface TongueTwistersProps {
  user: AuthUser;
}

const tongueTwisters = {
  easy: [
    "Red leather, yellow leather",
    "She sells seashells by the seashore",
    "Peter Piper picked a peck of pickled peppers",
    "Betty Botter bought some butter",
    "How much wood would a woodchuck chuck if a woodchuck could chuck wood?",
  ],
  medium: [
    "Six sick slick slim sycamore saplings",
    "The thirty-three thieves thought that they thrilled the throne throughout Thursday",
    "I saw Susie sitting in a shoeshine shop singing songs",
    "Fresh fried fish, fish fresh fried, fried fish fresh, fish fried fresh",
    "Black bug bit a big black bear made the big black bear bleed blood",
  ],
  hard: [
    "The sixth sick sheik's sixth sheep's sick",
    "Pad kid poured curd pulled cod",
    "If you must cross a course cross cow across a crowded cow crossing, cross the cross coarse cow across the crowded cow crossing carefully",
    "Brisk brave brigadiers brandished broad bright blades, blunderbusses, and bludgeons balancing them badly",
    "Around the rough and rugged rock the ragged rascal rudely ran",
  ]
};

export default function TongueTwisters({ user }: TongueTwistersProps) {
  const [selectedDifficulty, setSelectedDifficulty] = useState<"easy" | "medium" | "hard">("easy");
  const [currentTwister, setCurrentTwister] = useState<string>("");
  const [isRecording, setIsRecording] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [endTime, setEndTime] = useState<number>(0);
  const [accuracy, setAccuracy] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [bestTime, setBestTime] = useState<number | null>(null);
  const { toast } = useToast();

  const { data: sessions } = useQuery<TongueTwisterSession[]>({
    queryKey: ["/api/tongue-twister-sessions/user", user.id],
    enabled: !!user.id,
  });

  const { data: leaderboard } = useQuery({
    queryKey: ["/api/tongue-twister-leaderboard"],
  });

  const createSessionMutation = useMutation({
    mutationFn: async (sessionData: any) => {
      const response = await apiRequest("POST", "/api/tongue-twister-sessions", sessionData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tongue-twister-sessions/user", user.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/tongue-twister-leaderboard"] });
      toast({
        title: "Great job!",
        description: "Your tongue twister attempt has been recorded.",
      });
    },
  });

  const selectRandomTwister = () => {
    const twisters = tongueTwisters[selectedDifficulty];
    const randomTwister = twisters[Math.floor(Math.random() * twisters.length)];
    setCurrentTwister(randomTwister);
    setAttempts(0);
    setAccuracy(0);
    setBestTime(null);
  };

  useEffect(() => {
    selectRandomTwister();
  }, [selectedDifficulty]);

  const handleStartRecording = () => {
    setIsRecording(true);
    setStartTime(Date.now());
    setAttempts(prev => prev + 1);
    toast({
      title: "Recording started",
      description: "Say the tongue twister as fast and clearly as you can!",
    });
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    const completionTime = Date.now() - startTime;
    setEndTime(completionTime);
    
    // Simulate accuracy scoring based on duration (faster usually means less accurate for tongue twisters)
    const baseAccuracy = Math.max(70, 100 - (completionTime / 100));
    const randomFactor = 0.8 + Math.random() * 0.4; // 0.8 to 1.2 multiplier
    const finalAccuracy = Math.min(100, Math.round(baseAccuracy * randomFactor));
    
    setAccuracy(finalAccuracy);
    
    if (!bestTime || completionTime < bestTime) {
      setBestTime(completionTime);
    }

    // Create session record
    createSessionMutation.mutate({
      userId: user.id,
      twisterText: currentTwister,
      difficulty: selectedDifficulty,
      completionTime: completionTime,
      accuracyScore: finalAccuracy,
    });

    // Add to leaderboard if score is good
    if (finalAccuracy >= 85) {
      const score = Math.round((finalAccuracy / 100) * (3000 / completionTime) * 1000);
      apiRequest("POST", "/api/leaderboard", {
        userId: user.id,
        category: "tongue_twisters",
        score: score,
        metrics: {
          difficulty: selectedDifficulty,
          accuracy: finalAccuracy,
          time: completionTime,
          twister: currentTwister,
        },
      });
    }
  };

  const formatTime = (milliseconds: number) => {
    return `${(milliseconds / 1000).toFixed(2)}s`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "bg-green-100 text-green-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "hard": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getDifficultyPoints = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return 1;
      case "medium": return 2;
      case "hard": return 3;
      default: return 1;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Practice Area */}
          <div className="lg:col-span-2">
            <div className="mb-6">
              <Link href="/dashboard">
                <Button variant="ghost" className="mb-4">
                  <ArrowLeft className="mr-2" size={20} />
                  Back to Dashboard
                </Button>
              </Link>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">Tongue Twister Challenge</h1>
              <p className="text-xl text-neutral">Test your articulation speed and accuracy</p>
            </div>

            {/* Difficulty Selection */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Choose Your Challenge Level</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex space-x-4 mb-6">
                  {(['easy', 'medium', 'hard'] as const).map((level) => (
                    <Button
                      key={level}
                      variant={selectedDifficulty === level ? "default" : "outline"}
                      onClick={() => setSelectedDifficulty(level)}
                      className="capitalize"
                    >
                      {level} ({getDifficultyPoints(level)}x points)
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Current Tongue Twister */}
            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Current Challenge</CardTitle>
                  <Badge className={getDifficultyColor(selectedDifficulty)}>
                    {selectedDifficulty.toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-50 rounded-lg p-6 mb-6">
                  <p className="text-2xl text-slate-900 font-medium text-center leading-relaxed">
                    "{currentTwister}"
                  </p>
                </div>
                
                <div className="flex items-center justify-center space-x-4 text-sm text-neutral mb-6">
                  <span>Attempts: {attempts}</span>
                  {bestTime && <span>Best Time: {formatTime(bestTime)}</span>}
                  {accuracy > 0 && <span>Last Accuracy: {accuracy}%</span>}
                </div>

                <AudioVisualizer
                  isRecording={isRecording}
                  className="mb-6"
                />

                <div className="flex justify-center space-x-4">
                  <Button
                    onClick={isRecording ? handleStopRecording : handleStartRecording}
                    className={isRecording ? "bg-red-600 hover:bg-red-700" : "bg-primary hover:bg-blue-700"}
                    size="lg"
                  >
                    {isRecording ? (
                      <>
                        <Pause className="mr-2" size={20} />
                        Stop Recording
                      </>
                    ) : (
                      <>
                        <Play className="mr-2" size={20} />
                        Start Challenge
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={selectRandomTwister}
                    disabled={isRecording}
                  >
                    <RotateCcw className="mr-2" size={20} />
                    New Twister
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Last Attempt Results */}
            {endTime > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Trophy className="mr-2 text-yellow-500" />
                    Latest Attempt
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-slate-50 rounded-lg">
                      <div className="text-2xl font-bold text-primary mb-1">{formatTime(endTime)}</div>
                      <div className="text-sm text-neutral">Completion Time</div>
                    </div>
                    <div className="text-center p-4 bg-slate-50 rounded-lg">
                      <div className="text-2xl font-bold text-secondary mb-1">{accuracy}%</div>
                      <div className="text-sm text-neutral">Accuracy</div>
                    </div>
                    <div className="text-center p-4 bg-slate-50 rounded-lg">
                      <div className="text-2xl font-bold text-accent mb-1">
                        {Math.round((accuracy / 100) * (3000 / endTime) * getDifficultyPoints(selectedDifficulty) * 100)}
                      </div>
                      <div className="text-sm text-neutral">Score</div>
                    </div>
                  </div>
                  
                  {accuracy >= 85 && (
                    <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center text-green-800">
                        <Crown className="mr-2" size={20} />
                        <span className="font-medium">Excellent performance! Added to leaderboard.</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div>
            {/* Leaderboard */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Trophy className="mr-2 text-yellow-500" />
                  Leaderboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {leaderboard?.slice(0, 10).map((entry: any, index: number) => (
                    <div key={entry.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          index === 0 ? 'bg-yellow-400 text-yellow-900' :
                          index === 1 ? 'bg-gray-400 text-gray-900' :
                          index === 2 ? 'bg-amber-600 text-amber-100' :
                          'bg-slate-200 text-slate-700'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium text-sm">
                            {entry.users?.displayName?.split(' ')[0] || 'User'}
                          </div>
                          <div className="text-xs text-neutral">
                            {entry.metrics?.difficulty || 'easy'} • {entry.metrics?.accuracy || 0}%
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-primary text-sm">{entry.score}</div>
                        <div className="text-xs text-neutral">pts</div>
                      </div>
                    </div>
                  ))}
                  {(!leaderboard || leaderboard.length === 0) && (
                    <div className="text-center py-4 text-neutral text-sm">
                      No entries yet. Be the first!
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Personal Stats */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Your Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-neutral">Total Attempts</span>
                    <span className="font-semibold">{sessions?.length || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-neutral">Best Accuracy</span>
                    <span className="font-semibold">
                      {sessions?.length ? Math.max(...sessions.map(s => s.accuracyScore || 0)) : 0}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-neutral">Fastest Time</span>
                    <span className="font-semibold">
                      {sessions?.length ? 
                        formatTime(Math.min(...sessions.map(s => s.completionTime || Infinity))) : 
                        'N/A'
                      }
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Star className="mr-2 text-yellow-500" />
                  Pro Tips
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Start slowly, then gradually increase speed</li>
                  <li>• Focus on clear pronunciation over speed</li>
                  <li>• Practice breathing between repetitions</li>
                  <li>• Warm up with easier twisters first</li>
                  <li>• Repeat difficult sounds individually</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}