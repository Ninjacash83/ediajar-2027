import React from 'react';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function LoadingOverlay({ 
  isOpen, 
  title = "Memproses...", 
  message = "Mohon tunggu sebentar",
  progress = null, // 0-100 or null for indeterminate
  total = null,
  current = null,
  status = 'loading', // loading, success, error
  error = null,
  onRetry = null,
  onResume = null,
  onCancel = null,
  entityProgress = null,
  overallProgress = null
}) {
  const showDualProgress = entityProgress !== null && overallProgress !== null;
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          style={{ pointerEvents: isOpen ? 'auto' : 'none' }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
          >
            <Card className="w-[90vw] max-w-md shadow-2xl border-2">
              <CardContent className="p-8">
                <div className="flex flex-col items-center text-center space-y-6">
                  {/* Icon */}
                  <div className="relative">
                    {status === 'loading' && (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <Loader2 className="w-16 h-16 text-blue-600" />
                      </motion.div>
                    )}
                    {status === 'success' && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", duration: 0.6 }}
                      >
                        <CheckCircle2 className="w-16 h-16 text-green-600" />
                      </motion.div>
                    )}
                    {status === 'error' && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", duration: 0.6 }}
                      >
                        <AlertCircle className="w-16 h-16 text-red-600" />
                      </motion.div>
                    )}
                  </div>

                  {/* Title */}
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
                    <p className="text-sm text-gray-600">{message}</p>
                  </div>

                  {/* Dual Progress Bars */}
                  {showDualProgress && status === 'loading' ? (
                    <div className="w-full space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-gray-600 font-medium">
                          <span>Progres Entitas</span>
                          <span className="font-bold">{entityProgress}%</span>
                        </div>
                        <Progress value={entityProgress} className="h-2 bg-blue-100" />
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-gray-600 font-medium">
                          <span>Progres Keseluruhan</span>
                          <span className="font-bold">{overallProgress}%</span>
                        </div>
                        <Progress value={overallProgress} className="h-3 bg-green-100" />
                        {total !== null && current !== null && (
                          <p className="text-xs text-gray-500 text-center font-medium">
                            {current} dari {total} entitas
                          </p>
                        )}
                      </div>
                    </div>
                  ) : progress !== null && status === 'loading' && (
                    <div className="w-full space-y-2">
                      <Progress value={progress} className="h-3" />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>{progress}%</span>
                        {total && current !== null && (
                          <span>{current} dari {total}</span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Count Indicator */}
                  {total && current !== null && status === 'loading' && (
                    <div className="text-sm font-semibold text-blue-600">
                      Memproses {current} dari {total} data
                    </div>
                  )}

                  {/* Error Message */}
                  {error && status === 'error' && (
                    <div className="w-full p-4 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-800">{error}</p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  {status === 'error' && (
                    <div className="flex gap-3 w-full">
                      {onResume && (
                        <Button 
                          onClick={onResume} 
                          variant="outline"
                          className="flex-1"
                        >
                          Lanjutkan Proses
                        </Button>
                      )}
                      {onRetry && (
                        <Button 
                          onClick={onRetry}
                          className="flex-1 bg-blue-600 hover:bg-blue-700"
                        >
                          Ulangi Proses
                        </Button>
                      )}
                    </div>
                  )}

                  {onCancel && status === 'loading' && (
                    <Button 
                      onClick={onCancel} 
                      variant="outline"
                      className="w-full"
                    >
                      Batalkan
                    </Button>
                  )}

                  {/* Loading Dots */}
                  {status === 'loading' && progress === null && (
                    <div className="flex gap-2">
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          className="w-3 h-3 bg-blue-600 rounded-full"
                          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                          transition={{ 
                            duration: 1, 
                            repeat: Infinity, 
                            delay: i * 0.2 
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}