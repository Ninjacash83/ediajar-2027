import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PageHeader from '@/components/ui/PageHeader';
import { ArrowRight } from 'lucide-react';

export default function UnitConverter() {
  const [lengthValue, setLengthValue] = useState('');
  const [lengthFrom, setLengthFrom] = useState('m');
  const [lengthTo, setLengthTo] = useState('cm');
  
  const [weightValue, setWeightValue] = useState('');
  const [weightFrom, setWeightFrom] = useState('kg');
  const [weightTo, setWeightTo] = useState('g');
  
  const [areaValue, setAreaValue] = useState('');
  const [areaFrom, setAreaFrom] = useState('m²');
  const [areaTo, setAreaTo] = useState('cm²');
  
  const [volumeValue, setVolumeValue] = useState('');
  const [volumeFrom, setVolumeFrom] = useState('l');
  const [volumeTo, setVolumeTo] = useState('ml');
  
  const [timeValue, setTimeValue] = useState('');
  const [timeFrom, setTimeFrom] = useState('h');
  const [timeTo, setTimeTo] = useState('min');

  const lengthUnits = {
    'km': 1000,
    'm': 1,
    'dm': 0.1,
    'cm': 0.01,
    'mm': 0.001,
    'mil': 1609.34,
    'yard': 0.9144,
    'kaki': 0.3048,
    'inci': 0.0254
  };

  const weightUnits = {
    'ton': 1000000,
    'kwintal': 100000,
    'kg': 1000,
    'hg': 100,
    'dag': 10,
    'g': 1,
    'dg': 0.1,
    'cg': 0.01,
    'mg': 0.001
  };

  const areaUnits = {
    'km²': 1000000,
    'ha': 10000,
    'm²': 1,
    'dm²': 0.01,
    'cm²': 0.0001,
    'mm²': 0.000001
  };

  const volumeUnits = {
    'm³': 1000,
    'l': 1,
    'dl': 0.1,
    'cl': 0.01,
    'ml': 0.001,
    'cm³': 0.001
  };

  const timeUnits = {
    'tahun': 31536000,
    'bulan': 2592000,
    'minggu': 604800,
    'hari': 86400,
    'h': 3600,
    'min': 60,
    's': 1
  };

  const convert = (value, fromUnit, toUnit, units) => {
    if (!value || isNaN(value)) return '';
    const inBase = parseFloat(value) * units[fromUnit];
    const result = inBase / units[toUnit];
    return result.toFixed(6).replace(/\.?0+$/, '');
  };

  const ConverterCard = ({ title, value, setValue, fromUnit, setFromUnit, toUnit, setToUnit, units, icon }) => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Dari</label>
              <Input
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Masukkan nilai"
                className="mb-2"
              />
              <Select value={fromUnit} onValueChange={setFromUnit}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(units).map(unit => (
                    <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Ke</label>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-2 h-10 flex items-center font-bold text-blue-700">
                {convert(value, fromUnit, toUnit, units)}
              </div>
              <Select value={toUnit} onValueChange={setToUnit}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(units).map(unit => (
                    <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-lg font-medium">
              {value || '0'} {fromUnit} <ArrowRight className="w-4 h-4" /> {convert(value, fromUnit, toUnit, units) || '0'} {toUnit}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div>
      <PageHeader
        title="🔄 Konversi Satuan"
        description="Konversi berbagai satuan ukuran"
      />

      <Tabs defaultValue="length" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="length">Panjang</TabsTrigger>
          <TabsTrigger value="weight">Berat</TabsTrigger>
          <TabsTrigger value="area">Luas</TabsTrigger>
          <TabsTrigger value="volume">Volume</TabsTrigger>
          <TabsTrigger value="time">Waktu</TabsTrigger>
        </TabsList>

        <TabsContent value="length" className="mt-6">
          <ConverterCard
            title="Konversi Panjang/Jarak"
            icon="📏"
            value={lengthValue}
            setValue={setLengthValue}
            fromUnit={lengthFrom}
            setFromUnit={setLengthFrom}
            toUnit={lengthTo}
            setToUnit={setLengthTo}
            units={lengthUnits}
          />
        </TabsContent>

        <TabsContent value="weight" className="mt-6">
          <ConverterCard
            title="Konversi Berat/Massa"
            icon="⚖️"
            value={weightValue}
            setValue={setWeightValue}
            fromUnit={weightFrom}
            setFromUnit={setWeightFrom}
            toUnit={weightTo}
            setToUnit={setWeightTo}
            units={weightUnits}
          />
        </TabsContent>

        <TabsContent value="area" className="mt-6">
          <ConverterCard
            title="Konversi Luas"
            icon="📐"
            value={areaValue}
            setValue={setAreaValue}
            fromUnit={areaFrom}
            setFromUnit={setAreaFrom}
            toUnit={areaTo}
            setToUnit={setAreaTo}
            units={areaUnits}
          />
        </TabsContent>

        <TabsContent value="volume" className="mt-6">
          <ConverterCard
            title="Konversi Volume"
            icon="🧪"
            value={volumeValue}
            setValue={setVolumeValue}
            fromUnit={volumeFrom}
            setFromUnit={setVolumeFrom}
            toUnit={volumeTo}
            setToUnit={setVolumeTo}
            units={volumeUnits}
          />
        </TabsContent>

        <TabsContent value="time" className="mt-6">
          <ConverterCard
            title="Konversi Waktu"
            icon="⏰"
            value={timeValue}
            setValue={setTimeValue}
            fromUnit={timeFrom}
            setFromUnit={setTimeFrom}
            toUnit={timeTo}
            setToUnit={setTimeTo}
            units={timeUnits}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}