import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";

interface AudioVisualizerProps {
  isRecording?: boolean;
  onAudioData?: (audioData: Float32Array) => void;
  className?: string;
}

export function AudioVisualizer({ 
  isRecording = false, 
  onAudioData, 
  className = "" 
}: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const microphoneRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { 
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100 
        } 
      });
      
      streamRef.current = stream;
      setHasPermission(true);

      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.8;
      analyserRef.current = analyser;

      const microphone = audioContext.createMediaStreamSource(stream);
      microphoneRef.current = microphone;
      microphone.connect(analyser);

      visualize();
    } catch (error) {
      console.error('Error accessing microphone:', error);
      setHasPermission(false);
    }
  };

  const stopRecording = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if (microphoneRef.current) {
      microphoneRef.current.disconnect();
      microphoneRef.current = null;
    }

    analyserRef.current = null;
    setAudioLevel(0);
  };

  const visualize = () => {
    if (!analyserRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const canvasContext = canvas.getContext('2d');
    if (!canvasContext) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Float32Array(bufferLength);

    const draw = () => {
      if (!analyser || !canvasContext) return;

      analyser.getFloatFrequencyData(dataArray);
      
      // Calculate audio level
      const average = dataArray.reduce((acc, val) => acc + val, 0) / dataArray.length;
      const level = Math.max(0, Math.min(100, (average + 140) * 2)); // Normalize to 0-100
      setAudioLevel(level);

      // Pass audio data to parent if callback provided
      if (onAudioData) {
        const timeData = new Float32Array(bufferLength);
        analyser.getFloatTimeDomainData(timeData);
        onAudioData(timeData);
      }

      // Clear canvas
      canvasContext.fillStyle = 'rgb(248, 250, 252)';
      canvasContext.fillRect(0, 0, canvas.width, canvas.height);

      // Draw frequency bars
      const barWidth = canvas.width / bufferLength * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] + 140) * 2;
        barHeight = Math.max(1, Math.min(canvas.height, barHeight));
        
        // Gradient colors based on frequency
        const hue = (i / bufferLength) * 360;
        canvasContext.fillStyle = `hsl(${hue}, 70%, 50%)`;
        
        canvasContext.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 1;
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();
  };

  useEffect(() => {
    if (isRecording && hasPermission !== false) {
      startRecording();
    } else {
      stopRecording();
    }

    return () => {
      stopRecording();
    };
  }, [isRecording]);

  // Generate fake visualization bars when not recording
  const generateFakeBars = () => {
    return Array.from({ length: 64 }, (_, i) => {
      const baseHeight = 4 + Math.sin(Date.now() * 0.01 + i * 0.3) * 8;
      return Math.max(2, baseHeight);
    });
  };

  const fakeBars = generateFakeBars();

  return (
    <div className={`bg-slate-50 rounded-lg p-6 ${className}`}>
      <div className="flex items-center justify-center mb-4">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
          isRecording ? 'bg-red-100 text-red-600' : 'bg-slate-200 text-slate-600'
        }`}>
          {hasPermission === false ? (
            <MicOff size={24} />
          ) : (
            <Mic size={24} />
          )}
        </div>
      </div>

      {hasPermission === false ? (
        <div className="text-center text-red-600 text-sm">
          <p className="mb-2">Microphone access denied</p>
          <p className="text-xs text-slate-600">Please allow microphone access in your browser settings</p>
        </div>
      ) : (
        <>
          <div className="relative">
            <canvas
              ref={canvasRef}
              width="400"
              height="100"
              className={`w-full h-20 rounded ${isRecording ? 'block' : 'hidden'}`}
            />
            
            {!isRecording && (
              <div className="flex items-end justify-center space-x-1 h-20">
                {fakeBars.map((height, index) => (
                  <div
                    key={index}
                    className="w-2 bg-slate-300 rounded-t transition-all duration-300"
                    style={{ height: `${height}px` }}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 text-center">
            <div className="text-sm text-slate-600 mb-2">
              {isRecording ? 'Recording...' : 'Ready to record'}
            </div>
            {isRecording && (
              <div className="flex items-center justify-center space-x-2">
                <div className="text-xs text-slate-500">Audio Level:</div>
                <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-green-500 to-red-500 transition-all duration-100"
                    style={{ width: `${audioLevel}%` }}
                  />
                </div>
                <div className="text-xs text-slate-500">{Math.round(audioLevel)}%</div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}