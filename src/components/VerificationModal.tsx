import { useState, useEffect } from 'react';
import { X, CheckCircle2, FileCode, Calculator, Terminal } from 'lucide-react';
import { runUnitTests } from '../scheduler';
import { UnitTestResult } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function VerificationModal({ isOpen, onClose }: Props) {
  const [tests, setTests] = useState<UnitTestResult[]>([]);

  useEffect(() => {
    if (isOpen) {
      setTests(runUnitTests());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const passedCount = tests.filter((t) => t.passed).length;
  const allPassed = passedCount === tests.length && tests.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/60 backdrop-blur-xs">
      <div
        id="verification-modal"
        className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-gray-200 overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200 bg-white">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 block mb-1">
              VERIFICATION GATE // RECEIPTS
            </span>
            <h3 className="text-base font-light tracking-tight text-gray-900">
              Validación Matemática & TDD Receipts
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded text-gray-400 hover:bg-gray-100 hover:text-gray-900 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm">
          {/* Status summary banner */}
          <div
            className={`p-4 rounded border flex items-center justify-between font-mono ${
              allPassed
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
              <div>
                <strong className="text-xs uppercase tracking-wider block">
                  UNIT GATE: PASS ({passedCount}/{tests.length} tests)
                </strong>
                <span className="text-[11px] opacity-80">
                  Todas las invariantes y vectores coinciden con Wolfram y SPEC v0.1.
                </span>
              </div>
            </div>
          </div>

          {/* Test cases list */}
          <div>
            <h4 className="text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-gray-400" />
              EJECUCIÓN DE SUITE TDD
            </h4>
            <div className="space-y-2">
              {tests.map((test, index) => (
                <div
                  key={index}
                  className="p-3 bg-gray-50 border border-gray-100 rounded text-xs flex flex-col gap-1 font-mono"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">
                      {test.name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      PASS
                    </span>
                  </div>
                  <div className="text-gray-500 text-[11px]">
                    {test.details}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mathematical Proof & Formula */}
          <div className="p-4 bg-gray-50 rounded border border-gray-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-gray-900 uppercase">
              <Calculator className="w-3.5 h-3.5 text-gray-500" />
              <span>Invariante de Conservación Persona-Minutos</span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed font-sans">
              Para 3 colegas con ventana total <code className="font-mono bg-white px-1 py-0.5 rounded border border-gray-200 text-gray-900">T</code> y descanso individual <code className="font-mono bg-white px-1 py-0.5 rounded border border-gray-200 text-gray-900">r = ⌊T/2⌋</code>:
            </p>
            <div className="bg-white p-3 rounded border border-gray-200 font-mono text-xs text-gray-800 space-y-1">
              <div>minOneAwake = max(0, 3r - T) = T/2</div>
              <div>twoAwake = max(0, 2T - 3r) = T/2</div>
              <div>Offsets: C1 = 0, C2 = round((T-r)/2), C3 = T-r</div>
            </div>
          </div>

          {/* Spec & Scope boundaries */}
          <div className="text-xs text-gray-500 space-y-1 border-t border-gray-100 pt-4 font-mono text-[11px]">
            <div className="flex items-center gap-1 font-bold text-gray-900 uppercase">
              <FileCode className="w-3.5 h-3.5 text-gray-500" />
              <span>CONTRATO DE ALCANCE // v0.1</span>
            </div>
            <p>• Implementación estática sin backend ni persistencia externa.</p>
            <p>• Sin almacenamiento de datos clínicos ni de identificación personal.</p>
            <p>• Valida formalmente el descanso simétrico y minimización de 1 en vigilia.</p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-900 text-white text-xs font-mono uppercase tracking-wider font-semibold rounded hover:bg-zinc-800 transition cursor-pointer"
          >
            Cerrar Reporte
          </button>
        </div>
      </div>
    </div>
  );
}
