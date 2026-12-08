import { useState, useCallback } from 'react';
import { toast } from 'sonner';

export default function useCRUDWithProgress() {
  const [loadingState, setLoadingState] = useState({
    isOpen: false,
    title: '',
    message: '',
    progress: null,
    total: null,
    current: null,
    status: 'loading',
    error: null
  });

  const [isProcessing, setIsProcessing] = useState(false);

  // Batch processing helper
  const processBatch = async (items, batchSize, processFunc, onProgress) => {
    const batches = [];
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }

    const results = [];
    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      const batchResults = await Promise.all(
        batch.map(item => processFunc(item).catch(e => ({ error: e, item })))
      );
      results.push(...batchResults);
      
      if (onProgress) {
        onProgress(results.length, items.length);
      }
    }

    return results;
  };

  // Create with progress
  const createWithProgress = useCallback(async (
    data,
    createFunc,
    options = {}
  ) => {
    const {
      title = 'Menambah Data',
      successMessage = 'Data berhasil ditambahkan',
      errorMessage = 'Gagal menambahkan data',
      onSuccess,
      onError
    } = options;

    setIsProcessing(true);
    setLoadingState({
      isOpen: true,
      title,
      message: 'Menyimpan data baru...',
      progress: null,
      status: 'loading',
      error: null
    });

    try {
      const result = await createFunc(data);
      
      setLoadingState(prev => ({
        ...prev,
        status: 'success',
        message: successMessage
      }));

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.success(successMessage);
        if (onSuccess) onSuccess(result);
      }, 1000);

      return result;
    } catch (error) {
      setLoadingState({
        isOpen: true,
        title: 'Error',
        message: errorMessage,
        status: 'error',
        error: error.message || 'Terjadi kesalahan',
        progress: null
      });

      if (onError) onError(error);
      
      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.error(errorMessage);
      }, 3000);

      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, []);

  // Update with progress
  const updateWithProgress = useCallback(async (
    id,
    data,
    updateFunc,
    options = {}
  ) => {
    const {
      title = 'Memperbarui Data',
      successMessage = 'Data berhasil diperbarui',
      errorMessage = 'Gagal memperbarui data',
      onSuccess,
      onError
    } = options;

    setIsProcessing(true);
    setLoadingState({
      isOpen: true,
      title,
      message: 'Menyimpan perubahan...',
      progress: null,
      status: 'loading',
      error: null
    });

    try {
      const result = await updateFunc(id, data);
      
      setLoadingState(prev => ({
        ...prev,
        status: 'success',
        message: successMessage
      }));

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.success(successMessage);
        if (onSuccess) onSuccess(result);
      }, 1000);

      return result;
    } catch (error) {
      setLoadingState({
        isOpen: true,
        title: 'Error',
        message: errorMessage,
        status: 'error',
        error: error.message || 'Terjadi kesalahan',
        progress: null
      });

      if (onError) onError(error);
      
      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.error(errorMessage);
      }, 3000);

      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, []);

  // Delete with progress
  const deleteWithProgress = useCallback(async (
    id,
    deleteFunc,
    options = {}
  ) => {
    const {
      title = 'Menghapus Data',
      successMessage = 'Data berhasil dihapus',
      errorMessage = 'Gagal menghapus data',
      onSuccess,
      onError
    } = options;

    setIsProcessing(true);
    setLoadingState({
      isOpen: true,
      title,
      message: 'Menghapus data...',
      progress: null,
      status: 'loading',
      error: null
    });

    try {
      const result = await deleteFunc(id);
      
      setLoadingState(prev => ({
        ...prev,
        status: 'success',
        message: successMessage
      }));

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.success(successMessage);
        if (onSuccess) onSuccess(result);
      }, 1000);

      return result;
    } catch (error) {
      setLoadingState({
        isOpen: true,
        title: 'Error',
        message: errorMessage,
        status: 'error',
        error: error.message || 'Terjadi kesalahan',
        progress: null
      });

      if (onError) onError(error);
      
      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.error(errorMessage);
      }, 3000);

      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, []);

  // Bulk delete with progress
  const bulkDeleteWithProgress = useCallback(async (
    ids,
    deleteFunc,
    options = {}
  ) => {
    const {
      title = 'Menghapus Data',
      successMessage = 'Semua data berhasil dihapus',
      errorMessage = 'Beberapa data gagal dihapus',
      batchSize = 10,
      onSuccess,
      onError
    } = options;

    setIsProcessing(true);
    setLoadingState({
      isOpen: true,
      title,
      message: 'Memulai proses penghapusan...',
      progress: 0,
      total: ids.length,
      current: 0,
      status: 'loading',
      error: null
    });

    try {
      const results = await processBatch(
        ids,
        batchSize,
        deleteFunc,
        (current, total) => {
          const progress = Math.round((current / total) * 100);
          setLoadingState(prev => ({
            ...prev,
            progress,
            current,
            message: `Menghapus ${current} dari ${total} data...`
          }));
        }
      );

      const errors = results.filter(r => r.error);
      
      if (errors.length === 0) {
        setLoadingState(prev => ({
          ...prev,
          status: 'success',
          message: successMessage
        }));

        setTimeout(() => {
          setLoadingState(prev => ({ ...prev, isOpen: false }));
          toast.success(successMessage);
          if (onSuccess) onSuccess(results);
        }, 1500);
      } else {
        throw new Error(`${errors.length} dari ${ids.length} data gagal dihapus`);
      }

      return results;
    } catch (error) {
      setLoadingState(prev => ({
        ...prev,
        status: 'error',
        error: error.message || errorMessage
      }));

      if (onError) onError(error);
      
      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.error(error.message || errorMessage);
      }, 3000);

      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, []);

  // Bulk create with progress
  const bulkCreateWithProgress = useCallback(async (
    dataArray,
    createFunc,
    options = {}
  ) => {
    const {
      title = 'Menambah Data',
      successMessage = 'Semua data berhasil ditambahkan',
      errorMessage = 'Beberapa data gagal ditambahkan',
      batchSize = 10,
      onSuccess,
      onError
    } = options;

    setIsProcessing(true);
    setLoadingState({
      isOpen: true,
      title,
      message: 'Memulai proses penambahan...',
      progress: 0,
      total: dataArray.length,
      current: 0,
      status: 'loading',
      error: null
    });

    try {
      const results = await processBatch(
        dataArray,
        batchSize,
        createFunc,
        (current, total) => {
          const progress = Math.round((current / total) * 100);
          setLoadingState(prev => ({
            ...prev,
            progress,
            current,
            message: `Menambahkan ${current} dari ${total} data...`
          }));
        }
      );

      const errors = results.filter(r => r.error);
      const successCount = results.length - errors.length;
      
      const finalMessage = errors.length > 0
        ? `${successCount} berhasil, ${errors.length} gagal`
        : successMessage;

      setLoadingState(prev => ({
        ...prev,
        status: 'success',
        message: finalMessage
      }));

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        if (errors.length > 0) {
          toast.warning(finalMessage);
        } else {
          toast.success(successMessage);
        }
        if (onSuccess) onSuccess(results);
      }, 1500);

      return results;
    } catch (error) {
      setLoadingState(prev => ({
        ...prev,
        status: 'error',
        error: error.message || errorMessage
      }));

      if (onError) onError(error);
      
      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.error(error.message || errorMessage);
      }, 3000);

      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const closeLoading = useCallback(() => {
    setLoadingState(prev => ({ ...prev, isOpen: false }));
  }, []);

  return {
    loadingState,
    isProcessing,
    createWithProgress,
    updateWithProgress,
    deleteWithProgress,
    bulkDeleteWithProgress,
    bulkCreateWithProgress,
    closeLoading
  };
}