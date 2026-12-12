import React from 'react';

interface SusPrintSheetProps {
  patientName: string;
  unitName: string;
  prescriptionText: string;
}

export const SusPrintSheet: React.FC<SusPrintSheetProps> = ({
  patientName,
  unitName,
  prescriptionText,
}) => {
  const formattedDate = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const displayUnit =
    unitName.trim() || 'SISTEMA ÚNICO DE SAÚDE — RECEITUÁRIO MÉDICO';
  const displayPatient =
    patientName.trim() || '________________________________________________';

  const renderViaCard = (viaLabel: string) => (
    <div className="print-via-card bg-white text-black">
      <div>
        <div className="flex items-start justify-between border-b-2 border-black pb-2 mb-3">
          <div>
            <div className="text-[11px] font-extrabold tracking-wide uppercase">
              {displayUnit}
            </div>
            <div className="text-[10px] font-semibold text-slate-700 mt-0.5">
              RECEITUÁRIO CLÍNICO • PADRÃO SUS
            </div>
          </div>
          <div className="text-[10px] font-extrabold border border-black px-2 py-0.5 uppercase whitespace-nowrap">
            {viaLabel}
          </div>
        </div>

        <div className="mb-3 pb-2 border-b border-slate-400 text-[11px]">
          <span className="font-extrabold uppercase">Paciente: </span>
          <span className="font-semibold">{displayPatient}</span>
        </div>

        <div className="font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-black">
          {prescriptionText || 'Nenhuma medicação informada.'}
        </div>
      </div>

      <div className="pt-4 mt-4 border-t border-slate-400 flex items-end justify-between text-[10px]">
        <div>
          <div className="font-bold">Data: {formattedDate}</div>
          <div className="text-slate-600 mt-0.5">PlantãoPro — Guia Clínico</div>
        </div>
        <div className="text-center w-56">
          <div className="border-t border-black pt-1 font-bold uppercase">
            Assinatura / Carimbo / CRM
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div id="dedicated-print-root" className="hidden print:block" aria-hidden="true">
      <div className="print-a4-sheet">
        {renderViaCard('1ª VIA — FARMÁCIA / RETENÇÃO')}
        {renderViaCard('2ª VIA — ORIENTAÇÃO AO PACIENTE')}
      </div>
    </div>
  );
};
