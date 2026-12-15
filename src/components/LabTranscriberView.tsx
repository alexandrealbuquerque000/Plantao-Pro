import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Calendar,
  Check,
  ClipboardCheck,
  Copy,
  Eraser,
  FileText,
  FlaskConical,
  Loader2,
  Sparkles,
  Upload,
} from 'lucide-react';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  blobToBase64DataUrl,
  extractTextFromPdfBuffer,
  runLocalOcr,
} from '../utils/labMedia';
import {
  CALIBRATION_LAB_SAMPLE,
  type LabDisplayMode,
  type LabSeparator,
  buildLabBookmarkletHref,
  getTodayDayMonth,
  transcribeExamText,
} from '../utils/labTranscriber';

interface LabTranscriberViewProps {
  onNotify: (title: string, subtitle: string, copiedText?: string) => void;
}

export const LabTranscriberView: React.FC<LabTranscriberViewProps> = ({
  onNotify,
}) => {
  const [rawInput, setRawInput] = useState<string>('');
  const [editedOutput, setEditedOutput] = useState<string | null>(null);
  const [mode, setMode] = useState<LabDisplayMode>('lean');
  const [showDifferential, setShowDifferential] = useState<boolean>(true);
  const [separator, setSeparator] = useState<LabSeparator>(' | ');
  const [overrideDate, setOverrideDate] = useState<string>('');

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isProcessingPdf, setIsProcessingPdf] = useState<boolean>(false);
  const [ocrState, setOcrState] = useState<{
    active: boolean;
    progress: number;
    label: string;
  }>({ active: false, progress: 0, label: '' });
  const [corsNoticeUrl, setCorsNoticeUrl] = useState<string | null>(null);
  const [lastImageBlob, setLastImageBlob] = useState<Blob | null>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  // null = ainda verificando; false = site estático sem servidor (GitHub
  // Pages): o botão some em vez de prometer o que não pode entregar.
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelado = false;
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 3000);
    fetch('/api/labs/ai-status', { signal: ctrl.signal })
      .then(async (resp) => {
        const data = (await resp.json().catch(() => null)) as
          | { available?: boolean }
          | null;
        if (!cancelado) setAiAvailable(Boolean(resp.ok && data?.available));
      })
      .catch(() => {
        if (!cancelado) setAiAvailable(false);
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      cancelado = true;
      ctrl.abort();
      window.clearTimeout(timer);
    };
  }, []);
  const [aiError, setAiError] = useState<string | null>(null);
  const [justCopied, setJustCopied] = useState<boolean>(false);

  const rawTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bookmarkletRef = useRef<HTMLAnchorElement | null>(null);

  // Foco inicial só em telas com mouse/teclado: no celular, abrir o teclado
  // de imediato esconde o restante da tela e atrapalha a leitura.
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (window.matchMedia('(pointer: fine)').matches) {
        rawTextareaRef.current?.focus();
      }
    }, 40);
    return () => window.clearTimeout(id);
  }, []);

  // O favorito arrastável recebe o endereço fora do JSX, sem validação de URL.
  useEffect(() => {
    if (!bookmarkletRef.current || typeof window === 'undefined') return;
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    bookmarkletRef.current.setAttribute('href', buildLabBookmarkletHref(baseUrl));
  }, []);

  const parsedResult = useMemo(
    () =>
      transcribeExamText(rawInput, {
        mode,
        showDifferential,
        separator,
        overrideDate: overrideDate || undefined,
      }),
    [rawInput, mode, showDifferential, separator, overrideDate]
  );

  // A saída acompanha o formatador até o usuário editar à mão.
  const displayOutput = editedOutput !== null ? editedOutput : parsedResult.formatted;

  const triggerAutoCopy = useCallback(
    (formatted: string, toastTitle = 'Formatado e copiado para o prontuário') => {
      if (!formatted) return;
      copyTextToClipboard(formatted);
      setJustCopied(true);
      window.setTimeout(() => setJustCopied(false), 1800);
      onNotify(
        toastTitle,
        `${formatted.length} caracteres prontos para colar no prontuário.`,
        formatted
      );
    },
    [onNotify]
  );

  // Segurança (medicina, erro zero): com valor duvidoso ou item não
  // reconhecido, NÃO copia sozinho — o usuário confere na tela primeiro.
  const copiarSeSeguro = useCallback(
    (result: ReturnType<typeof transcribeExamText>) => {
      if (!result.formatted) return;
      const pontos = result.warnings.length + result.unrecognized.length;
      if (pontos > 0) {
        onNotify(
          'Confira antes de copiar',
          `${pontos} ponto(s) para conferir no quadro de avisos. Não copiei automaticamente.`
        );
        return;
      }
      triggerAutoCopy(result.formatted);
    },
    [onNotify, triggerAutoCopy]
  );

  // Recebe o exame enviado pelo favorito de 1 clique (#lab_import=...).
  useEffect(() => {
    const consumeHashImport = () => {
      if (typeof window === 'undefined') return;
      const hash = window.location.hash || '';
      if (!hash.startsWith('#lab_import=')) return;
      try {
        const decoded = decodeURIComponent(hash.slice('#lab_import='.length));
        if (decoded.trim()) {
          setRawInput(decoded);
          setEditedOutput(null);
          setCorsNoticeUrl(null);
          const instant = transcribeExamText(decoded, {
            mode,
            showDifferential,
            separator,
            overrideDate: overrideDate || undefined,
          });
          if (instant.formatted) {
            copiarSeSeguro(instant);
          }
        }
      } catch {
        // Conteúdo inválido no endereço: ignora sem quebrar a tela.
      } finally {
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}${window.location.search}`
        );
      }
    };

    consumeHashImport();
    window.addEventListener('hashchange', consumeHashImport);
    return () => window.removeEventListener('hashchange', consumeHashImport);
  }, [mode, overrideDate, separator, showDifferential, triggerAutoCopy]);

  const handlePdfBuffer = useCallback(
    async (buffer: ArrayBuffer, sourceName = 'PDF') => {
      setIsProcessingPdf(true);
      setCorsNoticeUrl(null);
      setAiError(null);
      try {
        const extracted = await extractTextFromPdfBuffer(buffer);
        if (!extracted.trim()) {
          onNotify(
            'PDF sem texto selecionável',
            `${sourceName} parece ser digitalizado; tire um print da página e cole aqui para o OCR local ler.`
          );
          return;
        }
        setRawInput(extracted);
        setEditedOutput(null);
        const instant = transcribeExamText(extracted, {
          mode,
          showDifferential,
          separator,
          overrideDate: overrideDate || undefined,
        });
        if (instant.formatted) {
          copiarSeSeguro(instant);
        } else {
          onNotify(
            'Texto extraído do PDF',
            'Revise o conteúdo extraído e confira os avisos na tela.'
          );
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Erro ao ler arquivo PDF.';
        onNotify('Não foi possível abrir o PDF', msg);
      } finally {
        setIsProcessingPdf(false);
      }
    },
    [mode, onNotify, overrideDate, separator, showDifferential, triggerAutoCopy]
  );

  const handleImageFile = useCallback(
    async (blob: Blob) => {
      setLastImageBlob(blob);
      setCorsNoticeUrl(null);
      setAiError(null);
      setOcrState({ active: true, progress: 5, label: 'Iniciando OCR local...' });
      try {
        const recognized = await runLocalOcr(blob, (pct, label) => {
          setOcrState({ active: true, progress: pct, label });
        });
        if (!recognized.trim()) {
          onNotify(
            'Imagem sem texto legível no OCR local',
            'Tente um recorte mais próximo e com boa luz.'
          );
          return;
        }
        setRawInput(recognized);
        setEditedOutput(null);
        const instant = transcribeExamText(recognized, {
          mode,
          showDifferential,
          separator,
          overrideDate: overrideDate || undefined,
        });
        if (instant.formatted) {
          copiarSeSeguro(instant);
        } else {
          onNotify(
            'OCR concluído',
            'Texto extraído. Confira os avisos e ajuste o texto se a tabela estiver distorcida.'
          );
        }
      } catch {
        onNotify(
          'Falha no OCR local',
          'Tente colar o texto do exame ou um print mais nítido.'
        );
      } finally {
        setOcrState({ active: false, progress: 0, label: '' });
      }
    },
    [mode, onNotify, overrideDate, separator, showDifferential, triggerAutoCopy]
  );

  const handleFetchPdfUrl = useCallback(
    async (url: string) => {
      setIsProcessingPdf(true);
      setCorsNoticeUrl(null);
      setAiError(null);
      try {
        const resp = await fetch(url);
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status}`);
        }
        const buffer = await resp.arrayBuffer();
        await handlePdfBuffer(buffer, 'Link PDF');
      } catch {
        setIsProcessingPdf(false);
        setCorsNoticeUrl(url);
      }
    },
    [handlePdfBuffer]
  );

  const handleSmartFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      // Validação simples antes de processar: tipo aceito e tamanho razoável.
      const nome = file.name.toLowerCase();
      const tipoAceito =
        file.type === 'application/pdf' ||
        file.type.startsWith('image/') ||
        file.type.startsWith('text/') ||
        nome.endsWith('.pdf') ||
        nome.endsWith('.txt');
      if (!tipoAceito) {
        onNotify(
          'Arquivo não aceito',
          'Envie um PDF, uma imagem (print) ou um arquivo de texto do exame.'
        );
        return;
      }
      if (file.size > 25 * 1024 * 1024) {
        onNotify(
          'Arquivo muito grande',
          'O limite é 25 MB. Tente um PDF menor ou um print da página do exame.'
        );
        return;
      }
      if (
        file.type === 'application/pdf' ||
        file.name.toLowerCase().endsWith('.pdf')
      ) {
        const buf = await file.arrayBuffer();
        await handlePdfBuffer(buf, file.name);
      } else if (file.type.startsWith('image/')) {
        await handleImageFile(file);
      } else {
        const txt = await file.text();
        setRawInput(txt);
        setEditedOutput(null);
        const instant = transcribeExamText(txt, {
          mode,
          showDifferential,
          separator,
          overrideDate: overrideDate || undefined,
        });
        if (instant.formatted) copiarSeSeguro(instant);
      }
    },
    [
      handleImageFile,
      handlePdfBuffer,
      mode,
      onNotify,
      overrideDate,
      separator,
      showDifferential,
      triggerAutoCopy,
    ]
  );

  const handleInputPaste = useCallback(
    async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        const f = files[0];
        if (
          f.type === 'application/pdf' ||
          f.name.toLowerCase().endsWith('.pdf') ||
          f.type.startsWith('image/')
        ) {
          e.preventDefault();
          await handleSmartFile(f);
          return;
        }
      }

      const items = e.clipboardData?.items;
      if (items) {
        for (let i = 0; i < items.length; i++) {
          if (items[i].type.startsWith('image/')) {
            const blob = items[i].getAsFile();
            if (blob) {
              e.preventDefault();
              await handleImageFile(blob);
              return;
            }
          }
        }
      }

      const pastedText = e.clipboardData?.getData('text/plain') || '';
      if (!pastedText.trim()) return;

      // Link direto de PDF/portal colado: tenta baixar.
      if (/^https?:\/\/\S+$/i.test(pastedText.trim())) {
        e.preventDefault();
        setRawInput(pastedText.trim());
        await handleFetchPdfUrl(pastedText.trim());
        return;
      }

      // Colou, formatou e copiou: sem clique extra.
      e.preventDefault();
      setRawInput(pastedText);
      setEditedOutput(null);
      setCorsNoticeUrl(null);
      setAiError(null);
      setLastImageBlob(null);

      const instant = transcribeExamText(pastedText, {
        mode,
        showDifferential,
        separator,
        overrideDate: overrideDate || undefined,
      });
      if (instant.formatted) {
        copiarSeSeguro(instant);
      }
    },
    [
      handleFetchPdfUrl,
      handleImageFile,
      handleSmartFile,
      mode,
      onNotify,
      overrideDate,
      separator,
      showDifferential,
      triggerAutoCopy,
    ]
  );

  const handleRunAiFallback = useCallback(async () => {
    if (!rawInput.trim() && !lastImageBlob) {
      onNotify(
        'Nada para processar',
        'Cole um laudo, texto de exame ou print de tela antes de usar a IA avançada.'
      );
      return;
    }

    setAiLoading(true);
    setAiError(null);
    try {
      let imagePayload: { base64?: string; mimeType?: string } = {};
      if (lastImageBlob) {
        imagePayload = await blobToBase64DataUrl(lastImageBlob);
      }

      const resp = await fetch('/api/labs/ai-transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: rawInput.trim() || undefined,
          imageBase64: imagePayload.base64,
          mimeType: imagePayload.mimeType,
          mode,
          showDifferential,
          separator,
        }),
      });
      // No GitHub Pages (site estático) não existe /api: a resposta não é JSON.
      const data = (await resp.json().catch(() => null)) as
        | { formatted?: string; error?: string }
        | null;
      if (!data) {
        throw new Error(
          'IA avançada indisponível nesta versão do site (sem servidor). A transcrição local continua funcionando normalmente.'
        );
      }
      if (!resp.ok || !data.formatted) {
        throw new Error(data.error || 'Falha na transcrição via IA.');
      }
      setEditedOutput(data.formatted);
      triggerAutoCopy(data.formatted, 'Transcrito via IA e copiado');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao consultar a IA avançada.';
      setAiError(msg);
    } finally {
      setAiLoading(false);
    }
  }, [
    lastImageBlob,
    mode,
    onNotify,
    rawInput,
    separator,
    showDifferential,
    triggerAutoCopy,
  ]);

  const handleLoadSample = useCallback(() => {
    setRawInput(CALIBRATION_LAB_SAMPLE);
    setEditedOutput(null);
    setCorsNoticeUrl(null);
    setAiError(null);
    setLastImageBlob(null);
    const res = transcribeExamText(CALIBRATION_LAB_SAMPLE, {
      mode,
      showDifferential,
      separator,
      overrideDate: overrideDate || undefined,
    });
    if (res.formatted) {
      copiarSeSeguro(res);
    }
  }, [mode, overrideDate, separator, showDifferential, triggerAutoCopy]);

  const handleClearAll = useCallback(() => {
    setRawInput('');
    setEditedOutput(null);
    setOverrideDate('');
    setCorsNoticeUrl(null);
    setLastImageBlob(null);
    setAiError(null);
    setOcrState({ active: false, progress: 0, label: '' });
    if (window.matchMedia('(pointer: fine)').matches) {
        rawTextareaRef.current?.focus();
      }
  }, []);

  const handleControlChange = useCallback(
    (updater: () => void) => {
      setEditedOutput(null);
      updater();
    },
    []
  );

  return (
    <section
      id="lab-transcriber-view"
      aria-label="Transcrição rápida de exames laboratoriais e de imagem"
      className="space-y-4 animate-reveal"
    >
      {/* Cabeçalho compacto, no mesmo padrão das outras abas */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-clinical-border dark:border-clinical-darkBorder">
        <div>
          <h1 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-brand-600 dark:text-brand-400 shrink-0" />
            <span>Transcrição de exames para prontuário</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Cole o exame e copie em caixa alta para MV, G2i, Tasy ou SoulMV · processamento local, sem sair do navegador
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <a
            ref={bookmarkletRef}
            id="lab-bookmarklet-link"
            href="#lab-transcriber-view"
            onClick={(e) => {
              e.preventDefault();
              onNotify(
                'Arraste este botão para a barra de favoritos',
                'Clique nele dentro de qualquer aba de PDF/laboratório no hospital para puxar o exame em 1 clique.'
              );
            }}
            draggable
            title="Arraste para a barra de favoritos do navegador para capturar PDFs protegidos por sessão hospitalar com 1 clique"
            className="h-9 px-3 rounded-xl bg-clinical-subtle hover:bg-slate-200/70 dark:bg-clinical-darkSurface dark:hover:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-grab active:cursor-grabbing"
          >
            <Bookmark className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
            <span>Puxar do PDF com 1 clique</span>
          </a>

          <button
            type="button"
            id="lab-btn-sample"
            onClick={handleLoadSample}
            className="h-9 px-3 rounded-xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder hover:border-brand-600 text-xs font-bold text-brand-700 dark:text-brand-400 transition whitespace-nowrap"
          >
            Ver exemplo
          </button>
        </div>
      </div>

      {/* Barra de formatação em largura total: opções fora dos cartões para
          os dois quadros começarem exatamente na mesma altura. Todos os
          controles têm a mesma altura (h-9) e capitalização uniforme. */}
      <div className="flex flex-wrap items-end gap-x-5 gap-y-3 rounded-2xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder px-4 py-3">
        {/* Modo de exibição */}
        <div className="space-y-1">
          <span className="block text-[11px] font-bold text-slate-500 dark:text-slate-400">
            Formato
          </span>
          <div
            className="inline-flex items-center h-9 p-0.5 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder"
            role="group"
            aria-label="Formato do texto"
          >
            {(
              [
                { id: 'lean', label: 'Enxuto' },
                { id: 'complete', label: 'Completo' },
                { id: 'abnormal', label: 'Só alterados' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                id={`lab-mode-${item.id}`}
                aria-pressed={mode === item.id}
                onClick={() => handleControlChange(() => setMode(item.id))}
                className={`h-full px-3 rounded-lg text-xs transition whitespace-nowrap ${
                  mode === item.id
                    ? 'font-extrabold bg-white dark:bg-clinical-darkSurface text-brand-700 dark:text-brand-400 shadow-xs'
                    : 'font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Percentuais do leucograma */}
        <div className="space-y-1">
          <span className="block text-[11px] font-bold text-slate-500 dark:text-slate-400">
            Percentuais do leucograma
          </span>
          <div
            className="inline-flex items-center h-9 p-0.5 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder"
            role="group"
            aria-label="Percentuais do leucograma"
          >
            {(
              [
                { value: true, label: 'Mostrar', id: 'sim' },
                { value: false, label: 'Ocultar', id: 'nao' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                id={`lab-diff-${item.id}`}
                aria-pressed={showDifferential === item.value}
                onClick={() =>
                  handleControlChange(() => setShowDifferential(item.value))
                }
                className={`h-full px-3 rounded-lg text-xs transition whitespace-nowrap ${
                  showDifferential === item.value
                    ? 'font-extrabold bg-white dark:bg-clinical-darkSurface text-brand-700 dark:text-brand-400 shadow-xs'
                    : 'font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Separador entre itens */}
        <div className="space-y-1">
          <span className="block text-[11px] font-bold text-slate-500 dark:text-slate-400">
            Separador
          </span>
          <div
            className="inline-flex items-center h-9 p-0.5 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder"
            role="group"
            aria-label="Separador entre exames"
          >
            {(
              [
                { sep: ' | ' as const, label: '|', id: 'pipe' },
                { sep: ' / ' as const, label: '/', id: 'slash' },
                { sep: ' ; ' as const, label: ';', id: 'semi' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                id={`lab-sep-${s.id}`}
                aria-pressed={separator === s.sep}
                onClick={() => handleControlChange(() => setSeparator(s.sep))}
                className={`h-full w-9 rounded-lg font-mono text-xs transition ${
                  separator === s.sep
                    ? 'font-extrabold bg-white dark:bg-clinical-darkSurface text-brand-700 dark:text-brand-400 shadow-xs'
                    : 'font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title={`Separador "${s.label}"`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Data de hoje quando o laudo vem sem data */}
        {parsedResult.hasMissingDate && (
          <div className="space-y-1">
            <span className="block text-[11px] font-bold text-slate-500 dark:text-slate-400">
              Data do exame
            </span>
            <button
              type="button"
              id="lab-btn-today-date"
              onClick={() =>
                handleControlChange(() => setOverrideDate(getTodayDayMonth()))
              }
              className="h-9 px-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700 text-xs font-bold text-amber-800 dark:text-amber-200 inline-flex items-center gap-1.5 transition whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Usar data de hoje</span>
            </button>
          </div>
        )}
      </div>

      {/* Avisos em largura total, para não desalinhar os cartões */}
      {corsNoticeUrl && (
        <div
          id="lab-cors-banner"
          className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2"
        >
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold">
              Servidor protegido por sessão: na aba do PDF, aperte Ctrl+A, Ctrl+C e cole aqui (Ctrl+V).
            </div>
            <div className="text-[11px] text-amber-800/90 dark:text-amber-300/90">
              Ou arraste o botão <strong>Puxar do PDF com 1 clique</strong> acima para seus favoritos e clique nele com o laudo aberto.
            </div>
          </div>
        </div>
      )}

      {(isProcessingPdf || ocrState.active) && (
        <div className="p-3 rounded-xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800/60 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-brand-800 dark:text-brand-200">
            <span className="flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>
                {isProcessingPdf ? 'Lendo o texto do PDF...' : ocrState.label}
              </span>
            </span>
            {ocrState.active && (
              <span className="font-mono tabular-nums">{ocrState.progress}%</span>
            )}
          </div>
          {ocrState.active && (
            <div className="w-full h-1.5 rounded-full bg-brand-100 dark:bg-brand-900 overflow-hidden">
              <div
                className="h-full bg-brand-600 transition-all duration-150"
                style={{ width: `${ocrState.progress}%` }}
              />
            </div>
          )}
        </div>
      )}

      {(parsedResult.warnings.length > 0 || parsedResult.unrecognized.length > 0) &&
        rawInput.trim() && (
          <div
            id="lab-warnings-banner"
            className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700 text-xs text-amber-900 dark:text-amber-200 space-y-1"
            role="alert"
          >
            <div className="font-extrabold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Confira antes de colar no prontuário</span>
            </div>
            <ul className="list-disc pl-5 space-y-0.5">
              {parsedResult.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
              {parsedResult.unrecognized.length > 0 && (
                <li>
                  Não reconheci estes itens do laudo (não entraram no texto):{' '}
                  <strong>{parsedResult.unrecognized.join(', ')}</strong>. Confira
                  se precisam ser incluídos à mão.
                </li>
              )}
            </ul>
          </div>
        )}

      {aiError && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 text-xs font-semibold text-rose-700 dark:text-rose-300">
          {aiError}
        </div>
      )}

      {/* Dois cartões idênticos em estrutura: cabeçalho de altura fixa,
          quadro de texto com a mesma altura e rodapé de altura fixa.
          Lado a lado no computador, empilhados no celular. */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* Passo 1: entrada do exame */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={async (e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) {
              await handleSmartFile(file);
            } else {
              const txt = e.dataTransfer.getData('text/plain');
              if (txt) {
                setRawInput(txt);
                setEditedOutput(null);
              }
            }
          }}
          className={`flex flex-col rounded-2xl bg-white dark:bg-clinical-darkSurface border transition p-4 sm:p-5 gap-3 ${
            isDragging
              ? 'border-brand-600 ring-4 ring-brand-600/10'
              : 'border-clinical-border dark:border-clinical-darkBorder'
          }`}
        >
          <div className="flex h-6 items-center justify-between gap-2">
            <label
              htmlFor="lab-raw-input"
              className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 whitespace-nowrap"
            >
              <Upload className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
              <span>1 · Cole ou envie o exame</span>
            </label>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Texto, PDF, link ou print
            </span>
          </div>

          <textarea
            ref={rawTextareaRef}
            id="lab-raw-input"
            value={rawInput}
            onChange={(e) => {
              setRawInput(e.target.value);
              setEditedOutput(null);
              setCorsNoticeUrl(null);
            }}
            onPaste={handleInputPaste}
            rows={13}
            placeholder={`Cole aqui (Ctrl+V) direto do PDF do laboratório, cole um print de tela (Win+Shift+S), cole o link do laudo ou arraste um arquivo PDF ou imagem para cá.\n\nAceita hemograma, função renal e eletrólitos, hepatograma, marcadores inflamatórios, gasometria, EAS, sorologias e laudos de imagem (TC, RX, USG, ECG).`}
            className="w-full flex-1 min-h-[280px] p-3.5 rounded-xl bg-clinical-subtle/60 dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder text-xs font-mono text-slate-800 dark:text-slate-100 placeholder-slate-400 leading-relaxed focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10 resize-none"
          />

          {/* Rodapé da entrada: mesma altura do rodapé da saída */}
          <div className="flex h-10 items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                id="lab-file-input"
                type="file"
                accept=".pdf,.txt,application/pdf,image/*,text/plain"
                className="hidden"
                onChange={(e) => {
                  void handleSmartFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                id="lab-btn-upload"
                onClick={() => fileInputRef.current?.click()}
                className="h-10 px-3 rounded-xl bg-clinical-subtle hover:bg-slate-200/70 dark:bg-clinical-darkBg dark:hover:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                <span>Enviar PDF ou print</span>
              </button>

              {aiAvailable === true && (
              <button
                type="button"
                id="lab-btn-ai"
                disabled={aiLoading}
                onClick={handleRunAiFallback}
                title="Opcional (só nesta versão com servidor): processa fotos ilegíveis ou laudos complexos via Gemini"
                className={`h-10 px-3 rounded-xl ${parsedResult.warnings.length > 0 || parsedResult.unrecognized.length > 0 ? 'ring-2 ring-amber-400 ' : ''}bg-clinical-subtle hover:bg-slate-200/70 dark:bg-clinical-darkBg dark:hover:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition whitespace-nowrap disabled:opacity-50`}
              >
                {aiLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-600 dark:text-brand-400" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                )}
                <span>{aiLoading ? 'Transcrevendo...' : 'IA avançada'}</span>
              </button>
              )}
            </div>

            {(rawInput || lastImageBlob) && (
              <button
                type="button"
                id="lab-btn-clear"
                onClick={handleClearAll}
                className="h-10 px-3 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-600 dark:text-slate-400 inline-flex items-center gap-1 transition whitespace-nowrap"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Limpar</span>
              </button>
            )}
          </div>
        </div>

        {/* Passo 2: texto pronto para o prontuário */}
        <div className="flex flex-col rounded-2xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder p-4 sm:p-5 gap-3">
          <div className="flex h-6 items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 whitespace-nowrap">
              <ClipboardCheck className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
              <span>2 · Texto para o prontuário</span>
            </span>
            <span
              id="lab-char-count"
              className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap"
            >
              {displayOutput.length} caracteres
            </span>
          </div>

          <textarea
            id="lab-output-textarea"
            value={displayOutput}
            onChange={(e) => setEditedOutput(e.target.value)}
            rows={13}
            placeholder="O texto em caixa alta aparece aqui assim que você colar ou enviar o exame. Você pode editar antes de copiar."
            className="w-full flex-1 min-h-[280px] p-3.5 rounded-xl bg-slate-900 dark:bg-clinical-darkBg border border-slate-800 dark:border-clinical-darkBorder font-mono text-xs text-emerald-300 dark:text-brand-300 placeholder-slate-500 leading-relaxed focus:outline-none focus:border-brand-500 resize-none"
          />

          {/* Rodapé da saída: mesma altura do rodapé da entrada */}
          <div className="flex h-10 items-center justify-between gap-2">
            {editedOutput !== null ? (
              <button
                type="button"
                onClick={() => setEditedOutput(null)}
                className="h-10 px-2 rounded-xl text-xs font-bold text-brand-700 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/30 transition whitespace-nowrap"
                title="Descarta sua edição manual e volta ao texto formatado automaticamente"
              >
                Editado à mão · restaurar automático
              </button>
            ) : (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {parsedResult.kind === 'imaging'
                  ? 'Laudo de imagem condensado'
                  : parsedResult.detectedDates.length > 0
                  ? `Datas detectadas: ${parsedResult.detectedDates.join(', ')}`
                  : 'Cole um exame para começar'}
              </span>
            )}

            <button
              type="button"
              id="lab-btn-copy-output"
              disabled={!displayOutput.trim()}
              onClick={() => triggerAutoCopy(displayOutput)}
              className="h-10 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-sm transition whitespace-nowrap shrink-0"
            >
              {justCopied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copiar texto</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Privacidade e limites, claros na tela: no site estático não há
          servidor nem chave de IA (embutir chave vazaria para qualquer
          visitante); a leitura é local com conferência automática. */}
      <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
        Privacidade: a transcrição roda só neste navegador (texto, PDF e OCR
        local), com unidade de cada exame e aviso quando um valor é duvidoso
        ou um item não é reconhecido.{' '}
        {aiAvailable === true ? (
          <>
            Apenas o botão <strong>IA avançada</strong> envia o texto ou a
            imagem do exame para a API do Gemini (Google) — evite incluir nome
            ou documento do paciente e confira o resultado antes de colar no
            prontuário.
          </>
        ) : (
          <>
            A <strong>IA avançada</strong> só existe na versão com servidor
            (AI Studio); nesta versão pública ela fica desligada para nenhuma
            chave ficar exposta no site.
          </>
        )}{' '}
        Confira sempre o texto antes de colar no prontuário.
      </p>
    </section>
  );
};
