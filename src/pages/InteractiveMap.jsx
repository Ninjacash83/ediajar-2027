import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import PageHeader from '@/components/ui/PageHeader';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function LocationMarker({ onAddMarker }) {
  useMapEvents({
    click(e) {
      onAddMarker(e.latlng);
    },
  });
  return null;
}

export default function InteractiveMap() {
  const [center, setCenter] = useState([-6.2088, 106.8456]); // Jakarta
  const [markers, setMarkers] = useState([
    { id: 1, position: [-6.2088, 106.8456], label: 'Jakarta', description: 'Ibu kota Indonesia' }
  ]);
  const [showDialog, setShowDialog] = useState(false);
  const [newMarker, setNewMarker] = useState(null);
  const [markerLabel, setMarkerLabel] = useState('');
  const [markerDescription, setMarkerDescription] = useState('');

  const handleAddMarker = (latlng) => {
    setNewMarker(latlng);
    setMarkerLabel('');
    setMarkerDescription('');
    setShowDialog(true);
  };

  const saveMarker = () => {
    if (!markerLabel.trim()) {
      toast.error('Label tidak boleh kosong');
      return;
    }

    const marker = {
      id: Date.now(),
      position: [newMarker.lat, newMarker.lng],
      label: markerLabel,
      description: markerDescription
    };

    setMarkers([...markers, marker]);
    setShowDialog(false);
    toast.success('Marker ditambahkan');
  };

  const deleteMarker = (id) => {
    setMarkers(markers.filter(m => m.id !== id));
    toast.success('Marker dihapus');
  };

  const goToLocation = (position) => {
    setCenter(position);
  };

  return (
    <div>
      <PageHeader
        title="🗺️ Peta Interaktif"
        description="Peta dunia interaktif untuk pembelajaran geografi"
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 relative z-0">
          <Card>
            <CardHeader>
              <CardTitle>Peta</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg overflow-hidden border-2 border-gray-200">
                <MapContainer
                  center={center}
                  zoom={5}
                  style={{ height: '600px', width: '100%' }}
                  key={center.join(',')}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <LocationMarker onAddMarker={handleAddMarker} />
                  {markers.map(marker => (
                    <Marker key={marker.id} position={marker.position}>
                      <Popup>
                        <div className="min-w-[200px]">
                          <h3 className="font-bold text-lg mb-1">{marker.label}</h3>
                          {marker.description && (
                            <p className="text-sm text-gray-600 mb-2">{marker.description}</p>
                          )}
                          <Button
                            onClick={() => deleteMarker(marker.id)}
                            variant="destructive"
                            size="sm"
                            className="w-full"
                          >
                            <Trash2 className="w-3 h-3 mr-2" />
                            Hapus
                          </Button>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                💡 Klik pada peta untuk menambahkan marker baru
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="relative z-10">
          <Card>
            <CardHeader>
              <CardTitle>Daftar Lokasi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[560px] overflow-y-auto">
                {markers.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-8">
                    Belum ada marker
                  </p>
                ) : (
                  markers.map(marker => (
                    <div
                      key={marker.id}
                      className="bg-gray-50 rounded-lg p-3 border hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => goToLocation(marker.position)}
                    >
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-red-600 flex-shrink-0 mt-1" />
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm">{marker.label}</h4>
                          {marker.description && (
                            <p className="text-xs text-gray-600 mt-1">{marker.description}</p>
                          )}
                          <p className="text-xs text-gray-400 mt-1">
                            {marker.position[0].toFixed(4)}, {marker.position[1].toFixed(4)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="z-[9999]">
          <DialogHeader>
            <DialogTitle>Tambah Marker</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Label Lokasi</label>
              <Input
                value={markerLabel}
                onChange={(e) => setMarkerLabel(e.target.value)}
                placeholder="Nama lokasi..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Deskripsi</label>
              <Input
                value={markerDescription}
                onChange={(e) => setMarkerDescription(e.target.value)}
                placeholder="Deskripsi lokasi..."
              />
            </div>
            {newMarker && (
              <div className="bg-gray-50 p-3 rounded">
                <p className="text-xs text-gray-600">
                  Koordinat: {newMarker.lat.toFixed(4)}, {newMarker.lng.toFixed(4)}
                </p>
              </div>
            )}
            <Button onClick={saveMarker} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Tambah Marker
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}