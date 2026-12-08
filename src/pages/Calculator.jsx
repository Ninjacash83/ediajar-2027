import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PageHeader from '@/components/ui/PageHeader';
import { Delete } from 'lucide-react';

export default function Calculator() {
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState(null);
  const [operation, setOperation] = useState(null);
  const [newNumber, setNewNumber] = useState(true);

  const handleNumber = (num) => {
    if (newNumber) {
      setDisplay(num);
      setNewNumber(false);
    } else {
      setDisplay(display === '0' ? num : display + num);
    }
  };

  const handleOperation = (op) => {
    const current = parseFloat(display);
    if (previousValue === null) {
      setPreviousValue(current);
    } else if (operation) {
      const result = calculate(previousValue, current, operation);
      setDisplay(String(result));
      setPreviousValue(result);
    }
    setOperation(op);
    setNewNumber(true);
  };

  const calculate = (a, b, op) => {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '×': return a * b;
      case '÷': return a / b;
      case '^': return Math.pow(a, b);
      default: return b;
    }
  };

  const handleEquals = () => {
    if (operation && previousValue !== null) {
      const current = parseFloat(display);
      const result = calculate(previousValue, current, operation);
      setDisplay(String(result));
      setPreviousValue(null);
      setOperation(null);
      setNewNumber(true);
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setPreviousValue(null);
    setOperation(null);
    setNewNumber(true);
  };

  const handleScientific = (func) => {
    const current = parseFloat(display);
    let result;
    switch (func) {
      case 'sin': result = Math.sin((current * Math.PI) / 180); break;
      case 'cos': result = Math.cos((current * Math.PI) / 180); break;
      case 'tan': result = Math.tan((current * Math.PI) / 180); break;
      case 'log': result = Math.log10(current); break;
      case 'ln': result = Math.log(current); break;
      case 'sqrt': result = Math.sqrt(current); break;
      case 'x²': result = current * current; break;
      case '1/x': result = 1 / current; break;
      default: result = current;
    }
    setDisplay(String(result));
    setNewNumber(true);
  };

  const ButtonCalc = ({ children, onClick, className = '', variant = 'outline' }) => (
    <Button onClick={onClick} variant={variant} className={`text-lg h-14 ${className}`}>
      {children}
    </Button>
  );

  return (
    <div>
      <PageHeader
        title="🔢 Kalkulator"
        description="Kalkulator sederhana dan ilmiah"
      />

      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Kalkulator</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-100 rounded-lg p-4 mb-4 text-right">
              <div className="text-3xl font-bold text-gray-800 break-all">{display}</div>
              {operation && (
                <div className="text-sm text-gray-500 mt-1">
                  {previousValue} {operation}
                </div>
              )}
            </div>

            <Tabs defaultValue="simple" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="simple">Sederhana</TabsTrigger>
                <TabsTrigger value="scientific">Ilmiah</TabsTrigger>
              </TabsList>

              <TabsContent value="simple" className="space-y-2">
                <div className="grid grid-cols-4 gap-2">
                  <ButtonCalc onClick={handleClear} className="col-span-3 bg-red-100 hover:bg-red-200">
                    Clear
                  </ButtonCalc>
                  <ButtonCalc onClick={() => setDisplay(display.slice(0, -1) || '0')}>
                    <Delete className="w-5 h-5" />
                  </ButtonCalc>
                  
                  <ButtonCalc onClick={() => handleNumber('7')}>7</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber('8')}>8</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber('9')}>9</ButtonCalc>
                  <ButtonCalc onClick={() => handleOperation('÷')} className="bg-blue-100">÷</ButtonCalc>
                  
                  <ButtonCalc onClick={() => handleNumber('4')}>4</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber('5')}>5</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber('6')}>6</ButtonCalc>
                  <ButtonCalc onClick={() => handleOperation('×')} className="bg-blue-100">×</ButtonCalc>
                  
                  <ButtonCalc onClick={() => handleNumber('1')}>1</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber('2')}>2</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber('3')}>3</ButtonCalc>
                  <ButtonCalc onClick={() => handleOperation('-')} className="bg-blue-100">-</ButtonCalc>
                  
                  <ButtonCalc onClick={() => handleNumber('0')}>0</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber('.')}>.</ButtonCalc>
                  <ButtonCalc onClick={handleEquals} className="bg-green-600 text-white hover:bg-green-700">=</ButtonCalc>
                  <ButtonCalc onClick={() => handleOperation('+')} className="bg-blue-100">+</ButtonCalc>
                </div>
              </TabsContent>

              <TabsContent value="scientific" className="space-y-2">
                <div className="grid grid-cols-4 gap-2 mb-2">
                  <ButtonCalc onClick={() => handleScientific('sin')} className="bg-purple-100">sin</ButtonCalc>
                  <ButtonCalc onClick={() => handleScientific('cos')} className="bg-purple-100">cos</ButtonCalc>
                  <ButtonCalc onClick={() => handleScientific('tan')} className="bg-purple-100">tan</ButtonCalc>
                  <ButtonCalc onClick={() => handleOperation('^')} className="bg-purple-100">x^y</ButtonCalc>
                  
                  <ButtonCalc onClick={() => handleScientific('log')} className="bg-purple-100">log</ButtonCalc>
                  <ButtonCalc onClick={() => handleScientific('ln')} className="bg-purple-100">ln</ButtonCalc>
                  <ButtonCalc onClick={() => handleScientific('sqrt')} className="bg-purple-100">√</ButtonCalc>
                  <ButtonCalc onClick={() => handleScientific('x²')} className="bg-purple-100">x²</ButtonCalc>
                  
                  <ButtonCalc onClick={() => handleScientific('1/x')} className="bg-purple-100">1/x</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber(String(Math.PI))} className="bg-purple-100">π</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber(String(Math.E))} className="bg-purple-100">e</ButtonCalc>
                  <ButtonCalc onClick={handleClear} className="bg-red-100">C</ButtonCalc>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <ButtonCalc onClick={() => handleNumber('7')}>7</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber('8')}>8</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber('9')}>9</ButtonCalc>
                  <ButtonCalc onClick={() => handleOperation('÷')} className="bg-blue-100">÷</ButtonCalc>
                  
                  <ButtonCalc onClick={() => handleNumber('4')}>4</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber('5')}>5</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber('6')}>6</ButtonCalc>
                  <ButtonCalc onClick={() => handleOperation('×')} className="bg-blue-100">×</ButtonCalc>
                  
                  <ButtonCalc onClick={() => handleNumber('1')}>1</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber('2')}>2</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber('3')}>3</ButtonCalc>
                  <ButtonCalc onClick={() => handleOperation('-')} className="bg-blue-100">-</ButtonCalc>
                  
                  <ButtonCalc onClick={() => handleNumber('0')}>0</ButtonCalc>
                  <ButtonCalc onClick={() => handleNumber('.')}>.</ButtonCalc>
                  <ButtonCalc onClick={handleEquals} className="bg-green-600 text-white hover:bg-green-700">=</ButtonCalc>
                  <ButtonCalc onClick={() => handleOperation('+')} className="bg-blue-100">+</ButtonCalc>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}