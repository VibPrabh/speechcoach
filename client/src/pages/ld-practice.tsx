import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Timer } from "@/components/ui/timer";
import { AudioVisualizer } from "@/components/ui/audio-visualizer";
import { ArrowLeft, HelpCircle, Lightbulb } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { AuthUser } from "@/lib/auth";
import type { UserProgress, DebateSession } from "@shared/schema";

interface LDPracticeProps {
  user: AuthUser;
}

export default function LDPractice({ user }: LDPracticeProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [currentTopic] = useState("Resolved: The benefits of artificial intelligence outweigh the risks to society.");
  const [practiceData, setPracticeData] = useState({
    pace: "Good",
    clarity: 85,
    fillerWords: 3,
    duration: 0,
  });
  const { toast } = useToast();

  const { data: progress } = useQuery<UserProgress>({
    queryKey: ["/api/progress", user.id, "lincoln_douglas"],
    enabled: !!user.id,
  });

  const createSessionMutation = useMutation({
    mutationFn: async (sessionData: any) => {
      const response = await apiRequest("POST", "/api/debate-sessions", sessionData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/debate-sessions/user", user.id] });
      toast({
        title: "Session saved",
        description: "Your practice session has been recorded.",
      });
    },
  });

  const updateProgressMutation = useMutation({
    mutationFn: async (updates: any) => {
      const response = await apiRequest("PATCH", `/api/progress/${user.id}/lincoln_douglas`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/progress", user.id, "lincoln_douglas"] });
    },
  });

  const handleStartRecording = () => {
    setIsRecording(true);
    toast({
      title: "Recording started",
      description: "Begin your constructive speech now.",
    });
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    
    // Create session record
    createSessionMutation.mutate({
      userId: user.id,
      topic: currentTopic,
      position: "affirmative",
      sessionType: "constructive",
      duration: practiceData.duration,
      feedback: {
        pace: practiceData.pace,
        clarity: practiceData.clarity,
        fillerWords: practiceData.fillerWords,
      },
      completed: true,
    });

    // Update progress
    const newLessonsCompleted = (progress?.lessonsCompleted || 0) + 1;
    updateProgressMutation.mutate({
      lessonsCompleted: newLessonsCompleted,
      clarityScore: practiceData.clarity,
      improvementPercentage: Math.max(0, practiceData.clarity - 80),
      weeklyProgress: (progress?.weeklyProgress || 0) + 1,
    });

    toast({
      title: "Practice completed",
      description: "Great job! Check your feedback below.",
    });
  };

  const handleTimerComplete = () => {
    handleStopRecording();
  };

  const handleAudioData = (audioData: Float32Array) => {
    // Simulate real-time speech analysis
    const averageVolume = audioData.reduce((acc, val) => acc + Math.abs(val), 0) / audioData.length;
    
    setPracticeData(prev => ({
      ...prev,
      clarity: Math.min(100, Math.max(60, 80 + (averageVolume * 40))),
      fillerWords: prev.fillerWords + (Math.random() < 0.01 ? 1 : 0),
    }));
  };

  const structureSteps = [
    { step: 1, title: "Value & Criterion", duration: "30-60 seconds", completed: true },
    { step: 2, title: "Contention 1", duration: "2-2.5 minutes", completed: true },
    { step: 3, title: "Contention 2", duration: "2-2.5 minutes", completed: false },
    { step: 4, title: "Conclusion", duration: "30-60 seconds", completed: false },
  ];

  const progressData = [
    { label: "Constructive Speeches", current: progress?.lessonsCompleted || 7, total: 10, color: "bg-primary" },
    { label: "Cross-Examination", current: 3, total: 5, color: "bg-secondary" },
    { label: "Rebuttals", current: 2, total: 8, color: "bg-accent" },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Practice Area */}
          <div className="lg:col-span-2">
            {/* Current Topic */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-slate-900">Today's Practice Topic</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-50 rounded-lg p-4 mb-4">
                  <p className="text-lg text-slate-900 font-medium">{currentTopic}</p>
                </div>
                <div className="flex items-center justify-between text-sm text-neutral">
                  <span>Position: Affirmative</span>
                  <span>Time Limit: 6 minutes</span>
                  <span>Type: Constructive Speech</span>
                </div>
              </CardContent>
            </Card>

            {/* Recording Interface */}
            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold text-slate-900">Practice Session</CardTitle>
                  {isRecording && (
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                      <span className="text-sm text-neutral">Recording</span>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {/* Timer Display */}
                <div className="mb-8">
                  <Timer
                    duration={360} // 6 minutes
                    onComplete={handleTimerComplete}
                    onTick={(remaining) => setPracticeData(prev => ({ ...prev, duration: 360 - remaining }))}
                  />
                </div>

                {/* Audio Visualization */}
                <AudioVisualizer
                  isRecording={isRecording}
                  onAudioData={handleAudioData}
                  className="mb-6"
                />

                {/* Control Buttons */}
                <div className="flex justify-center space-x-4">
                  <Button
                    onClick={isRecording ? handleStopRecording : handleStartRecording}
                    className={isRecording ? "bg-red-600 hover:bg-red-700" : "bg-primary hover:bg-blue-700"}
                  >
                    {isRecording ? "Stop Practice" : "Start Practice"}
                  </Button>
                  {isRecording && (
                    <Button
                      variant="secondary"
                      onClick={() => setIsRecording(false)}
                    >
                      Pause
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Real-time Feedback */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-900">Real-time Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-secondary mb-1">{practiceData.pace}</div>
                    <div className="text-sm text-neutral">Speaking Pace</div>
                    <div className="text-xs text-neutral mt-1">145 WPM</div>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-primary mb-1">{practiceData.clarity}%</div>
                    <div className="text-sm text-neutral">Clarity Score</div>
                    <div className="text-xs text-neutral mt-1">+5% from last session</div>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-accent mb-1">{practiceData.fillerWords}</div>
                    <div className="text-sm text-neutral">Filler Words</div>
                    <div className="text-xs text-neutral mt-1">"um", "uh", "like"</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div>
            {/* Structure Guide */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-900">Constructive Structure</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {structureSteps.map((item) => (
                    <div key={item.step} className="flex items-center space-x-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        item.completed ? 'bg-primary text-white' : 'bg-slate-300 text-slate-600'
                      }`}>
                        {item.step}
                      </div>
                      <div>
                        <div className={`text-sm font-medium ${
                          item.completed ? 'text-slate-900' : 'text-slate-600'
                        }`}>
                          {item.title}
                        </div>
                        <div className="text-xs text-neutral">{item.duration}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Tips */}
            <Card className="bg-blue-50 mb-6">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-3 flex items-center">
                  <Lightbulb className="text-yellow-500 mr-2" size={20} />
                  Pro Tips
                </h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  <li>• Start with a clear value framework</li>
                  <li>• Use signposting for structure</li>
                  <li>• Include empirical evidence</li>
                  <li>• Practice smooth transitions</li>
                </ul>
              </CardContent>
            </Card>

            {/* Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-900">Session Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {progressData.map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-neutral">{item.label}</span>
                        <span className="font-medium">{item.current}/{item.total}</span>
                      </div>
                      <Progress 
                        value={(item.current / item.total) * 100}
                        className="h-2"
                      />
                    </div>
                  ))}
                </div>
                
                <Button variant="secondary" className="w-full mt-6">
                  View Detailed Stats
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
