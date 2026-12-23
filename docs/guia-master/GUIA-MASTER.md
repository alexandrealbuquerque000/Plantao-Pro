# GUIA MASTER DE PLANTÃO — MedMuse

**Versão 2026.12.22 · Revisão clínica mensal todo dia 1º · Próxima revisão: 01/01/2027**

Guia médico único de plantão, estruturado e baseado em evidências, construído a partir das fontes da pasta **Plantão PS → Base de Conhecimento NotebookLM** do Drive (Protocolo de Urgências e Emergências Médicas — UPA Maringá 2023, 86 p.; Guia de Prescrições — Medway, 51 p.; Guia Internato GO; Modelo de Evolução Médica; e, da pasta-mãe, Guia de Prescrições e Condutas), com cada dose reconferida contra diretrizes sólidas citadas em cada seção. Redação original: nenhum texto das fontes comerciais foi reproduzido.

**Como usar no plantão:** busque pelo nome da síndrome ou do fármaco (Ctrl+F). Cada conduta traz dose, via, intervalo, máximo e referência curta. **[CONFERIR]** marca ponto que depende de protocolo local, antibiograma, apresentação da farmácia ou decisão de especialista — não prescreva esse item sem checar a fonte primária. Este guia apoia, não substitui, julgamento clínico, protocolo institucional nem bula oficial. Ajuste sempre por peso, função renal/hepática, idade gestacional, lactação, alergias e interações.

**Regras permanentes:** (1) nenhuma dose sem referência visível; (2) gestante sem dipirona oral de rotina — paracetamol é a 1ª escolha; (3) revisão clínica mensal dia 1º; (4) cada tema aparece uma única vez — medicação repetida entre grandes áreas é um verbete só, com regimes por contexto.

**Ecossistema MedMuse (fonte única, tudo conectado):** a base estruturada vive no repositório do **Plantao_Pro** (`src/data/clinicalDatabase.json`: 120 medicações, 56 protocolos, 15 modelos) e este guia narrativo em `docs/guia-master/GUIA-MASTER.md`. Dele derivam: o site Plantao_Pro (https://alexandrealbuquerque000.github.io/Plantao-Pro/), a versão enxuta do **Dontpad MedMuse** (gerada por `npm run guia:dontpad`) e a cópia online em **Google Docs** na pasta Plantão PS do Drive. Fonte nova ou correção entra uma vez na base, passa pelas travas de `npm run guia:validar` (duplicidade, referência obrigatória, link de protocolo íntegro, dipirona oral fora de GO) e propaga para site, Dontpad e Docs. Passo a passo completo em `docs/guia-master/README.md` do repositório.

## Sumário

- **Parte I — Emergência e clínica do adulto:** ABCDE/choque/sepse, vasoativas e diluições, eletrólitos, cardiologia, neurologia, respiratório, endócrino, anafilaxia, GI/hepatologia/urologia, infectologia e ATB por foco, hematologia/anticoagulação, analgesia, SRI/sedoanalgesia, intoxicações, temperatura/trauma, checklist de prescrição segura.
- **Parte II — Ginecologia e obstetrícia:** síndromes hipertensivas, hemorragia pós-parto, TPP/RPMO/GBS, infecções na gestação, DIP/vulvovaginites, abortamento/ectópica, hiperêmese, analgesia e altas, contracepção, tabela rápida de doses e modelos para copiar e colar (MV/G2i).
- **Parte III — Outras grandes áreas:** pediatria, trauma/cirurgia, **bronquiectasia completa**, psiquiatria, urologia/nefrologia, dermato/oftalmo/ORL/odonto, geriatria e cuidados paliativos.
- **Apêndices:** inventário das fontes, divergências/erros encontrados e corrigidos (não propagar), pendências [CONFERIR].

---

# PARTE I — EMERGÊNCIA E CLÍNICA DO ADULTO

## 3. Abordagem inicial: ABCDE, choque e sepse

### 3.1 ABCDE + monitorização (primeiros 5 min)
- **A** via aérea pérvia? Falar, aspirar, cânula, IOT se Glasgow ≤8, hipoxemia refratária, perda de reflexos, choque grave. **B** FR, SpO₂, ausculta, capnografia se disponível; O₂ titulado: alvo geral 94–98%; DPOC/hipercapnia 88–92%; asma 93–95%; SCA só se SpO₂<90%. **C** PA, FC, perfusão, 2 acessos calibrosos, ECG 12 derivações ≤10 min se dor torácica/choque/arritmia, monitor/desfibrilador. **D** Glasgow, pupilas, glicemia capilar imediata, temperatura. **E** exposição, sangramento, rash, edema, foco infeccioso, trauma.
- Coletar em paralelo: história dirigida (alergia, medicações, anticoagulante, última dose, gestação, comorbidades), lactato, gasometria, hemograma, eletrólitos, função renal/hepática, coagulação, troponina/BNP conforme síndrome, culturas antes de ATB sem atrasá-lo, imagem dirigida. Não atrasar adrenalina (anafilaxia), ATB (sepse/meningite), reperfusão (SCA/AVC), dextrose (hipoglicemia) por exame complementar.
- Reavaliar após cada intervenção e registrar horário/dose/resposta. [Ref.: Surviving Sepsis Campaign 2021; AHA ACLS; GINA/GOLD]

### 3.2 Choque — reconhecer e classificar
Sinais: PAS<90 ou PAM<65 mmHg, FC>100, FR>22, enchimento capilar>2 s, pele fria/marmórea, oligúria<0,5 mL/kg/h, confusão, lactato>2 mmol/L. Tipos: **distributivo** (sepse, anafilaxia), **cardiogênico** (IAM, arritmia, valvopatia), **hipovolêmico/hemorrágico**, **obstrutivo** (TEP maciço, tamponamento, pneumotórax hipertensivo). POCUS/eco à beira-leito, ECG, Rx tórax, USG abdominal quando mudam conduta.
- Cristaloide balanceado (Ringer lactato/Plasma-Lyte preferido a SF em grande volume) em bolus 250–500 mL com reavaliação de responsividade (PA, perfusão, diurese, pulmão, veia cava/eco), exceto hemorragia (sangue + controle do foco + tranexâmico) e EAP cardiogênico (não “encher”).
- Vasopressor precoce se PAM<65 apesar de volume inicial: **noradrenalina 1ª escolha**, pode começar periférica em veia calibrosa proximal enquanto providencia CVC (§4). Alvo PAM ≥65 mmHg (maior só individualizado, ex. hipertenso crônico/lesão renal em evolução).
- Tratar causa em paralelo: ATB/foco, adrenalina IM, reperfusão coronária, dreno de tórax, pericardiocentese, trombólise/embolectomia, hemostasia. [SSC 2021]

### 3.3 Sepse e choque séptico — pacote da 1ª hora
Suspeita de infecção + disfunção orgânica (qSOFA/SOFA/NEWS como apoio, nunca triagem única). **Choque séptico:** vasopressor para PAM≥65 + lactato>2 apesar de volume adequado.
1. Lactato (repetir 2–4 h se >2), hemoculturas 2 pares + culturas do foco **antes** do ATB se não atrasar >45 min.
2. **ATB IV amplo espectro ≤1 h** se choque/sepse provável (≤3 h se sepse possível sem choque, após avaliação rápida), conforme foco e antibiograma local (§12). Descalonar em 48–72 h.
3. Cristaloide **30 mL/kg nas primeiras 3 h** se hipotensão ou lactato≥4, em bolus reavaliados; individualizar em IC/DRC/idoso (não é “infundir cego até acabar”).
4. Noradrenalina se PAM<65 durante/após volume; adicionar **vasopressina 0,03 U/min** quando noradrenalina ~0,25–0,5 mcg/kg/min; adrenalina como 3º agente ou dobutamina se disfunção miocárdica/baixo débito persistente.
5. Controle de foco o mais cedo possível (drenagem, desobstrução urinária/biliar, retirar cateter, cirurgia). Hidrocortisona **50 mg IV 6/6 h** (200 mg/dia) se choque refratário com vasopressor contínuo. Glicemia alvo 144–180 mg/dL em crítico; profilaxia TEV/úlcera conforme risco; não usar bicarbonato de rotina (considerar se pH≤7,2 com IRA grave, especialista).
- Gestação: sepse materna é emergência obstétrica — ATB precoce, volume cauteloso, envolver GO/UTI, avaliar foco uterino/urinário/coriamnionite. [SSC 2021; MS/ILAS sepse]

### 3.4 PCR — adulto (ACLS)
- RCP imediata 100–120/min, profundidade 5–6 cm, retorno total, minimizar pausas, desfibrilador/monitor. Ritmo chocável (FV/TV sem pulso): choque bifásico 120–200 J (monofásico 360 J), RCP 2 min, adrenalina **1 mg IV/IO 3–5/3–5 min**, amiodarona **300 mg IV** (2ª dose 150 mg) ou lidocaína 1–1,5 mg/kg (2ª 0,5–0,75 mg/kg) se FV/TV refratária. Não chocável (AESP/assistolia): adrenalina 1 mg o quanto antes, buscar 5H/5T (hipovolemia, hipóxia, H⁺, hipo/hipercalemia, hipotermia; trombose coronária/pulmonar, tamponamento, tensão pneumotórax, tóxicos).
- Via aérea avançada sem interromper compressões; capnografia (ETCO₂ baixo persistente = má qualidade/futilidade a discutir; subida brusca sugere RCE). Acesso IO se IV difícil. Não usar bicarbonato/cálcio/atropina de rotina.
- Pós-RCE: ECG 12D, reperfusão se STEMI/suspeita coronária, PAM≥65, SpO₂ 94–98%, normocapnia, glicemia controlada, temperatura controlada/evitar febre conforme protocolo, UTI, investigar causa (TC, laboratório, toxicologia). Gestante ≥20 sem.: deslocamento uterino manual à esquerda, via aérea difícil, cesárea perimortem ≤5 min se sem RCE e útero acima do umbigo (equipe GO). [AHA ACLS 2020/atualizações]

## 4. Drogas vasoativas e vasodilatadores — diluições de referência

> Conferir apresentação local. Fórmula universal: **mL/h = dose(mcg/kg/min) × peso(kg) × 60 ÷ concentração(mcg/mL)**. Prescrever droga, concentração final, dose e alvo (PAM/FC), não só mL/h.

| Droga | Diluição prática (concentração) | Dose adulto | Notas |
|---|---|---|---|
| Noradrenalina | 16 mg + SG5% até 250 mL (**64 mcg/mL**); concentrada 32 mg/250 mL (128 mcg/mL) | 0,05–2 mcg/kg/min, titular PAM≥65; sem teto rígido, reavaliar causa se dose alta | 1ª escolha choque distributivo/cardiogênico com hipotensão; periférica temporária ok; extravasamento: parar, aspirar, fentolamina local [CONFERIR protocolo] |
| Adrenalina infusão | 6 mg até 100 mL (**60 mcg/mL**; 1 mL/h=1 mcg/min) | 1–20 mcg/min (≈0,02–0,3 mcg/kg/min), titular | Choque refratário, bradicardia instável, anafilaxia refratária; arritmia, lactato sobe por β₂ (não confundir com piora) |
| Adrenalina push-dose | 1 mg até 100 mL (**10 mcg/mL**) | 5–20 mcg IV (0,5–2 mL) a cada 2–5 min, ponte curta | Só com monitor e seringa rotulada; risco de erro 10× — preferir infusão |
| Vasopressina | 20 U até 100 mL (**0,2 U/mL**) | 0,01–0,04 U/min; usual **0,03 U/min** (9 mL/h) | 2º agente sepse; isquemia digital/esplâncnica, hiponatremia |
| Dobutamina | 1.000 mg até 250 mL (**4 mg/mL**) ou 250 mg/250 mL (1 mg/mL) | 2,5–20 mcg/kg/min | Baixo débito/IC com hipoperfusão; pode hipotender (vasodilata) — associar noradrenalina se PAM baixa; taquiarritmia |
| Dopamina | 250 mg até 250 mL (**1 mg/mL**) | 5–20 mcg/kg/min | Reserva: bradicardia instável/choque com bradicardia; mais arritmia/mortalidade que noradrenalina em sepse; “dose renal” não existe |
| Nitroglicerina IV | 50 mg até 250 mL (**200 mcg/mL**) | 5–200 mcg/min, titular dor/PA | SCA com dor/hipertensão/EAP; evitar VD, hipotensão, PDE5 recente (sildenafil/vardenafil 24 h, tadalafil 48 h); tolerância, cefaleia |
| Nitroprussiato | 50 mg até 250 mL SG5% (**200 mcg/mL**), proteger luz | 0,25–10 mcg/kg/min; **10 mcg/kg/min só ≤10 min** | Emergência hipertensiva/dissecção (após betabloqueio); cianeto se prolongado/DRC/hepatopatia; monitorização invasiva |
| Esmolol | 2.500 mg até 250 mL (**10 mg/mL**) | Bolus 250–500 mcg/kg em 1 min (opcional), infusão 50–300 mcg/kg/min | Dissecção aórtica, taquiarritmia; evitar IC aguda descompensada/broncoespasmo grave/bradicardia |

[SSC 2021; AHA/ACC IC e SCA; bulas ANVISA]

## 5. Distúrbios hidroeletrolíticos e ácido-básicos

### 5.1 Sódio
**Hiponatremia** (Na<135): classificar volemia, osmolaridade, TSH/cortisol, diuréticos, SIADH, hipotireoidismo, insuficiência adrenal. Sintomática grave (convulsão, coma, vômitos, cefaleia intensa): **NaCl 3% 100–150 mL IV em 10–20 min**, repetir até melhora ou ↑Na 4–6 mEq/L nas primeiras horas, com dosagem seriada. Limite de correção: **≤10 mEq/L/24 h** (≤8 se alto risco de mielinólise: alcoolismo, desnutrição, hipocalemia, hepatopatia). Suspender tiazídico, restringir água livre se SIADH/euvolemia, repor volume com SF se hipovolemia. Preparo NaCl 3%: 445 mL SF0,9% + 55 mL NaCl20% ≈500 mL a ~513 mEq/L [conferir farmácia]. Adrogué-Madias estima, não substitui dosagem 2/2–4/4 h no início.
**Hipernatremia** (Na>145): déficit de água livre = água corporal total × [(Na/140)−1] (ACT ≈0,6×peso homem jovem, 0,5 mulher/idoso, 0,45 idosa). Corrigir hipovolemia primeiro com cristaloide isotônico; depois água livre VO/SNG ou SG5%/NaCl0,45% IV, queda **≤10–12 mEq/L/24 h** (≤0,5/h) se crônica; tratar causa (diabetes insípido: desmopressina especialista). [European guideline hyponatraemia; KDIGO]

### 5.2 Potássio — hipocalemia
K 3,0–3,4 sem sintomas/ECG: VO KCl 20–40 mEq/dose, repetir conforme dosagem (xarope 6% ≈12 mEq/15 mL; cápsula 600 mg ≈8 mEq). K<3,0, sintomas, ECG alterado, digital, cardiopatia: IV KCl **10 mEq/h periférico** (concentração ≤80 mEq/L) ou até **20 mEq/h central monitorizado** (≤120 mEq/L), repor Mg junto (hipomagnesemia perpetua perda renal). Exemplo: 40 mEq em 500 mL SF em 4 h periférico. Evitar glicose no diluente (shift intracelular). Corrigir causa (diurético, vômitos/diarreia, alcalose, insulina/β₂). Renal oligúrico: repor devagar e dosar frequente. [KDIGO controversies K]

### 5.3 Cálcio, magnésio, fósforo
- **Hipocalcemia sintomática** (tetania, QT longo, convulsão, hipotensão): gluconato de cálcio 10% **1–2 g IV (10–20 mL) diluído em 100 mL, 10–20 min**, repetir/dosar Ca iônico; manutenção conforme especialista (ex. infusão lenta). Cloreto de cálcio 10% 1 g (10 mL) tem ~3× cálcio elementar do gluconato — preferir veia central/grossa, extravasamento necrosa. Corrigir Mg, vitamina D/PTH conforme causa. Não misturar com bicarbonato/fosfato na mesma via.
- **Hipercalcemia grave** (Ca total >14 mg/dL ou sintomas): SF 200–300 mL/h se tolerar (alvo diurese 100–150 mL/h), calcitonina 4 UI/kg SC/IM 12/12 h (efeito rápido, taquifilaxia), bisfosfonato IV (ácido zoledrônico 4 mg, ajuste renal) ou denosumabe especialista; suspender tiazídico/lítio/vitamina D; furosemida só após euvolemia e se sobrecarga. [Endocrine Society]
- **Hipomagnesemia:** Mg<1,0 mg/dL ou sintomática: MgSO₄ **4–8 g IV em 12–24 h**; 1,0–1,5: 2–4 g em 4–12 h; 1,6–1,9: 1–2 g em 1–2 h (diluir 100 mL). Reduzir em DRC; monitorar reflexos/PA/respiração em dose alta. Ampolas: 10%=1 g/10 mL, 20%=2 g, 50%=5 g.
- **Hipofosfatemia grave** (<1,0 mg/dL ou fraqueza respiratória/rabdomiólise): fosfato IV lento com monitorização Ca/K/renal [CONFERIR sal disponível — fosfato de potássio 20%: 10 mL ≈20 mEq K e ~310 mg P elementar; contar o K infundido]. VO se leve e TGI funcionante. Síndrome de realimentação: repor P/K/Mg e tiamina antes de nutrir agressivo.

### 5.4 Hipercalemia (K≥5,5 ou ECG alterado)
Confirmar sem hemólise, ECG + monitor, suspender IECA/BRA/espironolactona/trimetoprima/AINE/suplemento K, dieta pobre K.
1. **Proteger coração** se ECG alterado ou K≥6,5: gluconato de cálcio 10% **30 mL IV em 10 min** (ou cloreto 10 mL em 5 min, preferir peri-PCR/central); repetir ECG em 5–10 min e nova dose se persistir. Não baixa K; dura 30–60 min.
2. **Shift:** insulina regular **10 U IV + glicose 25 g IV** em 15–30 min (se glicemia<250 mg/dL; monitorar glicemia até 6 h, infusão de SG10% se glicemia inicial baixa); salbutamol nebulizado **10–20 mg** adjuvante; bicarbonato 50–100 mEq IV só se acidose metabólica importante.
3. **Remover:** furosemida 40–80 mg IV se diurese/volume permitir; quelante GI se disponível (ciclossilicato de zircônio 10 g VO 8/8 h até 72 h ou patiromer 8,4 g/dia — início lento, não substituem medidas agudas; poliestirenossulfonato oral/retal é lento e tem risco intestinal, **nunca IV**); **hemodiálise urgente** se refratário, oligúria/DRC, K≥6,5 persistente ou ECG grave.
Dosar K 1, 2, 4, 6 h; rebote é regra quando shift acaba. [UK Kidney Association hyperkalaemia; KDIGO]

### 5.5 Ácido-básico (leitura rápida)
Gasometria + eletrólitos + ânion gap (Na−Cl−HCO₃), lactato, cetonas, função renal. Acidose metabólica com AG alto: lactato, cetoacidose, renal, tóxicos (metanol/etilenoglicol/salicilato). Sem AG: diarreia, ATR, SF em excesso. Bicarbonato IV não é rotina: considerar pH<7,1 com instabilidade, hipercalemia, intoxicação por tricíclico/salicilato (alcalinização urinária especialista), CAD pH<6,9–7,0. Ventilação compensa: não “normalizar” PaCO₂ cronicamente retido de forma abrupta.

## 6. Cardiologia de emergência

### 6.1 Dor torácica e SCA
ECG ≤10 min, monitor, acesso, troponina seriada (alta sensibilidade), Rx tórax, não atrasar reperfusão por troponina no STEMI. O₂ só SpO₂<90%. **AAS 162–325 mg mastigado** (prática BR: 200–300 mg) salvo alergia/sangramento ativo; depois 75–100 mg/dia.
- **STEMI/equivalente:** reperfusão imediata. Angioplastia primária se porta-balão ≤90 min (≤120 min com transferência); senão **fibrinólise ≤30 min da chegada** se sintomas ≤12 h e sem contraindicação, depois transferência/angiografia 2–24 h. Tenecteplase IV bolus por peso: <60 kg 30 mg; 60–69: 35; 70–79: 40; 80–89: 45; ≥90: 50 mg; **meia dose se ≥75 anos**. Alternativa alteplase 15 mg bolus + 0,75 mg/kg/30 min (máx. 50 mg) + 0,5 mg/kg/60 min (máx. 35 mg). Com fibrinólise: clopidogrel ataque 300 mg (≥75 a: 75 mg, sem ataque), anticoagulação enoxaparina (<75 a: 30 mg IV + 1 mg/kg SC 12/12 h, teto 100 mg nas 2 primeiras; ≥75 a: 0,75 mg/kg SC 12/12 h, teto 75 mg, sem bolus; ClCr<30: 1 mg/kg/dia) **ou** HNF 60 U/kg (máx. 4.000 U) + 12 U/kg/h (máx. 1.000 U/h), TTPa 1,5–2×.
- **SCA sem supra:** estratificar risco (GRACE, troponina, ECG, instabilidade). DAPT + anticoagulação conforme estratégia invasiva e risco hemorrágico: ticagrelor 180 mg ataque →90 mg 12/12 h **ou** clopidogrel 300–600 mg →75 mg/dia (prasugrel 60 mg →10 mg/dia só com anatomia conhecida/ICP planejada, sem AVC/AIT prévio, cautela ≥75 a/<60 kg). Anticoagulante: enoxaparina 1 mg/kg SC 12/12 h (ajuste renal/idade) ou HNF conforme ICP. Não dar fibrinolítico sem supra.
- Adjuntos: nitroglicerina SL 0,4 mg 5/5 min até 3× ou IV se dor/hipertensão/EAP e sem contraindicação; morfina só dor refratária (2–4 mg IV titulada, atrasa absorção de P2Y12); betabloqueador oral precoce se sem IC aguda/bradicardia/hipotensão/broncoespasmo (não IV de rotina); estatina alta intensidade (atorvastatina 80 mg), IECA se hipertensão/IC/diabetes/FEVE baixa após estabilizar. Tratar arritmia/choque; choque cardiogênico: noradrenalina, reperfusão urgente, UTI/hemodinâmica.
- Contraindicações absolutas fibrinólise IAM: hemorragia intracraniana prévia, AVCi ≤3 meses (exceto ≤4,5 h), lesão vascular/neoplasia intracraniana, TCE/cirurgia craniofacial grave ≤3 meses, sangramento ativo/diátese, dissecção aórtica suspeita, hipertensão grave refratária. [ACC/AHA/ACEP SCA 2025; ESC SCA 2023; SBC]

### 6.2 Arritmias
**Instável** (hipotensão, dor isquêmica, IC aguda, alteração mental) com taquiarritmia: cardioversão sincronizada sedada (QRS estreito regular 50–100 J; estreito irregular 120–200 J; largo regular 100 J; largo irregular = desfibrilação). Bradicardia instável: atropina 1 mg IV 3–5/3–5 min (máx. 3 mg), se falha dopamina 5–20 mcg/kg/min ou adrenalina 2–10 mcg/min ou marca-passo transcutâneo → transvenoso/cardiologia.
- **TSV regular estável:** manobra vagal modificada → adenosina 6 mg IV rápido + flush/elevação membro →12 mg →12 mg; se falha/recorrência, betabloqueador ou diltiazem conforme PA/IC, cardiologia. Evitar adenosina/verapamil em FA pré-excitada (WPW) — procainamida/cardioversão especialista.
- **FA/flutter alta resposta:** tratar causa (sepse, tireoide, álcool, IC, TEP). Controle frequência: metoprolol 2,5–5 mg IV lento (repetir até 15 mg) ou diltiazem 0,25 mg/kg IV em 2 min (2ª 0,35 mg/kg) se sem IC descompensada/hipotensão; digoxina/deslanosídeo se IC/hipotensão (deslanosídeo total 0,8–1,6 mg IV lento fracionado, [CONFERIR apresentação]); amiodarona se IC grave ou falha. Anticoagulação por CHA₂DS₂-VASc/sangramento e cardioversão só com duração <48 h ou anticoagulação/ETE conforme protocolo — instável cardioverte já, anticoagula depois.
- **TV monomórfica estável:** amiodarona 150 mg IV em 10 min, repetir se necessário, manutenção 1 mg/min 6 h →0,5 mg/min (máx. ~2,2 g/24 h); corrigir K>4, Mg>2; procainamida/lidocaína alternativas especialista. Torsades: MgSO₄ **2 g IV em 10–15 min**, suspender QT-prolongantes, K 4,5–5, isoproterenol/marca-passo overdrive se recorrente bradicárdica [CONFERIR].
- **Bradicardias/BAV:** suspender betabloqueador/diltiazem/digoxina, tratar hipercalemia/isquemia/hipotireoidismo/intoxicação; BAV avançado sintomático não espera atropina para preparar marca-passo. [AHA ACLS; ESC FA]

### 6.3 IC descompensada e EAP
Perfil quente/frio × seco/úmido. Sentar, O₂/VNI (CPAP/BiPAP) se hipoxemia/desconforto sem contraindicação, monitor, ECG, troponina, BNP, Rx, eco/POCUS, função renal/eletrólitos.
- Congesto e PA adequada/alta: furosemida IV **20–40 mg** se sem uso prévio ou **1–2,5× dose oral diária** em bolus, titular diurese 100–150 mL/h nas primeiras horas; nitroglicerina IV se hipertenso/EAP. Evitar morfina de rotina.
- Hipoperfusão/choque cardiogênico: noradrenalina para PAM, dobutamina se baixo débito, reperfusão se isquemia, UTI; volume só se claramente hipovolêmico e reavaliando pulmão. Suspender/ajustar betabloqueador/IECA conforme perfusão/renal/K, sem suspender tudo automaticamente no congesto normotenso.
- Tratar gatilho: SCA, arritmia, hipertensão, infecção, anemia, tireoide, má adesão, AINE/álcool. [ACC/AHA/HFSA IC; SBC IC]

### 6.4 Crise hipertensiva
**Emergência** = PA muito alta + lesão aguda de órgão-alvo (encefalopatia, AVC, SCA, EAP, dissecção, IRA, retinopatia grave, eclâmpsia): UTI, redução controlada IV — regra geral **≤25% na 1ª hora**, depois ~160×100 em 2–6 h, normalizar em 24–48 h; exceções: dissecção (FC<60 e PAS 100–120 rápido, esmolol antes de vasodilatador), AVC isquêmico (§7.2), hemorragia intracerebral (especialista), eclâmpsia (GO). Drogas: nitroprussiato, nitroglicerina (SCA/EAP), hidralazina 5–10 mg IV (gestação/cautela taquicardia reflexa), metoprolol/esmolol, furosemida se congestão. **Urgência** sem lesão aguda: não baixar rápido no PS; retomar medicação oral, analgesia/ansiolítico se indicado, reavaliar e seguimento curto. Não usar nifedipina sublingual/captopril “teste” para derrubar número. [AHA hipertensão; SBC]

### 6.5 Síndrome aórtica aguda
Dor torácica/dorsal súbita lancinante, diferença de PA/pulsos, déficit neurológico, sopro aórtico novo. Não dar antiagregante/anticoagulante/fibrinolítico até excluir. Angio-TC de aorta se estável; eco transesofágico/cirurgia vascular/cardiaca imediatos se instável. Tipo A: cirurgia. Tipo B não complicada: controle FC/PA (esmolol IV → nitroprussiato), analgesia, UTI. [ACC/AHA aorta]

## 7. Neurologia de emergência

### 7.1 Convulsão e status epilepticus
Proteger via aérea, O₂, lateralizar, glicemia imediata, acesso, monitor; não colocar objeto na boca. Crise ≥5 min ou repetida sem recuperar consciência = status: tratar por tempo.
- **0–5 min (1ª linha):** lorazepam 0,1 mg/kg IV (máx. 4 mg/dose, repetir 1×) **ou** diazepam 0,15–0,2 mg/kg IV (máx. 10 mg/dose, repetir 1×) **ou**, sem acesso, midazolam **10 mg IM** (>40 kg; 5 mg 13–40 kg) / intranasal/bucal conforme apresentação. Tiamina 100 mg IV antes/junto de glicose se alcoolismo/desnutrição e hipoglicemia.
- **5–20 min (2ª linha, uma droga em dose plena):** levetiracetam **60 mg/kg IV em 10 min (máx. 4.500 mg)** — preferido por segurança/gestação/idoso, ajuste renal na manutenção — **ou** fenitoína **20 mg/kg IV ≤50 mg/min** (idoso/cardiopata ≤25 mg/min; só SF, monitor ECG/PA; pode repetir 5–10 mg/kg) **ou** valproato **40 mg/kg IV em 10 min (máx. 3.000 mg)** — evitar gestante/mulher em idade fértil sem contracepção, hepatopatia, doença mitocondrial. Fenobarbital 15–20 mg/kg IV ≤50–100 mg/min é alternativa (depressão respiratória).
- **≥20–40 min refratário:** IOT + infusão anestésica (midazolam bolus 0,2 mg/kg →0,05–0,4 mg/kg/h titulada, ou propofol 1–2 mg/kg →2–10 mg/kg/h com cautela hemodinâmica/PRIS, ou pentobarbital especialista), EEG contínuo, UTI/neurologia. Não empilhar 2ª linha em doses homeopáticas atrasando anestesia.
- Investigar: eletrólitos (Na/Ca/Mg), glicemia, renal/hepática, álcool/abstinência, infecção, AVC/trauma, medicação/adesão, toxicologia, TC crânio após estabilizar (antes se trauma/focal/anticoagulado), punção lombar se meningite/encefalite suspeita sem contraindicação. Eclâmpsia: MgSO₄ é a droga (GO), não fenitoína. [AES status; ESETT; ABN]

### 7.2 AVC isquêmico agudo
Hora do último bem, NIHSS, glicemia, TC crânio sem contraste imediata + angio-TC se suspeita oclusão grande, sem atrasar trombólise. PA pré-trombólise **<185×110**; manter <180×105 por 24 h após.
- **Trombólise IV ≤4,5 h** (janelas estendidas só imagem avançada/especialista): tenecteplase **0,25 mg/kg IV bolus (máx. 25 mg)** ou alteplase **0,9 mg/kg (máx. 90 mg), 10% bolus + resto em 60 min**. Checklist: sem hemorragia/hipodensidade extensa, plaquetas≥100 mil, INR≤1,7, sem heparina terapêutica 48 h/DOAC recente, sem AVC/TCE/cirurgia intracraniana 3 meses, sem sangramento ativo, glicemia corrigida. Sem antiagregante/anticoagulante por 24 h pós-trombólise até TC de controle.
- **Trombectomia:** oclusão de grande vaso (carótida interna/M1, selecionados M2/basilar) ≤6 h e selecionados até 24 h — transferir já, trombólise não atrasa transferência.
- Sem reperfusão: PA permissiva até 220×120 (tratar se acima, reduzir ~15%/24 h, ou se outra emergência hipertensiva); AAS ataque 160–300 mg após excluir hemorragia →75–100 mg/dia; DAPT AAS+clopidogrel 21 dias só AVC minor (NIHSS≤3) ou AIT alto risco, início ≤24 h, sem trombólise; estatina alta intensidade; deglutição, glicemia 140–180, temperatura, profilaxia TEV mecânica/farmacológica no timing seguro, investigação etiológica (ECG/telemetria, eco, carótidas, FA). Anticoagulação para FA/cardioembólico: timing por tamanho infarto/hemorragia, neurologia.
- **AVC hemorrágico:** suspender/reverter anticoagulante (varfarina: vitamina K + CCP; dabigatrana: idarucizumabe [CONFERIR]; anti-Xa: andexanet/CCP protocolo), PA alvo especialista (geralmente PAS 130–150 se apresentação 150–220, evitar queda brusca), neurocirurgia, cabeceira 30°, tratar HIC/convulsão/hidrocefalia. [AHA/ASA AVC; ABN/SBN]

### 7.3 Hipertensão intracraniana / herniação
Cabeceira 30°, cabeça neutra, analgesia/sedação, normocapnia (hiperventilar só ponte breve na herniação), normotermia, Na 140–150, glicemia controlada, tratar convulsão. Osmoterapia: salina hipertônica 3% **250 mL IV em 15–20 min** ou manitol 20% **0,25–1 g/kg IV em 15–30 min** (evitar se hipotensão/IRA/anúria); NaCl 23,4% só central/protocolo. TC + neurocirurgia imediatos; corticoide só tumor/abscesso com edema vasogênico, não TCE/AVC. [Neurocritical Care Society]

### 7.4 Delirium e agitação aguda
Procurar causa (hipóxia, infecção, eletrólitos, glicemia, dor, retenção urinária, abstinência, medicação anticolinérgica, AVC). Medidas não farmacológicas, óculos/aparelho auditivo, mobilização, sono, família; evitar contenção prolongada/cateter desnecessário. Se risco iminente: haloperidol **0,5–2 mg VO/IM** (idoso 0,5 mg) titulando, ECG/QTc/K/Mg, evitar Parkinson/Lewy; alternativa olanzapina 2,5–5 mg ou quetiapina 12,5–25 mg VO em idoso [CONFERIR interações]; benzodiazepínico é tratamento de abstinência alcoólica/benzo, piora delirium comum. Agitação grave indiferenciada com risco: sedação monitorizada (cetamina/midazolam/droperidol conforme protocolo local [CONFERIR disponibilidade]) e investigação simultânea. [AGS Beers; NICE delirium]

### 7.5 Cefaleia, vertigem, lombalgia — bandeiras vermelhas
Cefaleia thunderclap, febre/rigidez, déficit focal, papiledema, trauma, anticoagulado, imunossupressão, gestante hipertensa: TC/angio-TC, punção lombar, imagem venosa conforme hipótese (HSA, meningite, trombose venosa cerebral, dissecção, arterite temporal >50 a com VHS/PCR e corticoide se suspeita visual). Enxaqueca: AINE/paracetamol, antiemético (metoclopramida 10 mg IV), triptano se sem contraindicação cardiovascular; evitar opioide.
Vertigem: diferenciar central (HINTS só examinador treinado, nistagmo vertical/direção variável, ataxia grave, déficit) de VPPB/neurite; meclizina/dimenidrinato curto prazo, manobra de Epley se VPPB, não sedar por dias.
Lombalgia: bandeiras (trauma, febre, câncer, imunossupressão, déficit progressivo, retenção urinária/anestesia em sela, anticoagulante) → imagem urgente/cirurgia. Sem bandeira: manter atividade, calor, AINE/paracetamol, relaxante curto se espasmo, sem imagem/opioide de rotina; cólica renal é §11.3. [ACEP cefaleia; ACP lombalgia]

## 8. Respiratório

### 8.1 Asma — exacerbação
Gravidade por fala, FR, FC, SpO₂, PFE/VEF₁, gasometria se grave/sonolento. O₂ alvo **93–95%**. Salbutamol: nebulizado **2,5–5 mg 20/20 min ×3** na 1ª hora (grave: contínuo 10–15 mg/h monitorizado) ou spray com espaçador 4–10 jatos repetidos. Ipratrópio **0,5 mg nebulizado 20/20 min ×3** em moderada-grave. Corticoide precoce ≤1 h: prednisona/prednisolona **40–50 mg VO/dia 5–7 dias** (IV metilprednisolona 40–80 mg/dia só se VO impossível/grave). MgSO₄ **2 g IV em 20 min** se grave/sem resposta e hipoxemia persistente. Considerar VNI/UTI/IOT se fadiga, PaCO₂ normal/subindo com esforço, acidose, alteração mental; cetamina é opção de indução broncodilatadora. Antibiótico só infecção bacteriana; não usar sedativo, mucolítico ou aminofilina de rotina. Alta: corticoide oral completar, corticoide inalatório de manutenção (não SABA isolado), técnica inalatória, plano de ação, retorno 2–7 dias. Gestante: tratar igual — hipóxia materna é o risco; salbutamol/ipratrópio/corticoide/Mg podem ser usados. [GINA 2025]

### 8.2 DPOC exacerbado
O₂ controlado alvo **88–92%**, gasometria. Salbutamol 2,5–5 mg + ipratrópio 0,5 mg nebulizados repetidos conforme resposta; prednisona **40 mg VO/dia 5 dias**. Antibiótico se ↑dispneia + ↑volume + purulência do escarro (ou 2 com purulência) ou ventilação mecânica: amoxicilina-clavulanato, doxiciclina ou macrolídeo conforme risco local/Pseudomonas prévia (esputo/cultura se grave). VNI se acidose respiratória hipercápnica pH<7,35 e PaCO₂>45 após terapia inicial, sem contraindicação; IOT se falha/contraindicação. Profilaxia TEV, tratar IC/TEP/pneumonia diferenciais, não sedar. [GOLD 2025]

### 8.3 Pneumonia adquirida na comunidade (PAC)
Estratifique PSI/CURB-65 + SpO₂, comorbidades, suporte social; Rx tórax, culturas/viral conforme gravidade. Sem gravidade e ambulatorial: amoxicilina ou doxiciclina/macrolídeo conforme resistência local e comorbidade [CONFERIR diretriz SBPT local]. Internado não grave: betalactâmico (ceftriaxona 1–2 g/dia ou ampicilina-sulbactam) + macrolídeo (azitromicina 500 mg/dia) ou fluoroquinolona respiratória selecionada. Grave/UTI: betalactâmico + macrolídeo (preferido) ou + fluoroquinolona; cobrir MRSA/Pseudomonas só com fator de risco/cultura prévia (vancomicina/linezolida; cefepime/piperacilina-tazobactam/meropenem conforme risco). Duração usual **≥5 dias** e afebril/estável 48 h. Corticoide: hidrocortisona em PAC grave selecionada conforme diretriz/UTI [CONFERIR], não rotina em toda PAC. Influenza: oseltamivir 75 mg VO 12/12 h 5 dias (ajuste renal), ideal ≤48 h mas tratar grave/internado mesmo depois. COVID: oxigênio, dexametasona 6 mg/dia até 10 dias se O₂ suplementar, anticoagulação profilática/terapêutica conforme protocolo vigente [CONFERIR]. [ATS/IDSA PAC; SBPT]

### 8.4 TEP e TVP
Suspeita: dispneia/dor pleurítica/hemoptise/taquicardia, perna edemaciada, risco (imobilidade, câncer, cirurgia, gestação/puerpério, estrogênio, TEV prévio). Wells/PERC + D-dímero só se probabilidade baixa/intermediária e resultado muda conduta; angio-TC pulmonar é exame principal; eco/POCUS se instável. **Instável (hipotensão/choque):** noradrenalina, volume cauteloso 250–500 mL, **trombólise sistêmica** alteplase 100 mg IV em 2 h (ou 0,6 mg/kg máx. 50 mg em 15 min em peri-PCR [CONFERIR protocolo]) se sem contraindicação, ou trombectomia/cirurgia/ECMO centro de referência; heparina IV. **Estável:** anticoagular já se suspeita alta e sem sangramento enquanto confirma: enoxaparina 1 mg/kg SC 12/12 h (ClCr<30: 1 mg/kg/dia; obesidade extrema/gestação: especialista/anti-Xa) ou HNF IV se trombólise possível/IRA grave, depois DOAC/varfarina conforme câncer/renal/gestação (gestante: HBPM, sem DOAC/varfarina). TVP: anticoagulação igual, compressão/meia só sintoma, investigar câncer dirigido por idade/sinais. Duração mínima 3 meses, reavaliar risco. [ESC TEP; ASH TEV]

## 9. Endócrino-metabólico

### 9.1 CAD e estado hiperosmolar hiperglicêmico (EHH)
CAD: diabetes/glicemia≥200 mg/dL + cetonas (β-hidroxibutirato≥3 mmol/L ou cetonúria≥2+) + pH<7,3 e/ou HCO₃<18. EHH: glicemia >600, osmolaridade >320, pH>7,3, sem cetose importante, desidratação grave. Buscar gatilho (infecção, omissão insulina, IAM, AVC, corticoide, iSGLT2 — CAD euglicêmica possível).
1. **Volume:** cristaloide isotônico 1 L na 1ª hora se hipovolemia/choque (bolus menores e reavaliação em IC/DRC/idoso), depois conforme Na corrigido/perfusao; EHH déficit maior, correção lenta da osmolaridade.
2. **Potássio antes da insulina:** K<3,5 → **segurar insulina**, repor K 10–20 mEq/h monitorizado até >3,5; K 3,5–5,0 → insulina + KCl 20–30 mEq/L no soro; K>5,0 → insulina sem K inicial, dosar 2 h. Alvo K 4–5.
3. **Insulina regular IV 0,1 U/kg/h** (100 U em 100 mL SF =1 U/mL; desprezar 20 mL iniciais da linha se protocolo local); bolus 0,1 U/kg opcional se acesso/infusão atrasar. CAD leve-moderada selecionada pode usar análogo rápido SC protocolo específico [CONFERIR]. Ao glicemia <250 mg/dL (CAD) ou <300 (EHH): adicionar dextrose 5–10% e reduzir insulina para ~0,05 U/kg/h, **sem parar** até resolver cetose.
4. Bicarbonato só pH<6,9–7,0 (100 mEq em 400 mL água destilada em 2 h, especialista); fosfato só <1,0 mg/dL com fraqueza/respiratório; Mg/Ca conforme dosagem. Manter basal SC durante infusão se já usa (evita rebote).
5. Monitorar glicemia 1/1 h, cetonas/gasometria/eletrólitos 2–4/4 h, balanço, nível consciência (edema cerebral: cefaleia/vômitos/bradicardia — manitol/salina hipertônica e UTI). **Resolução CAD:** cetonas <0,6 mmol/L + pH≥7,3 ou HCO₃≥18, paciente comendo; transição SC com sobreposição 1–2 h. [ADA/EASD crises hiperglicêmicas 2024; ADA Standards]

### 9.2 Hipoglicemia
Glicemia <70 mg/dL ou sintomas com suspeita: se consciente e deglute, 15 g carboidrato rápido VO, repetir 15 min. Sem via oral/acesso: glicose 50% **25 g IV** (50 mL) ou glicose 10% 250 mL (menos flebite), repetir e infundir SG10% se causa longa (sulfonilureia, insulina longa, renal). Sem acesso IV: glucagon **1 mg IM/SC** adulto. Octreotide em hipoglicemia por sulfonilureia refratária especialista. Investigar causa, observar recorrência (sulfonilureia/insulina longa: internação e glicose contínua). Tiamina se alcoolismo. [ADA]

### 9.3 Adrenal, tireoide e outros
- **Crise adrenal:** hidrocortisona **100 mg IV bolus →50 mg 6/6 h** (ou 200 mg/24 h infusão), SF 1 L rápido se hipotenso, dextrose se hipoglicemia, tratar gatilho; não atrasar corticoide por cortisol/ACTH (coletar antes se não atrasar). Fludrocortisona depois, quando hidrocortisona <50 mg/dia e VO possível.
- **Tempestade tireoidiana:** betabloqueador (propranolol 60–80 mg VO 4/4 h ou esmolol IV se IC/taquiarritmia monitorizada), tionamida (PTU preferido no 1º tri/tempestade [CONFERIR] ou metimazol), iodo **≥1 h depois** da tionamida, corticoide (hidrocortisona 100 mg 8/8 h), resfriamento/paracetamol, tratar gatilho, UTI/endócrino. Evitar AAS (desloca T4).
- **Mixedema grave:** levotiroxina IV + hidrocortisona até excluir insuficiência adrenal, suporte ventilatório/aquecimento passivo, UTI [CONFERIR dose endócrino].
- **Hipertermia maligna:** suspender gatilho, dantrolene **2,5 mg/kg IV repetir 5–10/5–10 min** até controle (máx. ~10 mg/kg), resfriar, tratar hipercalemia/acidose/rabdomiólise, UTI. [Endocrine Society; MHAUS]

## 10. Anafilaxia, alergia e angioedema
Critério clínico: exposição provável + pele/mucosa, respiratório, hipotensão ou GI persistente — não esperar todos. **Adrenalina 1 mg/mL IM vasto lateral: adulto 0,3–0,5 mg (0,01 mg/kg, máx. 0,5 mg), repetir 5–15/5–15 min** conforme resposta, sem teto arbitrário. Remover gatilho, decúbito com pernas elevadas (sentar se desconforto respiratório, lateral esquerdo se gestante/vômito), O₂, acesso, cristaloide bolus 500–1.000 mL reavaliado se hipotensão. Refratário: infusão adrenalina IV monitorizada (§4), via aérea precoce por edema laríngeo (anestesia/otorrino, cricotireoidostomia se impossível). Adjuntos **depois** da adrenalina: salbutamol nebulizado se broncoespasmo, anti-histamínico H1/H2 para pele, corticoide não previne bifásica e não é rotina. Betabloqueado refratário: glucagon 1–5 mg IV lento →5–15 **mcg/min**. Observar conforme gravidade (choque/respiratório: internação/UTI; demais 4–8 h individualizado), prescrever autoinjetor quando disponível, plano escrito, encaminhar alergologia, registrar gatilho. Urticária isolada sem anafilaxia: anti-histamínico 2ª geração, evitar corticoide prolongado. Angioedema por IECA: suspender IECA, adrenalina se via aérea/hipotensão, icatibanto/C1-inibidor/plasma conforme disponibilidade e especialista [CONFERIR]; não responde bem a anti-histamínico/corticoide. [WAO anafilaxia; AAAAI/ACAAI 2023]

## 11. Gastrointestinal, hepatologia e urologia

### 11.1 Hemorragia digestiva alta (HDA) e baixa (HDB)
ABC, 2 acessos calibrosos, tipagem/reserva, hemograma/coagulação/renal/lactato, suspender/reverter anticoagulante conforme gravidade. Transfusão restritiva: **Hb alvo 7–8 g/dL** (maior se SCA/choque/massiva), não “normalizar” Hb/INR. Cristaloide com reavaliação; IOT se hematêmese maciça/encefalopatia/aspiração.
- **Varicosa suspeita** (cirrose/hipertensão portal): vasoativo imediato **antes** da endoscopia — terlipressina **2 mg IV 4/4 h 48 h →1 mg 4/4 h, total 2–5 dias** (1 mg se <50 kg; cautela isquemia/hiponatremia/gestação) **ou** octreotide **50 mcg IV bolus →50 mcg/h 2–5 dias** — + ceftriaxona **1 g IV/dia até 7 dias**; endoscopia **≤12 h** após ressuscitar, ligadura elástica; falha: balão tamponamento ponte, TIPS precoce/resgate centro de referência. Não dar PFC para corrigir INR, não tranexâmico de rotina.
- **Não varicosa:** IBP IV (omeprazol/pantoprazol 80 mg bolus →8 mg/h ou doses intermitentes altas conforme endoscopia/protocolo [CONFERIR]), eritromicina 250 mg IV 30–120 min pré-endoscopia se sem QT longo, endoscopia ≤24 h (urgente se instável). Forrest Ia–IIb: terapia endoscópica + IBP infusão 72 h.
- **HDB:** maioria para espontaneamente; estratificar choque/comorbidade, TC-angio se sangramento ativo/instável, colonoscopia após preparo se estável, cirurgia/radiologia intervencionista se refratário. Toque retal, excluir HDA maciça com melena/choque. [Baveno VII; ACG HDA/HDB; ESGE]

### 11.2 Abdome agudo, pancreatite, colecistite/colangite, apendicite/obstrução
Analgesia não mascara diagnóstico — tratar dor, antiemético, jejum se cirúrgico provável, antibiótico só infecção/perfuração/isquemia, imagem dirigida (TC abdome com contraste é central no adulto instável/dúvida), cirurgia precoce se peritonite, perfuração, isquemia, obstrução com sofrimento.
- **Pancreatite aguda:** diagnóstico 2/3 (dor típica, lipase≥3×, imagem). Ringer lactato moderado guiado por perfusão/diurese/ureia (evitar volume agressivo cego), analgesia, antiemético, nutrição oral precoce conforme tolerância, sem ATB profilático; colangite/obstrução biliar: CPRE urgente; necrose infectada: ATB + drenagem/step-up especialista. Triglicerídeos altos: insulina/heparina/plasmaférese especialista [CONFERIR].
- **Colecistite:** ATB (ceftriaxona + metronidazol ou piperacilina-tazobactam conforme gravidade/risco), analgesia, colecistectomia precoce; **colangite** (febre/icterícia/dor ± choque/confusão): ATB amplo ≤1 h se sepse, drenagem biliar urgente (CPRE/percutânea), UTI.
- **Apendicite/diverticulite:** ATB gram-negativo/anaeróbio, TC, cirurgia; diverticulite não complicada selecionada pode ser ambulatorial sem ATB conforme diretriz/cirurgia [CONFERIR protocolo local].
- **Isquemia mesentérica:** dor desproporcional, lactato, FA/aterosclerose: angio-TC imediata, heparina se sem contraindicação, ATB, cirurgia vascular/geral, não esperar peritonite. [WSES abdome agudo; ACG pancreatite]

### 11.3 Cólica renal, retenção urinária, pielonefrite (ver ATB §12)
AINE é 1ª linha se sem contraindicação renal/GI/gestação (cetoprofeno/diclofenaco/ibuprofeno conforme bula local [CONFERIR apresentação]), paracetamol/dipirona adjuvante (gestante: sem dipirona oral rotina), opioide resgate, antiemético; alfabloqueador expulsivo só cálculo ureteral distal selecionado/urologia. TC sem contraste se dúvida, febre, rim único, dor refratária, IRA; USG na gestante. **Febre + obstrução = emergência urológica:** ATB + descompressão (stent/nefrostomia) urgente. Retenção: sondagem vesical, investigar próstata/medicação/neurológico, não forçar se trauma uretral/sangue no meato. [EAU urolitíase]

### 11.4 Ascite, peritonite bacteriana espontânea (PBE), encefalopatia hepática
Paracentese diagnóstica em ascite nova/internação/deterioração: PMN≥250/mm³ = PBE → cefotaxima 2 g IV 8/8 h ou ceftriaxona conforme local, albumina **1,5 g/kg dia 1 + 1,0 g/kg dia 3** se alto risco (creatinina>1, ureia>30, bilirrubina>4), suspender betabloqueador/diurético se hipotensão/IRA, profilaxia secundária depois. Paracentese de grande volume >5 L: albumina 6–8 g por litro retirado acima de 5 L. Encefalopatia: lactulose titulada 2–3 evacuações pastosas/dia, rifaximina adjuvante, corrigir precipitante (sangramento, infecção, constipação, sedativo, eletrólitos), não restringir proteína de rotina. Síndrome hepatorrenal: albumina + terlipressina/noradrenalina especialista, excluir choque/nefrotóxico/obstrução. [EASL/AASLD cirrose]

## 12. Infectologia e antibioticoterapia empírica

> Ajustar por alergia, peso, ClCr, gestação, cultura prévia e antibiograma local. Coletar culturas antes sem atrasar ATB no grave. Doses adulto com função renal normal; vancomicina/aminoglicosídeo exigem nível/AUC e farmácia clínica.

| Foco | Esquema empírico inicial | Duração/notas |
|---|---|---|
| Sepse sem foco claro | Piperacilina-tazobactam 4,5 g IV 6/6 h (infusão estendida) ou cefepime 2 g 8–12/12 h + vancomicina se risco MRSA; meropenem se ESBL/choque com risco | Reavaliar 48–72 h, descalonar; foco manda |
| PAC internado/grave | §8.3 | ≥5 dias |
| Pneumonia hospitalar/VAP | Cefepime ou piperacilina-tazobactam ou meropenem conforme risco + vancomicina/linezolida se MRSA risco | 7 dias usual |
| Meningite bacteriana adulto | Dexametasona **0,15 mg/kg IV 6/6 h** antes/com 1ª dose ATB (suspender se não pneumococo) + ceftriaxona **2 g IV 12/12 h** + vancomicina **15–20 mg/kg 8–12/12 h** se risco pneumococo resistente; + ampicilina **2 g IV 4/4 h** se >50 a, gestante, alcoolismo, imunossupressão (Listeria) | TC antes de PL só se focal, papiledema, convulsão recente, imunossupressão grave, Glasgow baixo — **ATB não espera TC/PL**; hemoculturas antes; isolamento gotículas se meningococo; profilaxia contactantes íntimos: rifampicina 600 mg VO 12/12 h 2 dias ou ciprofloxacino 500 mg dose única ou ceftriaxona 250 mg IM dose única [CONFERIR MS] |
| Encefalite herpética suspeita | Aciclovir **10 mg/kg IV 8/8 h** (peso ideal/ajuste renal, hidratação) + ATB meningite até excluir | RM/PL PCR; não esperar confirmação |
| Cistite não complicada | Nitrofurantoína 100 mg VO 6/6 h 5–7 dias (evitar termo gestação/ClCr baixo) ou fosfomicina 3 g VO dose única ou SMX-TMP se sensibilidade local conhecida | Gestante: cefalexina/nitrofurantoína conforme trimestre/cultura; tratar bacteriúria assintomática na gestação |
| Pielonefrite | Ceftriaxona 1–2 g IV/dia; se grave/ESBL risco: piperacilina-tazobactam/meropenem conforme cultura; step-down oral por cultura | 7 dias se melhora/foco controlado (10–14 se complicada); gestante internar, betalactâmico |
| Pele/partes moles | Erisipela/celulite típica: cefalexina 500 mg VO 6/6 h ou cefazolina/oxacilina IV se grave; abscesso: drenagem é tratamento; necrosante: cirurgia imediata + piperacilina-tazobactam/meropenem + vancomicina + clindamicina 600–900 mg 8/8 h | Mordedura: amoxicilina-clavulanato, tétano/raiva conforme §16 |
| Intra-abdominal | Ceftriaxona + metronidazol 500 mg 8/8 h (comunidade) ou piperacilina-tazobactam/meropenem (grave/nosocomial) + controle de foco | 4–7 dias após foco controlado |
| Cateter venoso central | Vancomicina + cefepime/piperacilina-tazobactam; retirar cateter se S. aureus, Candida, gram-negativo grave, túnel, instabilidade | Hemocultura pareada, ID |
| Artrite séptica | Drenagem/lavagem urgente + oxacilina/cefazolina (MSSA) ou vancomicina se MRSA risco + ceftriaxona se gonococo/gram-negativo risco | Não atrasar punção/cirurgia por ATB, mas coletar antes se possível |
| Neutropenia febril | Cefepime 2 g 8/8 h ou piperacilina-tazobactam/meropenem ≤1 h; vancomicina só instabilidade, pele/cateter, pneumonia, MRSA conhecido | MASCC, hematologia, antifúngico se febre persistente 4–7 dias |
| Tétano | Imunoglobulina antitetânica humana 250–500 UI IM [CONFERIR MS], metronidazol 500 mg IV 6/6 h, desbridamento, benzodiazepínico/Mg para espasmo, UTI, vacina em outro sítio | Notificar |
| Hanseníase/reação | PQT conforme MS (não iniciar sem classificação/notificação); reação tipo 1: prednisona; tipo 2: talidomida/prednisona especialista — **talidomida teratogênica, controle rigoroso** | Encaminhar referência |

[IDSA; MS PCDT/guias; Surviving Sepsis] Ajuste renal: betalactâmicos, vancomicina, aciclovir, enoxaparina, DOAC, metformina, digoxina, levetiracetam, gabapentinoides. Gestação: evitar tetraciclina, fluoroquinolona, SMX-TMP 1º tri/termo, aminoglicosídeo só indicação forte; betalactâmicos/macrolídeos em geral preferidos.

### 12.1 Dengue e arboviroses
Febre 2–7 dias + mialgia, cefaleia retro-orbitária, exantema, petéquias, leucopenia em área endêmica: notificar, estadiar A–D a cada reavaliação. **Sinais de alarme:** dor abdominal intensa/contínua, vômitos persistentes, acúmulo de líquidos, hipotensão postural/lipotimia, hepatomegalia>2 cm, sangramento de mucosa, letargia/irritabilidade, ↑hematócrito progressivo. **Gravidade:** choque, sangramento grave, disfunção orgânica.
- A/B: hidratação oral **60 mL/kg/dia** adulto (1/3 SRO, 2/3 líquidos caseiros), paracetamol/dipirona para febre/dor (gestante: paracetamol; sem dipirona oral rotina), **sem AINE/AAS**, retorno imediato se alarme e na defervescência; B observa até hemograma.
- C (alarme): internação ≥48 h, SF0,9% IV **10 mL/kg na 1ª hora**, reavaliar 1/1 h, repetir expansão até 3× se sem melhora, hematócrito 2 h; melhora: manutenção 25 mL/kg em 6 h →25 mL/kg em 8 h [conferir fluxograma MS vigente e comorbidades].
- D (choque/grave): UTI, expansão rápida SF 10–20 mL/kg em 30 min reavaliando, noradrenalina se refratário, hemocomponentes se sangramento grave/coagulopatia, não transfundir plaqueta só por número. Exames: hemograma seriado, albumina, transaminases, coagulação, NS1/PCR/IgM conforme dia. Chikungunya: analgesia escalonada, AINE só após excluir dengue; zika gestante: notificar e seguimento fetal. [MS Dengue: diagnóstico e manejo clínico, 6ª ed. 2024]

### 12.2 Outras infecções de PS
- **Influenza/COVID:** §8.3; isolamento, vacinar contactantes depois.
- **Leptospirose grave** (febre, mialgia panturrilha, icterícia, IRA, hemorragia pulmonar, exposição enchente): penicilina cristalina 1,5 milhão UI IV 6/6 h ou ceftriaxona 1–2 g/dia, suporte renal/respiratório, notificar [CONFERIR MS].
- **Malária:** febre em viajante/área endêmica = gota espessa/teste rápido urgente, espécie e parasitemia mandam tratamento (artesunato IV se grave/falciparum [CONFERIR MS]), não esperar para transferir/notificar.
- **Raiva pós-exposição e tétano:** lavar ferida água/sabão, vacina/soro conforme MS e animal, não suturar de imediato se possível; profilaxia HIV/IST/hepatite pós-violência sexual/exposição ocupacional conforme PCDT e janela ≤72 h — encaminhar já.

## 13. Hematologia, anticoagulação e reversão

### 13.1 Transfusão
CH: limiar Hb **7 g/dL** maioria, 8 g/dL se cardiopatia/sintomático/pós-operatório selecionado, alvo 7–8 em HDA; 1 unidade → reavaliar (↑~1 g/dL). Plaquetas profilática <10 mil (falência medular), <20 mil com febre/sepse/sangramento, pré-procedimento conforme risco (geralmente 50 mil cirurgia maior/PL, 100 mil neurocirurgia/olho/sangramento SNC); **não** transfundir profilático em PTI/TTP/HIT sem especialista/sangramento grave. PFC 10–15 mL/kg só sangramento/coagulopatia ou pré-procedimento com coagulopatia real, não corrigir INR isolado de cirrótico. Crioprecipitado se fibrinogênio **<1,5–2,0 g/L** com sangramento: 1 unidade/10 kg. Maciça: ativar protocolo, CH:PFC:plaquetas ~1:1:1, cálcio ionizado, temperatura >36 °C, fibrinogênio, tranexâmico trauma **1 g IV ≤3 h + 1 g em 8 h**, controle cirúrgico/endoscópico. Reação transfusional: parar, manter via com SF, ABC, hemólise/anafilaxia/TRALI/TACO, banco de sangue. [AABB; MS hemocomponentes]

### 13.2 Anticoagulantes e antiagregantes — doses-âncora
HNF plena TEV: bolus 80 U/kg (máx. 5.000 U) + 18 U/kg/h (máx. 2.000 U/h), TTPa 6/6 h; SCA: §6.1. Enoxaparina plena 1 mg/kg SC 12/12 h (ClCr<30: 1 mg/kg/dia; profilaxia 40 mg/dia, obesidade/risco alto 40 mg 12/12 h [CONFERIR protocolo]). Varfarina: iniciar 5 mg/dia (menor idoso/hepático/interação), INR alvo 2–3 (mecânica mitral/algumas aórticas 2,5–3,5), ponte conforme risco. DOAC: dose por indicação/ClCr/idade/peso — não decorar sem conferir bula, sobretudo apixabana/rivaroxabana/dabigatrana/edoxabana em FA vs TEV. AAS/clopidogrel/ticagrelor/prasugrel: §6.1/7.2. HIT: suspender heparina, argatroban/fondaparinux especialista, não transfundir plaqueta profilática.

### 13.3 Sangramento por anticoagulante
Parar droga, ABC, transfusão conforme §13.1, endoscopia/cirurgia conforme foco. Varfarina com sangramento grave: vitamina K **5–10 mg IV lento** + CCP 4 fatores 25–50 U/kg por INR/peso [CONFERIR protocolo]; sem sangramento e INR 5–10: suspender e reavaliar (vitamina K só risco alto); INR>10 sem sangramento: vitamina K oral 2,5–5 mg. HNF: protamina 1 mg/100 U de heparina infundida nas últimas 2–3 h, máx. 50 mg, IV lento. Enoxaparina ≤8 h: protamina 1 mg/1 mg enoxaparina (máx. 50 mg), reversão parcial. Dabigatrana: idarucizumabe 5 g IV se disponível; anti-Xa oral: andexanet alfa ou CCP protocolo local [CONFERIR]. [ASH/CHEST anticoagulação]

## 14. Analgesia, antieméticos e sintomáticos
Escada por intensidade e mecanismo, reavaliar dor/função. Paracetamol 500 mg–1 g VO/IV 6/6 h, máx. **4 g/dia** (≤2–3 g se hepatopatia, alcoolismo, baixo peso, idoso frágil) — somar combinações. Dipirona 500 mg–1 g VO/IV 6/6 h, máx. 4 g/dia; **gestante: sem dipirona oral de rotina neste guia, paracetamol 1ª escolha**. AINE (ibuprofeno 400 mg 8/8 h, cetoprofeno, diclofenaco conforme bula) só curto prazo e sem IRA, úlcera/sangramento, anticoagulação, IC, hipertensão descontrolada, gestação avançada; associar IBP se risco GI. Tramadol 50–100 mg VO/IV 6/6 h, máx. 400 mg/dia (idoso/renal/convulsão/serotoninérgico: reduzir/evitar). Morfina IV titulada 2–4 mg (idoso/renal 1–2 mg) repetindo 10–15 min até conforto com monitorização; VO morfina 5–10 mg 4/4 h se dor grave; naloxona disponível. Codeína 30–60 mg 6/6 h máx. 360 mg/dia, metabolismo variável e constipação — evitar lactante. Antieméticos: ondansetrona 4–8 mg IV/VO 8/8 h (QT), metoclopramida 10 mg IV/VO 8/8 h (extrapiramidal), bromoprida/dimenidrinato conforme local; dexametasona 4–8 mg adjuvante selecionado. Antiespasmódico escopolamina 10–20 mg IV/VO [CONFERIR] só cólica sem obstrução/íleo/glaucoma/retenção. [WHO analgesia; bulas ANVISA]

## 15. Sedoanalgesia e sequência rápida de intubação (SRI)
Preparar: monitor, O₂ pré-oxigenação/apneia oxigenada, aspiração, bougie, máscara laríngea, cricotireoidostomia, vasopressor push-dose/infusão pronto, capnografia. Otimizar choque/hipoxemia/acidose antes se tempo permitir; fentanil 1–3 mcg/kg IV lento 3 min antes só se simpatólise necessária (HIC, dissecção, SCA) e PA permite — tórax rígido se rápido/alto.
| Indução | Dose IV | Preferir/evitar |
|---|---|---|
| Etomidato | 0,3 mg/kg | Hemodinâmica estável; mioclonia, supressão adrenal transitória (não proibição absoluta em sepse) |
| Cetamina | 1–2 mg/kg (0,5–1 se choque) | Broncoespasmo/choque; ↑FC/PA, secreção; não contraindicada só por gestação/HIC — avaliar contexto |
| Propofol | 1,5–2 mg/kg (0,5–1 se choque/idoso) | Broncoespasmo/hipertensão; hipotensão — reduzir dose no instável; ovo não é contraindicação absoluta |
| Midazolam | 0,2–0,3 mg/kg | Só se outras indisponíveis; início lento, hipotensão |
Bloqueio: succinilcolina **1,5 mg/kg** (evitar hipercalemia, queimadura >24 h, lesão medular/neuromuscular, hipertermia maligna) ou rocurônio **1,2 mg/kg** (sugamadex 16 mg/kg reversão imediata se disponível). Cisatracúrio não é SRI (início lento). Pós-IOT: analgesia (fentanil infusão recalculada pela concentração real, ex. 400 mcg/40 mL=10 mcg/mL →25–200 mcg/h) + sedação (propofol 5–50 mcg/kg/min, midazolam 0,02–0,1 mg/kg/h, dexmedetomidina 0,2–1,5 mcg/kg/h sem bolus rotineiro), RASS alvo, cabeceira 30°, profilaxias, ventilação protetora 6 mL/kg peso predito. Procedimento curto: cetamina 0,5–1 mg/kg ou etomidato 0,15 mg/kg ou propofol titulado, sempre monitor/capnografia e reversores (naloxona/flumazenil com cautela §16). [DAS/ASA via aérea; SCCM dor/agitação]

## 16. Intoxicações e antídotos
ABCDE, glicemia, ECG, temperatura, história (agente, dose, hora, coingestões, cartelas), centro de toxicologia/CIATox, não induzir vômito. Carvão ativado **50 g VO/SNG adulto (1 g/kg criança)** só ≤1 h (selecionados ≤2 h), agente adsorvível e via aérea protegida; sem sorbitol rotineiro. Lavagem gástrica excepcional especialista.
| Agente | Conduta/antídoto |
|---|---|
| Paracetamol | Dosar nível 4 h pós-ingestão, nomograma; N-acetilcisteína IV 150 mg/kg/1 h →50 mg/kg/4 h →100 mg/kg/16 h (tetos por peso/obesidade [CONFERIR]), iniciar se acima da linha ou apresentação tardia/hepatotoxicidade sem esperar nível |
| Opioide | Naloxona titulada 0,04–0,4 mg IV (apneia: até 2 mg), repetir/infundir se meia-vida longa |
| Benzodiazepínico | Suporte ventilatório; flumazenil 0,2 mg IV titulado só selecionado, nunca mista/tricíclico/dependência |
| Tricíclico | QRS largo/hipotensão/convulsão: bicarbonato 1–2 mEq/kg IV repetir até QRS estreitar/pH 7,45–7,55, benzodiazepínico convulsão, noradrenalina, evitar fenitoína/flumazenil |
| Betabloqueador/bloqueador canal Ca | Glucagon 1–5 mg IV →5–15 mcg/min, cálcio, vasopressor, insulina euglicêmica alta dose e marca-passo/ECMO especialista [CONFERIR] |
| Digoxina | Suspender, K/Mg corrigir com cautela, Fab antidigoxina se arritmia grave/hipercalemia/nível alto [CONFERIR disponibilidade], evitar cardioversão se possível |
| Organofosforado/carbamato | Atropina titulada até secar secreção/FC/PA, pralidoxima precoce especialista, benzodiazepínico, descontaminação com EPI |
| Metanol/etilenoglicol | Fomepizol ou etanol protocolo, bicarbonato, hemodiálise, folato/tiamina/piridoxina conforme agente [CONFERIR toxicologia] |
| Salicilato | Alcalinização sérica/urinária com K reposto, hemodiálise se grave, não acetazolamida |
| Meta-hemoglobinemia sintomática ou >25–30% | Azul de metileno 1–2 mg/kg IV em 30–60 min; cautela G6PD/serotoninérgico |
| CO | O₂ 100%, carboxi-hemoglobina, hiperbárica selecionada (gestante, neurológico, cardíaco) especialista |
| Álcool/abstinência | Tiamina 100–300 mg IV, glicose se hipoglicemia, benzodiazepínico sintoma-guiado (diazepam 5–10 mg ou lorazepam 1–2 mg repetidos), CIWA-Ar, eletrólitos/Mg/PO₄ |
| Serotoninérgica / neuroléptica maligna | Suspender agente, benzodiazepínico, resfriamento, ciproeptadina/bromocriptina/dantrolene especialista conforme síndrome |

[ACMT/EXTRIP; MS toxicologia] Gestação: toxicologia e GO juntos; antídoto indicado não se nega por gestação sem discutir risco materno-fetal.

## 17. Temperatura, trauma e ambiente (essencial de PS)
**Hipertermia/heat stroke** (T>40 °C + disfunção SNC): resfriamento imediato (imersão água fria é mais rápido; gelo axila/virilha/pescoço, evaporação), benzodiazepínico para tremor/agitação, volume, tratar rabdomiólise/IRA/coagulopatia; paracetamol/AINE não funcionam. **Hipotermia:** aquecer, monitor (arritmia), manuseio gentil, aquecimento ativo interno se <28–30 °C/instável, RCP prolongada e ECMO centro de referência se PCR hipotérmica. **Queimadura:** ABC, parar processo, analgesia, Parkland modificado 2 mL×kg×%SCQ (adulto) nas 24 h metade 8 h titulado diurese 0,5 mL/kg/h, via aérea se inalação, escarotomia/centro queimados, tétano. **Picada ofídica/escorpião/aranha:** imobilizar, não torniquete/incisão/sucção, soroterapia conforme MS e gravidade, suporte respiratório/circulatório, notificar. **Afogamento/eletricidade:** O₂/ventilação, RCP, ECG/monitor, trauma associado. [ATLS; MS acidentes peçonhentos]

## 18. Checklist de prescrição segura (colar no prontuário mental)
1. Alergia? Peso? Idade? ClCr? Fígado? Gestação/lactação? Anticoagulante/antiagregante? QT/K/Mg? Interação (CYP, serotonina, sedativo)?
2. Dose, via, diluição/concentração final, velocidade, intervalo, máximo, duração e critério de parada escritos sem ambiguidade (mcg ≠ mg; U ≠ mL).
3. Monitorização e reavaliação com horário: PA/FC/SpO₂, glicemia, K, lactato, diurese, dor, Glasgow.
4. Referência da conduta registrada; [CONFERIR] resolvido antes de prescrever, nunca depois.
5. Alta segura: sinais de alarme escritos, retorno, medicação reconciliada, seguimento e quem procurar.

## Referências-âncora (consultar versão vigente)
Surviving Sepsis Campaign 2021 · AHA ACLS/SCA 2025/AVC · ESC SCA/FA/TEP/aorta · SBC IC/hipertensão · GINA 2025 · GOLD 2025 · ATS/IDSA PAC · ADA/EASD crises hiperglicêmicas 2024 e ADA Standards of Care · AES/ESETT status epilepticus · Baveno VII · ACG HDA/HDB/pancreatite · WSES abdome agudo · EASL/AASLD cirrose · IDSA infecções · MS dengue 6ª ed. 2024, PCDT e guias de hemocomponentes/toxicologia/acidentes peçonhentos · UK Kidney Association hipercalemia · AABB transfusão · ASH/CHEST TEV/anticoagulação · WAO/AAAAI-ACAAI anafilaxia 2023 · SCCM dor/agitação/delirium · bulas ANVISA das apresentações locais.

*Fim da parte emergência adulto. Pendências [CONFERIR] devem ser resolvidas contra protocolo local/antibiograma/apresentações da farmácia antes de virar prescrição-modelo no Plantão Pro.*


---

# PARTE II — GINECOLOGIA E OBSTETRÍCIA

## 3. RASCUNHO DENSO GO PARA O GUIA MASTER

### 3.1 Síndromes hipertensivas: pré-eclâmpsia, eclâmpsia, HELLP
**Diagnóstico:** PA ≥140/90 após 20 sem (2 medidas) + proteinúria (≥300 mg/24 h, relação P/C ≥0,3 ou fita ≥1+) **ou** disfunção de órgão-alvo (plaquetas <100 mil, transaminases ≥2×, creatinina ≥1,1 mg/dL ou dobro, edema pulmonar, sintomas cerebrais/visuais). **Gravidade:** PA ≥160/110 confirmada em 15 min, plaquetas <100 mil, transaminases 2× com dor epigástrica/QSD, creatinina ≥1,2 em elevação, edema pulmonar, cefaleia/escotomas novos. HELLP = hemólise (LDH↑, bilirrubina↑, esquizócitos) + transaminases↑ + plaquetas <100 mil. [MS Alto Risco 2022; ACOG PB 222]
**Crise (PA ≥160/110) — tratar em até 30–60 min, meta −15 a −25% na 1ª hora (alvo ~140–150/90–100), não normalizar:**
- Hidralazina 5 mg EV lento, repetir 5–10 mg a cada 20 min conforme resposta (máx. cumulativo ~20 mg) **ou**
- Nifedipina cápsula 10 mg VO, repetir 10–20 mg a cada 20 min (máx. 50 mg na 1ª hora) **ou** labetalol 20 mg EV, dobrar a cada 10 min (40→80 mg; máx. 300 mg) se disponível/sem asma/bradicardia.
- Acesso venoso, monitorização, sonda vesical, exames (hemograma/plaquetas, TGO/TGP, LDH, bilirrubinas, creatinina, proteinúria), vitalidade fetal. Restrição hídrica cautelosa (risco edema pulmonar). [FEBRASGO; ACOG]
**Sulfato de magnésio (gravidade, eclâmpsia, HELLP) — Zuspan:** ataque **4–6 g EV em 20–30 min** + manutenção **1–2 g/h EV** por 24 h após o parto ou após a última crise. **Pritchard (sem bomba/transferência):** 4 g EV em 20 min + 10 g IM (5 g em cada glúteo) + 5 g IM 4/4 h. Vigiar: reflexo patelar presente, FR ≥16 irpm, diurese ≥25 mL/h; se abolir reflexo/oligúria → suspender/reduzir, dosar Mg, gluconato de cálcio 10% 10 mL EV lento à mão (antídoto). Recorrência da convulsão: bólus adicional 2–4 g EV. Eclâmpsia: decúbito lateral, via aérea, O₂, Mg é o anticonvulsivante (não fenitoína/diazepam de rotina); estabilizar 4–6 h antes de resolver, cesárea só por indicação obstétrica. [MS; ACOG PB 222]
**Momento do parto:** ≥37 sem sem gravidade → resolver; com gravidade ≥34 sem → resolver após estabilizar; <34 sem estável → conduta conservadora em centro terciário com corticoide (3.3) e Mg neuroproteção se <32 sem; eclâmpsia/HELLP/edema pulmonar/DPP/sofrimento fetal → resolver após estabilização em qualquer IG. **Manutenção oral (gestação):** metildopa 250–500 mg VO 8/8–12/12 h (máx. 2 g/dia); nifedipina retard 20 mg VO 12/12 h titulando até 60 mg/dia; anlodipino 5–10 mg VO/dia (alternativa). **Nunca IECA/BRA na gestação.** **Profilaxia:** AAS 100 mg VO à noite 12–36 sem se alto risco + cálcio elementar 1.000 mg/dia VO da 12ª semana ao parto (universal, MS 2024), horários separados do ferro.

### 3.2 Hemorragia pós-parto (HPP)
**Definição:** ≥500 mL parto vaginal, ≥1.000 mL cesárea, ou qualquer perda com instabilidade. **Prevenção:** ocitocina **10 UI IM** logo após o nascimento (ou 5 UI EV lento) + tração controlada do cordão/massagem; não esperar a dequitação (correção à descritiva da fonte). [FEBRASGO HPP; OMS]
**Tratamento — chamar ajuda, 2 acessos calibrosos, O₂, aquecer, quantificar perda, índice de choque (FC/PAS), exames + fibrinogênio, tipagem/reserva:**
1. Massagem/compressão bimanual + ocitocina: 5 UI EV lento (3 min) + **20–40 UI em 500 mL SF a 250 mL/h**; após controle, manutenção 20 UI em 500 mL a ~67,5–125 mL/h por 12–24 h.
2. **Ácido tranexâmico 1 g EV em 10 min, o mais cedo possível e até 3 h do início**; repetir 1 g se persistir após 30 min ou ressangrar em 24 h. (WOMAN trial)
3. Metilergometrina **0,2 mg IM**, repetir após 20 min (máx. 2 doses no protocolo FEBRASGO) — **contraindicada se HAS/pré-eclâmpsia/cardiopatia**.
4. Misoprostol **800 mcg via retal** dose única (latência 15–20 min; alternativa 600 mcg sublingual [CONFERIR apresentação local]).
5. Revisar 4 Ts (Tônus, Tecido, Trauma, Trombina): curagem/revisão de canal, sutura de lacerações; balão intrauterino, suturas compressivas, ligaduras, embolização, histerectomia conforme escalada. Transfusão guiada por clínica/IC; fibrinogênio <200 mg/dL → crioprecipitado 5–10 U; protocolo de transfusão maciça 1:1:1 se choque grave. [FEBRASGO Protocolo 52; ACOG PB 183]

### 3.3 Trabalho de parto prematuro, corticoide, neuroproteção, tocólise
- **Corticoide antenatal (24–34 sem, risco de parto em 7 dias; considerar 34–36+6 sem sem curso prévio [CONFERIR protocolo]):** betametasona **12 mg IM 24/24 h, 2 doses** ou dexametasona **6 mg IM 12/12 h, 4 doses**.
- **Neuroproteção fetal (<32 sem, parto iminente):** sulfato de magnésio **4 g EV em 30 min + 1 g/h** até o parto ou máx. 24 h [CONFERIR esquema local: protocolos variam 4–6 g + 1–2 g/h]; vigiar como em 3.1; não associar nifedipina sem cautela (hipotensão).
- **Tocólise (ganhar 48 h p/ corticoide/transferência, sem infecção/DPP/sofrimento):** nifedipina 20 mg VO ataque, depois 10–20 mg VO 4/4–6/6 h (máx. 160 mg/dia) é a opção usual; atosibana conforme protocolo; indometacina 50–100 mg VO/VR só <32 sem e ≤48 h (ducto/oligoidrâmnio); evitar betamimético prolongado. GBS profilaxia se indicada (3.11), ATB só se RPMO/infecção. [ACOG PB 171/713; FEBRASGO]

### 3.4 RPMO (rotura prematura pré-termo de membranas)
- Confirmar (história, exame especular, testes), IG, vitalidade, sinais de corioamnionite/DPP/trabalho de parto; **não fazer toque vaginal repetido**.
- **Latência <34 sem sem infecção:** ampicilina 2 g EV 6/6 h por 48 h + azitromicina 1 g VO dose única, depois amoxicilina 500 mg VO 8/8 h por 5 dias (total 7 dias); evitar amoxicilina-clavulanato (enterocolite neonatal). Corticoide + Mg neuroproteção + GBS conforme IG. **≥34 sem:** resolver (indução) em geral; corioamnionite/sofrimento → resolver em qualquer IG. [ACOG PB 217]

### 3.5 Corioamnionite (infecção intra-amniótica)
Febre ≥38 °C + taquicardia materna/fetal, dor uterina, líquido fétido, leucocitose. **ATB imediato + resolver a gestação (via obstétrica):** ampicilina 2 g EV 6/6 h + gentamicina 1,5 mg/kg EV 8/8 h (ou 5 mg/kg 1×/dia conforme protocolo/função renal); se cesárea, acrescentar clindamicina 900 mg EV 8/8 h ou metronidazol 500 mg EV 8/8 h; manter até paciente afebril e assintomática no pós-parto (em geral ≥24 h/afebril). Antitérmico: paracetamol 500–1.000 mg VO/EV 6/6 h (máx. 4 g/dia). [ACOG Committee Opinion 712]

### 3.6 ITU e pielonefrite na gestação
- Bacteriúria assintomática/cistite: cefalexina 500 mg VO 6/6 h 7 dias **ou** nitrofurantoína 100 mg VO 6/6 h 7 dias (evitar perto do termo/G6PD; nunca p/ pielonefrite) **ou** fosfomicina 3 g VO dose única; urocultura antes e de controle ~7 dias após o fim; tratar conforme antibiograma.
- Pielonefrite: internação, hidratação, ceftriaxona 1–2 g EV 1×/dia (ou cefuroxima conforme cultura local), paracetamol p/ febre/dor; alta após 24–48 h afebril completando 7–10 dias totais [CONFERIR: 10–14 dias em alguns protocolos]; urocultura de controle; recorrência → supressão nitrofurantoína 100 mg VO à noite até o parto. Evitar fluoroquinolonas e SMX-TMP na gestação havendo alternativa. [MS Alto Risco; ACOG]

### 3.7 Sífilis, HIV e hepatites na gestação
- **Sífilis:** ver C11 (benzilpenicilina benzatina é o único esquema adequado; VDRL mensal; tratar parcerias com 2,4 milhões UI IM dose única presuntiva se exposição ≤90 dias; notificar; investigar RN se tratamento inadequado/tardio). Neurossífilis: penicilina cristalina 18–24 milhões UI/dia EV (3–4 milhões 4/4 h) por 14 dias. [PCDT-IST 2022]
- **HIV:** manter/iniciar TARV conforme PCDT Transmissão Vertical (não suspender no parto); carga viral guia via de parto (cesárea eletiva 38 sem se CV >1.000 cópias ou desconhecida) e AZT EV intraparto quando indicado: **2 mg/kg EV na 1ª hora + 1 mg/kg/h** até o clampeamento; evitar rotura artificial/procedimentos invasivos se CV alta; RN recebe profilaxia conforme risco — acionar infectologia/neonatologia. [PCDT-TV MS]
- **Hepatite B:** HBsAg+ → dosar CV; tenofovir 300 mg VO/dia a partir de ~28 sem se CV alta (≥200 mil UI/mL) conforme PCDT; RN: vacina + imunoglobulina anti-HBV nas primeiras 12 h. **Hepatite C:** sem profilaxia medicamentosa na gestação; via de parto obstétrica; seguimento do RN. [PCDT-TV; MS]

### 3.8 DIP, vulvovaginites e IST
- **DIP ambulatorial (não gestante, sem abscesso):** ceftriaxona 1 g IM dose única + doxiciclina 100 mg VO 12/12 h 14 dias + metronidazol 500 mg VO 12/12 h 14 dias; reavaliar 48–72 h; tratar parcerias; testar HIV/sífilis/clamídia/gonococo. **Internar** se gestante, abscesso tubo-ovariano, febre alta/vômitos, sem melhora: cefoxitina 2 g EV 6/6 h + doxiciclina 100 mg VO/EV 12/12 h **ou** clindamicina 900 mg EV 8/8 h + gentamicina (2 mg/kg ataque, 1,5 mg/kg 8/8 h); gestante com DIP = internação e esquema sem doxiciclina com especialista. [CDC STI 2021]
- **Vaginose bacteriana:** metronidazol 500 mg VO 12/12 h 7 dias (gestante inclusa) ou gel vaginal 0,75% 5 g à noite 5 dias; clindamicina creme 2% 5 g à noite 7 dias (alternativa). **Tricomoníase:** mulher metronidazol 500 mg VO 12/12 h 7 dias; parceria 2 g VO dose única; abstinência até tratar ambos. **Candidíase:** gestante = azólico tópico 7 dias (miconazol creme vaginal 1 aplicador à noite 7 noites ou clotrimazol equivalente); não gestante = fluconazol 150 mg VO dose única ou tópico 1–7 dias; recorrente/complicada = esquema estendido e investigar diabetes/HIV. **Cervicite/uretrite:** ceftriaxona 500 mg IM dose única (1 g se ≥150 kg) + doxiciclina 100 mg 12/12 h 7 dias se clamídia não excluída (gestante: azitromicina 1 g VO dose única no lugar da doxiciclina). [CDC; PCDT-IST]

### 3.9 Abortamento e gravidez ectópica
- **Abortamento incompleto/retido (estável, sem infecção):** conduta expectante, medicamentosa (misoprostol 800 mcg via vaginal, repetir conforme protocolo; ou 600 mcg sublingual) ou aspiração manual intrauterina (AMIU, preferível à curetagem); analgesia paracetamol 500–1.000 mg 6/6 h ± ibuprofeno 400–600 mg 8/8 h se não gestante em evolução e sem contraindicação. **Séptico:** ATB amplo imediato (ex.: clindamicina 900 mg EV 8/8 h + gentamicina 1,5 mg/kg 8/8 h ± ampicilina 2 g 6/6 h), ressuscitação e esvaziamento uterino urgente. Tipagem; imunoglobulina anti-D 300 mcg IM se Rh negativo e indicado [CONFERIR protocolo local/IG: diretrizes recentes dispensam <12 sem em alguns cenários, prática brasileira ainda frequente]. Acolhimento, contracepção pós-aborto imediata, investigar causa se recorrente. [FEBRASGO abortamento; ACOG PB 200]
- **Ectópica estável sem rotura:** metotrexato **50 mg/m² IM dose única** se critérios (estável, massa <3,5–4 cm, sem BCF, β-hCG em geral ≤5.000 mUI/mL, sem contraindicação hepática/renal/hematológica, seguimento garantido); β-hCG dias 4 e 7 (queda ≥15% entre 4–7); instável/rotura/massa grande/BCF → cirurgia (salpingectomia/salpingostomia conforme caso). Anti-D se Rh negativo [CONFERIR protocolo]. [ACOG PB 193]

### 3.10 Hiperêmese, cefaleia pós-raqui, analgesia
- **Hiperêmese (escada):** 1) medidas dietéticas (fracionar 2–3 h, gengibre pode ajudar) + piridoxina/doxilamina onde disponível ou dimenidrinato 50 mg VO 6/6–8/8 h; 2) metoclopramida 10 mg VO/EV 8/8 h (curto prazo) ou prometazina 12,5–25 mg VO/EV 6/6 h; 3) ondansetrona 4–8 mg VO/EV 8/8 h (resgate). Internar se desidratação/cetonúria/eletrólitos: SF/RL com KCl conforme ionograma, **tiamina 100 mg EV antes de qualquer glicose**, antiemético EV, profilaxia de TEV, descartar mola/gemelar/tireotoxicose. [ACOG PB 189]
- **Cefaleia pós-raqui:** ver C1–C3. Paracetamol base; cafeína 300–500 mg VO; blood patch se grave/refratária >24–48 h; sinais de alarme → imagem/neurologia. Sem codeína de rotina na lactação, sem triptano.
- **Analgesia na gestação:** paracetamol 500–1.000 mg VO 6/6 h se dor/febre, máx. 4 g/dia (menor dose eficaz, preferir ≤3 g/dia prolongado). AINE apenas indicação específica, evitar ≥20 sem e 3º trimestre. **Sem dipirona oral (regra do usuário).** Opioide só dor intensa refratária, curto prazo, com plano de desmame (risco abstinência neonatal se uso prolongado). **Puerpério:** paracetamol idem + ibuprofeno 400–600 mg VO 6/6–8/8 h se dor (máx. 2.400 mg/dia, com alimento, cautela HAS/IRA/úlcera); dipirona 500 mg–1 g VO 6/6 h se dor (máx. 4 g/dia) como alternativa não gestante, com alerta de lactação; escopolamina 10 mg VO 8/8 h só se cólica; simeticona 40–125 mg VO 6/6–8/8 h se gases (máx. 500 mg/dia). [ACOG; FEBRASGO]

### 3.11 Profilaxias: GBS e cesárea
- **GBS intraparto** (cultura 36–37 sem positiva, bacteriúria por GBS, filho anterior com doença invasiva; desconhecido + TPP/RPMO ≥18 h/febre ≥38 °C): penicilina cristalina **5 milhões UI EV ataque + 2,5–3 milhões UI EV 4/4 h** até o parto; alternativa ampicilina 2 g EV + 1 g 4/4 h. Alergia baixo risco: cefazolina 2 g EV + 1 g 8/8 h; alto risco: clindamicina 900 mg EV 8/8 h se sensível, senão vancomicina 20 mg/kg EV 8/8 h (máx. 2 g/dose). Ideal ≥4 h antes do parto, sem atrasar conduta urgente. Cesárea eletiva com membranas íntegras e sem trabalho de parto: não precisa profilaxia GBS. [ACOG CO 797]
- **Cesárea (profilaxia cirúrgica):** cefazolina **2 g EV** (3 g se ≥120 kg) até 60 min antes da incisão; repetir se cirurgia >4 h ou perda >1.500 mL; considerar azitromicina 500 mg EV adicional em cesárea não eletiva/em trabalho de parto ou membranas rotas [CONFERIR protocolo local]. Alergia grave a betalactâmico: clindamicina 900 mg EV + gentamicina 5 mg/kg EV dose única. Histerectomia: mesmo esquema cefazolina. [ACOG PB 199]

### 3.12 Altas corrigidas (receitas-modelo)
**Pós-parto vaginal / cesárea (ajustar à dor real, não fixo):**
- Paracetamol 500 mg — tomar 1–2 cp VO 6/6 h se dor (máx. 4 g/dia somando todas as fontes).
- Ibuprofeno 600 mg — 1 cp VO 8/8 h se dor, com alimento, por até 5 dias (suspender se dor controlada; cautelas C28).
- Dipirona 500 mg — 1 cp VO 6/6 h se dor refratária (máx. 4 g/dia) — **só puerpério/não gestante, orientar lactação**; omitir se paracetamol+ibuprofeno bastarem.
- Escopolamina 10 mg — 1 cp VO 8/8 h se cólica. Simeticona 40 mg — 1–2 cp VO 8/8 h se gases (máx. 500 mg/dia).
- Sulfato ferroso 40 mg (ferro elementar) — 1 cp VO/dia longe de refeição/cálcio/café (se anemia, 1 cp 12/12 h e reavaliar Hb).
- Laxativo se constipação: lactulose 10–20 mL VO 12/12 h até evacuar [CONFERIR formulário]; hidratação, fibras, deambulação precoce.
- Orientações: higiene da FO/períneo com água e sabão 1×/dia e após evacuar, manter seco, sem álcool 70% de rotina; curativo retirado em 24–48 h (cesárea); revisão 7–15 dias (pontos conforme fio [CONFERIR]) e 30–42 dias (contracepção, humor, amamentação); retorno imediato se febre ≥38 °C, sangramento aumentado/coágulos, lóquios fétidos, dor intensa, FO com secreção/deiscência, cefaleia forte/escotomas, dor torácica/dispneia, dor/edema unilateral de perna.
**Cirurgia ginecológica:** mesmo esquema analgésico com quantidades calculadas pelos dias (ex.: ibuprofeno 600 mg 8/8 h × 5 dias = 15 cp ✔ da fonte; dipirona 500 mg 1 cp 6/6 h se dor, não 2 cp fixos; simeticona dentro do teto C29); revisão 7–15 dias, abstinência conforme cirurgia (histerectomia vaginal/abdominal em geral 6 semanas [CONFERIR conduta do cirurgião]).
**Curetagem/AMIU pós-aborto:** paracetamol ± ibuprofeno se dor por 2–3 dias; sangramento tipo menstruação por até ~2 semanas pode ser normal; abstinência até cessar sangramento (~1–2 semanas), contracepção iniciada já; retorno se febre, dor pélvica intensa, sangramento volumoso ou fétido; revisão 7–15 dias ou conforme β-hCG/histopatológico.
**Anticoncepção pós-parto:** desogestrel 75 mcg VO/dia contínuo (iniciar antes da alta ou até 21 dias; atraso >12 h exige barreira 2 dias); medroxiprogesterona 150 mg IM 90/90 dias (pode ser imediata; aconselhar sangramento irregular e retorno tardio da fertilidade); implante subdérmico e DIU (pós-placentário ou 4–6 sem) como LARC preferenciais; combinado hormonal só após avaliação de TEV/lactação (em geral ≥6 sem se amamenta). [OMS MEC]

---

## 4. TABELA-RÁPIDA DE DOSES GO (para card do Plantão Pro / Dontpad)

| Situação | Droga e dose | Trava |
|---|---|---|
| Crise HAS gestação | Hidralazina 5 mg EV 20/20 min **ou** nifedipina 10 mg VO 20/20 min | Meta −15–25% em 1 h |
| Pré-eclâmpsia grave/eclâmpsia | MgSO₄ 4–6 g EV 20–30 min + 1–2 g/h × 24 h | Reflexo/FR/diurese; gluconato à mão |
| Profilaxia pré-eclâmpsia | AAS 100 mg VO noite 12–36 sem (alto risco) + cálcio elementar 1.000 mg/dia da 12ª sem | Separar de ferro/cálcio |
| HPP prevenção | Ocitocina 10 UI IM ao nascer | Não esperar dequitação |
| HPP tratamento | Ocitocina 5 UI EV lento + 20–40 UI/500 mL a 250 mL/h; tranexâmico 1 g EV/10 min ≤3 h; metilergometrina 0,2 mg IM (não se HAS); misoprostol 800 mcg VR | 4 Ts, IC, fibrinogênio |
| Corticoide antenatal | Betametasona 12 mg IM 24/24 h ×2 ou dexametasona 6 mg IM 12/12 h ×4 | 24–34 sem |
| Neuroproteção <32 sem | MgSO₄ 4 g EV/30 min + 1 g/h ≤24 h | [CONFERIR esquema local] |
| RPMO latência | Ampicilina 2 g EV 6/6 h 48 h + azitromicina 1 g VO; depois amoxicilina 500 mg 8/8 h 5 dias | Sem clavulanato |
| Corioamnionite | Ampicilina 2 g EV 6/6 h + gentamicina 1,5 mg/kg 8/8 h (+ clindamicina 900 mg 8/8 h se cesárea) | Resolver gestação |
| GBS | Penicilina cristalina 5 milhões UI EV + 2,5–3 milhões 4/4 h | Ideal ≥4 h pré-parto |
| Cesárea profilaxia | Cefazolina 2 g EV (3 g ≥120 kg) ≤60 min pré-incisão | Repetir >4 h ou >1.500 mL |
| Sífilis gestante | Benzatina 2,4 milhões UI IM (recente: 1×; tardia: semanal ×3) | Único adequado; VDRL mensal |
| DIP ambulatorial | Ceftriaxona 1 g IM + doxiciclina 100 mg 12/12 h 14 d + metronidazol 500 mg 12/12 h 14 d | Gestante interna |
| Ectópica MTX | 50 mg/m² IM dose única se critérios | β-hCG D4/D7 |
| Analgesia gestante | Paracetamol 500–1.000 mg 6/6 h, máx. 4 g/dia | Sem dipirona oral; AINE evitar ≥20 sem |
| Hiperêmese grave | Tiamina 100 mg EV antes de glicose + eletrólitos | Wernicke |

---

## 5. MODELOS PARA COPIAR E COLAR (MV/G2i — CAIXA ALTA)

> Regra de uso: modelo é **esqueleto**, não achado. Apagar o que não foi examinado, preencher todos os `[ ]`, nunca colar sinal vital/exame "normal" presumido.

### 5.1 Evolução médica clínica (versão única — funde os dois arquivos duplicados)
```
EVOLUÇÃO MÉDICA — DATA/HORA: [ ] | SETOR/LEITO: [ ]
IDENTIFICAÇÃO: [NOME], [IDADE] ANOS, SEXO [ ], DN [ ], REGISTRO [ ], ADMISSÃO [ ], PROVENIÊNCIA [ ], ACOMPANHANTE [ ]
SUBJETIVO/HDA: [QUEIXA PRINCIPAL, INÍCIO, EVOLUÇÃO, SINTOMAS ASSOCIADOS, FATORES DE MELHORA/PIORA]
HPP: COMORBIDADES [ ] | ALERGIAS [NEGA / LISTAR] | INTERNAÇÕES/CIRURGIAS/TRANSFUSÕES [ ] | VACINAS [ ] | MEDICAÇÕES HABITUAIS [FÁRMACO/DOSE/POSOLOGIA] | HISTÓRIA GESTACIONAL/FAMILIAR/SOCIAL [ ]
EM USO DE: [MEDICAMENTOS/TERAPIAS ATUAIS COM DOSE E DIA DE USO]
OBJETIVO: PA [ ] MMHG | FC [ ] BPM | FR [ ] IRPM | TAX [ ] °C | SPO2 [ ] % EM [AA/O2 ___ L/MIN] | HGT [ ] MG/DL | DOR [ ]/10 | DIURESE [ ]
EXAME FÍSICO (REGISTRAR SOMENTE O EXAMINADO): GERAL [ ] | NEUROLÓGICO: GLASGOW [ ], PUPILAS [ ], DÉFICITS [ ] | ACV [ ] | AR [ ] | ABDOME [ ] | EXTREMIDADES [ ] | OUTROS SISTEMAS PERTINENTES [ ]
EXAMES: LABORATORIAIS [EXAME VALOR UNIDADE | ...] | IMAGEM/ECG/USG [RESUMO DO LAUDO]
PARECERES: [ ] | INTERCORRÊNCIAS: [NENHUMA / DESCREVER]
AVALIAÇÃO: HD [DIAGNÓSTICOS + CID] | ANÁLISE [ESTÁVEL/INSTÁVEL, MELHORA/PIORA, RACIOCÍNIO]
CONDUTA: DIETA [ ] | MONITORIZAÇÃO/CUIDADOS [ ] | MEDICAÇÕES/ATB/FLUIDOS [ ] | PLANO [ ]
PENDÊNCIAS: [EXAME A CONFERIR / PARECER AGUARDADO / PROCEDIMENTO A AGENDAR]
```

### 5.2 D1 pós-parto cesáreo
```
D1 PÓS-PARTO CESÁREO — SUBJETIVO: [ASSINTOMÁTICA/DOR ___/10], DEAMBULANDO [S/N], ACEITANDO DIETA [ ], DIURESE [ ], FLATOS [ ], AMAMENTAÇÃO [PEGA/COLOSTRO].
TESTES RÁPIDOS: HIV [ ] SÍFILIS [ ] HEPATITES [ ] | TIPAGEM [ ] COOMBS [ ] | RN: SEXO [ ], PESO [ ] G, APGAR [ / ], ALOJAMENTO CONJUNTO [S/N].
CONTROLES: PA [ ] MMHG | FC [ ] | FR [ ] | TAX [ ] °C | SPO2 [ ] %.
AO EXAME: GLASGOW 15, BEG, CORADA, HIDRATADA, AFEBRIL. MAMAS [LÁCTEAS/SEM FISSURAS/INGURGITAMENTO]. ABDOME FLÁCIDO, RHA [ ], SEM IRRITAÇÃO PERITONEAL. ÚTERO CONTRAÍDO, FUNDO A [ ] CM DA CICATRIZ UMBILICAL. FERIDA OPERATÓRIA [LIMPA/SECA/SEM FLOGÍSTICOS/SECREÇÃO ___]. LÓQUIOS [FISIOLÓGICOS/QUANTIDADE/ODOR]. MMII SEM EMPASTAMENTO/EDEMA [ ], PANTURRILHAS LIVRES.
HD: PUERPÉRIO PÓS-PARTO CESÁREO, EVOLUÇÃO [FISIOLÓGICA/COM INTERCORRÊNCIA ___].
CONDUTA: CUIDADOS PUERPERAIS, DEAMBULAÇÃO PRECOCE, OBSERVAR SANGRAMENTO, FO LIMPA E SECA, ANALGESIA CONFORME PRESCRIÇÃO, PROFILAXIA TEV [MECÂNICA/FARMACOLÓGICA ___], ANTI-D [SE RH NEGATIVO E INDICADO], VACINAS [ ], CONTRACEPÇÃO PLANEJADA [ ].
ALTA (SE CRITÉRIOS): ORIENTAÇÕES E RECEITA ENTREGUES, REVISÃO 7–15 DIAS E 30–42 DIAS NA UBS, RETORNO IMEDIATO SE FEBRE, SANGRAMENTO AUMENTADO, SECREÇÃO FÉTIDA/FO, DOR FORTE, CEFALEIA/ESCOTOMAS.
```

### 5.3 D1 pós-parto vaginal
```
D1 PÓS-PARTO VAGINAL — SUBJETIVO: [ ], DEAMBULANDO, DIETA ACEITA, DIURESE [ ], AMAMENTAÇÃO [ ].
TESTES RÁPIDOS: [ ] | TIPAGEM [ ] | RN [SEXO/PESO/APGAR/ALOJAMENTO].
CONTROLES: PA [ ] MMHG | FC [ ] | FR [ ] | TAX [ ] °C.
AO EXAME: GLASGOW 15, BEG, CORADA, HIDRATADA, AFEBRIL. MAMAS [ ]. ABDOME FLÁCIDO, SEM IRRITAÇÃO. ÚTERO CONTRAÍDO, FUNDO A [ ] CM DA CICATRIZ UMBILICAL. PERÍNEO [ÍNTEGRO/LACERAÇÃO GRAU ___ SUTURADA/EPISIOTOMIA], SEM HEMATOMA. LÓQUIOS FISIOLÓGICOS [QUANTIDADE/ODOR]. MMII SEM EMPASTAMENTO.
HD: PUERPÉRIO FISIOLÓGICO PÓS-PARTO VAGINAL.
CONDUTA: CUIDADOS PUERPERAIS, HIGIENE PERINEAL, DEAMBULAÇÃO, OBSERVAR SANGRAMENTO, ANALGESIA SE DOR, ANTI-D [SE INDICADO], CONTRACEPÇÃO [ ].
ALTA (SE CRITÉRIOS): ORIENTAÇÕES/RECEITA, REVISÃO 7–15 E 30–42 DIAS, RETORNO SE FEBRE, SANGRAMENTO AUMENTADO, SECREÇÃO FÉTIDA OU DOR INTENSA.
```

### 5.4 D1 pós-curetagem/AMIU
```
D1 PÓS-[CURETAGEM/AMIU] POR [ABORTAMENTO INCOMPLETO/RETIDO ___] — SUBJETIVO: [ ], DOR [ ]/10, SANGRAMENTO [QUANTIDADE], DIETA ACEITA, DEAMBULANDO.
CONTROLES: PA [ ] MMHG | FC [ ] | TAX [ ] °C. TIPAGEM [ ] | HISTOPATOLÓGICO ENVIADO [S/N].
AO EXAME: GLASGOW 15, BEG, CORADA, HIDRATADA, AFEBRIL. ABDOME FLÁCIDO, SEM IRRITAÇÃO PERITONEAL. AO EXAME ESPECULAR/TOQUE [SE REALIZADO]: COLO [ ], SANGRAMENTO [AUSENTE/EM DEDO DE LUVA/ATIVO ___]. MMII SEM EMPASTAMENTO.
HD: PÓS-ABORTAMENTO, PÓS-ESVAZIAMENTO UTERINO, EVOLUÇÃO [ ].
CONDUTA: SINTOMÁTICOS DOMICILIARES, ANTI-D [SE RH NEGATIVO E INDICADO], CONTRACEPÇÃO INICIADA [MÉTODO], ORIENTAÇÕES DE ALARME, REVISÃO 7–15 DIAS NA UBS/AMBULATÓRIO GO, CONFERIR HISTOPATOLÓGICO.
```

### 5.5 D2 pós-histerectomia total abdominal / D1 pós-laqueadura
```
D[ ] PÓS-[HISTERECTOMIA TOTAL ABDOMINAL/LAQUEADURA TUBÁRIA] (CIRURGIA EM [DATA], NOTA CIRÚRGICA [ ]) — SUBJETIVO: [ ], DOR [ ]/10, DIETA [ ], FLATOS/EVACUAÇÃO [ ], DIURESE [SONDA/ESPONTÂNEA ___], DEAMBULAÇÃO [ ].
CONTROLES: PA [ ] MMHG | FC [ ] | FR [ ] | TAX [ ] °C | SPO2 [ ] %.
AO EXAME: GLASGOW 15, BEG, CORADA, HIDRATADA, AFEBRIL. ABDOME [FLÁCIDO/DISTENDIDO], RHA [ ], SEM IRRITAÇÃO. FO [LIMPA/SECA/SEM FLOGÍSTICOS/SECREÇÃO]. DRENO [SE HOUVER: DÉBITO ___]. MMII SEM EMPASTAMENTO.
HD: PÓS-OPERATÓRIO DE [PROCEDIMENTO], EVOLUÇÃO [ ].
CONDUTA: DEAMBULAÇÃO PRECOCE, PROFILAXIA TEV [ ], ANALGESIA/ANTIEMÉTICO CONFORME PRESCRIÇÃO, HIGIENE DA FO COM ÁGUA E SABÃO, REVISÃO 7–15 DIAS (PONTOS CONFORME FIO), RETORNO SE FEBRE, SANGRAMENTO, SECREÇÃO NA FO OU DOR INTENSA. HISTOPATOLÓGICO [PENDENTE/CONFERIR].
```

### 5.6 Descritiva — parto vaginal
```
PROCEDIMENTO: ASSISTÊNCIA AO PARTO VAGINAL. INDICAÇÃO/CONTEXTO: [IG ___ SEM, TRABALHO DE PARTO ESPONTÂNEO/INDUZIDO ___].
DESCRIÇÃO: PACIENTE EM PERÍODO EXPULSIVO, POSIÇÃO [ESCOLHA DA PACIENTE]. NASCIMENTO DE RN ÚNICO, VIVO, SEXO [ ], PESO [ ] G, APGAR [ / ], LÍQUIDO AMNIÓTICO [CLARO/MECONIAL ___], ÀS [ ] H DE [DATA]. CLAMPEAMENTO [OPORTUNO/IMEDIATO POR ___] DO CORDÃO. RN ENTREGUE À NEONATOLOGIA/PELE A PELE [ ]. OCITOCINA 10 UI IM LOGO APÓS O NASCIMENTO [HORÁRIO]. DEQUITAÇÃO [ESPONTÂNEA/DIRIGIDA], PLACENTA [COMPLETA/INCOMPLETA], MEMBRANAS [ ]. REVISÃO DO CANAL DE PARTO: [SEM LACERAÇÃO/LACERAÇÃO GRAU ___ SUTURADA COM ___ SOB ANESTESIA LOCAL/EPISIOTOMIA ___]. HEMOSTASIA ADEQUADA, ÚTERO CONTRAÍDO, PERDA SANGUÍNEA ESTIMADA [ ] ML. INTERCORRÊNCIAS: [NENHUMA/DESCREVER].
CONDUTA: DIETA ORAL LIVRE, SINTOMÁTICOS, CUIDADOS PUERPERAIS, OBSERVAR SANGRAMENTO/LOQUIAÇÃO, COMUNICAR ANORMALIDADES AO PLANTONISTA.
```

### 5.7 Descritiva — cesariana
```
PROCEDIMENTO: PARTO CESARIANO. INDICAÇÃO: [ ]. CONSENTIMENTO ASSINADO [S/N]. ANESTESIA: [RAQUI/GERAL ___]. PROFILAXIA: CEFAZOLINA [2/3] G EV ÀS [ ] H [± AZITROMICINA 500 MG EV].
DESCRIÇÃO: INCISÃO [PFANNENSTIEL/MEDIANA], ABERTURA POR PLANOS, HISTEROTOMIA SEGMENTAR TRANSVERSA. EXTRAÇÃO FETAL [CEFÁLICA/PÉLVICA], RN ÚNICO VIVO, SEXO [ ], PESO [ ] G, APGAR [ / ], ÀS [ ] H DE [DATA], ENTREGUE À NEONATOLOGIA. OCITOCINA [10 UI IM/5 UI EV LENTO + INFUSÃO ___]. DEQUITAÇÃO [MANUAL/ESPONTÂNEA], PLACENTA COMPLETA. HISTERORRAFIA [FIO ___], HEMOSTASIA ADEQUADA, ANEXOS [ ], BEXIGA ÍNTEGRA. FECHAMENTO POR PLANOS, PELE [FIO/GRAMPO ___]. CONTAGEM DE COMPRESSAS E INSTRUMENTAIS CORRETA. PERDA SANGUÍNEA ESTIMADA [ ] ML. INTERCORRÊNCIAS: [NENHUMA/DESCREVER]. PACIENTE À RPA ESTÁVEL.
CONDUTA: DIETA ZERO ATÉ LIBERAÇÃO DA ANESTESIA, PRESCRIÇÃO PÓS-OPERATÓRIA, CUIDADOS PUERPERAIS, DEAMBULAÇÃO PRECOCE, PROFILAXIA TEV [ ].
```

### 5.8 Alta hospitalar, alta a pedido, atestados, renovação (corrigidos)
```
ALTA HOSPITALAR: PACIENTE RECEBE ALTA NESTA DATA, CLINICAMENTE [ESTÁVEL/MELHORADO]. ORIENTO SINAIS DE ALARME E RETORNO IMEDIATO SE [LISTAR ESPECÍFICOS DO CASO]. ENTREGO RECEITA E ORIENTO POSOLOGIA, ACOMPANHAMENTO AMBULATORIAL EM [LOCAL/PRAZO]. ACOMPANHANTE CIENTE [NOME/PARENTESCO].
```
```
TERMO DE ALTA A PEDIDO (SEM CLÁUSULA DE ISENÇÃO DE RESPONSABILIDADE):
EU, [NOME], [DOCUMENTO], SOLICITO ALTA ANTES DA RECOMENDAÇÃO DA EQUIPE. FUI INFORMADO(A) PELO(A) DR(A). [NOME, CRM] SOBRE: (1) DIAGNÓSTICO/QUADRO ATUAL [ ]; (2) TRATAMENTO PROPOSTO E ALTERNATIVAS [ ]; (3) RISCOS ESPECÍFICOS DA INTERRUPÇÃO [COMPLICAÇÕES/AGRAVAMENTO/ÓBITO CONFORME O CASO]; (4) POSSIBILIDADE DE RETORNO A QUALQUER MOMENTO E DE REAVALIAÇÃO. COMPREENDI AS INFORMAÇÕES, TIVE OPORTUNIDADE DE PERGUNTAR E MANTENHO MINHA DECISÃO. RECEBO RECEITA/ORIENTAÇÕES [ ] E RETORNO AGENDADO/ORIENTADO PARA [ ].
ASSINATURA PACIENTE/RESPONSÁVEL: ______ TESTEMUNHA: ______ MÉDICO (ASSINATURA/CRM): ______ DATA/HORA: ______
```
```
ATESTADO MÉDICO: ATESTO QUE [NOME, DOCUMENTO] PERMANECEU SOB CUIDADOS MÉDICOS NESTE SERVIÇO DE [DATA/HORA] A [DATA/HORA] E NECESSITA AFASTAMENTO DE [ATIVIDADES] POR [NÚMERO] DIAS A PARTIR DE [DATA], PARA RECUPERAÇÃO. CID-10: [ ] (INCLUIR SOMENTE COM AUTORIZAÇÃO/QUANDO EXIGIDO). LOCAL/DATA, ASSINATURA, CRM, CARIMBO.
DECLARAÇÃO DE ACOMPANHAMENTO: DECLARO QUE [NOME, DOCUMENTO] ACOMPANHOU [PACIENTE] NESTE SERVIÇO DE [DATA/HORA] A [DATA/HORA], NA CONDIÇÃO DE [PARENTESCO], NOS TERMOS DA LEGISLAÇÃO APLICÁVEL [ECA/ESTATUTO DO IDOSO/NECESSIDADE CLÍNICA]. CID-10: Z76.3. ASSINATURA/CRM.
ÓBITO: REGISTRAR EM PRONTUÁRIO DATA/HORA, CIRCUNSTÂNCIAS, CAUSA PROVÁVEL E PREENCHER A DECLARAÇÃO DE ÓBITO (DO) DO SIM; NÃO EMITIR "ATESTADO DE ÓBITO" AVULSO. EM MORTE VIOLENTA/SUSPEITA OU SEM ASSISTÊNCIA, ACIONAR IML/SVO CONFORME FLUXO LOCAL.
RENOVAÇÃO DE RECEITA: RENOVO, APÓS REVISÃO DO PRONTUÁRIO [E AVALIAÇÃO EM ___], AS MEDICAÇÕES DE USO CONTÍNUO PRESCRITAS POR [PROFISSIONAL/SERVIÇO]: [FÁRMACO/DOSE/POSOLOGIA/QUANTIDADE]. ORIENTO ADESÃO, ACOMPANHAMENTO REGULAR NA APS/ESPECIALIDADE E RETORNO SE PIORA, EFEITO ADVERSO OU DÚVIDA. NÃO RENOVAR SEM AVALIAÇÃO SE MUDANÇA CLÍNICA, DOSE INSEGURA OU MEDICAMENTO CONTROLADO FORA DO FLUXO.
LAUDO (INSS/OUTROS): DECLARO QUE [NOME, DOCUMENTO] FOI SUBMETIDA A [PROCEDIMENTO] EM [DATA] NESTE SERVIÇO, CID-10 [ ], EVOLUINDO COM [QUADRO ATUAL/LIMITAÇÃO FUNCIONAL OBJETIVA], NECESSITANDO AFASTAMENTO/REPOUSO POR [NÚMERO] DIAS, COM REAVALIAÇÃO EM [DATA]. LOCAL/DATA, ASSINATURA, CRM, CARIMBO.
```

---

## 6. REFERÊNCIAS (para o card/fonte visível)
MS. Manual de Gestação de Alto Risco. Brasília, 2022. • MS. Nota Técnica Conjunta nº 251/2024-SAPS (cálcio universal 1.000 mg/dia). • MS. PCDT para Atenção Integral às Pessoas com IST, 2022; NT 14/2023 (intervalo benzatina até 9 dias na gestante). • MS. PCDT Transmissão Vertical HIV/Sífilis/Hepatites. • FEBRASGO. Protocolos: síndromes hipertensivas; hemorragia pós-parto nº 52; DIP; vulvovaginites; abortamento. • ACOG PB 183 (HPP), 189 (hiperêmese), 193 (ectópica), 199 (profilaxia ATB), 200 (abortamento), 217 (RPMO), 222 (pré-eclâmpsia), 743 (HAS crônica); CO 712 (corioamnionite), 797 (GBS). • CDC Sexually Transmitted Infections Treatment Guidelines, 2021. • OMS. Recomendações HPP e pré-eclâmpsia; Medical Eligibility Criteria for Contraceptive Use. • Bulas ANVISA (sacarato férrico, metoclopramida/bromoprida, dipirona). WOMAN Trial, Lancet 2017 (tranexâmico ≤3 h).

## 7. PENDÊNCIAS [CONFERIR] ANTES DE PUBLICAR NO GUIA MASTER
1. Esquema local de Mg neuroproteção e de manutenção HPP (concentrações da bomba do serviço). 2. Duração total ATB pielonefrite (7–10 vs 10–14 dias) e azitromicina adicional na cesárea — protocolo do hospital. 3. Anti-D pós-aborto <12 sem e prazo de retirada de pontos por fio. 4. Formulário local: lactulose, atosibana, labetalol, carbetocina disponíveis? 5. Abstinência pós-histerectomia conforme cirurgião. Nenhuma dessas pendências autoriza preencher dose por analogia — manter a trava visível no Plantão Pro até confirmar.


---

# PARTE III — OUTRAS GRANDES ÁREAS

# 1. PEDIATRIA NO PS

## 1.1 Avaliação rápida e sinais de gravidade
- Triângulo de avaliação pediátrica: aparência (tônus, interação, olhar, choro/fala), respiração (esforço, ruídos, posição), circulação (cor, perfusão). Depois ABCDE, glicemia capilar em rebaixamento/convulsão/sepse, temperatura, peso medido (nunca estimado para dose se puder pesar).
- Red flags: letargia/irritabilidade inconsolável, gemência, tiragem grave, cianose, apneia, TEC >2 s, pulsos fracos, oligúria, petéquias/púrpura, fontanela abaulada, rigidez de nuca, convulsão prolongada, desidratação grave.
- Acesso: IV periférico; IO se choque e falha rápida (2 tentativas ou ~90 s). Monitor, O2 se SpO2 <94% ou desconforto (alvo geralmente 94–98%; bronquiolite aceita >90% acordado conforme protocolo local [CONFERIR]).
- Ref.: APLS/PALS AHA; SBP — Manual de Urgências Pediátricas.

## 1.2 Febre e lactente febril
- Febre ≥38,0 °C retal/axilar conforme método; tratar desconforto, não o número. Antitérmico não previne convulsão febril. Não alternar rotineiramente paracetamol/ibuprofeno.
- **≤28 dias com febre:** internação, hemocultura, urina (cateter/punção), líquor, hemograma/PCR/procalcitonina conforme protocolo; ATB empírico imediato após culturas: ampicilina + gentamicina **ou** ampicilina + cefotaxima (evitar ceftriaxona em neonato, sobretudo prematuro/hiperbilirrubinemia/cálcio IV). Aciclovir se vesículas, convulsão, hepatite, pleocitose, mãe com herpes genital ou aspecto séptico.
  - Ampicilina 50 mg/kg/dose IV 8/8–6/6h (meningite: 100 mg/kg/dose 8/8–6/6h conforme idade) [CONFERIR faixa etária].
  - Gentamicina 4–5 mg/kg/dose IV 24/24h (prematuro intervalo maior) [CONFERIR].
  - Cefotaxima 50 mg/kg/dose IV 8/8–6/6h.
  - Aciclovir 20 mg/kg/dose IV 8/8h (neonato HSV).
- **29–60 dias:** estratificar (aspecto, urina, marcadores inflamatórios); se baixo risco e seguimento garantido pode observar sem ATB/líquor conforme algoritmo validado local; se alto risco, cultura completa + ceftriaxona 50 mg/kg IV 24/24h (meningite 100 mg/kg/dia ÷12/12h, máx 4 g/dia).
- **61–90 dias:** urina obrigatória; sangue/líquor conforme aspecto e marcadores; tratar ITU.
- **>3 meses, bom estado, foco viral evidente:** sintomático e orientação de retorno. Febre sem foco 3–36 meses: avaliar vacinação (Hib/pneumo), urina se menina <24 m/menino <12 m (ou <6 m circuncidado) sem foco, febre alta/prolongada; hemocultura se toxemia ou risco.
- ITU pediátrica: nitrofurantoína **não** para pielonefrite/febre. Cefalexina 25–50 mg/kg/dia VO ÷6/6h, máx 2 g/dia (cistite); pielonefrite: ceftriaxona 50–75 mg/kg IV 24/24h, máx 2 g (sem meningite) ou cefuroxima [CONFERIR disponibilidade].
- Ref.: AAP febrile infant 2021 (8–60 dias); SBP; MS — Atenção à Saúde da Criança.

## 1.3 Bronquiolite (geralmente <2 anos, pico <12 meses)
- Diagnóstico clínico; Rx e exames só se grave/atípico/dúvida. Tratamento de suporte: O2, aspiração nasal suave, hidratação (VO fracionada/sonda/IV se necessário), monitorar apneia em <6 semanas/prematuro.
- **Não** usar rotineiramente: salbutamol, adrenalina nebulizada, corticoide, ATB, fisioterapia torácica, solução salina hipertônica fora de internação selecionada [CONFERIR protocolo].
- Internar: SpO2 persistentemente <90–92%, desconforto importante, apneia, desidratação/recusa alimentar, idade <6–12 semanas com risco, prematuridade/doença cardiopulmonar/imunodeficiência.
- Ventilação: CNAF/CPAP conforme gravidade e estrutura; intubar se apneia recorrente, exaustão, hipercapnia com acidose/rebaixamento.
- Ref.: AAP Bronchiolitis 2014 (reaffirmed); SBP.

## 1.4 Asma pediátrica e crupe
### Asma/crise de sibilância ≥1–2 anos
- O2 alvo 94–98%. Salbutamol spray com espaçador: <20 kg 4–6 jatos, ≥20 kg 6–10 jatos, repetir a cada 20 min até 3x na 1ª hora; ou nebulização 0,15 mg/kg (mín 2,5 mg, máx 5 mg) a cada 20 min ×3. Brometo de ipratrópio 250 mcg (<20 kg) ou 500 mcg (≥20 kg) nebulizado com salbutamol na 1ª hora em crise moderada/grave.
- Corticoide precoce: prednisolona 1–2 mg/kg VO (máx 40–60 mg) 1x/dia por 3–5 dias **ou** dexametasona 0,6 mg/kg VO/IV (máx 16 mg) dose única/repetir em 24 h conforme protocolo.
- Grave/refratária: sulfato de magnésio 25–50 mg/kg IV em 20 min (máx 2 g); considerar salbutamol IV, aminofilina ou terbutalina só em UTI/protocolo [CONFERIR]; gasometria se grave; VNI/intubação se exaustão, rebaixamento, hipercapnia crescente.
- Alta com plano de ação, técnica inalatória conferida, corticoide inalatório de manutenção conforme GINA.
### Crupe (laringotraqueíte)
- Leve (estridor só agitado): dexametasona 0,15–0,6 mg/kg VO dose única (máx 16 mg; prática comum 0,6 mg/kg).
- Moderado/grave (estridor repouso, tiragem): dexametasona 0,6 mg/kg VO/IM/IV + adrenalina nebulizada 0,5 mg/kg (0,5 mL/kg da solução 1 mg/mL), máx 5 mg, repetir se necessário; observar ≥2–3 h após adrenalina pelo rebote.
- Diferencial: epiglotite (toxemia, sialorreia, posição tripé — não inspecionar garganta, via aérea em centro cirúrgico/UTI, ceftriaxona + vancomicina conforme protocolo), corpo estranho, traqueíte bacteriana, abscesso retrofaríngeo.
- Ref.: GINA 2025; SBP; AAP croup.

## 1.5 Pneumonia pediátrica
- Taquipneia OMS: <2 m ≥60/min; 2–11 m ≥50; 1–5 anos ≥40. Tiragem, gemência, cianose, SpO2 <92%, recusa alimentar/vômitos, rebaixamento = grave/internar.
- Ambulatorial, previamente hígida, provável bacteriana: amoxicilina 50 mg/kg/dia VO ÷8/8h (ou 80–90 mg/kg/dia ÷12/12h se resistência pneumocócica/preocupação) por 5–7 dias, máx 3–4 g/dia [CONFERIR formulação]. Atípica ≥5 anos: azitromicina 10 mg/kg dia 1 (máx 500 mg), depois 5 mg/kg/dia (máx 250 mg) dias 2–5.
- Internada: ampicilina 150–200 mg/kg/dia IV ÷6/6h (máx 12 g/dia) ou penicilina cristalina; grave/complicada/derrame: ceftriaxona 50–100 mg/kg/dia IV ÷12–24h (máx 4 g/dia) ± vancomicina/clindamicina se MRSA/necrose/derrame complicado [CONFERIR cultura/local].
- Derrame parapneumônico: USG, toracocentese diagnóstica se grande/compromete respiração; dreno se empiema/loculado com desconforto.
- Ref.: SBP; IDSA/PIDS CAP pediátrica; MS.

## 1.6 Gastroenterite aguda e desidratação — planos MS
- Avaliar: estado geral, olhos, lágrimas, boca, sede, prega cutânea, pulso, TEC, diurese, peso. SRO é base; zinco <5 anos: 10 mg/dia (<6 meses) ou 20 mg/dia (≥6 meses) VO por 10–14 dias. Manter alimentação/leite materno. ATB só disenteria grave, cólera, imunossupressão, sepse ou patógeno específico; antidiarreico não recomendado.
- **Plano A (sem desidratação):** casa, líquidos habituais + SRO após cada evacuação/vômito: <2 anos 50–100 mL; 2–10 anos 100–200 mL; >10 anos quanto aceitar. Orientar retorno.
- **Plano B (desidratação leve/moderada, sem choque):** SRO 50–100 mL/kg em 4–6 h na unidade, goles frequentes; reavaliar; se vômitos persistentes, ondansetrona 0,15 mg/kg VO/IV (máx 8 mg; faixa prática 2 mg 8–15 kg, 4 mg 15–30 kg, 8 mg >30 kg) pode facilitar TRO. Sonda nasogástrica se recusa/incapacidade. Falha → IV.
- **Plano C (grave/choque):** acesso IV/IO, SF 0,9% ou Ringer lactato 20 mL/kg em bólus rápido (neonato/cardiopata 10 mL/kg com cautela), repetir conforme perfusão até 60 mL/kg na 1ª hora se choque, reavaliando pulmões/fígado; depois manutenção + perdas conforme peso/eletrólitos/glicemia. Corrigir hipoglicemia. Internar/UTI.
- Manutenção Holliday-Segar (24 h): 100 mL/kg até 10 kg + 50 mL/kg de 10–20 kg + 20 mL/kg acima de 20 kg; solução isotônica com glicose quando IV, monitorar Na.
- Ref.: MS — Manejo da Diarreia Aguda/Planos A, B e C; SBP; ESPGHAN.

## 1.7 Convulsão febril e estado de mal epiléptico pediátrico
- Convulsão febril simples: 6 m–5 anos, generalizada <15 min, única em 24 h, recuperação completa. Tratar foco febril, orientar família; sem ATB/líquor/EEG rotineiros se bem após. Complexa (focal, ≥15 min, recorrente 24 h, déficit) ou <12 m sem vacinação/meningismo: investigar, considerar líquor.
- Crise em curso ≥5 min = tratar como status: ABC, O2, glicemia, acesso.
  1. Midazolam 0,2 mg/kg IV/IM/IN/bucal (máx 10 mg) **ou** diazepam 0,3 mg/kg IV (máx 10 mg) / 0,5 mg/kg retal (máx 20 mg); repetir 1x após 5 min se persistir.
  2. Segunda linha (escolher um): levetiracetam 40–60 mg/kg IV em 15 min (máx 4.500 mg) **ou** fenitoína/fosfenitoína 20 mg/kg IV lento (máx 1.500 mg; monitor ECG/PA) **ou** fenobarbital 20 mg/kg IV (máx 1.000 mg), sobretudo lactente.
  3. Refratário: UTI, infusão midazolam/propofol/pentobarbital conforme protocolo, EEG contínuo, investigar causa (eletrólitos, glicemia, infecção, trauma, intoxicação, erro inato).
- Piridoxina 100 mg IV em lactente com status refratário sem causa [CONFERIR].
- Ref.: AES status epilepticus; SBP/ABN.

## 1.8 Anafilaxia pediátrica
- Adrenalina IM vasto lateral **imediata**: 0,01 mg/kg da solução 1 mg/mL (0,01 mL/kg), máx 0,3 mg criança / 0,5 mg adolescente; repetir a cada 5–15 min. Autoinjetor: 0,15 mg se 10–25 kg; 0,3 mg se ≥25–30 kg [CONFERIR bula local].
- Decúbito com pernas elevadas (sentado se desconforto respiratório; lateral esquerdo se gestante adolescente), O2, SF/Ringer 10–20 mL/kg bólus se hipotensão, repetir.
- Adjuvantes só depois da adrenalina: salbutamol se broncoespasmo; anti-H1 (difenidramina 1 mg/kg IV, máx 50 mg, ou cetirizina VO por idade); corticoide não previne bifásica de forma confiável, não atrasar adrenalina/observação.
- Observação mínima 4–6 h (mais se grave, asma, necessidade de >1 dose, acesso difícil a emergência); alta com autoinjetor, plano escrito e encaminhamento alergia.
- Ref.: WAO anaphylaxis 2020; ASBAI/SBP.

## 1.9 Sepse/choque séptico pediátrico
- Reconhecer: febre/hipotermia, taquicardia, taquipneia, alteração mental, perfusão ruim, lactato. Culturas sem atrasar ATB ≤1 h no choque.
- ATB empírico conforme idade/foco: neonato ampicilina + gentamicina/cefotaxima; lactente/criança ceftriaxona 50–100 mg/kg/dia; + vancomicina 15 mg/kg/dose IV 6/6h (máx 1 g/dose inicial conforme nível) se MRSA/cateter/meningite; foco abdominal piperacilina-tazobactam 100 mg/kg/dose (componente piperacilina) IV 8/8h, máx 4 g/dose, ou meropenem 20–40 mg/kg/dose 8/8h, máx 2 g/dose [CONFERIR foco/resistência].
- Volume: 10–20 mL/kg cristaloide balanceado/SF em bólus, reavaliar a cada bólus; até 40–60 mL/kg na 1ª hora se sem sinais de sobrecarga (onde há UTI/vasoativo disponível). Cálcio/glicemia corrigir.
- Vasoativo se choque refratário a volume: adrenalina 0,05–0,3 mcg/kg/min IV/IO (choque frio) ou noradrenalina 0,05–0,5 mcg/kg/min (choque quente); acesso periférico/IO não deve atrasar. Hidrocortisona se insuficiência adrenal/choque refratário: 1–2 mg/kg IV (máx 100 mg) [CONFERIR].
- Metas: perfusão, diurese ≥1 mL/kg/h, lactato em queda, consciência.
- Ref.: Surviving Sepsis Campaign children 2020; SBP.

## 1.10 Hipoglicemia, intoxicação e doses rápidas
### Hipoglicemia criança
- Sintomática ou <50–60 mg/dL conforme idade/contexto: se consciente e deglute, glicose oral 0,3 g/kg (ex.: suco/glicose) e rechecar 15 min. Se rebaixada/sem via oral: glicose IV 0,5 g/kg = D10 5 mL/kg IV (preferível; máx prático 25 g) ou D25 2 mL/kg em criança maior; neonato D10 2 mL/kg. Depois infusão glicose/manutenção e investigar causa. Glucagon IM 0,5 mg (<25 kg) ou 1 mg (≥25 kg) se sem acesso.
### Intoxicação pediátrica
- ABC, glicemia, ECG, não induzir vômito; carvão ativado 1 g/kg VO (máx 50 g) só se ≤1–2 h, via aérea protegida e substância adsorvível. Ligar CIATox/centro de intoxicação local. Antídotos: naloxona 0,1 mg/kg IV/IM (máx 2 mg/dose) opioide; flumazenil evitar rotina (convulsão); N-acetilcisteína paracetamol conforme nomograma/protocolo; atropina + pralidoxima organofosforado [CONFERIR doses pediátricas].
### Tabela rápida por kg (conferir teto adulto)
| Fármaco | Dose pediátrica | Intervalo / teto |
|---|---|---|
| Paracetamol VO | 10–15 mg/kg/dose | 4/4–6/6h; máx 75 mg/kg/dia e 4 g/dia |
| Dipirona VO/IV | 10–15 mg/kg/dose (algumas bulas 15–25) [CONFERIR bula] | 6/6h; máx usual 4 g/dia; evitar <3 meses ou <5 kg |
| Ibuprofeno VO | 5–10 mg/kg/dose (≥6 meses) | 6/6–8/8h; máx 40 mg/kg/dia e 2,4 g/dia |
| Adrenalina IM anafilaxia | 0,01 mg/kg (1 mg/mL) | repetir 5–15 min; máx 0,3–0,5 mg |
| Adrenalina IV PCR | 0,01 mg/kg IV/IO (0,1 mL/kg de 0,1 mg/mL) | 3/3–5/5 min; máx 1 mg |
| Salbutamol neb. | 0,15 mg/kg | mín 2,5 mg, máx 5 mg/dose, 20/20 min ×3 |
| Dexametasona | 0,15–0,6 mg/kg conforme indicação | máx 16 mg/dose |
| Ceftriaxona IV | 50–100 mg/kg/dia | 12/12–24/24h; máx 4 g/dia (evitar neonato) |
| Ondansetrona | 0,15 mg/kg VO/IV | máx 8 mg/dose; cautela QT |
| Amoxicilina VO | 50–90 mg/kg/dia | ÷8/8 ou 12/12h conforme dose |
| Midazolam crise | 0,2 mg/kg IV/IM/IN | máx 10 mg/dose |
| Diazepam IV crise | 0,3 mg/kg | máx 10 mg/dose |
| Morfina IV | 0,05–0,1 mg/kg | máx inicial 2–4 mg; titular |
| Fentanil IV | 1–2 mcg/kg | máx inicial 50–100 mcg; titular |
| Cetamina IV analgesia/sedação | 0,5–1 mg/kg analgesia; 1–2 mg/kg sedação | monitorar via aérea |
- Ref.: SBP; PALS AHA; bulas ANVISA.

---

# 2. TRAUMA E CIRURGIA NO PS

## 2.1 ATLS — avaliação primária (ABCDE simultâneo, tratar ao encontrar)
- **A Via aérea + coluna cervical:** falar = via aérea pérvia momentânea; obstrução, GCS ≤8, hipóxia refratária, trauma facial/queimadura de via aérea → via aérea definitiva (IOT com SRI; cricotireoidostomia cirúrgica se impossível). Colar/prancha só se indicado, remover cedo; não atrasar via aérea.
- **B Respiração:** SpO2, FR, ausculta, percussão, traqueia, parede torácica. Pneumotórax hipertensivo = descompressão imediata (agulha 5º EIC linha axilar anterior ou toracostomia digital) + dreno. Pneumotórax aberto: curativo valvulado + dreno distante. Hemotórax maciço: dreno + sangue + cirurgia se >1.500 mL imediato ou >200 mL/h. Tórax instável/contusão: analgesia, O2, VNI/IOT se hipóxia.
- **C Circulação + controle de hemorragia:** compressão direta, torniquete (anotar hora), packing, cinta pélvica se fratura pélvica instável, alinhar fraturas. Dois acessos calibrosos/IO, sangue tipo O se choque, FAST/eFAST, Rx tórax/pelve. Hipotensão permissiva (PAS 80–90 mmHg) até controle cirúrgico, **exceto TCE** (manter PAS ≥110 mmHg adulto 15–49 e >70 anos; ≥100 mmHg 50–69 anos, conforme Brain Trauma Foundation). Cristaloide mínimo; sangue precoce 1:1:1.
- **D Neurológico:** GCS, pupilas, glicemia, lateralização. Prevenir lesão secundária: oxigenação, normocapnia, PA, normoglicemia, normotermia, tratar convulsão.
- **E Exposição/ambiente:** despir, log-roll, toque retal se indicado, prevenir hipotermia (ambiente quente, fluidos aquecidos, cobertor).
- Adjuntos: monitor/ECG, capnografia, sonda gástrica (oral se fratura base de crânio), sonda vesical (não se sangue no meato/hematoma perineal/próstata alta — uretrografia), analgesia titulada, ATB/tétano quando indicado, reavaliação contínua. Transferir cedo para centro de trauma se além da capacidade local; não atrasar transferência com exames não essenciais.
- Ref.: ATLS 10ª ed. ACS; EAST/WTA.

## 2.2 Hemorragia e transfusão maciça
- Ativar protocolo se: choque hemorrágico, FAST positivo + instável, fratura pélvica com instabilidade, sangramento ativo não compressível, necessidade ≥4 CH em 1 h ou previsão ≥10 CH/24 h, ABC score positivo [CONFERIR protocolo local].
- Hemocomponentes balanceados CH:plasma:plaquetas ≈1:1:1; sangue total onde disponível. Ácido tranexâmico 1 g IV em 10 min **dentro de 3 h** do trauma + 1 g IV em 8 h (CRASH-2). Cálcio: gluconato 1 g IV ou cloreto 1 g IV (central preferível) a cada ~4 hemocomponentes ou se iCa baixo; monitorar iCa, K, lactato, gasometria, coagulograma/TEG-ROTEM, fibrinogênio (crioprecipitado se baixo).
- Metas: temperatura ≥36 °C, pH melhorando, iCa ≥1,1 mmol/L, fibrinogênio ≥1,5–2 g/L, plaquetas ≥50–100 ×10⁹/L conforme lesão (TCE mais alto).
- Controle definitivo: cirurgia, angioembolização, REBOA só em centro/equipe treinada [CONFERIR].
- Ref.: ATLS; CRASH-2; EAST massive transfusion.

## 2.3 TCE
- Leve GCS 13–15: TC crânio se critérios (vômitos repetidos, cefaleia intensa, convulsão, déficit focal, suspeita fratura, sinais base crânio, anticoagulação, idade ≥65, mecanismo perigoso, perda consciência/amnésia conforme regra local). Observar e orientar retorno.
- Moderado/grave GCS ≤12: TC urgente, neurocirurgia, UTI. Hipertensão intracraniana/herniação: elevar cabeceira 30°, sedação/analgesia, normocapnia (hiperventilação só resgate curto), manitol 0,5–1 g/kg IV ou salina hipertônica 3% 250 mL IV (ou NaCl 23,4% 30 mL central) conforme protocolo; tratar convulsão (levetiracetam 60 mg/kg máx 4.500 mg ou fenitoína), corrigir coagulopatia/anticoagulante.
- Profilaxia convulsão pós-TCE grave: levetiracetam 500–1.000 mg IV 12/12h por 7 dias [CONFERIR protocolo neurocirurgia]. Não corticoide. ATB se fratura aberta/penetração conforme neurocirurgia.
- Ref.: Brain Trauma Foundation 4ª ed.; ATLS.

## 2.4 Trauma torácico/abdominal/pélvico
- Torácico: dreno 5º EIC anterior à linha axilar média, sistema selo d'água; contusão pulmonar suporte; ruptura diafragmática/aorta: TC angio se estável, cirurgia/endovascular. Fraturas costais: analgesia multimodal, bloqueio regional, fisioterapia; idoso múltiplas fraturas = internação.
- Abdominal fechado estável: TC abdome/pelve com contraste; instável + FAST positivo = laparotomia; FAST negativo + instável: procurar tórax/pelve/retroperitônio/externo, considerar DPL/angio/cirurgia conforme centro. Penetrante com peritonite/evisceração/instável = laparotomia; estável selecionado pode TC/observação seriada.
- Pélvico: cinta ao nível trocânteres, sangue, angioembolização/packing pré-peritoneal/fixação externa; não sondar se lesão uretral suspeita.
- ATB trauma penetrante abdominal: ceftriaxona 2 g IV + metronidazol 500 mg IV (ou piperacilina-tazobactam 4,5 g) dose inicial, duração curta se controle de foco [CONFERIR].
- Ref.: ATLS; EAST/WSES.

## 2.5 Fraturas expostas, luxações, síndrome compartimental
- Fratura exposta: foto, cobertura estéril úmida, não reduzir no PS salvo comprometimento vascular/grosseiro, alinhar/imobilizar, analgesia, ATB precoce (ideal ≤1 h): cefazolina 2 g IV 8/8h; Gustilo III/contaminação grave + gentamicina 5 mg/kg IV 24/24h e/ou cobertura anaeróbio se solo/ferida agrícola (penicilina/metronidazol) [CONFERIR ortopedia]; tétano; cirurgia desbridamento urgente (não necessariamente <6 h se ATB precoce e sem contaminação grave, mas quanto antes melhor).
- Luxação: Rx pré/pós, analgesia/sedação, redução fechada precoce, checar neurovascular antes/depois; ombro, cotovelo, quadril (urgência, risco necrose), joelho (risco vascular — Doppler/angioTC, cirurgia vascular se pulso ausente), tornozelo/fratura-luxação.
- Compartimental: dor desproporcional, dor ao estiramento passivo, compartimento tenso, parestesia; pulso presente não exclui. Remover gesso/curativo, membro ao nível do coração, cirurgia/fasciotomia urgente; medir pressão se dúvida sem atrasar.
- Ref.: BOAST/ortho trauma; ATLS.

## 2.6 Queimadura
- ABC: suspeitar lesão inalatória (incêndio espaço fechado, fuligem, rouquidão, queimadura facial, escarro carbonáceo) → IOT precoce antes do edema. CO: O2 100%, dosar carboxi-Hb; cianeto se acidose láctica grave/incêndio plástico → hidroxocobalamina 5 g IV [CONFERIR disponibilidade/CIATox].
- Estimar SCQ (regra dos 9 / palma =1%), profundidade, peso. Parkland modificado (ABA): **2 mL × kg × %SCQ** (adulto; 3 mL criança; 4 mL queimadura elétrica) de Ringer lactato nas primeiras 24 h **desde a hora da queimadura**, metade nas primeiras 8 h; titular para diurese 0,5 mL/kg/h adulto (30–50 mL/h), 1 mL/kg/h criança <30 kg. Evitar excesso de fluido.
- Analgesia titulada (morfina/fentanil/cetamina), curativo limpo/seco ou filme, aquecer, tétano, não ATB profilático sistêmico. Escarotomia se queimadura circunferencial com comprometimento perfusão/ventilação. Transferir centro queimados: SCQ >10–20%, face/mãos/pés/períneo/articulações, elétrica/química, inalatória, extremos idade/comorbidade [CONFERIR critério regional].
- Ref.: American Burn Association; MS — Queimaduras.

## 2.7 Abdome agudo, apendicite, colecistite, obstrução
- Inicial: ABC, acesso, analgesia precoce (não mascara exame de forma relevante), antiemético, jejum, exames conforme hipótese, teste gravidez em toda mulher fértil, ECG se dor epigástrica/idoso, lactato/gasometria se grave. ATB só se infecção/perfuração/isquemia/sepse. Cirurgia precoce se peritonite, instabilidade, perfuração, isquemia.
- Apendicite: USG (criança/gestante) ou TC abdome/pelve contraste adulto; ATB se complicada/perfuração ou enquanto aguarda cirurgia conforme protocolo: ceftriaxona 2 g IV 24/24h + metronidazol 500 mg IV 8/8h (ou piperacilina-tazobactam 4,5 g 6/6h grave). Apendicectomia; massa/abscesso: ATB + drenagem percutânea selecionado.
- Colecistite aguda: USG, jejum, hidratação, analgesia (AINE se sem contraindicação ajuda cólica biliar), ATB: ceftriaxona 2 g IV 24/24h + metronidazol 500 mg IV 8/8h se grave/gangrena/idoso/imunossuprimido (leve pode cefazolina/ceftriaxona conforme Tokyo/local); colecistectomia laparoscópica precoce idealmente ≤72 h–7 dias se apto; colecistostomia percutânea se alto risco. Colangite: ATB amplo + drenagem biliar urgente (CPRE) após estabilização.
- Obstrução intestinal: sonda nasogástrica descompressiva, fluidos/eletrólitos, TC com contraste, cirurgia se estrangulamento, peritonite, lactato alto, obstrução completa sem melhora, hérnia encarcerada/estrangulada (reduzir só se sem estrangulamento e protocolo cirúrgico). Não procinético/laxante em obstrução.
- Pancreatite aguda (remissão clínica): fluidos Ringer lactato moderado guiado por metas, analgesia, alimentação oral precoce conforme tolerância, ATB só necrose infectada/colangite; CPRE urgente se colangite.
- Ref.: WSES; Tokyo Guidelines 2018; ACG pancreatite.

## 2.8 Profilaxia tétano e raiva (MS Brasil)
### Tétano — ferimento
| História vacinal | Ferimento limpo/pequeno | Ferimento tetanogênico* |
|---|---|---|
| ≥3 doses, última <5 anos | nada | nada |
| ≥3 doses, última 5–10 anos | nada | vacina dT 1 dose |
| ≥3 doses, última >10 anos | vacina dT | vacina dT |
| <3 doses/desconhecida | vacina dT (completar esquema) | vacina dT + imunoglobulina antitetânica humana 250 UI IM (ou soro antitetânico equino 5.000 UI conforme disponibilidade/teste) |
\*Profundo, sujo, tecido desvitalizado, queimadura, mordedura, corpo estranho, >6 h. Vacina e IG em locais diferentes. Gestante: dTpa conforme calendário, não atrasar profilaxia de ferimento [CONFERIR MS].
### Raiva pós-exposição
- Lavar ferida imediatamente água corrente + sabão por ~15 min, antisséptico; não suturar de imediato se possível; ATB/tétano conforme mordedura.
- Classificar animal/espécie, observabilidade (cão/gato 10 dias), gravidade/local (cabeça/pescoço/mãos/mucosa, múltiplas/profundas = grave), morcego/silvestre = sempre alto risco.
- Esquema MS atual: vacina antirrábica humana 4 doses IM dias 0, 3, 7 e 14 quando indicada; soro/imunoglobulina antirrábica em exposição grave/sem vacinação prévia: infiltrar o máximo possível ao redor da ferida, restante IM distante da vacina — dose soro equino 40 UI/kg ou IG humana 20 UI/kg [CONFERIR produto/protocolo MS vigente e disponibilidade]. Morcego contato = procurar vigilância/CRIE mesmo sem mordida visível. Notificar.
- Mordedura humana/animal: amoxicilina-clavulanato 875/125 mg VO 12/12h por 3–5 dias profilático se mão, profunda, imunossuprimido, atraso; IV se grave.
- Ref.: MS — Guia de Vigilância em Saúde; PNI tétano/raiva.

---

# 3. BRONQUIECTASIA — COMPLETO

## 3.1 Definição, fenótipo e etiologias
- Bronquiectasia: dilatação brônquica irreversível com tosse crônica produtiva, infecções recorrentes e inflamação neutrofílica; diagnóstico por TCAR tórax (anel de sinete brônquio/artéria >1, falta de afilamento, brônquios visíveis na periferia). Não é diagnóstico só por Rx.
- Etiologias/investigação conforme contexto: pós-infecciosa (TB, pneumonia grave, coqueluche/sarampo), imunodeficiência comum variável/deficiência Ig, fibrose cística (jovem, pancreatite/insuficiência pancreática, infertilidade, Pseudomonas precoce), discinesia ciliar primária (sinusite/otite, situs inversus), ABPA (asma, eosinofilia, IgE alta, tampões), aspiração/DRGE, obstrução brônquica/corpo estranho/tumor (focal), doenças autoimunes (artrite reumatoide, Sjögren, DII), deficiência alfa-1 antitripsina, micobactérias não tuberculosas (MAC), HIV/imunossupressão.
- Avaliação basal: espirometria, cultura de escarro (bactérias, micobactérias, fungos), hemograma, imunoglobulinas (IgG/IgA/IgM/IgE), teste suor/genética CFTR se indicado, alfa-1, HIV, aspergillus IgE/IgG se ABPA suspeita, avaliação deglutição/DRGE, vacinação, IMC/nutrição, gravidade (FACED/BSI) e plano de exacerbação escrito.
- Ref.: ERS Guidelines Bronchiectasis 2017; BTS Bronchiectasis 2019; SBPT.

## 3.2 Exacerbação aguda — reconhecimento e gravidade
- Exacerbação: piora ≥3 de tosse, volume/purulência do escarro, dispneia, fadiga/mal-estar, hemoptise, por ≥48 h, com decisão de tratar (consenso). Procurar gatilho: vírus, pneumonia, pneumotórax, TEP, IC, anemia.
- Antes do ATB: **cultura de escarro** (e hemocultura se febre/grave), saturação/gasometria se grave, Rx se suspeita pneumonia/complicação, hemograma/PCR conforme gravidade. Não atrasar ATB em grave.
- Internar/UTI: SpO2 baixa/nova necessidade O2, FR alta, hipercapnia/acidose, hemoptise importante, sepse, incapacidade de clearance oral, comorbidade descompensada, falha ambulatorial.
- Suporte: O2 alvo 88–92% se risco hipercapnia/DPOC sobreposta, senão 94–98%; broncodilatador se sibilância/hiperresponsividade; fisioterapia/clearance intensificado; hidratação; VNI se hipercapnia acidótica.
- Corticoide sistêmico **não** rotineiro (só asma/DPOC/ABPA associada). Mucolítico não substitui clearance/ATB.
- Ref.: ERS 2017; BTS 2019.

## 3.3 Antibioticoterapia da exacerbação — 14 dias, guiada por cultura prévia/atual
> Duração padrão **14 dias** (pode encurtar em leve com resposta rápida conforme especialista/BTS; Pseudomonas e grave manter 14 dias). Ajustar por antibiograma, alergia, QT, rim e interações. Doses adulto função renal normal.
### Sem cultura prévia disponível / sem Pseudomonas conhecida
- **Amoxicilina 500 mg VO 8/8h** por 14 dias (BTS primeira linha se sensível/sem resistência prévia; algumas práticas usam 1 g 8/8h em exacerbação mais grave/peso alto [CONFERIR cultura local]).
- Alternativas: **amoxicilina-clavulanato 875/125 mg VO 12/12h** (ou 500/125 mg 8/8h) por 14 dias; **doxiciclina 100 mg VO 12/12h** por 14 dias; claritromicina 500 mg VO 12/12h se alergia a penicilina e sem NTM/MAC em investigação (evitar macrolídeo monoterapia se suspeita MAC — risco resistência).
- Grave/internado sem Pseudomonas: amoxicilina-clavulanato IV 1,2 g 8/8h ou ceftriaxona 2 g IV 24/24h ± cobertura atípica conforme quadro [CONFERIR protocolo local].
### Pseudomonas aeruginosa conhecida ou isolada
- Leve/moderada VO e sensível: **ciprofloxacino 750 mg VO 12/12h por 14 dias**. Cautela: QT, tendão, SNC, glicemia, interações (teofilina, varfarina); evitar em gestação/adolescente salvo indicação especialista.
- Grave, intolerância/resistência ou falha VO: antipseudomonal IV conforme antibiograma — piperacilina-tazobactam 4,5 g IV 6/6h (ou infusão estendida), cefepima 2 g IV 8/8h, ceftazidima 2 g IV 8/8h, meropenem 1 g IV 8/8h; associar aminoglicosídeo (tobramicina/gentamicina 5–7 mg/kg IV 24/24h com nível/rim) em grave/sepse ou resistência, pelo menor tempo necessário [CONFERIR antibiograma]. Considerar colistina inalada/IV só especialista e resistência extensa.
- Nova Pseudomonas: ver erradicação abaixo; não tratar colonização estável sem exacerbação fora de protocolo de erradicação.
### Outros patógenos
- *Haemophilus influenzae*: amoxicilina ou amox-clav/doxiciclina conforme beta-lactamase.
- *Streptococcus pneumoniae*: amoxicilina dose adequada; levofloxacino 500–750 mg VO 24/24h se alergia/resistência [CONFERIR QT].
- *Staphylococcus aureus* MSSA: flucloxacilina/cefalexina conforme disponibilidade local [CONFERIR]; MRSA: vancomicina IV guiada por nível ou linezolida 600 mg VO/IV 12/12h especialista.
- MAC/NTM: **não** iniciar esquema empírico no PS; coletar culturas seriadas e encaminhar pneumologia/infectologia (esquema multidrogas prolongado, macrolídeo nunca isolado).
- ABPA: corticoide sistêmico e/ou antifúngico azólico por especialista; não ATB isolado.
- Reavaliar 48–72 h: se sem melhora, repetir cultura, revisar adesão/clearance, TC, considerar IV, NTM, vírus, TEP, IC.
- Ref.: ERS 2017; BTS 2019 (doses e 14 dias); SBPT.

## 3.4 Hemoptise em bronquiectasia
- Quantificar e proteger via aérea: hemoptise maciça = qualquer volume com instabilidade/hipóxia (classicamente >200–600 mL/24 h). Posicionar lado sangrante para baixo se conhecido, O2, dois acessos, tipagem/reserva, corrigir coagulopatia, suspender anticoagulante se possível, ácido tranexâmico 1 g IV (ou nebulizado 500 mg em protocolos selecionados [CONFERIR]) como ponte, não definitivo.
- TC angio tórax se estável; broncoscopia para localizar/controlar (balão, adrenalina tópica, eletrocautério); embolização de artéria brônquica é tratamento definitivo frequente; cirurgia se falha/localizada e reserva adequada.
- Tratar infecção associada (cultura + ATB como exacerbação), investigar TB/NTM/aspergiloma/câncer se novo padrão.
- Ref.: BTS; CHEST hemoptysis; ERS.

## 3.5 Manutenção, prevenção e seguimento
- **Clearance de vias aéreas diário:** fisioterapia respiratória, ciclo ativo da respiração, drenagem autogênica, dispositivos PEP oscilatório (flutter/Acapella), exercício aeróbico/reabilitação pulmonar; técnica revisada por fisioterapeuta. Hidratação adequada.
- **Mucoativos:** solução salina hipertônica 3–7% nebulizada ou manitol inalado em selecionados com dificuldade de expectoração apesar de fisioterapia (teste de tolerância/broncoespasmo) [CONFERIR especialista]; carbocisteína pode ser tentada; dornase alfa **não** recomendada fora de fibrose cística (prejuízo em bronquiectasia não-FC).
- **Macrolídeo de longo prazo:** considerar se **≥3 exacerbações/ano** apesar de otimização (ou menos se grave), após excluir NTM com culturas, ECG/QT, audiometria/fígado basais: azitromicina 250 mg VO 3x/semana (ou 500 mg 3x/semana em alguns esquemas) ou eritromicina 250 mg VO 12/12h [CONFERIR ERS/BTS e especialista]; monitorar QT, audição, fígado, resistência e NTM a cada 6–12 meses.
- **Erradicação de novo Pseudomonas:** oferecer ao primeiro isolamento: ciprofloxacino 750 mg VO 12/12h por 14 dias ± colistina/tobramicina inalada por até 3 meses, ou esquema IV seguido de inalado conforme gravidade/sensibilidade e especialista; culturas de controle seriadas. Falha/recorrência = colonização crônica, plano de exacerbação.
- **ATB inalado crônico:** considerar em colonização crônica por Pseudomonas com ≥3 exacerbações/ano apesar de macrolídeo/otimização (colistina, tobramicina, gentamicina ou aztreonam inalados conforme disponibilidade) [CONFERIR especialista].
- **Vacinação:** influenza anual, pneumocócica conforme calendário/idade/risco, COVID atualizada, VSR conforme elegibilidade local, dTpa. Cessação tabagismo/vaping, evitar exposição ocupacional.
- Broncodilatador/corticoide inalatório só se asma/DPOC/hiperresponsividade associada; não rotina isolada. Estatina, inibidor DPP-1/brensocatibe e outras terapias emergentes: apenas especialista/ensaio, não PS [CONFERIR aprovação local].
- Plano escrito: cultura anual e em exacerbação, ATB de resgate prescrito com gatilhos claros, contato pneumologia, reabilitação, nutrição, saúde mental, oxigênio domiciliar se critérios gasométricos.
- Ref.: ERS 2017; BTS 2019; SBPT; MS PNI.

---

# 4. PSIQUIATRIA NO PS

## 4.1 Agitação psicomotora aguda
- Segurança primeiro: equipe, ambiente calmo, desescalada verbal, remover objetos, contenção física só último recurso, pelo menor tempo, com monitorização e registro. Investigar causa médica: hipóxia, hipoglicemia, sepse, TCE, AVC, intoxicação/abstinência, tireotoxicose, dor, retenção urinária. Glicemia, vitais, exame neurológico; exames/toxicológico conforme quadro.
- Medicação se risco e desescalada falha (escolher conforme causa):
  - Haloperidol 2,5–5 mg IM/VO (idoso 0,5–1 mg), repetir conforme resposta; cautela QT, parkinsonismo, síndrome neuroléptica. Prometazina 25–50 mg IM associada reduz distonia em alguns protocolos [CONFERIR].
  - Midazolam 2,5–5 mg IM/IV (idoso 1–2,5 mg) se intoxicação por estimulante/abstinência alcoólica; monitorar respiração.
  - Olanzapina 5–10 mg IM/VO (não associar benzodiazepínico IM pelo risco hipotensão/depressão respiratória) ou risperidona 1–2 mg VO se aceita VO.
  - Cetamina 2–4 mg/kg IM apenas agitação grave com risco imediato e equipe/monitorização avançada [CONFERIR protocolo local].
- Pós-sedação: via aérea, SpO2/PA/ECG, temperatura, CK/rim se contenção prolongada/rabdomiólise, reavaliação psiquiátrica após clarear quadro médico.
- Ref.: ABP/AMB; NICE NG10 violence/aggression; ACEP agitation.

## 4.2 Abstinência alcoólica e CIWA-Ar
- CIWA-Ar: náusea/vômito, tremor, sudorese, ansiedade, agitação, distúrbios táteis/auditivos/visuais, cefaleia, orientação. Leve <10, moderada 10–18, grave >18 (pontos de corte variam). Delirium tremens: confusão, febre, taquicardia/hipertensão, sudorese, alucinações — UTI.
- Benzodiazepínico guiado por sintomas (preferível) ou esquema fixo se alto risco: diazepam 10–20 mg VO/IV a cada 1 h até sedação leve/CIWA baixar, depois reduzir; ou lorazepam 2–4 mg VO/IV a cada 1 h (preferir em hepatopatia/idoso, sem metabólito ativo); clordiazepóxido onde disponível [CONFERIR protocolo]. Evitar antipsicótico isolado (baixa limiar convulsivo); haloperidol só adjuvante com benzo se alucinação/agitação.
- Tiamina **antes** da glicose: 100–300 mg IV/IM 1x/dia por 3–5 dias (Wernicke suspeita: 500 mg IV 8/8h por 2–3 dias, depois 250 mg/dia [CONFERIR]); folato, multivitamínico, corrigir Mg/K/P, hidratação. Convulsão de abstinência: benzodiazepínico IV, não fenitoína.
- Ref.: ASAM alcohol withdrawal; MS — Álcool e outras drogas.

## 4.3 Intoxicação, autoagressão e risco de suicídio
- Intoxicação aguda: ABC, glicemia, ECG (QRS/QT), gasometria/eletrólitos, paracetamol/salicilato/lítio conforme história; CIATox. Carvão ativado 50 g VO só ≤1–2 h, via aérea protegida. Observar até clarear; não liberar ainda intoxicado com risco.
- Avaliação de suicídio: ideação, plano, intenção, meios/acesso a arma/medicamentos, tentativa prévia, desesperança, psicose/comando alucinatório, intoxicação, dor/doença, suporte, fatores protetores, arrependimento/ambivalência. Escala não substitui entrevista. Perguntar diretamente não induz suicídio.
- Conduta: observação contínua, retirar meios, não deixar sozinho, envolver família/rede com consentimento ou por segurança, psiquiatria urgente, internação voluntária/involuntária conforme legislação brasileira e risco iminente, plano de segurança e seguimento próximo (CAPS/UBS/psiquiatria) se alta. Registrar avaliação e combinados.
- Automutilação sem intenção suicida clara: acolher sem julgamento, tratar lesões, avaliar função do comportamento, encaminhar saúde mental.
- Ref.: ABP suicídio; MS — Prevenção do suicídio; CFM.

## 4.4 Síndrome serotoninérgica vs síndrome neuroléptica maligna (NMS)
|  | Serotoninérgica | NMS |
|---|---|---|
| Gatilho | ISRS/IRSN, IMAO, tramadol, linezolida, MDMA, triptano, lítio | Antipsicótico, retirada dopaminérgico |
| Início | Horas | Dias |
| Achados | Clônus (sobretudo MMII), hiperreflexia, tremor, midríase, diarreia, sudorese | Rigidez “cano de chumbo”, bradirreflexia, mutismo, instabilidade autonômica |
| CK/febre | Pode subir | CK muito alto, febre alta |
- Ambas: suspender agente, ABC, resfriamento, benzodiazepínico (diazepam 5–10 mg IV titulado ou lorazepam 1–2 mg), fluidos, corrigir eletrólitos, UTI se febre >38,5 °C/rigidez. Evitar contenção física prolongada e succinilcolina se hipercalemia/rabdomiólise.
- Serotoninérgica moderada/grave: ciproeptadina 12 mg VO/SNG inicial, depois 2 mg a cada 2 h ou 8 mg 6/6h (máx 32 mg/dia) se benzodiazepínico insuficiente [CONFERIR disponibilidade]; clorpromazina evitar se hipotensão/convulsão.
- NMS: dantroleno 1–2,5 mg/kg IV repetir até 10 mg/kg/dia e/ou bromocriptina 2,5 mg VO/SNG 8/8h em casos selecionados, especialista/UTI [CONFERIR]; reiniciar antipsicótico só após ≥2 semanas e com cautela.
- Ref.: Boyer & Shannon NEJM; ABP; toxicologia clínica.

---

# 5. UROLOGIA E NEFROLOGIA NO PS

## 5.1 Retenção urinária aguda
- Confirmar bexigoma/USG vesical, dor, função renal, infecção, causa (HPB, estenose, cálculo, coágulo, neurológica, fármacos anticolinérgicos/opioides, pós-operatório). Cateterismo uretral estéril com sonda Foley 14–16 Fr (ponta coudé se HPB); se trauma uretral suspeito (sangue meato, hematoma perineal) não sondar — urologia/cistostomia suprapúbica.
- Drenagem completa de uma vez é aceitável na maioria; monitorar hematúria e diurese pós-obstrutiva (pode ser >200 mL/h por horas): repor fluidos/eletrólitos conforme débito e hemodinâmica, checar creatinina/K.
- Alfa-bloqueador se HPB: tansulosina 0,4 mg VO 1x/dia à noite ou alfuzosina/doxazosina conforme PA; tentativa de retirada em 2–3 dias com urologia/atenção primária. ATB só se infecção; cultura se febre/instrumentação.
- Ref.: EAU urology emergencies; AUA BPH.

## 5.2 Cólica renal e hipercalemia — remissão
- Cólica renal/nefrolitíase e hipercalemia grave: ver capítulos de emergência adulto deste guia (analgesia AINE + dipirona/paracetamol, antiemético, alfabloqueador em cálculo ureteral distal selecionado, TC sem contraste, desobstrução urgente se infecção/obstrução bilateral/rim único/IRA; hipercalemia: cálcio se ECG alterado, insulina+glicose, salbutamol, bicarbonato se acidose, quelante/diálise). **Não duplicar doses aqui** para evitar divergência entre capítulos.
- Alerta urológico: febre + obstrução urinária = sepse obstrutiva, ATB amplo imediato (ex.: piperacilina-tazobactam 4,5 g IV ou meropenem se grave/resistência [CONFERIR cultura local]) + descompressão urgente (stent duplo J ou nefrostomia).
- Ref.: EAU urolithiasis; KDIGO.

## 5.3 Injúria renal aguda (IRA) no PS
- KDIGO creatinina: ↑≥0,3 mg/dL em 48 h ou ≥1,5× basal em 7 dias ou diurese <0,5 mL/kg/h por 6 h. Classificar pré-renal, renal intrínseca, pós-renal; USG rins/vias urinárias, urina I/sedimento, eletrólitos, gasometria, CK se rabdomiólise, revisar nefrotóxicos (AINE, IECA/BRA, aminoglicosídeo, contraste, vancomicina).
- Conduta: suspender nefrotóxico, ajustar doses, volume se hipovolemia sem congestão (cristaloide balanceado em bólus reavaliado), tratar causa (sepse, obstrução, IC/cardiorrenal, glomerulonefrite/vasculite com nefrologia), evitar contraste se possível sem atrasar exame vital.
- Diálise urgente (AEIOU): Acidose refratária, Eletrólito (hipercalemia refratária), Intoxicação dialisável, Overload refratário a diurético, Uremia sintomática (encefalopatia, pericardite, sangramento). Furosemida 40–80 mg IV só se congestão e rim responsivo, não para “converter” oligúria.
- Rabdomiólise: fluidos agressivos precoces guiados por diurese 200–300 mL/h se sem contraindicação, corrigir K/Ca/P, tratar compartimental.
- Ref.: KDIGO AKI; SBN.

## 5.4 Hematúria, torção testicular e priapismo (não perder)
- Hematúria macroscópica com coágulos/retenção: sonda 3 vias 20–22 Fr, irrigação contínua, corrigir coagulopatia, urologia; investigar infecção, cálculo, tumor, glomerular (cilindros/dismorfismo/proteinúria).
- Torção testicular: dor aguda + testículo alto/horizontal, reflexo cremastérico ausente; USG Doppler não atrasa cirurgia se alta suspeita — exploração cirúrgica ideal <6 h. Epididimite: febre, piúria, alívio com elevação; ATB conforme IST/enterobactéria e idade.
- Priapismo isquêmico >4 h: analgesia, aspiração/irrigação corpos cavernosos + fenilefrina intracavernosa diluída por urologia [CONFERIR protocolo]; não atrasar.
- Ref.: EAU; AUA.

---

# 6. DERMATO, OFTALMO, ORL E ODONTO NO PS

## 6.1 Celulite e erisipela
- Erisipela (bem delimitada, febre, face/perna): penicilina cristalina 2–4 milhões UI IV 4/4–6/6h grave ou amoxicilina 500 mg–1 g VO 8/8h leve; alternativa cefalexina 500 mg VO 6/6h. Celulite (mais profunda, mal delimitada): cefalexina 500 mg VO 6/6h por 5–7 dias leve; grave/internado cefazolina 1–2 g IV 8/8h ou ceftriaxona 1–2 g IV 24/24h; adicionar cobertura MRSA (sulfametoxazol-trimetoprima 800/160 mg VO 12/12h, doxiciclina 100 mg 12/12h ou vancomicina IV) se abscesso, purulência, MRSA prévio, falha. Abscesso: drenagem é principal.
- Elevar membro, marcar borda, tratar porta de entrada/tinea, avaliar diabetes/vasculopatia. Fasciite necrosante: dor desproporcional, bolhas, crepitação, necrose, choque → cirurgia imediata + piperacilina-tazobactam 4,5 g IV 6/6h + vancomicina + clindamicina 600–900 mg IV 8/8h [CONFERIR peso/rim].
- Ref.: IDSA skin/soft tissue; SBD.

## 6.2 Urticária e angioedema
- Urticária aguda sem anafilaxia: anti-H1 segunda geração dose padrão ou até 4x conforme especialista (cetirizina 10 mg VO 1x/dia, loratadina 10 mg 1x/dia, fexofenadina 180 mg 1x/dia); corticoide curto só se extensa/refratária (prednisona 40 mg VO 1x/dia 3–5 dias). Identificar gatilho (fármaco, infecção, alimento); não painel alérgico amplo no PS.
- Angioedema com via aérea/língua/laringe ou hipotensão = anafilaxia, adrenalina IM imediata (ver capítulo). Angioedema por IECA: suspender IECA para sempre, observar via aérea, adrenalina/antihistamínico/corticoide podem não responder; icatibanto/C1-inibidor/plasma conforme disponibilidade e gravidade [CONFERIR]. Angioedema hereditário: C1-inibidor ou icatibanto 30 mg SC, não responde a adrenalina/antihistamínico.
- Ref.: EAACI/GA²LEN urticaria; WAO.

## 6.3 Olho vermelho e trauma ocular
- Triagem: dor, fotofobia, baixa visual, secreção, trauma, lente de contato, pupila, pressão ocular se seguro. Conjuntivite viral: suporte/higiene; bacteriana: colírio antibiótico (tobramicina/moxifloxacino conforme local) [CONFERIR]; alérgica: anti-histamínico tópico/oral.
- **Não** corticoide tópico sem oftalmologia (herpes, úlcera). Ceratite em lente de contato, úlcera corneana, uveíte (dor/fotofobia/miose), glaucoma agudo (dor intensa, náusea, pupila média fixa, olho duro), endoftalmite, celulite orbitária (proptose, dor ao mover, baixa visual) = oftalmologia urgente.
- Glaucoma agudo ponte: acetazolamida 500 mg VO/IV, timolol 0,5% colírio 1 gota, pilocarpina 2% após baixar pressão, analgesia/antiemético [CONFERIR oftalmologia].
- Trauma químico: irrigação imediata abundante SF/água 15–30 min (≥1–2 L), remover lente, checar pH, oftalmologia. Corpo estranho: não remover penetrante, escudo sem pressão, jejum, ATB sistêmico e cirurgia. Hifema: repouso cabeceira elevada, escudo, evitar AINE/anticoagulante se possível, oftalmologia.
- Ref.: AAO; CBO.

## 6.4 Epistaxe
- Sentar inclinado para frente, comprimir asa nasal contra septo 10–15 min contínuos, vasoconstritor tópico (oximetazolina) se sem contraindicação, gelo local. Não assoar, não inclinar para trás.
- Persistente: cauterização se ponto visível (nitrato de prata/elétrica, ORL), tamponamento anterior (Merocel/gaze vaselinada), ácido tranexâmico tópico em gaze 500 mg pode ajudar [CONFERIR protocolo]. Posterior, instável, anticoagulado ou falha: tamponamento posterior/balão, ORL, internação, corrigir coagulopatia, tipagem.
- HAS associada: tratar dor/ansiedade e sangramento; não baixar PA agressivamente só pelo número se sem lesão-alvo.
- Ref.: AAO-HNS epistaxis; ABORL.

## 6.5 Otite, sinusite e faringite
- Otite média aguda: analgesia (paracetamol/dipirona/ibuprofeno doses padrão); ATB se <6 meses, grave, bilateral <2 anos, otorreia, imunossupressão ou sem melhora 48–72 h: amoxicilina 80–90 mg/kg/dia ÷12/12h criança (máx 3 g/dia) ou 500 mg–1 g VO 8/8h adulto, 5–10 dias conforme idade/gravidade; amox-clav se conjuntivite, uso recente amoxicilina ou falha. Otite externa: gotas tópicas antibiótico/corticoide, não molhar; diabético/imunossuprimido com dor intensa = otite externa maligna, imagem/ORL/ATB antipseudomonas.
- Rinossinusite aguda: maioria viral, suporte e lavagem salina; ATB se ≥10 dias sem melhora, grave (febre ≥39 °C + secreção purulenta/dor facial ≥3 dias) ou piora bifásica: amoxicilina 500 mg–1 g VO 8/8h ou amox-clav 875/125 mg 12/12h por 5–7 dias adulto. Complicação orbitária/intracraniana: imagem, ATB IV amplo, ORL/oftalmo/neurocirurgia.
- Faringite: teste rápido/cultura se Centor alto; estreptococo: penicilina benzatina 1,2 milhão UI IM dose única adulto (600 mil UI se <27 kg criança) ou amoxicilina 500 mg VO 8/8h / 50 mg/kg/dia criança por 10 dias. Abscesso peritonsilar: drenagem ORL + ATB + corticoide dose única selecionado; epiglotite/abscesso retrofaríngeo: via aérea primeiro.
- Ref.: IDSA sinusitis/pharyngitis; AAP otitis; ABORL.

## 6.6 Abscesso dentário e dor odontogênica
- Dor pulpar/periapical: analgesia AINE (ibuprofeno 400–600 mg VO 8/8h se sem contraindicação) + paracetamol 750 mg–1 g VO 6/6h (máx 4 g/dia) ou dipirona 1 g VO 6/6h; encaminhar dentista urgente — ATB não substitui drenagem/tratamento canal/extração.
- Abscesso com febre, trismo, edema facial, imunossupressão ou disseminação: amoxicilina 500 mg VO 8/8h + metronidazol 400 mg VO 8/8h por 5–7 dias (ou amox-clav 875/125 mg 12/12h); alergia penicilina: clindamicina 300 mg VO 6/6h [CONFERIR C. difficile]. Drenagem cirúrgica/odontológica.
- Angina de Ludwig (edema submandibular bilateral, língua elevada, sialorreia): via aérea, UTI, ATB IV amplo (ampicilina-sulbactam ou ceftriaxona + metronidazol), cirurgia bucomaxilo/ORL urgente.
- Trauma dentário avulsão permanente: reimplantar imediato segurando coroa, se sujo enxaguar rápido sem esfregar, manter em leite/saliva se não reimplantar, dentista imediato; dente decíduo não reimplantar.
- Ref.: ADA; CFO/ABO.

---

# 7. GERIATRIA, POLIFARMÁCIA E CUIDADOS PALIATIVOS NO PS

## 7.1 Geriatria e polifarmácia — princípios de segurança
- Apresentação atípica: infecção sem febre, IAM sem dor, delirium como sinal de doença aguda. Avaliar cognição basal, função, quedas, fragilidade, nutrição, visão/audição, suporte social e objetivos de cuidado; envolver família/cuidador.
- Revisar medicamentos (critérios de Beers/STOPP): anticolinérgicos (oxibutinina, tricíclicos, anti-H1 1ª geração), benzodiazepínicos/Z-drugs, antipsicóticos em demência, AINE + anticoagulante/IECA/diurético, hipoglicemiantes de longa ação, opioides sem laxante, duplicidades. Desprescrever com plano, não suspender abruptamente benzo/betabloqueador/clonidina/antidepressivo sem estratégia.
- Doses: começar baixo, titular devagar; ajustar por função renal estimada (cistatina se sarcopenia), peso e interações (QT, serotonina, sangramento, hipoglicemia). Queda: revisar ortostase, PA deitado/em pé, ECG, glicemia, fármacos, ambiente; vitamina D só se deficiência/risco conforme avaliação.
- Delirium: CAM, tratar causa (DELIRIUM: drogas, eletrólitos, baixa oxigenação, infecção, retenção/constipação, ictal/metabólico, desidratação, dor), óculos/aparelho auditivo, luz do dia, mobilização, sono, hidratação; antipsicótico só se risco/agitação grave: haloperidol 0,5–1 mg VO/IM, menor dose/tempo, ECG/QT.
- Ref.: AGS Beers 2023; SBGG; NICE delirium.

## 7.2 Paliativos no PS — alinhar objetivo antes de escalar
- Perguntar: doença de base, diretiva antecipada, representante, o que importa agora, limites aceitos (IOT, UTI, diálise, reanimação), local preferido de cuidado. Registrar e comunicar equipe/família. Paliativo não é “não fazer nada”: tratar sintomas reversíveis conforme objetivo.
- Dispneia: posicionar, ventilador no rosto, tratar causa reversível se alinhado (broncoespasmo, EAP, derrame), morfina 2,5–5 mg VO ou 1–2,5 mg IV a cada 4 h se necessário (idoso/virgem de opioide começar menor), titular; O2 só se hipóxia/alívio. Ansiedade associada: lorazepam 0,5–1 mg VO/SL se necessário [CONFERIR].
- Dor: escada OMS adaptada; paracetamol 500 mg–1 g VO 6/6h (máx 3–4 g/dia, menor se frágil/hepático), AINE curto se rim/GI permitirem, morfina VO 5–10 mg 4/4h (2,5–5 mg idoso/frágil) com resgate 10–15% dose diária a cada 1 h VO, laxante profilático (senna ± docusato/lactulose) e antiemético se náusea. Dor neuropática: gabapentina/pregabalina ajuste renal ou amitriptilina baixa dose se sem contraindicação cardíaca/anticolinérgica [CONFERIR].
- Náusea/vômito: metoclopramida 10 mg VO/IV 8/8h (evitar obstrução completa), haloperidol 0,5–1 mg VO/SC 12/12h, ondansetrona 4–8 mg VO/IV 8/8h, dexametasona 4 mg VO 1x/dia em causas selecionadas.
- Delirium terminal/agitação: tratar dor/retenção/constipação; haloperidol 0,5–1 mg VO/SC/IV repetir conforme resposta; midazolam 2,5–5 mg SC/IV se refratário/angústia, infusão paliativa por equipe especializada.
- Secreção respiratória terminal (“sororoca”): reposicionar, reduzir fluidos se sobrecarga, escopolamina/butilbrometo 20 mg SC/IV 6/6h ou glicopirrônio onde disponível [CONFERIR]; aspirar só se confortável.
- Sangramento catastrófico: sedação rápida conforme protocolo (midazolam), toalhas escuras, presença da equipe/família, não manobras fúteis contrárias ao objetivo.
- Alta/encaminhamento: medicação de resgate prescrita e disponível, plano escrito de crise, contato equipe paliativa/CAPS/atenção domiciliar, orientar família sobre sinais esperados e quando não chamar emergência se esse for o plano.
- Ref.: ANCP; MS — Cuidados Paliativos; ASCO/ESMO symptom control.


---

# APÊNDICES — AUDITORIA DAS FONTES (o que foi corrigido e por quê)

> Esta seção registra a revisão crítica das fontes do Drive. Serve para não reintroduzir erro antigo ao importar fonte nova. As condutas válidas são as das Partes I–III.

## Apêndice A — Emergência adulto: inventário e divergências

> Síntese original a partir de: (A) *Guia de Prescrições* — Medway, 51 p. (material comercial; usado só como inventário de temas/doses a conferir, sem reprodução textual); (B) *Protocolo de Urgências e Emergências Médicas* — UPA 24h Maringá, rev. jul/2023, 86 p. (reprodução permitida com citação, mas aqui também sintetizado). Doses reconferidas contra diretrizes citadas em cada seção. **[CONFERIR]** = não usar sem checar fonte primária/protocolo local. Adulto ≥18 anos salvo indicação contrária. Ajustar sempre por peso, função renal/hepática, alergia, gestação/lactação e interações. Este rascunho não substitui julgamento clínico nem protocolo institucional.

## 1. Inventário completo dos temas das duas fontes

### 1.1 Medway — *Guia de Prescrições* (51 p., foco: fármaco/diluição)
| Bloco | Temas |
|---|---|
| Distúrbios hidroeletrolíticos | Cálcio (gluconato/cloreto), fósforo (fosfato de K), magnésio, potássio (hipo/hipercalemia), sódio (concentrações, preparo NaCl 3%, Adrogué-Madias, déficit de água livre) |
| Drogas vasoativas | Adrenalina (PCR, infusão, push-dose), noradrenalina, vasopressina, dopamina, dobutamina; vasodilatadores: nitroglicerina, nitroprussiato; HDA varicosa: terlipressina, octreotide; quadro-resumo de diluições |
| Emergências médicas comuns | Corticoides (metilprednisolona, hidrocortisona, dexametasona, prednisona), insulinoterapia IV (CAD/EHH), intoxicações/antídotos (carvão, glucagon, N-acetilcisteína, azul de metileno, bicarbonato), analgésicos potentes (tramadol, morfina), anafilaxia, crise asmática (salbutamol, ipratrópio, MgSO₄, terbutalina) |
| Emergências neurológicas | Crises convulsivas (midazolam, diazepam, fenitoína, fenobarbital, propofol), AVC isquêmico (alteplase), delirium/agitação (haloperidol, quetiapina, dexmedetomidina), intoxicação com rebaixamento (flumazenil, naloxona), hipertensão intracraniana (NaCl 20%, manitol, tiopental) |
| Hemocomponentes | CH, plaquetas (+ limiares pré-procedimento), PFC, crioprecipitado, transfusão maciça 1:1:1, componentes modificados (irradiado/filtrado/lavado) |
| Emergências cardiovasculares | Antiagregantes (AAS, clopidogrel, ticagrelor, prasugrel), anticoagulantes (HNF, enoxaparina, varfarina + vitamina K/protamina), fibrinolíticos (alteplase, tenecteplase), taquiarritmias (adenosina, amiodarona, lidocaína, MgSO₄, deslanosídeo), bradiarritmias (atropina), diuréticos (furosemida), síndromes aórticas agudas (esmolol + nitroprussiato) |
| Sedoanalgesia/SRI | Hipnóticos (etomidato, cetamina, midazolam, propofol), bloqueadores neuromusculares (succinilcolina, rocurônio, cisatracúrio), especiais (fentanil, dexmedetomidina) |
| Ausente/raso | Sem protocolos por síndrome (sepse, SCA completa, DPOC, pneumonia, dengue, meningite como conduta, TEP, abdome agudo, PCR algoritmo completo, crise hipertensiva, hipoglicemia, tireoide/adrenal, trauma, queimadura, picadas, GO/pediatria) |

### 1.2 Maringá — *Protocolo de Urgências e Emergências* (86 p., foco: síndrome/fluxo UPA)
| Bloco | Temas (pág. aprox. do PDF) |
|---|---|
| Intoxicações | Abordagem inicial, síndromes tóxicas, antídotos (tabela), tratamento geral, CIWA-Ar/abstinência alcoólica |
| Alergia/dor | Anafilaxia (capítulo + repetição posterior), analgesia (tabela com categoria gestacional antiga A–D) |
| Infectologia | Antibioticoterapia (tabelas de fármacos + esquemas por foco: pneumonia domiciliar/nosocomial, meningite, cistite, pielonefrite, pioartrite, osteomielite, celulite/erisipela, cateter), hanseníase (classificação, reações, PQT), profilaxia de contactantes meningite (meningococo/Hib) |
| Respiratório | Asma, exacerbação de DPOC (+ quadros repetidos de tratamento asma/DPOC) |
| Cardio | Dor torácica/SCA (classificação de risco, ECG, encaminhamento), bradiarritmias (×2), FA na IC (×2), EAP, IC descompensada por perfil hemodinâmico (×2) + orientações de alta, heparinização, TVP |
| Metabólico/renal | CAD, insulinoterapia, hipernatremia, hiponatremia, hipocalemia/reposição de K (×2), rabdomiólise, cólica nefrética |
| GI/hepatologia | Ascite/GASA, HDA, HDA varicosa, HDB, profilaxia de HDA varicosa |
| Neuro/musculoesquelético | Lombalgia aguda |
| Procedimentos/fluxos | Bloqueio neuromuscular (tabela), sedação em sala de emergência, critérios de solicitação de TC, fluxograma medicamentos especiais, fluxograma referência HDA/HDB/corpo estranho |
| Ausente/raso | Sem sepse/choque séptico estruturado, sem PCR, sem AVC, sem status epilepticus, sem crise hipertensiva, sem dengue/arboviroses, sem TEP, sem meningite como fluxo completo (só ATB), sem distúrbios Ca/Mg/P, sem hemocomponentes, sem SRI completa, sem GO/pediatria/trauma |
| Problemas formais | Capítulos duplicados com redações divergentes (anafilaxia, bradiarritmia, FA/IC, IC, asma/DPOC, K), sumário incompleto/desatualizado em relação ao corpo, tabelas com OCR/layout quebrado, categorias gestacionais FDA A–D (abolidas em 2015), referências antigas/genéricas |

**Leitura conjunta:** Medway = “como diluir/dosar o fármaco”; Maringá = “qual fluxo na UPA”. Nenhum dos dois, isolado, cobre o PS adulto. Lacunas críticas preenchidas neste guia a partir de diretrizes: sepse, PCR, crise hipertensiva, AVC/tenecteplase, status com levetiracetam, dengue, meningite-fluxo, TEP, pneumonia estratificada, abdome agudo, hipoglicemia, emergências endócrinas, hiper/hipotermia.

## 2. Divergências, erros e desatualizações detectados (não propagar)

### 2.1 Erros graves / risco direto
1. **Hipercalemia — “Sorcal 30 g + manitol IV” (Medway):** poliestirenossulfonato de cálcio/sódio é **oral ou retal, nunca IV**; manitol associado também é oral. Via IV pode ser fatal. Correto: ver §5.4 (quelantes modernos/dialise).
2. **Glucagon na anafilaxia em betabloqueado — “5–15 mg/h em BIC” (Maringá):** unidade errada por ~20×. Correto: bolus 1–5 mg IV lento, infusão **5–15 mcg/min** (=0,3–0,9 mg/h) [CONFERIR disponibilidade].
3. **Dipirona “2 g 6/6 h” como alternativa (Maringá):** 8 g/dia, acima do máximo de bula (1 g 6/6 h; máx. 4 g/dia adulto). Não usar.
4. **Fentanil para sedação — diluição aritmética errada (Medway):** “4 ampolas (1.000 mcg) + 80 mL = 10 mcg/mL” não fecha com a apresentação citada (100 mcg/ampola → 400 mcg em ~88 mL ≈4,5 mcg/mL). Recalcular sempre pela apresentação real da ampola do serviço.
5. **Dopamina — diluição (Medway):** 5 ampolas (250 mg) + 200 mL ≠1 mg/mL (≈1,14 mg/mL se volume final 220 mL). Idem fórmulas aproximadas de noradrenalina (64 mcg/mL: dose ≈1,07×mL/h/kg, não exatamente mL/h/kg). **Regra do guia: prescrever concentração final e conferir mL/h por fórmula, nunca decorar “fator” sem checar.**
6. **Deslanosídeo — apresentação (Medway):** ampola 0,2 mg/mL ×2 mL = **0,4 mg** (não “=4 mL”). Dose total citada (0,8–1,6 mg) só fecha com essa correção.
7. **Fibrinogênio “<1,5–2,0 g/dL” (Medway):** unidade errada; correto **g/L** (150–200 mg/dL).
8. **Varfarina — fatores “II, XII, IX, X” (Medway):** correto **II, VII, IX, X** (+ proteínas C/S). “Clearance <30” como contraindicação de varfarina/enoxaparina é falso como absoluto: varfarina não exige ajuste renal; enoxaparina exige ajuste/monitorização, não proibição automática.
9. **Contraindicações de fibrinolítico misturadas (Medway):** lista de AVC (INR>1,3, plaquetas<100 mil, PA>185×110, punção não compressível 7 d) apresentada como se valesse igual para IAM/TEP. Cada indicação tem checklist próprio (§6.3, §7.2, §13.3). Faltam tetos: alteplase IAM 0,75 mg/kg máx. 50 mg e 0,5 mg/kg máx. 35 mg; enoxaparina pós-fibrinólise tetos 100 mg (≥75 a: 75 mg, sem bolus); tenecteplase IAM **meia dose se ≥75 anos**; tenecteplase **não é padrão para TEP** e dose de AVC (0,25 mg/kg máx. 25 mg) ausente.
10. **Terlipressina “bolus 2–4 mg” (Medway):** acima do esquema Baveno VII (2 mg 4/4 h nas primeiras 48 h →1 mg 4/4 h; 1 mg se <50 kg). 4 mg aumenta isquemia/hiponatremia sem benefício.

### 2.2 Doses desatualizadas ou sem nuance
11. **Anafilaxia:** ambas limitam adrenalina IM a “repetir 2–3 vezes”. Diretriz atual: repetir **5/5–15/15 min sem teto arbitrário** enquanto houver indicação, e escalar para infusão IV monitorizada se refratário. Maringá “30 mL/kg na 1ª hora” para todo anafilático é excessivo como rotina: bolus de cristaloide com reavaliação (hipotensão/broncoespasmo), não volume fixo cego. Anti-histamínico/corticoide **não previnem bifásica** (Maringá acerta ao citar, mas mantém prednisona 5 d como opção — retirar da rotina).
12. **Status epilepticus sem levetiracetam (Medway):** 2ª linha moderna = levetiracetam 60 mg/kg (máx. 4.500 mg) **ou** fenitoína/fosfenitoína 20 mg/kg **ou** valproato 40 mg/kg (máx. 3.000 mg), eficácia similar (ESETT). Fenobarbital é alternativa, não rotina. Diazepam IM: absorção errática (preferir midazolam IM/intranasal/bucal sem acesso), mas “nunca IM” é absoluto demais.
13. **CAD/EHH (Medway):** só insulina 0,1 U/kg bolus + 0,1 U/kg/h, sem porta do potássio, sem dextrose ao cair glicemia, sem critérios de resolução. Bolus inicial é opcional; o que mata é insulina com K<3,5 e parar insulina porque “glicemia normalizou” (§9.1).
14. **Corticoides:** metilprednisolona asma/DPOC “20–60 mg 6/6 ou 12/12 h” e prednisona DPOC “40–60 mg por 5–14 d” são excessivos. Padrão: asma prednisona/prednisolona 40–50 mg/dia 5–7 d; DPOC 40 mg/dia 5 d (GINA/GOLD). Dexametasona meningite só com timing pré/com ATB e benefício concentrado em pneumococo (§12.4).
15. **Adenosina 18 mg como 3ª dose (Medway):** esquema usual 6 mg →12 mg →12 mg (ou cardioversão). 18 mg não é padrão ACLS.
16. **MgSO₄ 4,5 g para FA (Medway, “LOMAGHI”):** não é conduta de diretriz para controle de frequência; não substituir betabloqueador/diltiazem/digoxina/amiodarona conforme contexto. Mg tem papel em torsades, asma grave, eclâmpsia (GO), hipomagnesemia.
17. **Heparina 80 U/kg + 18 U/kg/h (Medway):** é esquema de **TEV**, não de SCA (SCA/fibrinólise: 60 U/kg máx. 4.000 U + 12 U/kg/h máx. 1.000 U/h). Misturar os dois superanticoagula o coronariano.
18. **AAS no AVCi “100 mg/dia” sem ataque (Medway):** após excluir hemorragia e sem trombólise, ataque 160–300 mg, depois 75–100 mg/dia; DAPT curta só AVC minor/AIT alto risco selecionado (§7.2).
19. **Antiagregante/anticoagulante em “AVCi cardioembólico” agudo (Medway):** anticoagulação plena imediata não é rotina no AVCi agudo (risco hemorrágico); timing por tamanho do infarto/neurologia.
20. **Furosemida “1 mg/kg” rotineira em IC/EAP (Medway):** dose inicial usual 20–40 mg IV (sem uso prévio) ou 1–2,5× dose oral diária em bolus, titulando diurese; 1 mg/kg em idoso/hipotenso pode derrubar PA/rim.
21. **Naloxona “0,4–2 mg” inicial (Medway):** em dependente de opioide, começar baixo e titular (0,04–0,4 mg IV) para não precipitar abstinência/agitação; 2 mg é teto de tentativa em apneia, não dose inicial padrão. Flumazenil: risco convulsivo — uso excepcional, nunca em intoxicação mista/tricíclico/dependência de benzo.
22. **Carvão ativado (Medway):** “misturar sorbitol para palatável” é incorreto (sorbitol = catártico, risco hidroeletrolítico/aspiração; não rotineiro). Janela geral ≤1 h (até 2 h em selecionados), só com via aérea protegida/reflexos presentes; ineficaz para álcool, metais, lítio, cáusticos, hidrocarbonetos.
23. **Bicarbonato em PCR “1 mEq/kg” (Medway):** não rotineiro em PCR; indicações específicas (hipercalemia, tricíclico, acidose grave selecionada). Idem bicarbonato hipercalemia só com acidose metabólica importante.
24. **Salbutamol/fenoterol hipercalemia “10 gotas” (Medway):** dose de shift é alta: salbutamol nebulizado **10–20 mg** como adjuvante, nunca monoterapia.
25. **Antibioticoterapia Maringá:** pneumonia nosocomial “monoterapia ceftriaxona” é inadequada (cobrir Pseudomonas/MRSA conforme risco local); cistite SMX-TMP 3 d ignora resistência local (preferir nitrofurantoína/fosfomicina conforme cultura/gestação); pielonefrite ciprofloxacino 10–14 d é longo e fluoroquinolona tem alertas (7 d costuma bastar se melhora e foco controlado; gestante: betalactâmico); meningite sem vancomicina quando risco de pneumococo resistente e sem ajuste por idade>50/imunossupressão para Listeria no capítulo-resumo (a tabela detalhada acerta >60 a); celulite/erisipela oxacilina 8–12 g/dia para todo caso é espectro/dose excessivos para erisipela típica.
26. **Categorias gestacionais A–D e “contraindicações” absolutas falsas:** cetamina/midazolam “contraindicados na gestante”, propofol “alergia a ovo”, etomidato “evitar em sepse” como proibição — tudo nuance, não absoluto (§15). Na gestante, analgesia: **paracetamol 1ª escolha; sem dipirona oral de rotina** (regra permanente deste guia/Plantão Pro); AINE só com indicação e idade gestacional avaliadas (risco ductal/oligoidrâmnio, sobretudo ≥20 sem./3º tri).
27. **Delirium:** haloperidol 5 mg IM repetido e quetiapina 50 mg 12/12 h até 400 mg como rotina são doses altas para idoso/delirium; tratar causa, medidas não farmacológicas, antipsicótico só agitação grave/risco, menor dose, ECG/QTc (§7.4).
28. **HIC:** NaCl 20% 0,6 mL/kg sem diluição/via é prescrição perigosa de copiar; preferir salina hipertônica 3% (250 mL) ou 23,4% central conforme protocolo neurocrítico [CONFERIR protocolo local]. Tiopental só UTI/neurocirurgia.
29. **Transfusão:** limiares em geral corretos, mas faltam: não corrigir INR de cirrótico com PFC de rotina, não transfundir plaqueta em PTI/TTP sem sangramento grave/especialista, cálcio/temperatura/fibrinogênio na maciça, ácido tranexâmico no trauma ≤3 h (§14).
30. **Duplicações internas Maringá** (anafilaxia, IC, FA, bradiarritmia, asma/DPOC, K) com doses nem sempre idênticas — no guia master cada tema aparece **uma vez**, com remissão cruzada.


## Apêndice B — GO e modelos: inventário e revisão crítica

## 1. INVENTÁRIO DAS FONTES

### 1.1 `Guia-Internato-GO.txt` (411 linhas) — Manual de Modelos GO
| Bloco | Conteúdo | Aproveitamento |
|---|---|---|
| 1.1 | Cefaleia pós-raqui (Tylenol DC, Maxalt, orientações) | Reescrever — ver correções C1–C3 |
| 1.2 | Náuseas/hiperêmese O21 (7 fármacos + dieta) | Reescrever em escada terapêutica — C4–C9 |
| 1.3 | ITU (cefalexina, nitrofurantoína, fosfomicina) | Aproveitar com ajustes de IG — C10 |
| 1.4 | ATB/DST (penicilina benzatina, SMX-TMP, clindamicina, metronidazol) | Corrigir esquemas — C11–C14 |
| 1.5 | Ferro EV (Noripurum) | Corrigir diluição/cálculo — C15 |
| 1.6 | Candidíase/vulvovaginites | Corrigir fluconazol na gestação — C16–C18 |
| 1.7 | Gastroenterite (probiótico) | Rebaixar probiótico, priorizar SRO — C19 |
| 1.8 | Síndrome gripal (paracetamol, loratadina, acetilcisteína, oseltamivir, budesonida nasal) | Ajustar — C20 |
| 1.9 | HAS gestação/puerpério (captopril, enalapril, esquema quádruplo) | **CRÍTICO: separar gestação × puerpério** — C21–C24 |
| 1.10 | Profilaxia pré-eclâmpsia (AAS 100 mg, cálcio+vit D) | Atualizar p/ cálcio universal MS 2024 — C25 |
| 1.11 | Anticoncepção pós-parto (desogestrel, medroxiprogesterona) | Ampliar (início imediato, LARC) — C26 |
| 2.1–2.5 | Altas: cesárea, parto normal, cirurgia ginecológica, curetagem, pielonefrite hospital-dia | Reescrever doses máximas/orientações — C27–C33 |
| 3.1–3.4 | Evoluções D1 cesáreo/normal, D1 curetagem, D2 histerectomia/laqueadura | Corrigir "ECG 15" e valores pré-preenchidos — C34 |
| 4.1–4.2 | Descritivas parto vaginal e cesariana | Aproveitar ampliando campos obrigatórios |
| 5.1–5.2 | Laudo INSS, termo alta a pedido | Corrigir redação jurídica — C35 |
| Lacunas | Sem: pré-eclâmpsia/eclâmpsia/HELLP, HPP, TPP, RPMO, corioamnionite, sífilis/HIV/hepatites detalhados, DIP, ectópica, GBS, profilaxia cesárea | Criados na seção 3 |

### 1.2 `MODELO-EVOLUCAO-MEDICA.txt` (64 linhas)
Modelo único de evolução clínica (identificação, subjetivo/HDA/HPP, objetivo com exame físico "normal" pré-preenchido, exames, pareceres, intercorrências, avaliação HD, conduta, pendências). Idêntico ao início do arquivo 1.3. Risco: exame físico normal pronto para colar sem examinar — manter como **lembrete de itens**, nunca como achado presumido (C36).

### 1.3 `Guia-Prescricoes-Condutas-Alexandre.txt` (138 linhas)
Repete 1.2 integralmente e acrescenta: alta a pedido (termo com RG/CPF/CRM), alta hospitalar (4 itens), atestado de óbito, atestado internação+pós-alta, atestado hospitalizado, declaração de acompanhamento (Z76.3), renovação de receita hospital-dia e uso contínuo. Correções jurídicas/redacionais em C35–C38. **Duplicidade:** os dois arquivos de evolução são o mesmo modelo — no guia master fica **uma** versão (seção 5.1).

---

## 2. REVISÃO CRÍTICA ITEM A ITEM (o que estava errado/arriscado e a correção)

### Cefaleia pós-raquianestesia (fonte 1.1)
- **C1 — Tylenol DC de 6/6 h de rotina:** paracetamol 500 mg + codeína 30 mg/cp → 120 mg/dia de codeína em puérpera que amamenta. Codeína tem metabolização variável (CYP2D6 ultrarrápida → morfina no leite; FDA contraindica na lactação). **Correção:** paracetamol 500–1.000 mg VO 6/6 h (máx. 4 g/dia; preferir ≤3 g/dia se uso prolongado/hepatopatia) como base; opioide só resgate curto, menor dose, com orientação sobre sedação do RN — e preferir não usar codeína/tramadol na lactação. [ACOG analgesia pós-parto; FDA]
- **C2 — Maxalt (rizatriptano) para cefaleia pós-punção:** triptano não trata hipotensão liquórica; evidência insuficiente para cefaleia pós-raqui, vasoconstritor (cautela se HAS/pré-eclâmpsia), dados de lactação limitados; dose da fonte (máx. 2 cp/dia) nem bate com a bula (10 mg, repetir após 2 h, máx. 30 mg/dia). **Correção:** retirar do protocolo; cafeína 300–500 mg VO (se sem contraindicação), hidratação, decúbito que alivia, paracetamol; **tratamento definitivo da forma grave/refratária = tampão sanguíneo epidural (blood patch) pela anestesia**. Cefaleia postural que não melhora em 24–48 h, ou com sinais focais/febre/alteração visual → reavaliar (hematoma subdural, meningite, trombose venosa cerebral, pré-eclâmpsia). [ASA/FEBRASGO anestesia obstétrica]
- **C3 — "Repouso e muita água" como tratamento:** repouso absoluto prolongado e hiper-hidratação não têm evidência de cura e aumentam risco trombótico no puerpério; manter mobilização conforme tolerância, hidratação normal, evitar esforço/manobra de Valsalva enquanto sintomática.

### Náuseas e hiperêmese gravídica (fonte 1.2)
- **C4 — Lista sem escada nem critério de gravidade:** 7 fármacos lado a lado induz polifarmácia. **Correção:** escada (seção 3.13) + critérios de internação (perda >5% do peso, cetonúria, distúrbio eletrolítico, incapacidade de ingestão). [ACOG PB 189 hiperêmese]
- **C5 — Ondansetrona 8 mg 8/8 h como 1ª linha:** não é 1ª linha; 4–8 mg VO/EV 8/8 h é resgate (constipação, QT longo; sinal pequeno de fenda oral no 1º trimestre — discutir risco-benefício). **C6 — Metoclopramida/bromoprida contínuas sem prazo:** 10 mg 8/8 h, mas limitar duração (metoclopramida: sintomas extrapiramidais/discinesia tardia — usar menor tempo possível, em geral ≤5 dias contínuos conforme bula; bromoprida idem, sem evidência superior). **C7 — "Intercalar ondansetrona com meclizina de 4/4 h":** meclizina (Meclin) 25 mg VO 8/8 h já é sedativa; encurtar intervalo não é esquema validado — associar classes diferentes em intervalos próprios, não comprimir. **C8 — Dimenidrinato+piridoxina (Dramin B6)** é opção válida de 1ª linha (dimenidrinato 50 mg VO 6/6–8/8 h), mas a fonte não traz dose do princípio ativo. **C9 — Simeco Plus e omeprazol de rotina:** antiácido/simethicone não trata hiperêmese; IBP só se refluxo/pirose associada (omeprazol 20 mg VO/dia em jejum é aceitável na gestação quando indicado). Faltou o essencial: **tiamina 100 mg EV antes de glicose** na hiperêmese prolongada (prevenção de Wernicke) e correção de K⁺/eletrólitos.

### ITU e antibióticos (fonte 1.3–1.4)
- **C10 — ITU na gestação sem ressalvas de IG:** cefalexina 500 mg VO 6/6 h por 7 dias ✔; nitrofurantoína 100 mg VO 6/6 h por 7 dias ✔ **exceto** perto do termo (risco hemólise neonatal/deficiência G6PD) e não usar se suspeita de pielonefrite (não atinge parênquima); fosfomicina trometamol 3 g VO dose única ✔ para cistite/bacteriúria assintomática, com urocultura de controle ~7 dias após o término (a fonte diz "em 7 dias" — deixar explícito: após terminar). Tratar bacteriúria assintomática na gestação sempre. [MS Alto Risco; ACOG UTI]
- **C11 — Penicilina benzatina sem estadiamento:** "04 ampolas, aplicar 02, repetir em 1 semana" mistura prescrição e esquema. **Correção:** sífilis recente (primária/secundária/latente ≤1 ano): benzilpenicilina benzatina **2,4 milhões UI IM dose única** (1,2 milhão em cada glúteo); latente tardia/duração ignorada/terciária: 2,4 milhões UI IM **semanal por 3 semanas** (total 7,2 milhões UI); na gestante intervalo ideal 7 dias (aceitável até 9 dias — NT MS 14/2023; acima disso, reiniciar). É o **único** tratamento adequado na gestação; alergia → dessensibilizar. Tratar parcerias, VDRL mensal na gestante. [PCDT-IST 2022]
- **C12 — SMX-TMP 800/160 mg 12/12 h listado sem contexto:** evitar no 1º trimestre (antifolato) e próximo ao termo (kernicterus); não é escolha para ITU na gestação havendo alternativas. **C13 — Clindamicina 600 mg VO 6/6 h por 7 dias para "DIP/vaginose":** dose/esquema não correspondem a nenhum protocolo de DIP (falta cobertura de gonococo/clamídia) e é excessiva para vaginose. **Correção:** DIP ambulatorial = ceftriaxona 1 g IM dose única + doxiciclina 100 mg VO 12/12 h 14 dias + metronidazol 500 mg VO 12/12 h 14 dias (não gestante). **C14 — Metronidazol 500 mg 12/12 h por 7 dias** ✔ para vaginose bacteriana/tricomoníase (nesta, mulher: 500 mg 12/12 h 7 dias; parceria: 2 g dose única) — a fonte não distingue indicação nem parceria. [CDC STI 2021; PCDT-IST]

### Ferro, vulvovaginites, outros (fonte 1.5–1.8)
- **C15 — Noripurum (sacarato de hidróxido férrico 100 mg/5 mL):** 2 ampolas = 200 mg é o teto por infusão, mas diluir em 500 mL e correr em 2 h sem dose-teste/monitorização e sem cálculo do déficit total está incompleto; esquema fixo "5 doses de 3/3 dias" pode sub/supertratar. **Correção:** calcular déficit (Ganzoni), 100–200 mg EV por sessão (200 mg em ≥200–250 mL SF 0,9%, infusão lenta conforme bula, observação de hipersensibilidade), 2–3×/semana até repor; não misturar com ferro oral no mesmo período sem orientação. [Bula ANVISA; FEBRASGO anemia]
- **C16 — Fluconazol 150 mg VO na candidíase (sem dizer "não gestante"):** na gestação, **não usar fluconazol oral** (teratogenicidade em doses repetidas/altas e sinal mesmo em dose única) — tratamento é azólico tópico vaginal por 7 dias. Fora da gestação, 150 mg dose única ✔. **C17 — Nistatina vaginal** é menos eficaz que azólicos (miconazol/clotrimazol) — 2ª opção. **C18 — Candicort (betametasona+clotrimazol+gentamicina) vulvar 2×/dia:** corticoide potente + antibiótico tópico de rotina mascara infecção e atrofia pele vulvar; reservar para dermatite vulvar diagnosticada, curto prazo. [CDC; FEBRASGO vulvovaginites]
- **C19 — Gastroenterite só com probiótico:** probiótico (S. boulardii/Lactobacillus 200 mg 12/12 h) tem evidência modesta e não substitui **sais de reidratação oral**, dieta conforme tolerância e avaliação de desidratação/sinais de alarme — especialmente na gestante. **C20 — Síndrome gripal:** paracetamol 500 mg 6/6 h ✔ (1ª escolha na gestação); oseltamivir 75 mg VO 12/12 h por 5 dias ✔ e **deve ser iniciado na gestante com suspeita de influenza sem esperar exame** (ajustar se ClCr reduzida); loratadina 10 mg/dia e acetilcisteína 200 mg 12/12 h são sintomáticos opcionais, não tratam gripe; budesonida nasal 32 mcg 12/12 h por 3 dias não tem papel na gripe aguda (corticoide nasal é para rinite, efeito em dias-semanas).

### Hipertensão (fonte 1.9) — bloco mais perigoso da fonte
- **C21 — Captopril/enalapril sob o título "Gestação/Puerpério":** IECA é **contraindicado na gestação** (fetotoxicidade renal/oligoidrâmnio). Só no puerpério (captopril e enalapril são compatíveis com lactação). O título conjunto é um erro latente grave — no guia master os blocos são separados com trava visual. **C22 — Enalapril 20 mg 12/12 h como início:** dose inicial alta (40 mg/dia); iniciar 5–10 mg/dia e titular (máx. 40 mg/dia), monitorar creatinina/K⁺. Captopril 25 mg 8/8 h ✔ puerpério (máx. 150 mg/dia). **C23 — Esquema combinado quádruplo de saída** (captopril 50 mg 8/8 h + anlodipino 5 mg 12/12 h + HCTZ 25 mg + hidralazina 50 mg 8/8 h): polifarmácia sem titulação, anlodipino é 1×/dia (5–10 mg/dia; 5 mg 12/12 h soma 10 mg mas foge da posologia usual), HCTZ na gestação exige cautela (volume plasmático) embora aceitável no puerpério/lactação, hidralazina oral 25–50 mg 8/8 h é opção válida mas com taquicardia reflexa. **Correção:** gestação = metildopa 250–500 mg VO 8/8–12/12 h (máx. 2 g/dia) 1ª linha no SUS, nifedipina retard 20–60 mg/dia ou anlodipino 5–10 mg/dia como alternativas; puerpério = enalapril/captopril, anlodipino, HCTZ, hidralazina, metildopa, titular um a um. **C24 — Faltou crise hipertensiva** (PA ≥160/110): hidralazina 5–10 mg EV 20/20 min ou nifedipina cápsula 10 mg VO repetível 20/20 min, meta reduzir 15–25% na 1ª hora — seção 3.1. [MS Alto Risco; FEBRASGO; ACOG PB 222/743]

### Profilaxia, anticoncepção, altas (fonte 1.10–2.5)
- **C25 — Cálcio:** fonte prescreve cálcio 500 mg+vit D 400 UI, 2 cp/dia sem dizer se é cálcio elementar nem IG de início. **Correção atual:** MS 2024 — suplementação **universal** de **1.000 mg/dia de cálcio elementar** (ex.: carbonato de cálcio 500 mg elementar, 1 cp 12/12 h) da 12ª semana até o parto; AAS 100 mg VO à noite da 12ª até 36ª semana para alto risco (iniciar idealmente <16 semanas), afastar do cálcio/ferro no horário. Vitamina D não é o componente da profilaxia. [NT Conjunta 251/2024; FEBRASGO]
- **C26 — Anticoncepção "iniciar no 15º dia":** desogestrel 75 mcg e medroxiprogesterona 150 mg IM podem iniciar **imediatamente no pós-parto** (antes da alta), o que melhora adesão; 15º dia é aceitável, não obrigatório. Faltaram implante subdérmico e DIU pós-placentário (LARC) e a regra de que combinado com estrogênio não entra nas primeiras semanas/lactação. [OMS MEC; FEBRASGO]
- **C27 — Dipirona nas altas:** cesárea 1 g 6/6 h = 4 g/dia (teto) de rotina é excessivo; cirurgia ginecológica idem. **Correção puerpério/não gestante:** dipirona 500 mg–1 g VO 6/6 h se dor, respeitando máx. 4 g/dia e preferindo a menor dose eficaz; na lactação, paracetamol/ibuprofeno têm perfil mais bem estabelecido — dipirona só com orientação (metabólitos no leite). Na **gestante**, dipirona oral fora do protocolo (regra do usuário). **C28 — Ibuprofeno 600 mg 8/8 h por 5 dias fixo:** ✔ dose, mas deve ser "se dor", menor tempo, com alimento, cautela se HAS/pré-eclâmpsia, IRA, úlcera, anticoagulação; na gestação AINE só com indicação específica e **evitar ≥20 semanas** (oligoidrâmnio) e no 3º trimestre (ducto). **C29 — Simeticona:** 80 mg 4/4 h (cesárea) pode somar 480 mg/dia e 160 mg 6/6 h (cirurgia) = 640 mg/dia, acima do máximo usual de 500 mg/dia; padronizar 40–125 mg VO 6/6–8/8 h se gases, máx. 500 mg/dia. **C30 — Sulfato ferroso 40 mg, 2 cp antes do almoço + 2 cp antes do jantar** = 160 mg de ferro elementar/dia: excesso, intolerância GI e constipação. **Correção:** 40 mg de ferro elementar 1 cp/dia (ou dias alternados) se Hb normal/profilaxia; anemia: 40 mg 1–2×/dia conforme Hb, longe de cálcio/chá/café, com vitamina C; reavaliar Hb em 2–4 semanas. **C31 — Escopolamina 10 mg 6/6 h** de rotina: só se cólica, máx. conforme bula, cautela anticolinérgica (taquicardia, retenção urinária pós-parto). Óleo mineral 8/8 h: risco de aspiração/pneumonia lipoídica e má absorção de vitaminas — preferir hidratação, fibras, deambulação e, se preciso, laxativo osmótico (lactulose 10–20 mL VO 12/12 h) [CONFERIR formulário local]. **C32 — Álcool 70% na ferida 3×/dia e lavar 3×/dia:** conduta antiga; atual = curativo 24–48 h, depois higiene diária com água e sabão, manter seca, sem antisséptico de rotina. Retirada de pontos "15 dias" fixo: depende do fio/local (em geral 7–15 dias) [CONFERIR protocolo do serviço]; revisão puerperal 7–15 dias **e** 30–42 dias, não só "40 dias". Abstinência sexual rígida de 40 dias (inclusive pós-curetagem): orientar retorno após cessar sangramento e conforto, em geral ~2 semanas pós-curetagem e após revisão no parto — individualizar. **C33 — Pielonefrite alta hospital-dia:** ceftriaxona **2 g** EV 1×/dia (2 ampolas de 1 g) está descrita sem duração total nem critério; completar 7–10 dias de ATB total conforme resposta/cultura [CONFERIR protocolo local: alguns serviços 10–14 dias], urocultura de controle após o término e considerar supressão (nitrofurantoína 100 mg VO à noite) até o parto se recorrência. [ACOG; MS Alto Risco]

### Modelos e termos (fontes 3.x, 5.x, arquivos de evolução)
- **C34 — "ECG 15"** nas três evoluções: é **Escala de Coma de Glasgow 15**. "PA 120/80" pré-preenchida em modelo é dado fictício pronto para colar — trocar por `[PA ___/___ MMHG]` e demais sinais vitais em branco. "COLO PÉRVIO" como achado padrão D1 e "ÚTERO NA CICATRIZ UMBILICAL" devem ser campos a confirmar, não padrão. Faltam: dor (escala), diurese, sangramento quantificado, amamentação/pega, RN, profilaxia de TEV, tipagem/anti-D se Rh negativo, vacinas, contracepção planejada.
- **C35 — Termo de alta a pedido** com cláusula "isento o hospital de qualquer responsabilidade": cláusula de isenção não tem validade para afastar responsabilidade e não deve constar; o termo documenta informação, compreensão, riscos específicos e oferta de retorno — sem renúncia de direitos. Laudo INSS: falta CID, data, assinatura/carimbo/CRM e não fixar ano "2026" no modelo. **C36 — Exame físico normal pré-preenchido** (evolução clínica): manter só como checklist de sistemas; registrar apenas o examinado. **C37 — "Atestado de óbito"**: quem atesta é a Declaração de Óbito (DO) do SIM; o texto da fonte mistura declaração e DO — corrigir para registro em prontuário + preenchimento da DO, sem "CID-10:" solto. Atestado "tempo indeterminado" deve ser evitado (prever reavaliação/prazo). **C38 — Renovação de receita** com frase incompleta ("prescrito por:") e sem identificar medicações/doses — completar campos; renovar só com prontuário/avaliação e registrar orientação de retorno.

---
