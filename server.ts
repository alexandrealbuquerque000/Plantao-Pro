import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function buildLabSystemInstruction(options: {
  mode?: string;
  showDifferential?: boolean;
  separator?: string;
}): string {
  const sep = options.separator || ' | ';
  const diffRule =
    options.showDifferential === false
      ? 'Omitir completamente o diferencial leucocitário (exibir apenas LEUCO com contagem total).'
      : 'Leucocitograma (REGRA CRÍTICA): omitir obrigatoriamente todos os valores absolutos (/mm³ ou /uL) e exibir EXCLUSIVAMENTE a porcentagem (%) entre parênteses logo após LEUCO usando siglas curtas: BAST, SEG, LINF, MON, EOS, BASO, MIELO, METAMIELO. Ex: LEUCO 14.200 (BAST 6% / SEG 78% / LINF 11% / MON 5% / EOS 0% / BASO 0%).';

  const modeRule =
    options.mode === 'abnormal'
      ? 'Exibir SOMENTE os exames com valores fora da faixa de referência fisiológica padrão ou positivos/reagentes.'
      : options.mode === 'complete'
      ? 'Incluir todos os exames e índices hematimétricos encontrados (VCM, HCM, CHCM, RDW, proteínas, etc.).'
      : 'Modo Padrão Enxuto: priorizar os exames principais e omitir índices hematimétricos (VCM, HCM, CHCM, RDW) se normais.';

  return `Você é um motor determinístico de transcrição médica hospitalar para prontuário eletrônico (MV, Tasy, G2i, SoulMV).
Converta o exame laboratorial ou laudo de imagem enviado (texto ou imagem) obedecendo RIGOROSAMENTE estas regras:
1. SAÍDA 100% EM CAIXA ALTA (CAPSLOCK), pronta para colar no prontuário.
2. CABEÇALHO COM DATA DA COLETA: iniciar no formato exato "LAB (DD/MM): " (omitir o ano). Se houver múltiplas datas, gerar uma linha por data em ordem cronológica. Se não houver data, usar "LAB (--/--): ".
3. SIGLAS ULTRA-CONDENSADAS: HB, HT (com %), ERIT, VCM, HCM, CHCM, RDW, VPM, RETIC, LEUCO, PLQ, CR, UR, NA, K, CA, CAI, MG, P, CL, BICARB, TGO, TGP, BT, BD, BI, FA, GGT, ALB, PT, GLOB, AMIL, LIP, LDH, PCR, VHS, PROCAL, FERRIT, FERRO, CTLF, IST, D-DIM, TP, INR, TTPA, FIBRIN, TROP, CK, CKMB, BNP, NT-PROBNP, LACT, GLIC, HBA1C, TSH, T4L, T3L, AC URICO, COL TOT, HDL, LDL, VLDL, TRIG, VIT D, B12, FOLATO, CORTISOL, PSA, PROT 24H, REL PROT/CREAT, UROC, HEMOC, BHCG, VDRL, HIV, HBSAG, ANTI-HCV, ANTI-HBS, ANTI-HBC, SIFILIS, TIPAGEM, COOMBS IND, DENGUE NS1, GBS.
4. GASOMETRIA: formatar em linha própria como "GASO ART (DD/MM): PH ... | PCO2 ... | PO2 ... | HCO3 ... | BE ... | SAT ...% | LACT ..." (ou GASO VEN).
5. URINA (EAS): "EAS (DD/MM): DENS ... | PH ... | LEUCO ... | HEM ... | NIT ... | PROT ...".
6. ${diffRule}
7. ${modeRule}
8. LIMPEZA: Omitir completamente valores de referência, métodos, nomes de bioquímicos e notas de rodapé. Simplificar 0,0 / 0,00 para 0 (ou 0%). Separar os exames com "${sep}".
9. LAUDOS DE IMAGEM (RX, TC, RM, USG, ECO, ECG): formatar como "MODALIDADE REGIÃO (DD/MM): CONCLUSÃO / ACHADOS PRINCIPAIS ENXUTOS".
10. UNIDADE OBRIGATÓRIA em cada exame (ex.: HB 11,4 G/DL, PLQ 83.000 /MM3, CR 1,45 MG/DL, NA 138 MEQ/L, PCR 84,5 MG/L). Preserve a unidade do laudo; nunca converta o valor para outra unidade.
11. MILHAR BRASILEIRO: ponto separa milhar e vírgula separa decimal. 83000 e 83.000 são o mesmo valor (exibir 83.000); 83 mil/mm³ ou 83 x10³/µL também é 83.000 /MM3. NUNCA truncar dígitos (83000 jamais vira 830).
12. NÃO OMITIR nenhum exame presente no laudo. Se um valor estiver ilegível, ambíguo ou implausível, escreva o que leu seguido de [CONFERIR] em vez de chutar.
13. FIDELIDADE ABSOLUTA: Nunca inventar números, diagnósticos ou condutas. Retorne APENAS o texto final transcrito, sem introduções ou markdown.`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/labs/ai-status', (_req, res) => {
    res.json({ available: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/labs/ai-transcribe', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'Modo IA Avançada indisponível sem chave configurada no ambiente.',
      });
      return;
    }

    const { text, imageBase64, mimeType, mode, showDifferential, separator } =
      req.body as {
        text?: string;
        imageBase64?: string;
        mimeType?: string;
        mode?: string;
        showDifferential?: boolean;
        separator?: string;
      };

    if ((!text || !text.trim()) && !imageBase64) {
      res.status(400).json({
        error: 'Envie um texto de exame ou uma imagem para transcrever.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const parts: Array<
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
      > = [];

      if (imageBase64) {
        const cleanedB64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
        parts.push({
          inlineData: {
            mimeType: mimeType || 'image/png',
            data: cleanedB64,
          },
        });
      }

      parts.push({
        text: text?.trim()
          ? `Transcreva este exame seguindo estritamente as regras:\n\n${text.trim()}`
          : 'Leia esta imagem de exame médico e transcreva seguindo estritamente as regras.',
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction: buildLabSystemInstruction({
            mode,
            showDifferential,
            separator,
          }),
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const formatted = (response.text ?? '')
        .replace(/^```[\w]*\n?/i, '')
        .replace(/```$/i, '')
        .trim()
        .toUpperCase();

      if (!formatted) {
        res.status(422).json({
          error: 'Não foi possível extrair exames legíveis deste conteúdo.',
        });
        return;
      }

      res.json({ formatted });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Falha na transcrição via IA.';
      res.status(502).json({ error: message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PlantãoPro server listening on port ${PORT}`);
  });
}

startServer();
