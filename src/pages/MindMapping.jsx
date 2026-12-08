import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import PageHeader from '@/components/ui/PageHeader';
import { Plus, Trash2, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function MindMapping() {
  const [nodes, setNodes] = useState([
    { id: 1, text: 'Topik Utama', x: 50, y: 50, parent: null, color: '#3B82F6' }
  ]);
  const [showDialog, setShowDialog] = useState(false);
  const [newNodeText, setNewNodeText] = useState('');
  const [selectedParent, setSelectedParent] = useState(null);
  const [dragging, setDragging] = useState(null);

  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6'];

  const addNode = () => {
    if (!newNodeText.trim()) {
      toast.error('Teks tidak boleh kosong');
      return;
    }

    const parentNode = nodes.find(n => n.id === selectedParent);
    const newNode = {
      id: Date.now(),
      text: newNodeText,
      x: parentNode ? parentNode.x + 20 : 50,
      y: parentNode ? parentNode.y + 15 : 50,
      parent: selectedParent,
      color: colors[nodes.length % colors.length]
    };

    setNodes([...nodes, newNode]);
    setNewNodeText('');
    setShowDialog(false);
    toast.success('Node ditambahkan');
  };

  const deleteNode = (id) => {
    const childNodes = nodes.filter(n => n.parent === id);
    if (childNodes.length > 0) {
      toast.error('Hapus child nodes terlebih dahulu');
      return;
    }

    setNodes(nodes.filter(n => n.id !== id));
    toast.success('Node dihapus');
  };

  const startDrag = (e, id) => {
    e.preventDefault();
    setDragging(id);
  };

  const onDrag = (e) => {
    if (!dragging) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;

    setNodes(nodes.map(node =>
      node.id === dragging
        ? { ...node, x: Math.max(0, Math.min(95, x)), y: Math.max(0, Math.min(95, y)) }
        : node
    ));
  };

  const endDrag = () => {
    setDragging(null);
  };

  const exportImage = () => {
    toast.success('Export akan segera tersedia');
  };

  return (
    <div>
      <PageHeader
        title="🧠 Mind Mapping"
        description="Alat pembuat peta pikiran interaktif"
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Peta Pikiran</span>
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  setSelectedParent(null);
                  setShowDialog(true);
                }}
                size="sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Tambah Node
              </Button>
              <Button onClick={exportImage} variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className="relative w-full h-[600px] bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border-2 border-gray-200 overflow-hidden"
            onMouseMove={onDrag}
            onMouseUp={endDrag}
            onMouseLeave={endDrag}
            onTouchMove={onDrag}
            onTouchEnd={endDrag}
          >
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {nodes.map(node => {
                if (!node.parent) return null;
                const parent = nodes.find(n => n.id === node.parent);
                if (!parent) return null;

                return (
                  <line
                    key={`line-${node.id}`}
                    x1={`${parent.x}%`}
                    y1={`${parent.y}%`}
                    x2={`${node.x}%`}
                    y2={`${node.y}%`}
                    stroke={node.color}
                    strokeWidth="3"
                    opacity="0.5"
                  />
                );
              })}
            </svg>

            {nodes.map(node => (
              <div
                key={node.id}
                className="absolute cursor-move group"
                style={{
                  left: `${node.x}%`,
                  top: `${node.y}%`,
                  transform: 'translate(-50%, -50%)'
                }}
                onMouseDown={(e) => startDrag(e, node.id)}
                onTouchStart={(e) => startDrag(e, node.id)}
              >
                <div
                  className="px-4 py-2 rounded-lg shadow-lg border-2 font-medium text-white relative"
                  style={{ backgroundColor: node.color, borderColor: node.color }}
                >
                  {node.text}
                  <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                    <button
                      onClick={() => {
                        setSelectedParent(node.id);
                        setShowDialog(true);
                      }}
                      className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center hover:bg-green-600"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => deleteNode(node.id)}
                      className="w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 text-sm text-gray-600">
            <p>💡 Tips: Klik dan drag node untuk memindahkan. Hover pada node untuk menambah atau menghapus.</p>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Node Baru</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Teks Node</label>
              <Input
                value={newNodeText}
                onChange={(e) => setNewNodeText(e.target.value)}
                placeholder="Masukkan teks..."
                onKeyPress={(e) => e.key === 'Enter' && addNode()}
              />
            </div>
            {selectedParent && (
              <div className="bg-blue-50 p-3 rounded">
                <p className="text-sm text-gray-600">
                  Parent: <span className="font-medium">{nodes.find(n => n.id === selectedParent)?.text}</span>
                </p>
              </div>
            )}
            <Button onClick={addNode} className="w-full">
              Tambah
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}