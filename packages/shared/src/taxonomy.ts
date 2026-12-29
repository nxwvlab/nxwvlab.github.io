/**
 * Taxonomy registry for nextwave (SRP: authoritative tier, sector, and barrier definitions + 8-language labels).
 * Preserves legacy BilingualText fields (zh/en) for backward compatibility while exposing complete 8-locale lookup helpers.
 * Depends on: types.ts.
 * Excludes: runtime state, API calls, or dataset parsing logic.
 */

import type { BarrierTagId, BilingualText, ExposureTierId, Locale, SectorId } from './types.js';

export interface TierLocaleCopy {
  label: string;
  shortLabel: string;
  compactLabel: string;
  description: string;
}

export interface TierDefinition {
  id: ExposureTierId;
  code: string;
  scoreRangeLabel: string;
  minScore: number | null;
  maxScore: number | null;
  label: BilingualText;
  shortLabel: BilingualText;
  description: BilingualText;
  i18n: Record<Locale, TierLocaleCopy>;
  /** Accessible high-contrast ink & tinted fill tokens aligned with Civic Timetable palette */
  inkHex: string;
  tintHex: string;
  borderHex: string;
  pattern: 'solid' | 'diagonal' | 'horizontal' | 'dots' | 'grid' | 'dashed';
}

export const EXPOSURE_TIERS: readonly TierDefinition[] = [
  {
    id: 'core-displaced',
    code: 'T5',
    scoreRangeLabel: '8.0 – 10.0',
    minScore: 8.0,
    maxScore: 10.0,
    label: { zh: '高度替代', en: 'Core Displaced' },
    shortLabel: { zh: 'T5 高度替代', en: 'T5 Displaced' },
    description: {
      zh: '核心数字化/规则化产出已高度可由大语言模型与自主 Agent 直接完成',
      en: 'Core digital and rule-bound outputs are largely automatable by LLMs and autonomous agents.'
    },
    i18n: {
      en: {
        label: 'Core Displaced',
        shortLabel: 'T5 Displaced',
        compactLabel: 'Core Displaced',
        description: 'Core digital and rule-bound outputs are largely automatable by LLMs and autonomous agents.'
      },
      'zh-CN': {
        label: '高度替代',
        shortLabel: 'T5 高度替代',
        compactLabel: '高度替代',
        description: '核心数字化/规则化产出已高度可由大语言模型与自主 Agent 直接完成'
      },
      'zh-TW': {
        label: '高度替代',
        shortLabel: 'T5 高度替代',
        compactLabel: '高度替代',
        description: '核心數位化與規則化產出已高度可由大型語言模型與自主 Agent 直接完成'
      },
      ja: {
        label: '高度代替',
        shortLabel: 'T5 高度代替',
        compactLabel: '高度代替',
        description: '中核となるデジタル・定型業務の大半がLLMや自律型Agentで直接自動化可能'
      },
      ko: {
        label: '핵심 대체',
        shortLabel: 'T5 핵심 대체',
        compactLabel: '핵심 대체',
        description: '핵심 디지털·규칙 기반 산출물의 상당 부분을 LLM과 자율 에이전트가 직접 수행 가능'
      },
      es: {
        label: 'Reemplazo alto',
        shortLabel: 'T5 Reemplazo',
        compactLabel: 'Reemplazo alto',
        description: 'Las tareas digitales y normativas centrales ya son mayormente automatizables con LLMs y agentes.'
      },
      fr: {
        label: 'Fortement exposé',
        shortLabel: 'T5 Exposé',
        compactLabel: 'Très exposé',
        description: 'Les tâches numériques et normées clés sont largement automatisables par les LLM et agents autonomes.'
      },
      de: {
        label: 'Stark gefährdet',
        shortLabel: 'T5 Gefährdet',
        compactLabel: 'Stark gefährdet',
        description: 'Digitale und regelbasierte Kernaufgaben lassen sich weitgehend durch LLMs und Agenten automatisieren.'
      }
    },
    inkHex: '#b92b27',
    tintHex: '#fdf2f2',
    borderHex: '#e6b4b2',
    pattern: 'solid'
  },
  {
    id: 'high-restructure',
    code: 'T4',
    scoreRangeLabel: '6.0 – 7.9',
    minScore: 6.0,
    maxScore: 7.99,
    label: { zh: '深度重构', en: 'High Restructure' },
    shortLabel: { zh: 'T4 深度重构', en: 'T4 Restructure' },
    description: {
      zh: '大量起草、检索与分析任务被 AI 接管，初级岗位缩编、工作流加速重构',
      en: 'Substantial drafting, synthesis, and analysis automated; entry-level headcount compresses as workflows shift.'
    },
    i18n: {
      en: {
        label: 'High Restructure',
        shortLabel: 'T4 Restructure',
        compactLabel: 'Restructure',
        description: 'Substantial drafting, synthesis, and analysis automated; entry-level headcount compresses as workflows shift.'
      },
      'zh-CN': {
        label: '深度重构',
        shortLabel: 'T4 深度重构',
        compactLabel: '深度重构',
        description: '大量起草、检索与分析任务被 AI 接管，初级岗位缩编、工作流加速重构'
      },
      'zh-TW': {
        label: '深度重構',
        shortLabel: 'T4 深度重構',
        compactLabel: '深度重構',
        description: '大量草擬、檢索與分析任務由 AI 接手，初階職缺縮減、工作流程加速重構'
      },
      ja: {
        label: '大幅再編',
        shortLabel: 'T4 大幅再編',
        compactLabel: '大幅再編',
        description: '起案・調査・分析の多くをAIが担い、初級職の縮小と業務フローの再編が加速'
      },
      ko: {
        label: '심층 재편',
        shortLabel: 'T4 심층 재편',
        compactLabel: '심층 재편',
        description: '초안 작성·조사·분석 업무의 상당수가 AI로 이관되며 초급 인력 축소 및 워크플로 재편 가속'
      },
      es: {
        label: 'Reestructuración',
        shortLabel: 'T4 Reestruct.',
        compactLabel: 'Reestruct.',
        description: 'Redacción, síntesis y análisis automatizados; se comprime el nivel inicial al cambiar los flujos.'
      },
      fr: {
        label: 'Restructuré',
        shortLabel: 'T4 Restruct.',
        compactLabel: 'Restructuré',
        description: 'Rédaction, synthèse et analyse largement automatisées ; réduction des postes juniors et refonte des flux.'
      },
      de: {
        label: 'Starker Umbau',
        shortLabel: 'T4 Umbau',
        compactLabel: 'Starker Umbau',
        description: 'Entwurf, Recherche und Analyse weitgehend automatisiert; Einstiegsrollen schrumpfen im Umbau.'
      }
    },
    inkHex: '#b35309',
    tintHex: '#fef7ed',
    borderHex: '#ecc99c',
    pattern: 'diagonal'
  },
  {
    id: 'hybrid-augmented',
    code: 'T3',
    scoreRangeLabel: '4.0 – 5.9',
    minScore: 4.0,
    maxScore: 5.99,
    label: { zh: '人机协同', en: 'Hybrid Augmented' },
    shortLabel: { zh: 'T3 人机协同', en: 'T3 Augmented' },
    description: {
      zh: 'AI 显著提升文书与工具效率，但复杂决策、责任背书或现场沟通仍由人类主导',
      en: 'AI boosts clerical and analytical speed, while judgment, accountability, or live coordination remain human-led.'
    },
    i18n: {
      en: {
        label: 'Hybrid Augmented',
        shortLabel: 'T3 Augmented',
        compactLabel: 'Augmented',
        description: 'AI boosts clerical and analytical speed, while judgment, accountability, or live coordination remain human-led.'
      },
      'zh-CN': {
        label: '人机协同',
        shortLabel: 'T3 人机协同',
        compactLabel: '人机协同',
        description: 'AI 显著提升文书与工具效率，但复杂决策、责任背书或现场沟通仍由人类主导'
      },
      'zh-TW': {
        label: '人機協同',
        shortLabel: 'T3 人機協同',
        compactLabel: '人機協同',
        description: 'AI 顯著提升文書與分析效率，但複雜決策、責任背書與現場溝通仍由人類主導'
      },
      ja: {
        label: '人機協働',
        shortLabel: 'T3 人機協働',
        compactLabel: '人機協働',
        description: 'AIが文書作成や分析を高速化する一方、複雑な判断・説明責任・現場調整は人間が主導'
      },
      ko: {
        label: '인간-AI 협업',
        shortLabel: 'T3 협업',
        compactLabel: 'AI 협업',
        description: 'AI가 문서·분석 효율을 높이지만 복잡한 판단, 법적 책임, 현장 소통은 인간이 주도'
      },
      es: {
        label: 'Híbrido asistido',
        shortLabel: 'T3 Híbrido',
        compactLabel: 'Híbrido',
        description: 'La IA acelera tareas administrativas y analíticas, pero el juicio y la coordinación siguen siendo humanos.'
      },
      fr: {
        label: 'Hybride augmenté',
        shortLabel: 'T3 Augmenté',
        compactLabel: 'Augmenté',
        description: 'L’IA accélère l’analyse et la rédaction, mais le jugement, la responsabilité et le terrain restent humains.'
      },
      de: {
        label: 'Hybrid ergänzt',
        shortLabel: 'T3 Hybrid',
        compactLabel: 'Hybrid',
        description: 'KI beschleunigt Büro- und Analysearbeit, doch Urteilskraft, Haftung und Abstimmung bleiben menschlich.'
      }
    },
    inkHex: '#7d6608',
    tintHex: '#fbf9ec',
    borderHex: '#dfd39c',
    pattern: 'horizontal'
  },
  {
    id: 'low-exposure',
    code: 'T2',
    scoreRangeLabel: '2.0 – 3.9',
    minScore: 2.0,
    maxScore: 3.99,
    label: { zh: '低暴露', en: 'Low Exposure' },
    shortLabel: { zh: 'T2 低暴露', en: 'T2 Low Risk' },
    description: {
      zh: '高度依赖现场判断、物理环境适应或强人际信任，AI 仅作外围辅助',
      en: 'Anchored in physical contexts, hands-on adaptability, or high-trust human presence; AI stays peripheral.'
    },
    i18n: {
      en: {
        label: 'Low Exposure',
        shortLabel: 'T2 Low Risk',
        compactLabel: 'Low Exposure',
        description: 'Anchored in physical contexts, hands-on adaptability, or high-trust human presence; AI stays peripheral.'
      },
      'zh-CN': {
        label: '低暴露',
        shortLabel: 'T2 低暴露',
        compactLabel: '低暴露',
        description: '高度依赖现场判断、物理环境适应或强人际信任，AI 仅作外围辅助'
      },
      'zh-TW': {
        label: '低暴露',
        shortLabel: 'T2 低暴露',
        compactLabel: '低暴露',
        description: '高度依賴現場判斷、實體環境應變或高度人際信任，AI 僅作外圍輔助'
      },
      ja: {
        label: '低露出',
        shortLabel: 'T2 低露出',
        compactLabel: '低露出',
        description: '現場判断・物理環境への適応・強い対人信頼が不可欠で、AIは周辺支援にとどまる'
      },
      ko: {
        label: '낮은 노출',
        shortLabel: 'T2 낮은 노출',
        compactLabel: '낮은 노출',
        description: '현장 판단, 물리적 환경 적응, 높은 대인 신뢰에 의존하며 AI는 보조 역할에 머무름'
      },
      es: {
        label: 'Baja exposición',
        shortLabel: 'T2 Bajo riesgo',
        compactLabel: 'Baja expos.',
        description: 'Anclado en contextos físicos, destreza práctica o trato humano de alta confianza; IA periférica.'
      },
      fr: {
        label: 'Faible exposition',
        shortLabel: 'T2 Faible',
        compactLabel: 'Faible',
        description: 'Ancré dans le terrain, l’adaptation physique ou la confiance humaine ; l’IA reste périphérique.'
      },
      de: {
        label: 'Geringe Gefahr',
        shortLabel: 'T2 Gering',
        compactLabel: 'Gering',
        description: 'Geprägt von Vor-Ort-Kontext, Praxisgeschick oder hohem Vertrauen; KI bleibt Hilfsmittel.'
      }
    },
    inkHex: '#186a60',
    tintHex: '#eef8f6',
    borderHex: '#a9d5ce',
    pattern: 'dots'
  },
  {
    id: 'irreplaceable',
    code: 'T1',
    scoreRangeLabel: '0.0 – 1.9',
    minScore: 0.0,
    maxScore: 1.99,
    label: { zh: '几乎不可替代', en: 'Irreplaceable Craft' },
    shortLabel: { zh: 'T1 不可替代', en: 'T1 Irreplaceable' },
    description: {
      zh: '非结构化现场施工、精细体力操作、应急抢险或重型设备操控，现阶段难以替代',
      en: 'Unstructured physical environments, fine manual trades, emergency response, or heavy equipment control.'
    },
    i18n: {
      en: {
        label: 'Irreplaceable Craft',
        shortLabel: 'T1 Irreplaceable',
        compactLabel: 'Irreplaceable',
        description: 'Unstructured physical environments, fine manual trades, emergency response, or heavy equipment control.'
      },
      'zh-CN': {
        label: '几乎不可替代',
        shortLabel: 'T1 不可替代',
        compactLabel: '不可替代',
        description: '非结构化现场施工、精细体力操作、应急抢险或重型设备操控，现阶段难以替代'
      },
      'zh-TW': {
        label: '幾乎不可替代',
        shortLabel: 'T1 不可替代',
        compactLabel: '不可替代',
        description: '非結構化現場施工、精細體力操作、緊急搶險或重型機具操控，現階段難以替代'
      },
      ja: {
        label: '代替困難',
        shortLabel: 'T1 代替困難',
        compactLabel: '代替困難',
        description: '非定型な現場施工・繊細な手作業・緊急対応・重機操作など、現時点では代替困難'
      },
      ko: {
        label: '대체 불가',
        shortLabel: 'T1 대체 불가',
        compactLabel: '대체 불가',
        description: '비정형 현장 시공, 정밀 수작업, 긴급 대응, 중장비 조종 등 현 단계에서 대체가 매우 어려움'
      },
      es: {
        label: 'Irremplazable',
        shortLabel: 'T1 Protegido',
        compactLabel: 'Irremplazable',
        description: 'Entornos físicos no estructurados, oficios manuales finos, emergencias o maquinaria pesada.'
      },
      fr: {
        label: 'Irremplaçable',
        shortLabel: 'T1 Protégé',
        compactLabel: 'Irremplaçable',
        description: 'Milieux physiques non structurés, métiers manuels fins, urgences ou conduite d’engins lourds.'
      },
      de: {
        label: 'Unersetzlich',
        shortLabel: 'T1 Geschützt',
        compactLabel: 'Unersetzlich',
        description: 'Unstrukturierte Einsatzorte, feines Handwerk, Notfallrettung oder Bedienung schwerer Maschinen.'
      }
    },
    inkHex: '#164661',
    tintHex: '#eef5f9',
    borderHex: '#a7c5d6',
    pattern: 'grid'
  },
  {
    id: 'unverified',
    code: 'T0',
    scoreRangeLabel: 'N/A',
    minScore: null,
    maxScore: null,
    label: { zh: '暂无实证 / 待提交', en: 'Unverified Gap' },
    shortLabel: { zh: 'T0 待提交', en: 'T0 Unverified' },
    description: {
      zh: '尚无公开可验证数据集覆盖该职业，不做臆测打分，开放社区提交权威出处',
      en: 'No verified public dataset scores this occupation yet; left intentionally unscored for community evidence.'
    },
    i18n: {
      en: {
        label: 'Unverified Gap',
        shortLabel: 'T0 Unverified',
        compactLabel: 'Unverified',
        description: 'No verified public dataset scores this occupation yet; left intentionally unscored for community evidence.'
      },
      'zh-CN': {
        label: '暂无实证 / 待提交',
        shortLabel: 'T0 待提交',
        compactLabel: '待提交',
        description: '尚无公开可验证数据集覆盖该职业，不做臆测打分，开放社区提交权威出处'
      },
      'zh-TW': {
        label: '暫無實證 / 待提交',
        shortLabel: 'T0 待提交',
        compactLabel: '待提交',
        description: '尚無公開可驗證資料集涵蓋此職業，不做臆測評分，開放社群提交權威出處'
      },
      ja: {
        label: '未検証・募集中',
        shortLabel: 'T0 未検証',
        compactLabel: '未検証',
        description: '公開検証済みデータセットに未収録のため推測採点せず、コミュニティからの根拠提出を募集中'
      },
      ko: {
        label: '미검증 · 제보 대기',
        shortLabel: 'T0 미검증',
        compactLabel: '미검증',
        description: '공개 검증 데이터셋에 아직 포함되지 않아 임의 점수를 매기지 않고 커뮤니티 근거를 기다리는 직종'
      },
      es: {
        label: 'Sin verificar',
        shortLabel: 'T0 Sin datos',
        compactLabel: 'Sin datos',
        description: 'Aún no hay conjuntos públicos verificados para este rol; abierto a evidencia de la comunidad.'
      },
      fr: {
        label: 'Non vérifié',
        shortLabel: 'T0 À étayer',
        compactLabel: 'Non vérifié',
        description: 'Aucun jeu de données public vérifié ne couvre encore ce métier ; ouvert aux preuves communautaires.'
      },
      de: {
        label: 'Ungeprüft',
        shortLabel: 'T0 Offen',
        compactLabel: 'Ungeprüft',
        description: 'Noch kein verifizierter öffentlicher Datensatz vorhanden; bewusst unbewertet für Community-Nachweise.'
      }
    },
    inkHex: '#475569',
    tintHex: '#f1f5f9',
    borderHex: '#cbd5e1',
    pattern: 'dashed'
  }
] as const;

export const TIER_MAP: Record<ExposureTierId, TierDefinition> = Object.fromEntries(
  EXPOSURE_TIERS.map((tier) => [tier.id, tier])
) as Record<ExposureTierId, TierDefinition>;

export interface SectorLocaleCopy {
  label: string;
  shortLabel: string;
}

export interface SectorDefinition {
  id: SectorId;
  code: string;
  label: BilingualText;
  shortLabel: BilingualText;
  i18n: Record<Locale, SectorLocaleCopy>;
}

export const SECTORS: readonly SectorDefinition[] = [
  {
    id: 'software-data-ai',
    code: 'S01',
    label: { zh: '软件、数据与人工智能', en: 'Software, Data & AI' },
    shortLabel: { zh: '软件与AI', en: 'Software & AI' },
    i18n: {
      en: { label: 'Software, Data & AI', shortLabel: 'Software & AI' },
      'zh-CN': { label: '软件、数据与人工智能', shortLabel: '软件与AI' },
      'zh-TW': { label: '軟體、資料與人工智慧', shortLabel: '軟體與AI' },
      ja: { label: 'ソフトウェア・データ・AI', shortLabel: 'IT・AI' },
      ko: { label: '소프트웨어·데이터·AI', shortLabel: 'SW·AI' },
      es: { label: 'Software, datos e IA', shortLabel: 'Software e IA' },
      fr: { label: 'Logiciel, données et IA', shortLabel: 'Logiciel & IA' },
      de: { label: 'Software, Daten & KI', shortLabel: 'Software & KI' }
    }
  },
  {
    id: 'finance-business-admin',
    code: 'S02',
    label: { zh: '金融、商贸与行政办公', en: 'Finance, Business & Admin' },
    shortLabel: { zh: '金融与行政', en: 'Finance & Admin' },
    i18n: {
      en: { label: 'Finance, Business & Admin', shortLabel: 'Finance & Admin' },
      'zh-CN': { label: '金融、商贸与行政办公', shortLabel: '金融与行政' },
      'zh-TW': { label: '金融、商貿與行政辦公', shortLabel: '金融與行政' },
      ja: { label: '金融・ビジネス・事務', shortLabel: '金融・事務' },
      ko: { label: '금융·경영·행정 사무', shortLabel: '금융·행정' },
      es: { label: 'Finanzas, negocios y admón.', shortLabel: 'Finanzas' },
      fr: { label: 'Finance, gestion et admin.', shortLabel: 'Finance' },
      de: { label: 'Finanzen, Wirtschaft & Büro', shortLabel: 'Finanzen' }
    }
  },
  {
    id: 'media-design-creative',
    code: 'S03',
    label: { zh: '内容出版、艺术与设计', en: 'Media, Publishing & Design' },
    shortLabel: { zh: '内容与设计', en: 'Media & Design' },
    i18n: {
      en: { label: 'Media, Publishing & Design', shortLabel: 'Media & Design' },
      'zh-CN': { label: '内容出版、艺术与设计', shortLabel: '内容与设计' },
      'zh-TW': { label: '內容出版、藝術與設計', shortLabel: '內容與設計' },
      ja: { label: 'メディア・出版・デザイン', shortLabel: 'メディア' },
      ko: { label: '미디어·출판·예술·디자인', shortLabel: '미디어·디자인' },
      es: { label: 'Medios, edición y diseño', shortLabel: 'Medios' },
      fr: { label: 'Médias, édition et design', shortLabel: 'Médias' },
      de: { label: 'Medien, Verlag & Design', shortLabel: 'Medien' }
    }
  },
  {
    id: 'science-engineering',
    code: 'S04',
    label: { zh: '科学研究与工程技术', en: 'Science & Engineering' },
    shortLabel: { zh: '科研与工程', en: 'Science & Eng' },
    i18n: {
      en: { label: 'Science & Engineering', shortLabel: 'Science & Eng' },
      'zh-CN': { label: '科学研究与工程技术', shortLabel: '科研与工程' },
      'zh-TW': { label: '科學研究與工程技術', shortLabel: '科研與工程' },
      ja: { label: '科学研究・エンジニアリング', shortLabel: '科学・工学' },
      ko: { label: '과학 연구 및 엔지니어링', shortLabel: '과학·공학' },
      es: { label: 'Ciencia e ingeniería', shortLabel: 'Ciencia' },
      fr: { label: 'Sciences et ingénierie', shortLabel: 'Sciences' },
      de: { label: 'Wissenschaft & Technik', shortLabel: 'Forschung' }
    }
  },
  {
    id: 'legal-governance-public',
    code: 'S05',
    label: { zh: '法律、公共治理与安全', en: 'Law, Governance & Safety' },
    shortLabel: { zh: '法律与公共', en: 'Law & Public' },
    i18n: {
      en: { label: 'Law, Governance & Safety', shortLabel: 'Law & Public' },
      'zh-CN': { label: '法律、公共治理与安全', shortLabel: '法律与公共' },
      'zh-TW': { label: '法律、公共治理與安全', shortLabel: '法律與公共' },
      ja: { label: '法務・行政・治安安全', shortLabel: '法務・公共' },
      ko: { label: '법률·공공 행정·치안', shortLabel: '법률·공공' },
      es: { label: 'Derecho, gobierno y seguridad', shortLabel: 'Derecho' },
      fr: { label: 'Droit, gouvernance et sécurité', shortLabel: 'Droit' },
      de: { label: 'Recht, Verwaltung & Sicherheit', shortLabel: 'Recht' }
    }
  },
  {
    id: 'education-training',
    code: 'S06',
    label: { zh: '教育与职业培训', en: 'Education & Training' },
    shortLabel: { zh: '教育培训', en: 'Education' },
    i18n: {
      en: { label: 'Education & Training', shortLabel: 'Education' },
      'zh-CN': { label: '教育与职业培训', shortLabel: '教育培训' },
      'zh-TW': { label: '教育與職業培訓', shortLabel: '教育培訓' },
      ja: { label: '教育・職業訓練', shortLabel: '教育' },
      ko: { label: '교육 및 직업 훈련', shortLabel: '교육' },
      es: { label: 'Educación y formación', shortLabel: 'Educación' },
      fr: { label: 'Éducation et formation', shortLabel: 'Éducation' },
      de: { label: 'Bildung & Weiterbildung', shortLabel: 'Bildung' }
    }
  },
  {
    id: 'healthcare-wellness',
    code: 'S07',
    label: { zh: '医疗卫生与健康照护', en: 'Healthcare & Care' },
    shortLabel: { zh: '医疗健康', en: 'Healthcare' },
    i18n: {
      en: { label: 'Healthcare & Care', shortLabel: 'Healthcare' },
      'zh-CN': { label: '医疗卫生与健康照护', shortLabel: '医疗健康' },
      'zh-TW': { label: '醫療衛生與健康照護', shortLabel: '醫療健康' },
      ja: { label: '医療・福祉・ケア', shortLabel: '医療・介護' },
      ko: { label: '의료·보건·돌봄', shortLabel: '의료·돌봄' },
      es: { label: 'Salud y cuidados', shortLabel: 'Salud' },
      fr: { label: 'Santé et soins', shortLabel: 'Santé' },
      de: { label: 'Gesundheit & Pflege', shortLabel: 'Gesundheit' }
    }
  },
  {
    id: 'sales-hospitality-service',
    code: 'S08',
    label: { zh: '零售、餐饮与生活服务', en: 'Sales, Hospitality & Service' },
    shortLabel: { zh: '零售与服务', en: 'Service & Sales' },
    i18n: {
      en: { label: 'Sales, Hospitality & Service', shortLabel: 'Service & Sales' },
      'zh-CN': { label: '零售、餐饮与生活服务', shortLabel: '零售与服务' },
      'zh-TW': { label: '零售、餐飲與生活服務', shortLabel: '零售與服務' },
      ja: { label: '小売・飲食・サービス', shortLabel: '販売・接客' },
      ko: { label: '소매·외식·생활 서비스', shortLabel: '판매·서비스' },
      es: { label: 'Ventas, hostelería y servicios', shortLabel: 'Servicios' },
      fr: { label: 'Vente, hôtellerie et services', shortLabel: 'Services' },
      de: { label: 'Vertrieb, Gastronomie & Service', shortLabel: 'Service' }
    }
  },
  {
    id: 'transport-logistics',
    code: 'S09',
    label: { zh: '交通运输与仓储物流', en: 'Transport & Logistics' },
    shortLabel: { zh: '交通物流', en: 'Transport' },
    i18n: {
      en: { label: 'Transport & Logistics', shortLabel: 'Transport' },
      'zh-CN': { label: '交通运输与仓储物流', shortLabel: '交通物流' },
      'zh-TW': { label: '交通運輸與倉儲物流', shortLabel: '交通物流' },
      ja: { label: '運輸・倉庫・物流', shortLabel: '運輸・物流' },
      ko: { label: '운송·창고·물류', shortLabel: '운송·물류' },
      es: { label: 'Transporte y logística', shortLabel: 'Transporte' },
      fr: { label: 'Transport et logistique', shortLabel: 'Transport' },
      de: { label: 'Verkehr & Logistik', shortLabel: 'Logistik' }
    }
  },
  {
    id: 'construction-maintenance',
    code: 'S10',
    label: { zh: '建筑施工、设施与维修', en: 'Construction, Trades & Repair' },
    shortLabel: { zh: '建筑与运维', en: 'Trades & Repair' },
    i18n: {
      en: { label: 'Construction, Trades & Repair', shortLabel: 'Trades & Repair' },
      'zh-CN': { label: '建筑施工、设施与维修', shortLabel: '建筑与运维' },
      'zh-TW': { label: '建築施工、設施與維修', shortLabel: '建築與維修' },
      ja: { label: '建設・設備・保守整備', shortLabel: '建設・整備' },
      ko: { label: '건설·설비·유지보수', shortLabel: '건설·정비' },
      es: { label: 'Construcción, oficios y mant.', shortLabel: 'Construcción' },
      fr: { label: 'Construction, métiers et maint.', shortLabel: 'Construction' },
      de: { label: 'Bau, Handwerk & Wartung', shortLabel: 'Bau & Wartung' }
    }
  },
  {
    id: 'manufacturing-production',
    code: 'S11',
    label: { zh: '工业制造与生产加工', en: 'Manufacturing & Production' },
    shortLabel: { zh: '工业制造', en: 'Manufacturing' },
    i18n: {
      en: { label: 'Manufacturing & Production', shortLabel: 'Manufacturing' },
      'zh-CN': { label: '工业制造与生产加工', shortLabel: '工业制造' },
      'zh-TW': { label: '工業製造與生產加工', shortLabel: '工業製造' },
      ja: { label: '製造・生産加工', shortLabel: '製造業' },
      ko: { label: '제조 및 생산 가공', shortLabel: '제조·생산' },
      es: { label: 'Manufactura y producción', shortLabel: 'Producción' },
      fr: { label: 'Industrie et production', shortLabel: 'Industrie' },
      de: { label: 'Fertigung & Produktion', shortLabel: 'Produktion' }
    }
  },
  {
    id: 'agriculture-environment',
    code: 'S12',
    label: { zh: '农林牧渔与生态资源', en: 'Agriculture, Forestry & Fisheries' },
    shortLabel: { zh: '农林牧渔', en: 'Agriculture' },
    i18n: {
      en: { label: 'Agriculture, Forestry & Fisheries', shortLabel: 'Agriculture' },
      'zh-CN': { label: '农林牧渔与生态资源', shortLabel: '农林牧渔' },
      'zh-TW': { label: '農林牧漁與生態資源', shortLabel: '農林牧漁' },
      ja: { label: '農林水産業・環境資源', shortLabel: '農林水産' },
      ko: { label: '농림어업 및 생태 자원', shortLabel: '농림어업' },
      es: { label: 'Agricultura, silvicultura y pesca', shortLabel: 'Agricultura' },
      fr: { label: 'Agriculture, forêt et pêche', shortLabel: 'Agriculture' },
      de: { label: 'Land-, Forst- & Fischereiwirtschaft', shortLabel: 'Agrar' }
    }
  }
] as const;

export const SECTOR_MAP: Record<SectorId, SectorDefinition> = Object.fromEntries(
  SECTORS.map((s) => [s.id, s])
) as Record<SectorId, SectorDefinition>;

export interface BarrierDefinition {
  id: BarrierTagId;
  label: BilingualText;
  i18n: Record<Locale, string>;
}

export const BARRIER_TAGS: readonly BarrierDefinition[] = [
  {
    id: 'digital-symbolic',
    label: { zh: '纯数字产出', en: 'Digital / Symbolic' },
    i18n: {
      en: 'Digital / Symbolic',
      'zh-CN': '纯数字产出',
      'zh-TW': '純數位產出',
      ja: 'デジタル中心',
      ko: '순수 디지털',
      es: 'Digital / Simbólico',
      fr: 'Numérique / Symbolique',
      de: 'Digital / Symbolisch'
    }
  },
  {
    id: 'physical-field',
    label: { zh: '现场物理壁垒', en: 'Physical / Field' },
    i18n: {
      en: 'Physical / Field',
      'zh-CN': '现场物理壁垒',
      'zh-TW': '現場實體壁壘',
      ja: '現場・物理作業',
      ko: '현장 물리 작업',
      es: 'Físico / Campo',
      fr: 'Physique / Terrain',
      de: 'Physisch / Vor Ort'
    }
  },
  {
    id: 'human-care',
    label: { zh: '高共情照护', en: 'Human Care' },
    i18n: {
      en: 'Human Care',
      'zh-CN': '高共情照护',
      'zh-TW': '高同理照護',
      ja: '対人ケア・共感',
      ko: '대인 돌봄·공감',
      es: 'Cuidado humano',
      fr: 'Soin humain',
      de: 'Menschliche Pflege'
    }
  },
  {
    id: 'regulated-liability',
    label: { zh: '法定持证背书', en: 'Regulated Liability' },
    i18n: {
      en: 'Regulated Liability',
      'zh-CN': '法定持证背书',
      'zh-TW': '法定持證背書',
      ja: '法定資格・責任',
      ko: '법정 자격·책임',
      es: 'Responsabilidad legal',
      fr: 'Responsabilité réglementée',
      de: 'Gesetzliche Haftung'
    }
  },
  {
    id: 'emerging-2026',
    label: { zh: '新兴待核验', en: 'Emerging Role' },
    i18n: {
      en: 'Emerging Role',
      'zh-CN': '新兴待核验',
      'zh-TW': '新興待核驗',
      ja: '2026新興職種',
      ko: '2026 신흥 직종',
      es: 'Rol emergente',
      fr: 'Métier émergent',
      de: 'Neues Berufsbild'
    }
  }
] as const;

export const BARRIER_MAP: Record<BarrierTagId, BarrierDefinition> = Object.fromEntries(
  BARRIER_TAGS.map((b) => [b.id, b])
) as Record<BarrierTagId, BarrierDefinition>;

export function getTierCopy(tierId: ExposureTierId, locale: Locale): TierLocaleCopy {
  return TIER_MAP[tierId].i18n[locale] ?? TIER_MAP[tierId].i18n.en;
}

export function getSectorCopy(sectorId: SectorId, locale: Locale): SectorLocaleCopy {
  return SECTOR_MAP[sectorId].i18n[locale] ?? SECTOR_MAP[sectorId].i18n.en;
}

export function getBarrierLabel(barrierId: BarrierTagId, locale: Locale): string {
  return BARRIER_MAP[barrierId].i18n[locale] ?? BARRIER_MAP[barrierId].i18n.en;
}
