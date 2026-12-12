import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type {
  ClinicalDatabase,
  EditorContextState,
  EvolutionModel,
  Medication,
  MedicationRegimen,
  Protocol,
  ProtocolItem,
} from '../types/clinical';

interface EditorModalProps {
  editorContext: EditorContextState | null;
  db: ClinicalDatabase;
  onClose: () => void;
  onSaveMedication: (med: Medication, isNew: boolean) => void;
  onSaveProtocol: (prot: Protocol, isNew: boolean) => void;
  onSaveEvolution: (evo: EvolutionModel, isNew: boolean) => void;
  onDeleteItem: (type: EditorContextState['type'], id: string) => void;
}

const ROUTE_OPTIONS = [
  'USO ORAL',
  'USO INTRAVENOSO',
  'USO INTRAMUSCULAR',
  'USO SUBCUTÂNEO',
  'USO INALATÓRIO',
  'USO TÓPICO / VAGINAL',
];

const SUBAREA_OPTIONS = [
  'Respiratório',
  'Cardio & PCR',
  'Sepse, TVP & Outros',
  'Endócrino & Renal',
  'Neuro & Intox',
  'Gestação & Pré-Natal',
  'Pós-Parto & Cirurgia GO',
  'Infecções & ISTs',
];

const EVO_CATEGORIES = [
  'Emergência / UTI',
  'Enfermaria',
  'Obstetrícia / GO',
  'Atestados',
];

export const EditorModal: React.FC<EditorModalProps> = ({
  editorContext,
  db,
  onClose,
  onSaveMedication,
  onSaveProtocol,
  onSaveEvolution,
  onDeleteItem,
}) => {
  const [entityType, setEntityType] = useState<EditorContextState['type']>('medication');
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Medication form
  const [medName, setMedName] = useState('');
  const [medClass, setMedClass] = useState('');
  const [medRoute, setMedRoute] = useState('USO ORAL');
  const [medPresentation, setMedPresentation] = useState('');
  const [medDilution, setMedDilution] = useState('');
  const [medAliases, setMedAliases] = useState('');
  const [medRegimens, setMedRegimens] = useState<MedicationRegimen[]>([]);

  // Protocol form
  const [protTitle, setProtTitle] = useState('');
  const [protArea, setProtArea] = useState<'emergencia' | 'go'>('emergencia');
  const [protSubarea, setProtSubarea] = useState('Respiratório');
  const [protCid, setProtCid] = useState('');
  const [protSetting, setProtSetting] = useState('Pronto-Socorro / Ambulatorial');
  const [protItems, setProtItems] = useState<ProtocolItem[]>([]);
  const [protConduct, setProtConduct] = useState('');
  const [protOrientations, setProtOrientations] = useState('');

  // Evolution form
  const [evoTitle, setEvoTitle] = useState('');
  const [evoCategory, setEvoCategory] = useState('Emergência / UTI');
  const [evoTags, setEvoTags] = useState('');
  const [evoContent, setEvoContent] = useState('');

  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!editorContext) return;
    setEntityType(editorContext.type);
    setConfirmDelete(false);
    setFormError('');

    if (editorContext.type === 'medication') {
      const existing = editorContext.id
        ? db.medications.find((m) => m.id === editorContext.id)
        : null;
      if (existing) {
        setMedName(existing.name);
        setMedClass(existing.class || '');
        setMedRoute(existing.route);
        setMedPresentation(existing.presentation);
        setMedDilution(existing.dilution || '');
        setMedAliases(existing.aliases || '');
        setMedRegimens(
          existing.regimens?.length
            ? existing.regimens.map((r) => ({ ...r }))
            : [{ condition: 'Esquema padrão', dose: '' }]
        );
      } else {
        setMedName('');
        setMedClass('');
        setMedRoute('USO ORAL');
        setMedPresentation('');
        setMedDilution('');
        setMedAliases('');
        setMedRegimens([{ condition: 'Esquema padrão', dose: '' }]);
      }
    } else if (editorContext.type === 'protocol') {
      const existing = editorContext.id
        ? db.protocols.find((p) => p.id === editorContext.id)
        : null;
      if (existing) {
        setProtTitle(existing.title);
        setProtArea(existing.area === 'go' ? 'go' : 'emergencia');
        setProtSubarea(existing.subarea);
        setProtCid(existing.cid);
        setProtSetting(existing.setting);
        setProtItems(
          existing.items?.length
            ? existing.items.map((it) => ({ ...it }))
            : [
                {
                  core: true,
                  role: '1ª Linha',
                  route: 'USO ORAL',
                  name: '',
                  posology: '',
                },
              ]
        );
        setProtConduct(existing.conduct);
        setProtOrientations(existing.orientations);
      } else {
        setProtTitle('');
        setProtArea('emergencia');
        setProtSubarea('Respiratório');
        setProtCid('');
        setProtSetting('Pronto-Socorro / Ambulatorial');
        setProtItems([
          {
            core: true,
            role: '1ª Linha',
            route: 'USO ORAL',
            name: '',
            posology: '',
          },
        ]);
        setProtConduct('');
        setProtOrientations('');
      }
    } else {
      const existing = editorContext.id
        ? db.evolutions.find((e) => e.id === editorContext.id)
        : null;
      if (existing) {
        setEvoTitle(existing.title);
        setEvoCategory(existing.category);
        setEvoTags(existing.tags || '');
        setEvoContent(existing.content);
      } else {
        setEvoTitle('');
        setEvoCategory('Emergência / UTI');
        setEvoTags('');
        setEvoContent('');
      }
    }
  }, [editorContext, db]);

  if (!editorContext) return null;

  const isEditing = Boolean(editorContext.id);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (entityType === 'medication') {
      if (!medName.trim()) {
        setFormError('Informe o nome da medicação.');
        return;
      }
      const existing = editorContext.id
        ? db.medications.find((m) => m.id === editorContext.id)
        : null;
      const validRegimens = medRegimens.filter(
        (r) => r.condition.trim() || r.dose.trim()
      );
      const med: Medication = {
        ...(existing || {}),
        id: existing ? existing.id : `med-${Date.now()}`,
        name: medName.trim(),
        class: medClass.trim() || 'Medicação Clínica',
        route: medRoute.trim() || 'USO ORAL',
        presentation: medPresentation.trim() || 'Apresentação padrão',
        dilution: medDilution.trim(),
        aliases: medAliases.trim() || `${medName.trim().toLowerCase()}`,
        regimens:
          validRegimens.length > 0
            ? validRegimens.map((r) => ({
                ...r,
                condition: r.condition.trim() || 'Esquema padrão',
                dose: r.dose.trim() || medPresentation.trim(),
              }))
            : [{ condition: 'Esquema padrão', dose: medPresentation.trim() }],
      };
      onSaveMedication(med, !existing);
      return;
    }

    if (entityType === 'protocol') {
      if (!protTitle.trim()) {
        setFormError('Informe o título do protocolo.');
        return;
      }
      const existing = editorContext.id
        ? db.protocols.find((p) => p.id === editorContext.id)
        : null;
      const validItems = protItems.filter((it) => it.name.trim() || it.posology.trim());
      const prot: Protocol = {
        id: existing ? existing.id : `prot-${Date.now()}`,
        area: protArea,
        subarea: protSubarea.trim() || 'Respiratório',
        setting: protSetting.trim() || 'Pronto-Socorro',
        title: protTitle.trim(),
        cid: protCid.trim() || 'R69',
        items:
          validItems.length > 0
            ? validItems.map((it) => ({
                ...it,
                name: it.name.trim() || 'Prescrição',
                posology: it.posology.trim() || 'Conforme critério clínico',
                role: it.core ? it.role || '1ª Linha' : it.role || 'Adjuvante',
              }))
            : [
                {
                  core: true,
                  role: '1ª Linha',
                  route: 'USO ORAL',
                  name: 'Conduta de suporte',
                  posology: 'Avaliar prescrição individualizada.',
                },
              ],
        conduct: protConduct.trim(),
        orientations: protOrientations.trim(),
      };
      onSaveProtocol(prot, !existing);
      return;
    }

    if (!evoTitle.trim() || !evoContent.trim()) {
      setFormError('Informe título e conteúdo do modelo.');
      return;
    }
    const existing = editorContext.id
      ? db.evolutions.find((ev) => ev.id === editorContext.id)
      : null;
    const evo: EvolutionModel = {
      id: existing ? existing.id : `evo-${Date.now()}`,
      category: evoCategory,
      title: evoTitle.trim(),
      tags: evoTags.trim() || evoTitle.trim().toLowerCase(),
      content: evoContent.trim(),
    };
    onSaveEvolution(evo, !existing);
  };

  return (
    <div
      id="editor-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="editor-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSave}
        className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-3xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder shadow-2xl overflow-hidden animate-reveal"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-clinical-border dark:border-clinical-darkBorder flex items-center justify-between gap-2 bg-clinical-subtle/50 dark:bg-clinical-darkBg/50">
          <div>
            <h2
              id="editor-modal-title"
              className="text-base font-extrabold text-slate-900 dark:text-white"
            >
              {isEditing
                ? entityType === 'medication'
                  ? 'Editar Medicação & Esquemas'
                  : entityType === 'protocol'
                  ? 'Editar Protocolo & Conduta'
                  : 'Editar Modelo de Evolução'
                : 'Novo Cadastro Clínico'}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Alterações são salvas localmente e ficam disponíveis imediatamente no plantão
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white dark:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white"
            aria-label="Fechar editor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Entity Switcher when creating a new record */}
        {!isEditing && (
          <div className="px-5 py-2.5 border-b border-clinical-border dark:border-clinical-darkBorder flex items-center gap-1.5 bg-white dark:bg-clinical-darkSurface">
            {(
              [
                { id: 'medication', label: 'Medicação' },
                { id: 'protocol', label: 'Protocolo' },
                { id: 'evolution', label: 'Evolução' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                id={`editor-type-${t.id}`}
                onClick={() => {
                  setEntityType(t.id);
                  setFormError('');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs transition ${
                  entityType === t.id
                    ? 'font-extrabold bg-brand-600 text-white'
                    : 'font-bold bg-clinical-subtle dark:bg-clinical-darkElevated text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-bold">
              {formError}
            </div>
          )}

          {entityType === 'medication' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ed-med-name" className="block font-bold mb-1">
                    Nome da Medicação *
                  </label>
                  <input
                    id="ed-med-name"
                    type="text"
                    value={medName}
                    onChange={(e) => setMedName(e.target.value)}
                    placeholder="Ex: Amoxicilina + Clavulanato"
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder focus:outline-none focus:border-brand-600"
                  />
                </div>
                <div>
                  <label htmlFor="ed-med-class" className="block font-bold mb-1">
                    Classe Farmacológica
                  </label>
                  <input
                    id="ed-med-class"
                    type="text"
                    value={medClass}
                    onChange={(e) => setMedClass(e.target.value)}
                    placeholder="Ex: Antibiótico Betalactâmico"
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder focus:outline-none focus:border-brand-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ed-med-route" className="block font-bold mb-1">
                    Via Principal
                  </label>
                  <input
                    id="ed-med-route"
                    type="text"
                    value={medRoute}
                    onChange={(e) => setMedRoute(e.target.value)}
                    placeholder="Ex: USO ORAL ou USO INTRAVENOSO"
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder focus:outline-none focus:border-brand-600"
                  />
                </div>
                <div>
                  <label htmlFor="ed-med-pres" className="block font-bold mb-1">
                    Apresentação
                  </label>
                  <input
                    id="ed-med-pres"
                    type="text"
                    value={medPresentation}
                    onChange={(e) => setMedPresentation(e.target.value)}
                    placeholder="Ex: Comprimido 875/125 mg"
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder focus:outline-none focus:border-brand-600"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ed-med-dilution" className="block font-bold mb-1">
                  Diluição / Observações Técnicas
                </label>
                <input
                  id="ed-med-dilution"
                  type="text"
                  value={medDilution}
                  onChange={(e) => setMedDilution(e.target.value)}
                  placeholder="Ex: Diluir em 100 mL SF 0,9% e infundir em 30 min"
                  className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder focus:outline-none focus:border-brand-600"
                />
              </div>

              <div>
                <label htmlFor="ed-med-aliases" className="block font-bold mb-1">
                  Palavras-chave de busca (aliases)
                </label>
                <input
                  id="ed-med-aliases"
                  type="text"
                  value={medAliases}
                  onChange={(e) => setMedAliases(e.target.value)}
                  placeholder="Ex: clavulin sinusite pac itu"
                  className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder focus:outline-none focus:border-brand-600"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-clinical-border dark:border-clinical-darkBorder">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Esquemas / Indicações Clínicas
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setMedRegimens((prev) => [
                        ...prev,
                        { condition: '', dose: '' },
                      ])
                    }
                    className="px-2.5 py-1 rounded-lg bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Adicionar Esquema</span>
                  </button>
                </div>

                {medRegimens.map((reg, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-clinical-subtle/60 dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        aria-label={`Indicação do esquema ${idx + 1}`}
                        value={reg.condition}
                        onChange={(e) =>
                          setMedRegimens((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, condition: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Indicação clínica (ex: PAC Ambulatorial)"
                        className="flex-1 h-8 px-2.5 rounded-lg bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder font-bold"
                      />
                      {medRegimens.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setMedRegimens((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-rose-600 hover:text-rose-700 px-2 py-1 font-bold"
                          aria-label={`Remover esquema ${idx + 1}`}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      aria-label={`Posologia do esquema ${idx + 1}`}
                      value={reg.dose}
                      onChange={(e) =>
                        setMedRegimens((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, dose: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Posologia descritiva (ex: 875/125 mg VO 12/12h por 7 dias)"
                      className="w-full h-8 px-2.5 rounded-lg bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder"
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {entityType === 'protocol' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="ed-prot-title" className="block font-bold mb-1">
                    Título do Protocolo *
                  </label>
                  <input
                    id="ed-prot-title"
                    type="text"
                    value={protTitle}
                    onChange={(e) => setProtTitle(e.target.value)}
                    placeholder="Ex: Pielonefrite Aguda Não Complicada"
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder focus:outline-none focus:border-brand-600"
                  />
                </div>
                <div>
                  <label htmlFor="ed-prot-cid" className="block font-bold mb-1">
                    CID-10
                  </label>
                  <input
                    id="ed-prot-cid"
                    type="text"
                    value={protCid}
                    onChange={(e) => setProtCid(e.target.value)}
                    placeholder="Ex: N10"
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder font-mono focus:outline-none focus:border-brand-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="ed-prot-area" className="block font-bold mb-1">
                    Área
                  </label>
                  <select
                    id="ed-prot-area"
                    value={protArea}
                    onChange={(e) =>
                      setProtArea(e.target.value === 'go' ? 'go' : 'emergencia')
                    }
                    className="w-full h-9 px-2.5 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder"
                  >
                    <option value="emergencia">Emergência &amp; UTI</option>
                    <option value="go">Ginecologia &amp; Obstetrícia</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ed-prot-subarea" className="block font-bold mb-1">
                    Subárea
                  </label>
                  <select
                    id="ed-prot-subarea"
                    value={protSubarea}
                    onChange={(e) => setProtSubarea(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder"
                  >
                    {SUBAREA_OPTIONS.map((sa) => (
                      <option key={sa} value={sa}>
                        {sa}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="ed-prot-setting" className="block font-bold mb-1">
                    Cenário / Local
                  </label>
                  <input
                    id="ed-prot-setting"
                    type="text"
                    value={protSetting}
                    onChange={(e) => setProtSetting(e.target.value)}
                    placeholder="Sala Vermelha / UPA"
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder focus:outline-none focus:border-brand-600"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-clinical-border dark:border-clinical-darkBorder">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Itens Prescritos do Protocolo
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setProtItems((prev) => [
                        ...prev,
                        {
                          core: false,
                          role: 'Adjuvante',
                          route: 'USO ORAL',
                          name: '',
                          posology: '',
                        },
                      ])
                    }
                    className="px-2.5 py-1 rounded-lg bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Adicionar Item</span>
                  </button>
                </div>

                {protItems.map((it, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-clinical-subtle/60 dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder space-y-2"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <label className="inline-flex items-center gap-1.5 font-bold text-[11px]">
                        <input
                          type="checkbox"
                          checked={it.core}
                          onChange={(e) =>
                            setProtItems((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? {
                                      ...row,
                                      core: e.target.checked,
                                      role: e.target.checked ? '1ª Linha' : 'Adjuvante',
                                    }
                                  : row
                              )
                            )
                          }
                          className="w-3.5 h-3.5 accent-teal-600"
                        />
                        <span>1ª Linha</span>
                      </label>
                      <select
                        value={it.route}
                        onChange={(e) =>
                          setProtItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, route: e.target.value } : row
                            )
                          )
                        }
                        className="h-8 px-2 rounded-lg bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder font-bold text-[11px]"
                      >
                        {ROUTE_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={it.name}
                        onChange={(e) =>
                          setProtItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, name: e.target.value } : row
                            )
                          )
                        }
                        placeholder="Medicação — Quantidade"
                        className="flex-1 min-w-[160px] h-8 px-2.5 rounded-lg bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder font-bold"
                      />
                      {protItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setProtItems((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-rose-600 hover:text-rose-700 px-2 py-1 font-bold"
                          aria-label={`Remover item ${idx + 1}`}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={it.posology}
                      onChange={(e) =>
                        setProtItems((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, posology: e.target.value } : row
                          )
                        )
                      }
                      placeholder="Posologia e diluição detalhada"
                      className="w-full h-8 px-2.5 rounded-lg bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label htmlFor="ed-prot-conduct" className="block font-bold mb-1">
                  Conduta Clínica &amp; Critérios
                </label>
                <textarea
                  id="ed-prot-conduct"
                  rows={4}
                  value={protConduct}
                  onChange={(e) => setProtConduct(e.target.value)}
                  placeholder="Critérios diagnósticos, exames e conduta passo a passo..."
                  className="w-full p-2.5 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder focus:outline-none focus:border-brand-600"
                />
              </div>

              <div>
                <label htmlFor="ed-prot-orientations" className="block font-bold mb-1">
                  Orientações ao Paciente / Alta
                </label>
                <textarea
                  id="ed-prot-orientations"
                  rows={3}
                  value={protOrientations}
                  onChange={(e) => setProtOrientations(e.target.value)}
                  placeholder="Sinais de alarme e retorno..."
                  className="w-full p-2.5 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder focus:outline-none focus:border-brand-600"
                />
              </div>
            </>
          )}

          {entityType === 'evolution' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ed-evo-title" className="block font-bold mb-1">
                    Título do Modelo *
                  </label>
                  <input
                    id="ed-evo-title"
                    type="text"
                    value={evoTitle}
                    onChange={(e) => setEvoTitle(e.target.value)}
                    placeholder="Ex: Evolução Sala Vermelha"
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder focus:outline-none focus:border-brand-600"
                  />
                </div>
                <div>
                  <label htmlFor="ed-evo-cat" className="block font-bold mb-1">
                    Categoria
                  </label>
                  <select
                    id="ed-evo-cat"
                    value={evoCategory}
                    onChange={(e) => setEvoCategory(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder"
                  >
                    {EVO_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="ed-evo-tags" className="block font-bold mb-1">
                  Tags de busca
                </label>
                <input
                  id="ed-evo-tags"
                  type="text"
                  value={evoTags}
                  onChange={(e) => setEvoTags(e.target.value)}
                  placeholder="Ex: alta pronto socorro atestado"
                  className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder focus:outline-none focus:border-brand-600"
                />
              </div>

              <div>
                <label htmlFor="ed-evo-content" className="block font-bold mb-1">
                  Texto do Modelo *
                </label>
                <textarea
                  id="ed-evo-content"
                  rows={10}
                  value={evoContent}
                  onChange={(e) => setEvoContent(e.target.value)}
                  placeholder="S: [queixas]&#10;O: [exame físico]&#10;A: [hipótese]&#10;P: [conduta]"
                  className="w-full p-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder font-mono text-xs leading-relaxed focus:outline-none focus:border-brand-600"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-clinical-border dark:border-clinical-darkBorder bg-white dark:bg-clinical-darkSurface flex flex-wrap items-center justify-between gap-2">
          <div>
            {isEditing && editorContext.id && (
              confirmDelete ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onDeleteItem(entityType, editorContext.id!)}
                    className="h-9 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold transition"
                  >
                    Confirmar Exclusão
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="h-9 px-2.5 rounded-xl bg-clinical-subtle dark:bg-clinical-darkElevated text-xs font-bold text-slate-600 dark:text-slate-300"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  id="editor-delete-btn"
                  onClick={() => setConfirmDelete(true)}
                  className="h-9 px-3 rounded-xl text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Excluir da Base</span>
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-xl bg-clinical-subtle dark:bg-clinical-darkElevated text-xs font-bold text-slate-700 dark:text-slate-200 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              id="editor-save-btn"
              className="h-10 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold shadow-sm transition"
            >
              Salvar na Base
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
