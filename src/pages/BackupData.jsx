import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Download, Trash2, Shield, Lock, Database, AlertTriangle, CheckCircle, Upload } from 'lucide-react';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import { MASTER_ENTITIES, SECONDARY_MASTERS, UNIQUE_KEYS, FK_MAP, ENTITY_FK_OVERRIDES, entityList, SINGLE_RECORD_ENTITIES } from '@/lib/backupConstants';

// Gabungkan FK_MAP default dengan override per-entity, lalu remap semua FK pada record.
const remapFKs = (cleanData, entityName, oldIdMap) => {
  const fkMap = { ...FK_MAP, ...(ENTITY_FK_OVERRIDES[entityName] || {}) };
  for (const [field, targetEntity] of Object.entries(fkMap)) {
    if (cleanData[field] && oldIdMap[targetEntity]?.[cleanData[field]]) {
      cleanData[field] = oldIdMap[targetEntity][cleanData[field]];
    }
  }
};

export default function BackupData() {
  const [selectedEntity, setSelectedEntity] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [actionType, setActionType] = useState('');
  const [restoreFile, setRestoreFile] = useState(null);
  const [restoreAllFile, setRestoreAllFile] = useState(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [loadingState, setLoadingState] = useState({
    isOpen: false,
    title: '',
    message: '',
    progress: null,
    total: null,
    current: null,
    status: 'loading',
    error: null,
    entityProgress: null,
    overallProgress: null
  });
  
  const queryClient = useQueryClient();

  const backupEntity = async (entityName) => {
    setLoadingState({
      isOpen: true,
      title: 'Memproses Backup',
      message: 'Mengambil data dari database...',
      progress: null,
      status: 'loading',
      error: null
    });

    try {
      const data = await base44.entities[entityName].list();
      
      if (data.length === 0) {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.warning(`Tidak ada data ${entityList.find(e => e.name === entityName)?.label}`);
        return;
      }

      setLoadingState(prev => ({
        ...prev,
        message: `Mengekspor ${data.length} data ke Excel...`,
        progress: 50
      }));

      // Export to Excel
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, entityName);
      XLSX.writeFile(wb, `backup_${entityName}_${new Date().toISOString().split('T')[0]}.xlsx`);
      
      setLoadingState(prev => ({
        ...prev,
        status: 'success',
        message: `Backup ${entityList.find(e => e.name === entityName)?.label} berhasil!`,
        progress: 100
      }));

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.success(`Backup berhasil diunduh`);
      }, 1500);
    } catch (error) {
      setLoadingState({
        isOpen: true,
        title: 'Error',
        message: 'Gagal melakukan backup',
        status: 'error',
        error: error.message
      });

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.error('Gagal melakukan backup');
      }, 3000);
    }
  };

  const backupAllData = async () => {
    setLoadingState({
      isOpen: true,
      title: 'Backup Semua Data',
      message: 'Memulai backup...',
      progress: 0,
      total: entityList.length,
      current: 0,
      status: 'loading',
      error: null
    });

    try {
      const wb = XLSX.utils.book_new();
      let processedCount = 0;
      
      for (const entity of entityList) {
        try {
          setLoadingState(prev => ({
            ...prev,
            message: `Memproses ${entity.label}...`,
            current: processedCount,
            progress: Math.round((processedCount / entityList.length) * 100)
          }));

          const data = await base44.entities[entity.name].list();
          if (data.length > 0) {
            const ws = XLSX.utils.json_to_sheet(data);
            XLSX.utils.book_append_sheet(wb, ws, entity.name.substring(0, 30));
          }
          processedCount++;
        } catch (error) {
          console.error(`Failed to backup ${entity.name}:`, error);
          processedCount++;
        }
      }

      setLoadingState(prev => ({
        ...prev,
        message: 'Mengunduh file...',
        progress: 95
      }));
      
      XLSX.writeFile(wb, `backup_lengkap_${new Date().toISOString().split('T')[0]}.xlsx`);
      
      setLoadingState(prev => ({
        ...prev,
        status: 'success',
        message: 'Backup lengkap berhasil!',
        progress: 100
      }));

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.success('Backup lengkap berhasil diunduh');
      }, 1500);
    } catch (error) {
      setLoadingState({
        isOpen: true,
        title: 'Error',
        message: 'Gagal melakukan backup',
        status: 'error',
        error: error.message
      });

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.error('Gagal melakukan backup lengkap');
      }, 3000);
    }
  };

  const deleteAllData = async (entityName) => {
    setDeleteDialogOpen(false);
    
    try {
      const data = await base44.entities[entityName].list();
      const totalCount = data.length;
      
      if (totalCount === 0) {
        toast.info('Tidak ada data untuk dihapus');
        return;
      }

      setLoadingState({
        isOpen: true,
        title: 'Menghapus Data',
        message: `Menghapus ${totalCount} data dalam batch...`,
        progress: 10,
        total: totalCount,
        current: 0,
        status: 'loading',
        error: null,
        entityProgress: 10,
        overallProgress: 10
      });

      // Bulk delete using deleteMany — handles all records in minimal API calls
      let hasMore = true;
      while (hasMore) {
        const result = await base44.entities[entityName].deleteMany({});
        hasMore = result?.has_more === true;
        setLoadingState(prev => ({
          ...prev,
          progress: hasMore ? 60 : 90,
          entityProgress: hasMore ? 60 : 90,
          overallProgress: hasMore ? 60 : 90,
          message: hasMore ? `Masih menghapus batch data (${totalCount} total)...` : 'Menyelesaikan...'
        }));
      }
      
      await queryClient.invalidateQueries();
      
      setLoadingState(prev => ({
        ...prev,
        status: 'success',
        progress: 100,
        entityProgress: 100,
        overallProgress: 100,
        current: totalCount,
        message: `Semua data ${entityList.find(e => e.name === entityName)?.label} berhasil dihapus!`
      }));

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.success('Semua data berhasil dihapus');
        setSelectedEntity('');
      }, 1500);
    } catch (error) {
      setLoadingState({
        isOpen: true,
        title: 'Error',
        message: 'Gagal menghapus data',
        status: 'error',
        error: error.message
      });

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.error('Gagal menghapus data');
      }, 3000);
    }
  };

  const deleteAllEntities = async () => {
    setDeleteDialogOpen(false);
    
    setLoadingState({
      isOpen: true,
      title: 'Menghapus Semua Data',
      message: 'Memulai proses...',
      progress: 0,
      total: entityList.length,
      current: 0,
      status: 'loading',
      error: null,
      entityProgress: 0,
      overallProgress: 0
    });

    let processedEntities = 0;
    
    try {
      for (const entity of entityList) {
        try {
          setLoadingState(prev => ({
            ...prev,
            message: `Memproses ${entity.label}...`,
            current: processedEntities,
            overallProgress: Math.round((processedEntities / entityList.length) * 100)
          }));

          const data = await base44.entities[entity.name].list();
          
          if (data.length > 0) {
            // Bulk delete using deleteMany — one call replaces N individual deletes
            let hasMore = true;
            while (hasMore) {
              const result = await base44.entities[entity.name].deleteMany({});
              hasMore = result?.has_more === true;
            }
            setLoadingState(prev => ({
              ...prev,
              entityProgress: 100,
              message: `${entity.label}: ${data.length} dihapus`
            }));
          }
          
          processedEntities++;
        } catch (error) {
          console.error(`Failed to delete ${entity.name}:`, error);
          processedEntities++;
        }
      }
      
      await queryClient.invalidateQueries();
      
      setLoadingState(prev => ({
        ...prev,
        status: 'success',
        message: 'Semua data berhasil dihapus!',
        overallProgress: 100
      }));

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.success('Semua data berhasil dihapus');
      }, 1500);
    } catch (error) {
      setLoadingState({
        isOpen: true,
        title: 'Error',
        message: 'Gagal menghapus data',
        status: 'error',
        error: error.message
      });

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.error('Gagal menghapus data');
      }, 3000);
    }
  };

  const clearAllData = async (entityName) => {
    setDeleteDialogOpen(false);
    
    try {
      const data = await base44.entities[entityName].list();
      
      setLoadingState({
        isOpen: true,
        title: 'Mengosongkan Data',
        message: 'Memulai proses...',
        progress: 0,
        total: data.length,
        current: 0,
        status: 'loading',
        error: null
      });

      let clearedCount = 0;
      
      for (const item of data) {
        const updateData = { ...item };
        Object.keys(updateData).forEach(key => {
          if (!['id', 'created_date', 'updated_date', 'created_by'].includes(key)) {
            if (typeof updateData[key] === 'string') updateData[key] = '';
            else if (typeof updateData[key] === 'number') updateData[key] = 0;
            else if (typeof updateData[key] === 'boolean') updateData[key] = false;
          }
        });
        await base44.entities[entityName].update(item.id, updateData);
        clearedCount++;
        
        setLoadingState(prev => ({
          ...prev,
          current: clearedCount,
          progress: Math.round((clearedCount / data.length) * 100),
          message: `Mengosongkan ${clearedCount} dari ${data.length} data...`
        }));
      }
      
      await queryClient.invalidateQueries();
      
      setLoadingState(prev => ({
        ...prev,
        status: 'success',
        message: `Data ${entityList.find(e => e.name === entityName)?.label} berhasil dikosongkan!`
      }));

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.success('Data berhasil dikosongkan');
        setSelectedEntity('');
      }, 1500);
    } catch (error) {
      setLoadingState({
        isOpen: true,
        title: 'Error',
        message: 'Gagal mengosongkan data',
        status: 'error',
        error: error.message
      });

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.error('Gagal mengosongkan data');
      }, 3000);
    }
  };

  const handleDeleteAction = () => {
    if (actionType === 'delete') {
      deleteAllData(selectedEntity);
    } else if (actionType === 'clear') {
      clearAllData(selectedEntity);
    } else if (actionType === 'deleteAll') {
      deleteAllEntities();
    }
  };

  const handleRestoreData = async () => {
    if (!restoreFile || !selectedEntity) {
      toast.error('Pilih file dan entity terlebih dahulu');
      return;
    }

    const isMaster = MASTER_ENTITIES.includes(selectedEntity);
    const isRelational = !isMaster;
    if (isRelational) {
      toast.info('Untuk data relasi, gunakan "Restore Semua Data" agar relasi antar entitas tetap terhubung.');
    }

    setIsRestoring(true);
    
    try {
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          setLoadingState({
            isOpen: true,
            title: 'Restore Data',
            message: 'Membaca file...',
            progress: 0,
            status: 'loading',
            error: null
          });

          // Pre-load existing records for duplicate detection (master entities only)
          // Composite key: ALL keys must match for a duplicate (AND logic)
          const keys = UNIQUE_KEYS[selectedEntity];
          const existingKeys = new Set();
          if (isMaster && keys) {
            try {
              const existing = await base44.entities[selectedEntity].list();
              for (const rec of existing) {
                const compositeKey = keys.map(k => `${k}:${String(rec[k] || '').toLowerCase().trim()}`).join('||');
                existingKeys.add(compositeKey);
              }
            } catch { /* entity may not exist yet */ }
          }

          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);
          
          if (jsonData.length === 0) {
            setLoadingState(prev => ({ ...prev, isOpen: false }));
            toast.error('File tidak mengandung data');
            setIsRestoring(false);
            return;
          }

          setLoadingState(prev => ({
            ...prev,
            message: 'Memulai proses restore...',
            total: jsonData.length,
            current: 0,
            progress: 0
          }));
          
          let successCount = 0;
          let errorCount = 0;
          let duplicateCount = 0;
          const BATCH_SIZE = 100;

          // Separate duplicates from new records
          const toCreate = [];
          for (const item of jsonData) {
            const { id, created_date, updated_date, created_by, ...cleanData } = item;

            let isDuplicate = false;
            if (isMaster && keys) {
              const compositeKey = keys.map(k => `${k}:${String(cleanData[k] || '').toLowerCase().trim()}`).join('||');
              if (existingKeys.has(compositeKey)) {
                isDuplicate = true;
              }
            }

            if (!isDuplicate) {
              toCreate.push(cleanData);
              if (isMaster && keys) {
                const compositeKey = keys.map(k => `${k}:${String(cleanData[k] || '').toLowerCase().trim()}`).join('||');
                existingKeys.add(compositeKey);
              }
            } else {
              duplicateCount++;
            }
          }

          // Bulk create in batches
          let processedCount = duplicateCount;
          for (let i = 0; i < toCreate.length; i += BATCH_SIZE) {
            const batch = toCreate.slice(i, i + BATCH_SIZE);
            try {
              await base44.entities[selectedEntity].bulkCreate(batch);
              successCount += batch.length;
            } catch (error) {
              console.error('Error importing batch:', error);
              errorCount += batch.length;
            }
            processedCount = duplicateCount + Math.min(i + BATCH_SIZE, toCreate.length);
            setLoadingState(prev => ({
              ...prev,
              current: processedCount,
              progress: Math.round(processedCount / jsonData.length * 100),
              message: `Memproses ${processedCount} dari ${jsonData.length} data...`
            }));
          }
          
          await queryClient.invalidateQueries();
          
          const msg = `Restore: ${successCount} baru${duplicateCount > 0 ? `, ${duplicateCount} dilewati (sudah ada)` : ''}${errorCount > 0 ? `, ${errorCount} gagal` : ''}`;
          setLoadingState(prev => ({
            ...prev,
            status: 'success',
            message: msg
          }));

          setTimeout(() => {
            setLoadingState(prev => ({ ...prev, isOpen: false }));
            toast.success(msg);
            setRestoreFile(null);
            setSelectedEntity('');
          }, 2000);
        } catch (error) {
          setLoadingState({
            isOpen: true,
            title: 'Error',
            message: 'Gagal membaca file',
            status: 'error',
            error: error.message
          });

          setTimeout(() => {
            setLoadingState(prev => ({ ...prev, isOpen: false }));
            toast.error('Gagal membaca file');
          }, 3000);
        } finally {
          setIsRestoring(false);
        }
      };
      
      reader.readAsArrayBuffer(restoreFile);
    } catch (error) {
      setLoadingState({
        isOpen: true,
        title: 'Error',
        message: 'Gagal melakukan restore',
        status: 'error',
        error: error.message
      });

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.error('Gagal melakukan restore');
      }, 3000);
      
      setIsRestoring(false);
    }
  };

  const handleRestoreAllData = async () => {
    if (!restoreAllFile) {
      toast.error('Pilih file backup lengkap terlebih dahulu');
      return;
    }

    setIsRestoring(true);
    
    try {
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          setLoadingState({
            isOpen: true,
            title: 'Restore Semua Data',
            message: 'Membaca file backup...',
            progress: 0,
            status: 'loading',
            error: null,
            entityProgress: 0,
            overallProgress: 0
          });

          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          
          // === Build old-ID → new-ID mapping for all tracked entities ===
          const allTracked = [...MASTER_ENTITIES, ...SECONDARY_MASTERS];
          const oldIdMap = {};
          allTracked.forEach(e => { oldIdMap[e] = {}; });

          // === Pre-load existing records for duplicate detection (all tracked entities) ===
          // Composite key: ALL keys must match for a duplicate (AND logic)
          // Also store existing record IDs for duplicate ID remapping (avoids per-duplicate filter calls)
          const existingKeys = {};
          const existingIdByKey = {};
          for (const entityName of allTracked) {
            const keys = UNIQUE_KEYS[entityName];
            if (!keys) continue;
            existingKeys[entityName] = new Set();
            existingIdByKey[entityName] = new Map();
            try {
              const existing = await base44.entities[entityName].list();
              for (const rec of existing) {
                const compositeKey = keys.map(k => `${k}:${String(rec[k] || '').toLowerCase().trim()}`).join('||');
                existingKeys[entityName].add(compositeKey);
                existingIdByKey[entityName].set(compositeKey, rec.id);
              }
            } catch { /* entity may not exist yet */ }
          }

          const totalSheets = workbook.SheetNames.length;
          let totalSuccess = 0;
          let totalErrors = 0;
          let totalDuplicates = 0;
          let lastErrorMessage = '';

          // === Three-pass restore: Masters → Secondary → Rest ===
          // Sort sheets within each pass by dependency order (FK targets first)
          const sortByDepOrder = (sheets, masterList) => {
            const idx = {};
            masterList.forEach((n, i) => { idx[n] = i; });
            return sheets.sort((a, b) => (idx[a] ?? 999) - (idx[b] ?? 999));
          };
          const pass1Sheets = sortByDepOrder(
            workbook.SheetNames.filter(s => MASTER_ENTITIES.includes(s)),
            MASTER_ENTITIES
          );
          const pass2Sheets = sortByDepOrder(
            workbook.SheetNames.filter(s => SECONDARY_MASTERS.includes(s)),
            SECONDARY_MASTERS
          );
          const pass3Sheets = sortByDepOrder(
            workbook.SheetNames.filter(s => !MASTER_ENTITIES.includes(s) && !SECONDARY_MASTERS.includes(s)),
            entityList.map(e => e.name)
          );
          const orderedSheets = [...pass1Sheets, ...pass2Sheets, ...pass3Sheets];

          for (let sheetIdx = 0; sheetIdx < orderedSheets.length; sheetIdx++) {
            const sheetName = orderedSheets[sheetIdx];
            const entityName = sheetName;
            // Match entity: exact first, then prefix (for names truncated to 30 chars by Excel)
            let entity = entityList.find(e => e.name === entityName);
            if (!entity && entityName.length >= 28) {
              entity = entityList.find(e => e.name.startsWith(entityName));
            }
            if (!entity) continue;
            const realEntityName = entity.name;
            const isMaster = MASTER_ENTITIES.includes(realEntityName);
            const isSecondary = SECONDARY_MASTERS.includes(realEntityName);
            const isTracked = isMaster || isSecondary;
            const passLabel = isMaster ? '[Pass 1] ' : isSecondary ? '[Pass 2] ' : '[Pass 3] ';

            setLoadingState(prev => ({
              ...prev,
              message: `${passLabel}Memproses ${entity.label}...`,
              overallProgress: Math.round((sheetIdx / orderedSheets.length) * 100)
            }));

            const worksheet = workbook.Sheets[sheetName];
            if (!worksheet) continue;
            const jsonData = XLSX.utils.sheet_to_json(worksheet);
            
            if (jsonData.length > 0) {
              const BATCH_SIZE = 100;

              if (isTracked) {
                // === Tracked entity: duplicate detection + ID remapping, then bulk create ===
                const keys = UNIQUE_KEYS[realEntityName];
                const toCreate = [];
                const keyToOldId = {};

                for (const item of jsonData) {
                  try {
                    const oldId = item.id;
                    const { id, created_date, updated_date, created_by, ...cleanData } = item;

                    // Remap FKs (with entity-specific overrides)
                    remapFKs(cleanData, realEntityName, oldIdMap);

                    // Check duplicate
                    let isDuplicate = false;
                    let compositeKey = null;
                    if (keys && existingKeys[realEntityName]) {
                      compositeKey = keys.map(k => `${k}:${String(cleanData[k] || '').toLowerCase().trim()}`).join('||');
                      if (existingKeys[realEntityName].has(compositeKey)) {
                        isDuplicate = true;
                      }
                    }

                    if (isDuplicate) {
                      totalDuplicates++;
                      // Map old ID → existing ID from pre-loaded map (no API call)
                      if (oldId && compositeKey && existingIdByKey[realEntityName]) {
                        const existingId = existingIdByKey[realEntityName].get(compositeKey);
                        if (existingId) oldIdMap[realEntityName][oldId] = existingId;
                      }
                    } else {
                      toCreate.push(cleanData);
                      if (oldId && compositeKey) keyToOldId[compositeKey] = oldId;
                    }
                  } catch (error) {
                    totalErrors++;
                  }
                }

                // Bulk create in batches (with per-record fallback if a batch fails)
                for (let i = 0; i < toCreate.length; i += BATCH_SIZE) {
                  const batch = toCreate.slice(i, i + BATCH_SIZE);
                  try {
                    const created = await base44.entities[realEntityName].bulkCreate(batch);
                    if (Array.isArray(created)) {
                      for (const rec of created) {
                        if (keys && existingKeys[realEntityName]) {
                          const ck = keys.map(k => `${k}:${String(rec[k] || '').toLowerCase().trim()}`).join('||');
                          existingKeys[realEntityName].add(ck);
                          const oldId = keyToOldId[ck];
                          if (oldId) oldIdMap[realEntityName][oldId] = rec.id;
                        }
                      }
                      totalSuccess += created.length;
                    } else {
                      totalSuccess += batch.length;
                    }
                  } catch (batchError) {
                    console.error(`[Restore] Bulk create failed for ${realEntityName}, retrying per-record:`, batchError);
                    lastErrorMessage = batchError?.message || String(batchError);
                    for (const singleItem of batch) {
                      try {
                        const rec = await base44.entities[realEntityName].create(singleItem);
                        if (rec && keys && existingKeys[realEntityName]) {
                          const ck = keys.map(k => `${k}:${String(rec[k] || '').toLowerCase().trim()}`).join('||');
                          existingKeys[realEntityName].add(ck);
                          const oldId = keyToOldId[ck];
                          if (oldId) oldIdMap[realEntityName][oldId] = rec.id;
                        }
                        totalSuccess++;
                      } catch (singleError) {
                        console.error(`[Restore] Single create failed for ${realEntityName}:`, singleError);
                        lastErrorMessage = singleError?.message || String(singleError);
                        totalErrors++;
                      }
                    }
                  }
                  const entityProg = Math.round(Math.min(i + BATCH_SIZE, toCreate.length) / Math.max(jsonData.length, 1) * 100);
                  setLoadingState(prev => ({
                    ...prev,
                    entityProgress: entityProg,
                    message: `${entity.label}: ${Math.min(i + BATCH_SIZE, toCreate.length)}/${jsonData.length}`
                  }));
                }

              } else if (SINGLE_RECORD_ENTITIES.includes(realEntityName)) {
                // Single-record settings entity — update or create (1 record, no batching needed)
                for (const item of jsonData) {
                  try {
                    const { id, created_date, updated_date, created_by, ...cleanData } = item;
                    remapFKs(cleanData, realEntityName, oldIdMap);
                    const existing = await base44.entities[realEntityName].list();
                    if (Array.isArray(existing) && existing.length > 0) {
                      await base44.entities[realEntityName].update(existing[0].id, cleanData);
                    } else {
                      await base44.entities[realEntityName].create(cleanData);
                    }
                    totalSuccess++;
                  } catch (error) {
                    console.error(`[Restore] Failed single-record ${realEntityName}:`, error);
                    lastErrorMessage = error?.message || String(error);
                    totalErrors++;
                  }
                }

              } else {
                // === Pass 3 entity: bulk create with FK remapping (no ID tracking needed) ===
                const toCreate = [];
                for (const item of jsonData) {
                  try {
                    const { id, created_date, updated_date, created_by, ...cleanData } = item;
                    remapFKs(cleanData, realEntityName, oldIdMap);
                    toCreate.push(cleanData);
                  } catch (error) {
                    totalErrors++;
                  }
                }

                for (let i = 0; i < toCreate.length; i += BATCH_SIZE) {
                  const batch = toCreate.slice(i, i + BATCH_SIZE);
                  try {
                    await base44.entities[realEntityName].bulkCreate(batch);
                    totalSuccess += batch.length;
                  } catch (batchError) {
                    console.error(`[Restore] Bulk create failed for ${realEntityName}, retrying per-record:`, batchError);
                    lastErrorMessage = batchError?.message || String(batchError);
                    for (const singleItem of batch) {
                      try {
                        await base44.entities[realEntityName].create(singleItem);
                        totalSuccess++;
                      } catch (singleError) {
                        console.error(`[Restore] Single create failed for ${realEntityName}:`, singleError);
                        lastErrorMessage = singleError?.message || String(singleError);
                        totalErrors++;
                      }
                    }
                  }
                  const entityProg = Math.round(Math.min(i + BATCH_SIZE, toCreate.length) / Math.max(jsonData.length, 1) * 100);
                  setLoadingState(prev => ({
                    ...prev,
                    entityProgress: entityProg,
                    message: `${entity.label}: ${Math.min(i + BATCH_SIZE, toCreate.length)}/${jsonData.length}`
                  }));
                }
              }
            }
          }
          
          await queryClient.invalidateQueries();
          
          const allFailed = totalSuccess === 0 && totalDuplicates === 0 && totalErrors > 0;
          const summaryMsg = `Restore: ${totalSuccess} baru${totalDuplicates > 0 ? `, ${totalDuplicates} dilewati (sudah ada)` : ''}${totalErrors > 0 ? `, ${totalErrors} gagal` : ''}`;

          setLoadingState(prev => ({
            ...prev,
            status: allFailed ? 'error' : 'success',
            message: allFailed ? `Restore gagal (${totalErrors} data gagal)` : `${summaryMsg}!`,
            error: allFailed ? (lastErrorMessage || 'Semua data gagal disimpan ke backend') : null,
            overallProgress: 100,
            entityProgress: 100
          }));

          setTimeout(() => {
            setLoadingState(prev => ({ ...prev, isOpen: false }));
            if (allFailed) {
              toast.error(`${summaryMsg}${lastErrorMessage ? ` (${lastErrorMessage})` : ''}`);
            } else if (totalErrors > 0) {
              toast.warning(summaryMsg);
            } else {
              toast.success(summaryMsg);
            }
            setRestoreAllFile(null);
          }, allFailed ? 3500 : 2000);
        } catch (error) {
          setLoadingState({
            isOpen: true,
            title: 'Error',
            message: 'Gagal membaca file backup',
            status: 'error',
            error: error.message
          });

          setTimeout(() => {
            setLoadingState(prev => ({ ...prev, isOpen: false }));
            toast.error('Gagal membaca file backup');
          }, 3000);
        } finally {
          setIsRestoring(false);
        }
      };
      
      reader.readAsArrayBuffer(restoreAllFile);
    } catch (error) {
      setLoadingState({
        isOpen: true,
        title: 'Error',
        message: 'Gagal melakukan restore',
        status: 'error',
        error: error.message
      });

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.error('Gagal melakukan restore');
      }, 3000);
      
      setIsRestoring(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader 
          title="Backup & Hapus Data" 
          description="Kelola backup dan penghapusan data sistem"
        />

        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-red-800">
              <p className="font-semibold">Perhatian!</p>
              <p className="mt-1">Operasi penghapusan data bersifat permanen dan tidak dapat dibatalkan. Pastikan untuk melakukan backup terlebih dahulu sebelum menghapus data.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Backup Section */}
          <Card className="shadow-md border-0">
            <CardHeader className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
              <CardTitle className="flex items-center gap-2">
                <Download className="w-5 h-5" />
                Backup Data
              </CardTitle>
              <CardDescription className="text-blue-50">
                Unduh data sebagai file Excel
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <Label>Pilih Data untuk Backup</Label>
                <Select value={selectedEntity} onValueChange={setSelectedEntity}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Pilih data..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-80">
                    {entityList.map((entity) => (
                      <SelectItem key={entity.name} value={entity.name}>
                        {entity.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={() => backupEntity(selectedEntity)} 
                disabled={!selectedEntity}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                <Download className="w-4 h-4 mr-2" />
                Backup Data Terpilih
              </Button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-500">Atau</span>
                </div>
              </div>
              <Button 
                onClick={backupAllData}
                variant="outline"
                className="w-full border-blue-600 text-blue-600 hover:bg-blue-50"
              >
                <Database className="w-4 h-4 mr-2" />
                Backup Semua Data
              </Button>
            </CardContent>
          </Card>

          {/* Restore Section */}
          <Card className="shadow-md border-0">
            <CardHeader className="bg-gradient-to-r from-green-500 to-emerald-600 text-white">
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Restore Data
              </CardTitle>
              <CardDescription className="text-green-50">
                Pulihkan data dari file Excel backup
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <Label>Pilih Entity Tujuan</Label>
                <Select value={selectedEntity} onValueChange={setSelectedEntity}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Pilih entity..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-80">
                    {entityList.map((entity) => (
                      <SelectItem key={entity.name} value={entity.name}>
                        {entity.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Upload File Excel</Label>
                <Input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={(e) => setRestoreFile(e.target.files[0])}
                  className="mt-2"
                />
                {restoreFile && (
                  <p className="text-xs text-gray-600 mt-1">File: {restoreFile.name}</p>
                )}
              </div>
              <Button 
                onClick={handleRestoreData}
                disabled={!selectedEntity || !restoreFile || isRestoring}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                <Upload className="w-4 h-4 mr-2" />
                {isRestoring ? 'Memproses...' : 'Restore Data'}
              </Button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-green-300" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-green-600 font-semibold">Restore Lengkap</span>
                </div>
              </div>
              <div>
                <Label>Upload Backup Lengkap</Label>
                <Input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={(e) => setRestoreAllFile(e.target.files[0])}
                  className="mt-2"
                />
                {restoreAllFile && (
                  <p className="text-xs text-gray-600 mt-1">File: {restoreAllFile.name}</p>
                )}
              </div>
              <Button 
                onClick={handleRestoreAllData}
                disabled={!restoreAllFile || isRestoring}
                variant="outline"
                className="w-full border-green-600 text-green-600 hover:bg-green-50"
              >
                <Database className="w-4 h-4 mr-2" />
                {isRestoring ? 'Memproses...' : 'Restore Semua Data'}
              </Button>
            </CardContent>
          </Card>

          {/* Delete Section */}
          <Card className="shadow-md border-0">
            <CardHeader className="bg-gradient-to-r from-red-500 to-rose-600 text-white">
              <CardTitle className="flex items-center gap-2">
                <Trash2 className="w-5 h-5" />
                Hapus Data
              </CardTitle>
              <CardDescription className="text-red-50">
                Hapus atau kosongkan data (permanen)
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <Label>Pilih Data untuk Dihapus</Label>
                <Select 
                  value={selectedEntity} 
                  onValueChange={setSelectedEntity}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Pilih data..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-80">
                    {entityList.map((entity) => (
                      <SelectItem key={entity.name} value={entity.name}>
                        {entity.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={() => {
                  setActionType('delete');
                  setDeleteDialogOpen(true);
                }}
                disabled={!selectedEntity}
                variant="destructive"
                className="w-full"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Hapus Semua Data
              </Button>
              <Button 
                onClick={() => {
                  setActionType('clear');
                  setDeleteDialogOpen(true);
                }}
                disabled={!selectedEntity}
                variant="outline"
                className="w-full border-orange-600 text-orange-600 hover:bg-orange-50"
              >
                <AlertTriangle className="w-4 h-4 mr-2" />
                Kosongkan Data (Keep Records)
              </Button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-red-300" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-red-500 font-semibold">Danger Zone</span>
                </div>
              </div>
              <Button 
                onClick={() => {
                  setActionType('deleteAll');
                  setDeleteDialogOpen(true);
                }}
                variant="destructive"
                className="w-full bg-red-700 hover:bg-red-800"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                HAPUS SEMUA DATA
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Download className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Backup Data</h4>
                  <p className="text-sm text-gray-600 mt-1">Mengunduh data dalam format Excel untuk arsip atau pemulihan</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Upload className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Restore Data</h4>
                  <p className="text-sm text-gray-600 mt-1">Memulihkan data dari file Excel backup dengan pemetaan ID otomatis agar relasi tetap tersambung</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <Trash2 className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Hapus Data</h4>
                  <p className="text-sm text-gray-600 mt-1">Menghapus semua record secara permanen dari database</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Kosongkan Data</h4>
                  <p className="text-sm text-gray-600 mt-1">Mengosongkan isi data tapi tetap menjaga struktur record</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              {actionType === 'deleteAll' ? 'HAPUS SEMUA DATA APLIKASI?' : 
               actionType === 'delete' ? 'Hapus Semua Data?' : 'Kosongkan Semua Data?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {actionType === 'deleteAll' ? (
                <>
                  <span className="text-red-700 font-bold text-lg">⚠️ PERINGATAN KERAS! ⚠️</span>
                  <br /><br />
                  Anda akan menghapus <span className="font-bold text-red-700 text-lg">SEMUA DATA</span> dari{' '}
                  <span className="font-bold text-red-700 text-lg">SEMUA ENTITAS</span> dalam aplikasi ini!
                  <br /><br />
                  Ini mencakup: Siswa, Guru, Kelas, Nilai, Pembayaran, dan <span className="font-bold">SEMUA data lainnya</span>.
                  <br /><br />
                  <span className="text-red-700 font-bold text-base bg-red-100 px-2 py-1 rounded">
                    TINDAKAN INI TIDAK DAPAT DIBATALKAN DAN AKAN MENGHAPUS SELURUH DATABASE!
                  </span>
                  <br /><br />
                  <span className="text-red-600 font-semibold">
                    Pastikan Anda sudah melakukan backup lengkap sebelum melanjutkan.
                  </span>
                </>
              ) : actionType === 'delete' ? (
                <>
                  Anda akan menghapus <span className="font-bold text-red-600">SEMUA</span> data dari{' '}
                  <span className="font-bold">{entityList.find(e => e.name === selectedEntity)?.label}</span>.
                  <br /><br />
                  <span className="text-red-600 font-semibold">Tindakan ini TIDAK DAPAT dibatalkan!</span>
                  <br />
                  Pastikan Anda sudah melakukan backup sebelum melanjutkan.
                </>
              ) : (
                <>
                  Anda akan mengosongkan <span className="font-bold text-orange-600">SEMUA</span> isi data dari{' '}
                  <span className="font-bold">{entityList.find(e => e.name === selectedEntity)?.label}</span>.
                  <br /><br />
                  Record akan tetap ada tetapi semua field akan dikosongkan (kecuali ID dan tanggal).
                  <br />
                  <span className="text-orange-600 font-semibold">Tindakan ini TIDAK DAPAT dibatalkan!</span>
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAction}
              className={actionType === 'deleteAll' ? 'bg-red-700 hover:bg-red-800' : 
                         actionType === 'delete' ? 'bg-red-600 hover:bg-red-700' : 'bg-orange-600 hover:bg-orange-700'}
            >
              {actionType === 'deleteAll' ? 'Ya, HAPUS SEMUA DATA APLIKASI' :
               actionType === 'delete' ? 'Ya, Hapus Semua' : 'Ya, Kosongkan Semua'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <LoadingOverlay {...loadingState} />
    </div>
  );
}