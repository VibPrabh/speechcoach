import { CheckCircle, Gavel, TrendingUp, Globe, Users, Play, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthModal } from "@/components/auth-modal";
import { useState } from "react";

export default function Home() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "signup">("signin");

  const openAuthModal = (mode: "signin" | "signup") => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 py-24 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl lg:text-7xl font-bold leading-tight mb-8">
                Master Your Voice with{" "}
                <span className="bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                  AI-Powered
                </span>{" "}
                Speech Coaching
              </h1>
              <p className="text-xl text-blue-100 mb-10 leading-relaxed">
                Transform your public speaking, debate skills, and accent training with personalized feedback and interactive practice sessions powered by advanced speech analysis.
              </p>
              <div className="flex flex-col sm:flex-row gap-6 mb-10">
                <Button
                  onClick={() => openAuthModal("signup")}
                  className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black px-10 py-5 text-xl font-bold rounded-full hover:from-yellow-300 hover:to-orange-400 transform hover:scale-105 transition-all duration-200 shadow-2xl"
                  size="lg"
                >
                  🚀 Start Your Journey Free
                </Button>
                <Button
                  variant="outline"
                  className="border-2 border-white/30 text-white px-10 py-5 text-xl font-semibold rounded-full hover:bg-white/10 backdrop-blur-sm transition-all duration-200"
                  size="lg"
                >
                  <Play className="mr-2" size={24} />
                  Watch Demo
                </Button>
              </div>
              <div className="flex items-center space-x-8 text-blue-100">
                <div className="flex items-center">
                  <CheckCircle className="text-green-400 mr-3" size={20} />
                  <span className="text-lg">No credit card required</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="text-green-400 mr-3" size={20} />
                  <span className="text-lg">14-day free trial</span>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl p-10 relative overflow-hidden border border-white/20">
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent"></div>
                <div className="relative z-10">
                  <div className="text-center mb-8">
                    <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full mx-auto mb-6 flex items-center justify-center shadow-2xl">
                      <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C13.1 2 14 2.9 14 4V12C14 13.1 13.1 14 12 14C10.9 14 10 13.1 10 12V4C10 2.9 10.9 2 12 2M19 12V13C19 16.3 16.3 19 13 19V21H11V19C7.7 19 5 16.3 5 13V12H7V13C7 15.2 8.8 17 11 17H13C15.2 17 17 15.2 17 13V12H19Z"/>
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">Live AI Speech Analysis</h3>
                    <p className="text-blue-200">Real-time feedback as you speak</p>
                  </div>
                  
                  {/* Audio waveform visualization */}
                  <div className="flex items-center justify-center space-x-2 h-24 mb-8">
                    {[28, 45, 72, 42, 68, 32, 55, 38, 60].map((height, index) => (
                      <div
                        key={index}
                        className="w-3 rounded-full animate-pulse shadow-lg"
                        style={{
                          height: `${height}px`,
                          background: index % 3 === 0 
                            ? 'linear-gradient(to top, #3b82f6, #60a5fa)' 
                            : index % 3 === 1 
                            ? 'linear-gradient(to top, #10b981, #34d399)' 
                            : 'linear-gradient(to top, #8b5cf6, #a78bfa)',
                          animationDelay: `${index * 0.15}s`
                        }}
                      />
                    ))}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6 text-center">
                    <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                      <div className="text-blue-200 mb-2 text-sm">Speaking Pace</div>
                      <div className="text-2xl font-bold text-green-400">Excellent</div>
                      <div className="text-xs text-blue-300 mt-1">148 WPM</div>
                    </div>
                    <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                      <div className="text-blue-200 mb-2 text-sm">Clarity Score</div>
                      <div className="text-2xl font-bold text-yellow-400">94%</div>
                      <div className="text-xs text-blue-300 mt-1">+12% this week</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Comprehensive Speech Training Platform
            </h2>
            <p className="text-xl text-neutral max-w-3xl mx-auto">
              From debate preparation to accent training, our AI-powered platform provides personalized coaching for every speaking scenario.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Gavel className="text-primary text-2xl" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Debate Training</h3>
              <p className="text-neutral">Master Lincoln-Douglas debate with structured practice and expert feedback.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-secondary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="text-secondary text-2xl" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Speech Analysis</h3>
              <p className="text-neutral">Real-time feedback on pace, pauses, and clarity with detailed metrics.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-accent/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Globe className="text-accent text-2xl" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Accent Training</h3>
              <p className="text-neutral">Improve pronunciation and reduce accent with targeted exercises.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Users className="text-orange-600 text-2xl" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Public Speaking</h3>
              <p className="text-neutral">Build confidence with interactive drills and presentation practice.</p>
            </div>
          </div>

          {/* Feature Spotlight */}
          <div className="bg-slate-50 rounded-2xl p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h3 className="text-2xl lg:text-3xl font-bold text-slate-900 mb-6">
                  Lincoln-Douglas Debate Mastery
                </h3>
                <p className="text-lg text-neutral mb-8">
                  Our specialized LD module guides you through constructive case reading, cross-examination techniques, and rebuttal strategies with real-time feedback.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <CheckCircle className="text-secondary mr-3" size={20} />
                    <span>Structured 6-minute constructive practice</span>
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="text-secondary mr-3" size={20} />
                    <span>Real-time timer with round progression</span>
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="text-secondary mr-3" size={20} />
                    <span>Custom topic scenario creation</span>
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="text-secondary mr-3" size={20} />
                    <span>Performance tracking and improvement insights</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-lg font-semibold">LD Practice Session</h4>
                  <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                    Active
                  </div>
                </div>
                <div className="mb-6">
                  <div className="text-sm text-neutral mb-2">Topic</div>
                  <div className="text-slate-900 font-medium">Resolved: The benefits of artificial intelligence outweigh the risks.</div>
                </div>
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-neutral">Constructive Speech</span>
                    <span className="text-lg font-bold text-primary">04:32</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{ width: "75%" }} />
                  </div>
                </div>
                <div className="flex space-x-3">
                  <Button className="flex-1 bg-red-600 text-white hover:bg-red-700">
                    <i className="fas fa-stop mr-2"></i>Stop
                  </Button>
                  <Button variant="secondary" className="flex-1">
                    <i className="fas fa-pause mr-2"></i>Pause
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <i className="fas fa-microphone-alt text-primary text-xl"></i>
                <span className="text-lg font-bold">Vocalis</span>
              </div>
              <p className="text-slate-400 text-sm">
                Empowering speakers worldwide with AI-powered coaching and personalized feedback.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Use Cases</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Community</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400 text-sm">
            <p>&copy; 2024 Vocalis. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
      />
    </div>
  );
}
