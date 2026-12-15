import React from 'react';

interface SusPrintSheetProps {
  patientName: string;
  unitName: string;
  prescriptionText: string;
}

/**
 * Receituário para impressão em folha A4 inteira (retrato), em tamanho
 * normal — pedido do Alexandre em 14/12/2026: nada de duas vias
 * espremidas ocupando metade da folha com proporção errada. Quem
 * precisar de duas vias imprime duas cópias da mesma folha.
 * O layout de impressão fica em src/index.css (@media print).
 */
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

  return (
    <div id="dedicated-print-root" className="hidden print:block" aria-hidden="true">
      <div className="print-a4-sheet">
        <div className="print-via-card bg-white text-black">
          <div className="print-header">
            <div className="print-unit">{displayUnit}</div>
            <div className="print-subtitle">RECEITUÁRIO CLÍNICO • PADRÃO SUS</div>
          </div>

          <div className="print-patient">
            <span className="print-patient-label">Paciente: </span>
            <span>{displayPatient}</span>
          </div>

          <div className="print-body">
            {prescriptionText || 'Nenhuma medicação informada.'}
          </div>

          <div className="print-footer">
            <div>
              <div className="print-date">Data: {formattedDate}</div>
              <div className="print-brand">PlantãoPro — Guia Clínico</div>
            </div>
            <div className="print-signature">
              <div className="print-signature-line">
                Assinatura / Carimbo / CRM
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
