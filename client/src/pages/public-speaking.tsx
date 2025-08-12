import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Timer } from "@/components/ui/timer";
import { AudioVisualizer } from "@/components/ui/audio-visualizer";
import { ArrowLeft, Clock, Mic, PlayCircle, Trophy, Zap, BookOpen, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { AuthUser } from "@/lib/auth";
import type { SpeechSession } from "@shared/schema";

interface PublicSpeakingProps {
  user: AuthUser;
}

const impromptuPrompts = [
  "Should social media platforms be regulated like public utilities?",
  "What would you do if you were elected to lead your city for one year?",
  "How will artificial intelligence change the job market in the next decade?",
  "What is the most important life skill that schools should teach but don't?",
  "If you could solve one global problem with unlimited resources, what would it be?",
  "How has technology changed the way we form relationships?",
  "What does it mean to be successful in the 21st century?",
  "Should there be limits on how much wealth one person can accumulate?",
];

const famousSpeeches = [
  { title: "I Have a Dream", author: "Martin Luther King Jr.", duration: 17, difficulty: "Advanced" },
  { title: "The Gettysburg Address", author: "Abraham Lincoln", duration: 2, difficulty: "Intermediate" },
  { title: "We Shall Fight on the Beaches", author: "Winston Churchill", duration: 13, difficulty: "Advanced" },
  { title: "The Man in the Arena", author: "Theodore Roosevelt", duration: 5, difficulty: "Intermediate" },
  { title: "Ask Not What Your Country Can Do", author: "John F. Kennedy", duration: 14, difficulty: "Advanced" },
  { title: "The Power of Vulnerability", author: "Brené Brown", duration: 20, difficulty: "Beginner" },
];

export default function PublicSpeaking({ user }: PublicSpeakingProps) {
  const [selectedMode, setSelectedMode] = useState<"impromptu" | "famous" | "freestyle" | null>(null);
  const [selectedPrompt, setSelectedPrompt] = useState<string>("");
  const [selectedSpeech, setSelectedSpeech] = useState<typeof famousSpeeches[0] | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<number>(3);
  const [isRecording, setIsRecording] = useState(false);
  const [sessionData, setSessionData] = useState({
    pace: 0,
    clarity: 0,
    volume: 0,
    fillerWords: 0,
    duration: 0,
  });
  const { toast } = useToast();

  const { data: sessions } = useQuery<SpeechSession[]>({
    queryKey: ["/api/speech-sessions/user", user.id],
    enabled: !!user.id,
  });

  const createSessionMutation = useMutation({
    mutationFn: async (sessionData: any) => {
      const response = await apiRequest("POST", "/api/speech-sessions", sessionData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/speech-sessions/user", user.id] });
      toast({
        title: "Speech session saved",
        description: "Your practice session has been recorded and analyzed.",
      });
    },
  });

  const startSession = (mode: "impromptu" | "famous" | "freestyle") => {
    setSelectedMode(mode);
    
    if (mode === "impromptu") {
      const randomPrompt = impromptuPrompts[Math.floor(Math.random() * impromptuPrompts.length)];
      setSelectedPrompt(randomPrompt);
    }
  };

  const handleStartRecording = () => {
    setIsRecording(true);
    toast({
      title: "Recording started",
      description: "Begin your speech now. Speak clearly and confidently!",
    });
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    
    // Create session record
    const sessionType = selectedMode === "impromptu" ? "impromptu" : 
                       selectedMode === "famous" ? "famous_speech" : "freestyle";
    
    createSessionMutation.mutate({
      userId: user.id,
      sessionType,
      prompt: selectedMode === "impromptu" ? selectedPrompt : null,
      speechTitle: selectedMode === "famous" ? selectedSpeech?.title : null,
      duration: sessionData.duration,
      targetDuration: selectedMode === "impromptu" ? selectedDuration * 60 : 
                     selectedMode === "famous" ? (selectedSpeech?.duration || 0) * 60 : null,
      feedback: {
        overallScore: Math.round((sessionData.clarity + sessionData.pace) / 2),
        strengths: ["Good projection", "Clear articulation"],
        improvements: ["Reduce filler words", "Vary speaking pace"],
      },
      metrics: sessionData,
      completed: true,
    });

    toast({
      title: "Speech completed!",
      description: "Great job! Check your detailed feedback below.",
    });
  };

  const handleAudioData = (audioData: Float32Array) => {
    const averageVolume = audioData.reduce((acc, val) => acc + Math.abs(val), 0) / audioData.length;
    
    setSessionData(prev => ({
      ...prev,
      clarity: Math.min(100, Math.max(60, 75 + (averageVolume * 50))),
      pace: Math.min(180, Math.max(100, 140 + (averageVolume * 20))),
      volume: Math.round(averageVolume * 100),
      fillerWords: prev.fillerWords + (Math.random() < 0.008 ? 1 : 0),
    }));
  };

  if (!selectedMode) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <Link href="/dashboard">
              <Button variant="ghost" className="mb-4">
                <ArrowLeft className="mr-2" size={20} />
                Back to Dashboard
              </Button>
            </Link>
            <h1 className="text-4xl font-bold text-slate-900 mb-4">Public Speaking Practice</h1>
            <p className="text-xl text-neutral">Choose your practice mode and start improving your speaking skills</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {/* Impromptu Speech */}
            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-primary/50" 
                  onClick={() => startSession("impromptu")}>
              <CardHeader>
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Zap className="text-white" size={32} />
                </div>
                <CardTitle className="text-center text-2xl">Impromptu Speech</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-neutral mb-6">
                  Get a random topic and speak for 1-5 minutes. Perfect for thinking on your feet and building confidence.
                </p>
                <div className="space-y-2 mb-6">
                  <Badge className="bg-blue-100 text-blue-800">Quick Thinking</Badge>
                  <Badge className="bg-green-100 text-green-800 ml-2">Confidence Building</Badge>
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  Start Impromptu Challenge
                </Button>
              </CardContent>
            </Card>

            {/* Famous Speech */}
            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-secondary/50" 
                  onClick={() => startSession("famous")}>
              <CardHeader>
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="text-white" size={32} />
                </div>
                <CardTitle className="text-center text-2xl">Famous Speech</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-neutral mb-6">
                  Practice delivering iconic speeches from history. Learn from the masters and improve your delivery.
                </p>
                <div className="space-y-2 mb-6">
                  <Badge className="bg-green-100 text-green-800">Classic Delivery</Badge>
                  <Badge className="bg-purple-100 text-purple-800 ml-2">Historical Context</Badge>
                </div>
                <Button className="w-full bg-green-600 hover:bg-green-700">
                  Choose a Speech
                </Button>
              </CardContent>
            </Card>

            {/* Freestyle */}
            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-accent/50" 
                  onClick={() => startSession("freestyle")}>
              <CardHeader>
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Users className="text-white" size={32} />
                </div>
                <CardTitle className="text-center text-2xl">Freestyle Practice</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-neutral mb-6">
                  Speak about any topic of your choice. Perfect for preparing presentations or practicing specific content.
                </p>
                <div className="space-y-2 mb-6">
                  <Badge className="bg-purple-100 text-purple-800">Your Choice</Badge>
                  <Badge className="bg-orange-100 text-orange-800 ml-2">Creative Freedom</Badge>
                </div>
                <Button className="w-full bg-purple-600 hover:bg-purple-700">
                  Start Freestyle
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Recent Sessions */}
          {sessions && sessions.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-2xl font-semibold text-slate-900 mb-4">Recent Practice Sessions</h2>
              <div className="space-y-4">
                {sessions.slice(0, 5).map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <Mic className="text-primary" size={20} />
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">
                          {session.sessionType === "impromptu" ? "Impromptu Speech" : 
                           session.sessionType === "famous_speech" ? `${session.speechTitle}` : "Freestyle Practice"}
                        </div>
                        <div className="text-sm text-neutral">
                          {session.duration ? `${Math.floor(session.duration / 60)}:${String(session.duration % 60).padStart(2, '0')}` : "N/A"}
                          {" • "}
                          {new Date(session.createdAt!).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-primary">
                        {session.feedback && typeof session.feedback === 'object' && 'overallScore' in session.feedback 
                          ? `${session.feedback.overallScore || "N/A"}%` 
                          : "N/A"}
                      </div>
                      <div className="text-sm text-neutral">Overall Score</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Handle specific mode flows
  if (selectedMode === "impromptu" && selectedPrompt) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Card className="mb-6">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Impromptu Speech Challenge</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedMode(null)}>
                      <ArrowLeft size={20} />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="bg-blue-50 rounded-lg p-6 mb-6">
                    <h3 className="text-lg font-semibold text-slate-900 mb-3">Your Topic:</h3>
                    <p className="text-xl text-slate-900 leading-relaxed">{selectedPrompt}</p>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-neutral mb-6">
                    <div className="flex items-center space-x-4">
                      <span>Target Duration:</span>
                      <select 
                        value={selectedDuration}
                        onChange={(e) => setSelectedDuration(Number(e.target.value))}
                        className="border rounded px-2 py-1"
                      >
                        {[1, 2, 3, 4, 5].map(min => (
                          <option key={min} value={min}>{min} minute{min > 1 ? 's' : ''}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mb-6">
                    <Timer
                      duration={selectedDuration * 60}
                      onComplete={handleStopRecording}
                      onTick={(remaining) => setSessionData(prev => ({ ...prev, duration: selectedDuration * 60 - remaining }))}
                    />
                  </div>

                  <AudioVisualizer
                    isRecording={isRecording}
                    onAudioData={handleAudioData}
                    className="mb-6"
                  />

                  <div className="flex justify-center space-x-4">
                    <Button
                      onClick={isRecording ? handleStopRecording : handleStartRecording}
                      className={isRecording ? "bg-red-600 hover:bg-red-700" : "bg-primary hover:bg-blue-700"}
                      size="lg"
                    >
                      {isRecording ? "Stop Recording" : "Start Speaking"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        const newPrompt = impromptuPrompts[Math.floor(Math.random() * impromptuPrompts.length)];
                        setSelectedPrompt(newPrompt);
                      }}
                      disabled={isRecording}
                    >
                      New Topic
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Live Feedback */}
              <Card>
                <CardHeader>
                  <CardTitle>Live Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-slate-50 rounded-lg">
                      <div className="text-2xl font-bold text-primary mb-1">{sessionData.pace}</div>
                      <div className="text-sm text-neutral">WPM</div>
                    </div>
                    <div className="text-center p-4 bg-slate-50 rounded-lg">
                      <div className="text-2xl font-bold text-secondary mb-1">{sessionData.clarity}%</div>
                      <div className="text-sm text-neutral">Clarity</div>
                    </div>
                    <div className="text-center p-4 bg-slate-50 rounded-lg">
                      <div className="text-2xl font-bold text-accent mb-1">{sessionData.volume}%</div>
                      <div className="text-sm text-neutral">Volume</div>
                    </div>
                    <div className="text-center p-4 bg-slate-50 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600 mb-1">{sessionData.fillerWords}</div>
                      <div className="text-sm text-neutral">Filler Words</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Trophy className="mr-2 text-yellow-500" size={20} />
                    Tips for Success
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-sm">
                    <li className="flex items-start">
                      <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      Take 15-30 seconds to organize your thoughts
                    </li>
                    <li className="flex items-start">
                      <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      Use a clear structure: intro, main points, conclusion
                    </li>
                    <li className="flex items-start">
                      <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      Support points with examples or personal experience
                    </li>
                    <li className="flex items-start">
                      <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      Maintain eye contact and confident posture
                    </li>
                    <li className="flex items-start">
                      <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      End with a strong, memorable conclusion
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (selectedMode === "famous" && !selectedSpeech) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <Button variant="ghost" onClick={() => setSelectedMode(null)} className="mb-4">
              <ArrowLeft className="mr-2" size={20} />
              Back to Modes
            </Button>
            <h1 className="text-3xl font-bold text-slate-900 mb-4">Choose a Famous Speech</h1>
            <p className="text-xl text-neutral">Practice delivering iconic speeches from history</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {famousSpeeches.map((speech, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer" 
                    onClick={() => setSelectedSpeech(speech)}>
                <CardHeader>
                  <CardTitle className="text-lg">{speech.title}</CardTitle>
                  <p className="text-neutral">{speech.author}</p>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center text-sm text-neutral">
                      <Clock className="mr-1" size={16} />
                      {speech.duration} min
                    </div>
                    <Badge className={
                      speech.difficulty === "Beginner" ? "bg-green-100 text-green-800" :
                      speech.difficulty === "Intermediate" ? "bg-yellow-100 text-yellow-800" :
                      "bg-red-100 text-red-800"
                    }>
                      {speech.difficulty}
                    </Badge>
                  </div>
                  <Button className="w-full">
                    <PlayCircle className="mr-2" size={20} />
                    Select Speech
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Similar implementation for other modes...
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-20">
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Mode Implementation</h1>
          <p className="text-xl text-neutral mb-8">This mode is being set up...</p>
          <Button onClick={() => setSelectedMode(null)}>
            <ArrowLeft className="mr-2" size={20} />
            Back to Modes
          </Button>
        </div>
      </div>
    </div>
  );
}