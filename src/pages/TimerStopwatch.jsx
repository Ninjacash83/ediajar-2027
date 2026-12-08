import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PageHeader from '@/components/ui/PageHeader';
import { Play, Pause, RotateCcw, Clock } from 'lucide-react';

export default function TimerStopwatch() {
  // Stopwatch
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [stopwatchRunning, setStopwatchRunning] = useState(false);
  const [laps, setLaps] = useState([]);

  // Timer
  const [timerMinutes, setTimerMinutes] = useState(5);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRemaining, setTimerRemaining] = useState(300);
  const [timerRunning, setTimerRunning] = useState(false);
  
  const audioRef = useRef(new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBShxvOrfjkQKEmCx5/CjYBsELnjH8daSQQoUXrHo7qhLFAdCnN/yxnUoCBN' ));

  useEffect(() => {
    let interval;
    if (stopwatchRunning) {
      interval = setInterval(() => {
        setStopwatchTime(prev => prev + 10);
      }, 10);
    }
    return () => clearInterval(interval);
  }, [stopwatchRunning]);

  useEffect(() => {
    let interval;
    if (timerRunning && timerRemaining > 0) {
      interval = setInterval(() => {
        setTimerRemaining(prev => {
          if (prev <= 1) {
            setTimerRunning(false);
            audioRef.current.play();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerRunning, timerRemaining]);

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    const milliseconds = Math.floor((time % 1000) / 10);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
  };

  const formatTimerTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStopwatchStartPause = () => {
    setStopwatchRunning(!stopwatchRunning);
  };

  const handleStopwatchReset = () => {
    setStopwatchTime(0);
    setStopwatchRunning(false);
    setLaps([]);
  };

  const handleLap = () => {
    setLaps([...laps, stopwatchTime]);
  };

  const handleTimerStart = () => {
    const totalSeconds = (timerMinutes * 60) + timerSeconds;
    setTimerRemaining(totalSeconds);
    setTimerRunning(true);
  };

  const handleTimerPause = () => {
    setTimerRunning(!timerRunning);
  };

  const handleTimerReset = () => {
    setTimerRunning(false);
    setTimerRemaining((timerMinutes * 60) + timerSeconds);
  };

  return (
    <div>
      <PageHeader
        title="⏱️ Timer & Stopwatch"
        description="Pengatur waktu dan stopwatch untuk pembelajaran"
      />

      <Tabs defaultValue="stopwatch" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="stopwatch">Stopwatch</TabsTrigger>
          <TabsTrigger value="timer">Timer</TabsTrigger>
        </TabsList>

        <TabsContent value="stopwatch" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>⏱️ Stopwatch</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-7xl font-bold text-blue-600 mb-8 font-mono">
                      {formatTime(stopwatchTime)}
                    </div>
                    <div className="flex gap-4 justify-center">
                      <Button
                        onClick={handleStopwatchStartPause}
                        size="lg"
                        className={stopwatchRunning ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-green-600 hover:bg-green-700'}
                      >
                        {stopwatchRunning ? (
                          <>
                            <Pause className="w-5 h-5 mr-2" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="w-5 h-5 mr-2" />
                            Start
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={handleLap}
                        disabled={!stopwatchRunning}
                        variant="outline"
                        size="lg"
                      >
                        <Clock className="w-5 h-5 mr-2" />
                        Lap
                      </Button>
                      <Button
                        onClick={handleStopwatchReset}
                        variant="destructive"
                        size="lg"
                      >
                        <RotateCcw className="w-5 h-5 mr-2" />
                        Reset
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Lap Times</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {laps.length === 0 ? (
                      <p className="text-center text-gray-500 py-8">Belum ada lap</p>
                    ) : (
                      laps.map((lap, index) => (
                        <div key={index} className="flex justify-between items-center bg-gray-50 rounded p-3">
                          <span className="font-medium">Lap {index + 1}</span>
                          <span className="font-mono text-blue-600">{formatTime(lap)}</span>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="timer" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>⏲️ Timer</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-w-2xl mx-auto text-center">
                <div className="mb-8">
                  <label className="block text-sm font-medium mb-4">Atur Waktu</label>
                  <div className="flex gap-4 justify-center items-center">
                    <div>
                      <Input
                        type="number"
                        min="0"
                        max="59"
                        value={timerMinutes}
                        onChange={(e) => {
                          const mins = Math.max(0, parseInt(e.target.value) || 0);
                          setTimerMinutes(mins);
                          if (timerRunning || timerRemaining > 0) {
                            setTimerRemaining((mins * 60) + (timerRemaining % 60));
                          }
                        }}
                        className="text-center text-2xl w-24"
                      />
                      <p className="text-xs text-gray-500 mt-1">Menit</p>
                    </div>
                    <span className="text-3xl">:</span>
                    <div>
                      <Input
                        type="number"
                        min="0"
                        max="59"
                        value={timerSeconds}
                        onChange={(e) => {
                          const secs = Math.max(0, Math.min(59, parseInt(e.target.value) || 0));
                          setTimerSeconds(secs);
                          if (timerRunning || timerRemaining > 0) {
                            setTimerRemaining((Math.floor(timerRemaining / 60) * 60) + secs);
                          }
                        }}
                        className="text-center text-2xl w-24"
                      />
                      <p className="text-xs text-gray-500 mt-1">Detik</p>
                    </div>
                  </div>
                </div>

                <div className="text-8xl font-bold text-blue-600 mb-8 font-mono">
                  {formatTimerTime(timerRemaining)}
                </div>

                {timerRemaining === 0 && !timerRunning && timerMinutes === 0 && timerSeconds === 0 && (
                  <div className="text-6xl mb-8 text-red-600 font-bold">
                    WAKTU HABIS! 🔔
                  </div>
                )}

                <div className="flex gap-4 justify-center">
                  {(!timerRunning && timerRemaining === 0) ? (
                    <Button
                      onClick={handleTimerStart}
                      size="lg"
                      className="bg-green-600 hover:bg-green-700"
                      disabled={timerMinutes === 0 && timerSeconds === 0}
                    >
                      <Play className="w-5 h-5 mr-2" />
                      Mulai Timer
                    </Button>
                  ) : (
                    <>
                      <Button
                        onClick={handleTimerPause}
                        size="lg"
                        className={timerRunning ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-green-600 hover:bg-green-700'}
                      >
                        {timerRunning ? (
                          <>
                            <Pause className="w-5 h-5 mr-2" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="w-5 h-5 mr-2" />
                            Lanjutkan
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={handleTimerReset}
                        variant="destructive"
                        size="lg"
                      >
                        <RotateCcw className="w-5 h-5 mr-2" />
                        Reset
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}