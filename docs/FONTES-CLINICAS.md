# Fontes clínicas — política e revisão

## Política de fontes (regra do projeto)

- **Nenhuma dose, protocolo ou conduta sem referência.** Cada medicação,
  protocolo e evolução da base oficial carrega o campo `reference` com a fonte
  que sustenta dose/conduta, exibida no card/detalhe do aplicativo. Há teste
  automatizado que falha se algum item ficar sem referência.
- **Hierarquia:** diretriz brasileira (FEBRASGO, MS/PCDT, SBC, SBPT, SBP,
  AMIB, ASBAI) > diretriz internacional (ACOG, AHA, SSC, ADA, GINA, GOLD,
  WAO, OMS, ESC, IDSA) > bula oficial ANVISA/RENAME. Norma de prontuário e
  atestado segue o CFM.
- Onde não há fonte confiável confirmável, o item é marcado explicitamente
  "conferir em fonte oficial antes de prescrever" — nunca dose sem lastro
  silenciosa.
- A referência **não vai no texto copiado** para o MV/G2i nem no receituário:
  ela é lastro de consulta no aplicativo, não parte da prescrição.
- **Revisão clínica mensal, todo dia 1º** (regra permanente do projeto), e
  sempre que uma diretriz citada publicar edição nova. Última revisão:
  **01/01/2027** (revisão clínica mensal; Plantao-Pro v1.8.0). Próxima: **01/02/2027**.
- Este aplicativo é apoio rápido de plantão: **confira sempre dose, via e
  contraindicações em fonte oficial e adapte ao paciente** (peso, função
  renal, idade gestacional, alergias e protocolo institucional).

## Ginecologia e obstetrícia

- FEBRASGO — Protocolos de Obstetrícia: pré-eclâmpsia (2022), hemorragia
  pós-parto (nº 52, 2025), trabalho de parto prematuro, infecções na gestação.
- Ministério da Saúde — Manual de Gestação de Alto Risco (2022); Diretrizes
  Nacionais de Assistência ao Parto Normal (2017); Estratégia Zero Morte
  Materna por Hemorragia / OPAS (2018): ocitocina, ácido tranexâmico 1 g IV em
  até 3 h do parto, metilergometrina 0,2 mg IM (contraindicada em hipertensão)
  e misoprostol 800 mcg sublingual/retal na hemorragia pós-parto.
- ACOG — Practice Bulletins de pré-eclâmpsia/eclâmpsia, hemorragia pós-parto e
  profilaxia de estreptococo do grupo B (penicilina G cristalina).
- Analgesia na gestação: paracetamol é a primeira escolha (menor dose eficaz,
  menor tempo, máx. 3 g/dia na gestante). Dipirona não é rotina na gestação —
  evitar sobretudo no 1º e 3º trimestres e usar só com indicação médica.
  AINEs devem ser evitados sobretudo a partir de 20 semanas; no pós-parto,
  ibuprofeno é opção compatível com a amamentação.
- Bulas oficiais registradas na ANVISA (dipirona, paracetamol, misoprostol,
  metilergometrina, cabergolina) e RENAME 2026 (Portaria GM/MS nº 12.741,
  de 14/12/2026, DOU 16/12/2026 — atualiza o elenco da RENAME 2024; a
  portaria não lista inclusões/exclusões item a item, remetendo ao portal
  do MS, por isso nenhum item foi incluído/excluído só com base nela).
- FEBRASGO — Protocolo de Obstetrícia nº 56, prevenção do TEV em gestantes
  hospitalizadas e puérperas: escore em todas as internadas; se ≥ 3 e sem
  contraindicação, enoxaparina SC 1x/dia por peso (até 50 kg: 20 mg;
  >50–90: 40 mg; >90–130: 60 mg; >130–170: 80 mg; >170 kg: 0,6 mg/kg/dia),
  iniciar 8–12 h pós-parto, neuroeixo ≥12 h após dose profilática, manter
  10–15 dias após a alta (até 6 semanas se alto risco persistente).

## Emergência e clínica

- Surviving Sepsis Campaign (2026): cristaloide balanceado 30 mL/kg nas
  primeiras 3 h na hipoperfusão; noradrenalina precoce inclusive periférica
  e concomitante aos fluidos no choque instável; PAM 65 mmHg (60–65 mmHg
  se idade ≥ 65 anos); beta-lactâmico com dose de ataque e infusão
  prolongada na manutenção; controle de foco idealmente em até 6 h; sem
  albumina rotineira (cristaloide isolado); hidrocortisona apenas no choque
  com vasopressor persistente.
- AHA/ILCOR e SBC: parada cardiorrespiratória, taqui/bradiarritmias e síndrome
  coronariana aguda (clopidogrel 600 mg na angioplastia primária; 300 mg na
  fibrinólise até 75 anos e 75 mg sem ataque acima de 75 anos).
- WAO (2020): anafilaxia — adrenalina IM 0,5 mg no adulto, repetida a cada
  5–15 min; corticoide e anti-histamínico não são rotina.
- Consenso ADA/EASD/JBDS/AACE/DTS de cetoacidose diabética (2024): insulina em
  infusão contínua sem bolus rotineiro, trava de potássio em 3,5 mEq/L e
  bicarbonato apenas em acidemia grave (pH < 6,9).
- OMS (2025) e IDSA: meningite bacteriana — dexametasona 0,15 mg/kg 6/6 h
  antes/junto do antibiótico, ampicilina se risco de *Listeria* e vancomicina
  conforme resistência local.
- GINA (2026): asma — O2 suplementar somente se SpO2 < 92%, alvo 92–95%
  (≥6 anos); SABA com reavaliação a cada ciclo (salbutamol spray 4–10 jatos
  com espaçador a cada 20 min na 1ª hora); corticoide oral do adulto
  prednisona/prednisolona 40–50 mg/dia por 5–7 dias (criança 6–11 anos:
  1–2 mg/kg/dia, máx. 40 mg, 3–5 dias); resgate preferencial
  anti-inflamatório (CI-formoterol ou CI-SABA), nunca SABA isolado; sulfato
  de magnésio 2 g IV na exacerbação grave com resposta inadequada.
- ADA Standards of Care in Diabetes (2027): CGM desde o diagnóstico em
  qualquer esquema; AID preferido no DM1 e a considerar no DM2 em basal
  fora da meta; iSGLT2 precoce para prevenir DRC no DM2; insulina basal
  semanal como opção; no diabetes, iniciar 2 anti-hipertensivos se
  PA ≥ 140/90 mmHg (meta <130/80 se tolerado). CAD segue o consenso
  ADA/EASD/JBDS/AACE/DTS de crises hiperglicêmicas (2024).
- MS — PCDT da Anemia na Doença Renal Crônica (Portaria Conjunta
  SAES/SCTIE nº 116, de 04/12/2026, DOU 21/12/2026): protocolo único que
  substitui os de 2017 (ferro e alfaepoetina), com carboximaltose e
  derisomaltose férricas para adultos em tratamento conservador/diálise
  peritoneal. A base não tem verbete de alfaepoetina nem de ferro IV da
  DRC (o sulfato ferroso da base é o da gestação/anemia ferropriva), e o
  texto final do PCDT ainda não estava no portal do MS na conferência —
  nenhuma dose foi alterada nem item criado a partir da minuta da Consulta
  Pública Conitec nº 97/2024.
- SBP (dez/2026): Documento Científico nº 81 (náuseas e vômitos — Roma V,
  NASPGHAN 2025 p/ vômitos cíclicos), nº 83 (SOMP, novo nome da SOP —
  critérios diagnósticos inalterados) e nº 84 (vigilância/triagem do
  neurodesenvolvimento 9/18/24 meses). Sem impacto em dose de plantão;
  nenhum item da base alterado por eles.
- Ministério da Saúde — Dengue: diagnóstico e manejo clínico (6ª ed., 2024):
  hidratação por grupos A–D.
- SBPT (2018) e ATS/IDSA: pneumonia adquirida na comunidade; hidrocortisona
  precoce na PAC grave (CAPE COD/SCCM-ESICM 2024).
- PCDT de Epilepsia (MS) e ESETT: estado de mal epiléptico — benzodiazepínico
  em dose plena a partir de 5 min; fenitoína ou levetiracetam 60 mg/kg na
  segunda linha.
- UK Kidney Association (2023): hipercalemia — gluconato de cálcio 10% 30 mL IV
  se alteração de ECG; insulina 10 UI + glicose 25 g com glicemia seriada;
  salbutamol nebulizado 10–20 mg como adjuvante.

## Observações

- Onde as fontes divergem (ex.: corte etário do clopidogrel na fibrinólise),
  o esquema adotado está explícito no próprio item.
- Doses pediátricas e ajustes renais/hepáticos devem ser conferidos caso a
  caso; a calculadora de dose por peso não substitui a prescrição médica.
