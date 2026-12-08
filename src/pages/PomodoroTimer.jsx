import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import PageHeader from '@/components/ui/PageHeader';
import { Play, Pause, RotateCcw, Settings, Coffee, BookOpen } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

export default function PomodoroTimer() {
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [longBreakMinutes, setLongBreakMinutes] = useState(15);
  const [timeLeft, setTimeLeft] = useState(workMinutes * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState('work'); // work, break, longBreak
  const [completedSessions, setCompletedSessions] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const intervalRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleSessionComplete();
    }

    return () => clearInterval(intervalRef.current);
  }, [isActive, timeLeft]);

  const handleSessionComplete = () => {
    setIsActive(false);
    playSound();

    if (mode === 'work') {
      const newCompleted = completedSessions + 1;
      setCompletedSessions(newCompleted);
      
      if (newCompleted % 4 === 0) {
        toast.success('Sesi kerja selesai! Waktunya istirahat panjang.');
        switchMode('longBreak');
      } else {
        toast.success('Sesi kerja selesai! Waktunya istirahat pendek.');
        switchMode('break');
      }
    } else {
      toast.success('Istirahat selesai! Siap untuk sesi berikutnya?');
      switchMode('work');
    }
  };

  const playSound = () => {
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSyBzvLZijcIG2m98OScTgwPUKfk77RgGwU7k9nyw3woBSF1yPDckjwKElm18OSmVRQJRp/h8LptIQYth9Dy2Ik3CBtpvfDknE4MD1Cn5O+0YBsFO5PZ8sN8KAUhdcjw3JI8ChJZtfDkplUUCUaf4fC6bSEGLYfQ8tiJNwgbab3w5JxODA9Qp+TvtGAbBTuT2fLDfCgFIXXI8NySPAoSWbXw5KZVFAlGn+HwumwhBi2H0PLYiTcIG2m98OScTgwPUKfk77RgGwU7k9nyw3woBSF1yPDckjwKElm18OSmVRQJRp/h8LptIQYth9Dy2Ik3CBtpvfDknE4MD1Cn5O+0YBsFO5PZ8sN8KAUhdcjw3JI8ChJZtfDkplUUCUaf4fC6bSEGLYfQ8tiJNwgbab3w5JxODA9Qp+TvtGAbBTuT2fLDfCgFIXXI8NySPAoSWbXw5KZVFAlGn+HwumwhBi2H0PLYiTcIG2m98OScTgwPUKfk77RgGwU7k9nyw3woBSF1yPDckjwKElm18OSmVRQJRp/h8LptIQYth9Dy2Ik3CBtpvfDknE4MD1Cn5O+0YBsFO5PZ8sN8KAUhdcjw3JI8ChJZtfDkplUUCUaf4fC6bSEGLYfQ8tiJNwgbab3w5JxODA9Qp+TvtGAbBTuT2fLDfCgFIXXI8NySPAoSWbXw5KZVFAlGn+HwumwhBi2H0PLYiTcIG2m98OScTgwPUKfk77RgGwU7k9nyw3woBSF1yPDckjwKElm18OSmVRQJRp/h8LptIQYth9Dy2Ik3CBtpvfDknE4MD1Cn5O+0YBsFO5PZ8sN8KAUhdcjw3JI8ChJZtfDkplUUCUaf4fC6bSEGLYfQ8tiJNwgbab3w5JxODA9Qp+TvtGAbBTuT2fLDfCgFIXXI8NySPAoSWbXw5KZVFAlGn+HwumwhBi2H0PLYiTcIG2m98OScTgwPUKfk77RgGwU7k9nyw3woBSF1yPDckjwKElm18OSmVRQJRp/h8LptIQYth9Dy2Ik3CBtpvfDknE4MD1Cn5O+0YBsFO5PZ8sN8KAUhdcjw3JI8ChJZtfDkplUUCUaf4fC6bSEGLYfQ8tiJNwgbab3w5JxODA9Qp+TvtGAbBTuT2fLDfCgFIXXI8NySPAoSWbXw5KZVFAlGn+HwumwhBi2H0PLYiTcIG2m98OScTgwPUKfk77RgGwU7k9nyw3woBSF1yPDckjwKElm18OSmVRQJRp/h8LptIQYth9Dy');
    audio.play().catch(() => {});
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setIsActive(false);
    
    if (newMode === 'work') {
      setTimeLeft(workMinutes * 60);
    } else if (newMode === 'break') {
      setTimeLeft(breakMinutes * 60);
    } else {
      setTimeLeft(longBreakMinutes * 60);
    }
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    if (mode === 'work') {
      setTimeLeft(workMinutes * 60);
    } else if (mode === 'break') {
      setTimeLeft(breakMinutes * 60);
    } else {
      setTimeLeft(longBreakMinutes * 60);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTotalSeconds = () => {
    if (mode === 'work') return workMinutes * 60;
    if (mode === 'break') return breakMinutes * 60;
    return longBreakMinutes * 60;
  };

  const progress = ((getTotalSeconds() - timeLeft) / getTotalSeconds()) * 100;

  return (
    <div className="container mx-auto max-w-4xl">
      <PageHeader
        title="Pomodoro Timer"
        description="Tingkatkan produktivitas dengan teknik Pomodoro - 25 menit fokus, 5 menit istirahat"
      />

      <div className="grid md:grid-cols-3 gap-6">
        {/* Main Timer */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                {mode === 'work' && <BookOpen className="w-5 h-5 text-blue-600" />}
                {(mode === 'break' || mode === 'longBreak') && <Coffee className="w-5 h-5 text-green-600" />}
                {mode === 'work' ? 'Sesi Kerja' : mode === 'break' ? 'Istirahat Pendek' : 'Istirahat Panjang'}
              </CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowSettings(!showSettings)}
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-6">
              {/* Timer Display */}
              <div
                className={`text-8xl font-bold tracking-wider ${
                  mode === 'work' ? 'text-blue-600' : 'text-green-600'
                }`}
              >
                {formatTime(timeLeft)}
              </div>

              {/* Progress Bar */}
              <Progress value={progress} className="h-3" />

              {/* Controls */}
              <div className="flex gap-4 justify-center">
                <Button
                  size="lg"
                  onClick={toggleTimer}
                  className={mode === 'work' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'}
                >
                  {isActive ? (
                    <>
                      <Pause className="w-5 h-5 mr-2" />
                      Jeda
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 mr-2" />
                      Mulai
                    </>
                  )}
                </Button>
                <Button size="lg" variant="outline" onClick={resetTimer}>
                  <RotateCcw className="w-5 h-5 mr-2" />
                  Reset
                </Button>
              </div>

              {/* Mode Switcher */}
              <div className="flex gap-2 justify-center">
                <Button
                  size="sm"
                  variant={mode === 'work' ? 'default' : 'outline'}
                  onClick={() => switchMode('work')}
                  disabled={isActive}
                >
                  Kerja
                </Button>
                <Button
                  size="sm"
                  variant={mode === 'break' ? 'default' : 'outline'}
                  onClick={() => switchMode('break')}
                  disabled={isActive}
                >
                  Istirahat
                </Button>
                <Button
                  size="sm"
                  variant={mode === 'longBreak' ? 'default' : 'outline'}
                  onClick={() => switchMode('longBreak')}
                  disabled={isActive}
                >
                  Istirahat Panjang
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats & Settings */}
        <div className="space-y-6">
          {/* Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Statistik</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Sesi Selesai</p>
                  <p className="text-3xl font-bold text-blue-600">{completedSessions}</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Sisa ke Istirahat Panjang</p>
                  <p className="text-3xl font-bold text-green-600">{4 - (completedSessions % 4)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Settings */}
          {showSettings && (
            <Card>
              <CardHeader>
                <CardTitle>Pengaturan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium block mb-2">Sesi Kerja (menit)</label>
                  <Input
                    type="number"
                    value={workMinutes}
                    onChange={(e) => {
                      setWorkMinutes(parseInt(e.target.value) || 25);
                      if (mode === 'work' && !isActive) {
                        setTimeLeft((parseInt(e.target.value) || 25) * 60);
                      }
                    }}
                    min="1"
                    max="60"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-2">Istirahat Pendek (menit)</label>
                  <Input
                    type="number"
                    value={breakMinutes}
                    onChange={(e) => {
                      setBreakMinutes(parseInt(e.target.value) || 5);
                      if (mode === 'break' && !isActive) {
                        setTimeLeft((parseInt(e.target.value) || 5) * 60);
                      }
                    }}
                    min="1"
                    max="30"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-2">Istirahat Panjang (menit)</label>
                  <Input
                    type="number"
                    value={longBreakMinutes}
                    onChange={(e) => {
                      setLongBreakMinutes(parseInt(e.target.value) || 15);
                      if (mode === 'longBreak' && !isActive) {
                        setTimeLeft((parseInt(e.target.value) || 15) * 60);
                      }
                    }}
                    min="1"
                    max="60"
                  />
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setCompletedSessions(0)}
                >
                  Reset Statistik
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}