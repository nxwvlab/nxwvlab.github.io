/**
 * scripts/lib/i18nMetadata.mjs (SRP: authoritative 8-language fixed metadata translations for
 * US subcategories, Global emerging roles, CN rubrics, BLS education levels, citation labels,
 * formatting templates, and upstream source provenance descriptions).
 * Depends on: nothing (pure static dictionary).
 * Excludes: file I/O and occupation chunk assembly.
 */

export const SUPPORTED_LOCALES = ['en', 'zh-CN', 'zh-TW', 'ja', 'ko', 'es', 'fr', 'de'];

export const GLOBAL_EMERGING_I18N = {
  'global-emerging-ai-agent-orchestrator': {
    title: {
      en: 'AI Agent Orchestration Engineer',
      'zh-CN': 'AI Agent 编排与工作流工程师',
      'zh-TW': 'AI Agent 編排與工作流程工程師',
      ja: 'AI Agent オーケストレーション技術者',
      ko: 'AI Agent 오케스트레이션 엔지니어',
      es: 'Ingeniero de orquestación de agentes de IA',
      fr: 'Ingénieur en orchestration d’agents IA',
      de: 'AI-Agent-Orchestrierungsingenieur'
    },
    subCategory: {
      en: '2026 Emerging Digital Role (No Official O*NET/GB Score Yet)',
      'zh-CN': '2026 新兴数字职业（暂无权威大典/O*NET 评分）',
      'zh-TW': '2026 新興數位職業（暫無權威大典/O*NET 評分）',
      ja: '2026年新興デジタル職種（公的O*NET/GB評価未収録）',
      ko: '2026 신흥 디지털 직종 (공식 O*NET/GB 점수 미수록)',
      es: 'Rol digital emergente 2026 (sin puntaje oficial aún)',
      fr: 'Métier numérique émergent 2026 (non noté officiellement)',
      de: 'Neues Digitalberufsbild 2026 (noch ohne offiziellen Score)'
    },
    summary: {
      en: 'Designs, evaluates, and governs production multi-agent workflows. Not yet covered in BLS 2024 or China 2022 datasets; open for cited evidence.',
      'zh-CN': '设计、评估与治理多智能体生产工作流。目前主流开源职业数据集（BLS 2024 / 大典 2022）尚未单独收录，开放社区提交可验证实证。',
      'zh-TW': '設計、評估與治理多智慧體生產工作流程。目前主流開源職業資料集（BLS 2024 / 大典 2022）尚未單獨收錄，開放社群提交可驗證實證。',
      ja: '本番向けマルチエージェント・ワークフローの設計・評価・ガバナンスを担う職種。BLS 2024や中国2022職業分類には未収録のため、コミュニティからの根拠提出を募集中。',
      ko: '프로덕션 멀티 에이전트 워크플로를 설계·평가·거버넌스하는 직종입니다. BLS 2024 및 중국 2022 데이터셋에 아직 별도 수록되지 않아 커뮤니티 검증 근거를 모집 중입니다.',
      es: 'Diseña, evalúa y gobierna flujos multiagente en producción. Aún no figura en BLS 2024 ni en China 2022; abierto a evidencia citada.',
      fr: 'Conçoit, évalue et gouverne des workflows multi-agents en production. Non couvert par BLS 2024 ni Chine 2022 ; ouvert aux preuves sourcées.',
      de: 'Entwirft, bewertet und steuert produktive Multi-Agenten-Workflows. Noch nicht in BLS 2024 oder China 2022 erfasst; offen für belegte Nachweise.'
    }
  },
  'global-emerging-embodied-robotics-teleoperator': {
    title: {
      en: 'Embodied Robotics Teleoperator & Data Collector',
      'zh-CN': '具身智能遥操作与真机数据采集员',
      'zh-TW': '具身智慧遙操作與實機資料採集員',
      ja: '身体性ロボティクス遠隔操作・実機データ収集員',
      ko: '체화 로보틱스 원격 조종 및 실기 데이터 수집가',
      es: 'Teleoperador de robótica encarnada y recolector de datos',
      fr: 'Téléopérateur en robotique incarnée et collecte de données',
      de: 'Teleoperator für verkörperte Robotik & Datensammler'
    },
    subCategory: {
      en: '2026 Emerging Robotics Role (Evidence Pending)',
      'zh-CN': '2026 新兴人机协作职业（待社区提供出处）',
      'zh-TW': '2026 新興人機協作職業（待社群提供出處）',
      ja: '2026年新興ロボティクス職種（根拠提出待ち）',
      ko: '2026 신흥 로보틱스 직종 (근거 대기)',
      es: 'Rol emergente de robótica 2026 (evidencia pendiente)',
      fr: 'Métier émergent en robotique 2026 (preuves en attente)',
      de: 'Neues Robotik-Berufsbild 2026 (Nachweise ausstehend)'
    },
    summary: {
      en: 'Operates teleoperation rigs to capture real-world manipulation trajectories for robotics training. Awaiting empirical dataset coverage.',
      'zh-CN': '通过遥操作设备采集灵巧手与人形机器人真机示范轨迹。暂无公开替代率统计，欢迎提交行业调研或招聘数据。',
      'zh-TW': '透過遙操作設備採集靈巧手與人形機器人實機示範軌跡。暫無公開替代率統計，歡迎提交產業調研或徵才資料。',
      ja: '遠隔操作リグを用いて多指ハンドや人型ロボットの実機デモンストレーション軌道を収集する職種。公開実証データ未収録のため根拠を募集中。',
      ko: '원격 조종 장비로 로봇 손과 휴머노이드 로봇의 실제 조작 궤적 데이터를 수집하는 직종입니다. 공개 실증 데이터셋 반영 전으로 업계 자료 제보를 환영합니다.',
      es: 'Opera equipos de teleoperación para capturar trayectorias reales de manipulación destinadas al entrenamiento robótico. Sin cobertura empírica aún.',
      fr: 'Pilote des dispositifs de téléopération pour capturer des trajectoires réelles de manipulation destinées à l’entraînement robotique. En attente de données empiriques.',
      de: 'Bedient Teleoperationssysteme zur Erfassung realer Manipulationsdaten für das Robotik-Training. Noch ohne empirische Datensatzabdeckung.'
    }
  },
  'global-emerging-llm-redteam-auditor': {
    title: {
      en: 'AI Red-Team & Safety Evaluation Specialist',
      'zh-CN': '大模型红队安全与对齐评估师',
      'zh-TW': '大型模型紅隊安全與對齊評估師',
      ja: 'AIレッドチーム・安全性評価スペシャリスト',
      ko: 'AI 레드팀 및 안전성 평가 전문가',
      es: 'Especialista en red-teaming y evaluación de seguridad de IA',
      fr: 'Spécialiste Red-Team IA et évaluation de sûreté',
      de: 'KI-Red-Team- & Sicherheitsevaluierungsspezialist'
    },
    subCategory: {
      en: '2026 Emerging AI Safety & Governance Role (Unverified)',
      'zh-CN': '2026 新兴治理与安全职业（待核验）',
      'zh-TW': '2026 新興治理與安全職業（待核驗）',
      ja: '2026年新興AI安全・ガバナンス職種（未検証）',
      ko: '2026 신흥 AI 안전·거버넌스 직종 (미검증)',
      es: 'Rol emergente de seguridad y gobernanza de IA 2026 (sin verificar)',
      fr: 'Métier émergent de sûreté et gouvernance IA 2026 (non vérifié)',
      de: 'Neues KI-Sicherheits- & Governance-Berufsbild 2026 (ungeprüft)'
    },
    summary: {
      en: 'Conducts adversarial red-teaming, compliance auditing, and safety benchmarking for foundation models. Unscored in baseline datasets.',
      'zh-CN': '负责基础模型对抗性越狱测试、合规审计与安全基准评测。缺乏独立公开替代率测算，开放社区提交研究依据。',
      'zh-TW': '負責基礎模型對抗性越獄測試、合規稽核與安全基準評測。缺乏獨立公開替代率測算，開放社群提交研究依據。',
      ja: '基盤モデルの敵対的レッドチーミング、コンプライアンス監査、安全ベンチマーク評価を担う職種。既存データセット未評価。',
      ko: '기반 모델의 적대적 레드팀 테스트, 규제 준수 감사 및 안전성 벤치마크 평가를 수행합니다. 기준 데이터셋에 아직 점수가 없습니다.',
      es: 'Realiza pruebas adversarias de red-teaming, auditorías de cumplimiento y evaluación de seguridad de modelos fundacionales. Sin puntaje aún.',
      fr: 'Mène des tests adversariaux (red-teaming), audits de conformité et évaluations de sûreté des modèles de fondation. Non encore évalué.',
      de: 'Führt adversariales Red-Teaming, Compliance-Audits und Sicherheits-Benchmarks für Basismodelle durch. In Basisdatensätzen noch unbewertet.'
    }
  },
  'global-emerging-low-altitude-drone-ops': {
    title: {
      en: 'Low-Altitude Drone Fleet & Corridor Operator',
      'zh-CN': '低空经济无人机航线运营与巡检员',
      'zh-TW': '低空經濟無人機航線營運與巡檢員',
      ja: '低空域ドローン運航・インフラ点検オペレーター',
      ko: '저고도 드론 항로 운영 및 점검 오퍼레이터',
      es: 'Operador de flotas y corredores de drones de baja altitud',
      fr: 'Opérateur de flottes et couloirs de drones basse altitude',
      de: 'Betreiber von Tiefflug-Drohnenflotten & Luftkorridoren'
    },
    subCategory: {
      en: '2026 Emerging Low-Altitude Aviation Role (Unverified)',
      'zh-CN': '2026 新兴低空运营职业（待核验）',
      'zh-TW': '2026 新興低空營運職業（待核驗）',
      ja: '2026年新興低空域運航職種（未検証）',
      ko: '2026 신흥 저고도 항공 운영 직종 (미검증)',
      es: 'Rol emergente de aviación de baja altitud 2026 (sin verificar)',
      fr: 'Métier émergent d’aviation basse altitude 2026 (non vérifié)',
      de: 'Neues Tiefflug-Luftfahrt-Berufsbild 2026 (ungeprüft)'
    },
    summary: {
      en: 'Manages urban drone delivery, grid inspection corridors, and exception handovers. Open for civil aviation or empirical workforce citations.',
      'zh-CN': '负责城市物流、电网与农业低空无人机编队调度与应急接管。尚无跨国实证数据集评分，开放提交民航/行业报告。',
      'zh-TW': '負責城市物流、電網與農業低空無人機編隊調度與緊急接管。尚無跨國實證資料集評分，開放提交民航/產業報告。',
      ja: '都市物流・送電網・農業向けドローン編隊の運航管理と異常時介入を担当。国際実証データ未収録のため航空・業界報告の提出を募集中。',
      ko: '도심 물류, 전력망 및 농업용 저고도 드론 편대 관제와 비상 인계를 담당합니다. 국가 간 실증 데이터셋 점수가 아직 없어 관련 보고서 제출을 받습니다.',
      es: 'Gestiona entregas urbanas con drones, corredores de inspección eléctrica y toma de control ante incidencias. Abierto a fuentes de aviación civil.',
      fr: 'Pilote les livraisons urbaines par drones, couloirs d’inspection réseau et reprises d’urgence. Ouvert aux citations aéronautiques ou sectorielles.',
      de: 'Steuert urbane Drohnenlogistik, Netzinspektionskorridore und Notfallübernahmen. Offen für Luftfahrt- oder Arbeitsmarktstudien.'
    }
  },
  'global-emerging-aigc-provenance-auditor': {
    title: {
      en: 'AIGC Provenance & Synthetic Media Auditor',
      'zh-CN': 'AIGC 版权溯源与合成内容审计师',
      'zh-TW': 'AIGC 版權溯源與合成內容稽核師',
      ja: 'AIGC来歴検証・合成メディア監査スペシャリスト',
      ko: 'AIGC 저작권 출처 및 합성 미디어 감사관',
      es: 'Auditor de procedencia AIGC y medios sintéticos',
      fr: 'Auditeur de provenance AIGC et médias synthétiques',
      de: 'Prüfer für AIGC-Herkunft & synthetische Medien'
    },
    subCategory: {
      en: '2026 Emerging Media Governance Role (Unverified)',
      'zh-CN': '2026 新兴内容治理职业（待核验）',
      'zh-TW': '2026 新興內容治理職業（待核驗）',
      ja: '2026年新興メディアガバナンス職種（未検証）',
      ko: '2026 신흥 콘텐츠 거버넌스 직종 (미검증)',
      es: 'Rol emergente de gobernanza mediática 2026 (sin verificar)',
      fr: 'Métier émergent de gouvernance média 2026 (non vérifié)',
      de: 'Neues Medien-Governance-Berufsbild 2026 (ungeprüft)'
    },
    summary: {
      en: 'Audits C2PA provenance chains, training-data licensing, and synthetic media authenticity. Intentionally unscored until cited evidence arrives.',
      'zh-CN': '核验媒体内容 C2PA 水印、训练数据授权链路与深度伪造风险。当前无公开数据集评分，欢迎提交可查证资料。',
      'zh-TW': '核驗媒體內容 C2PA 浮水印、訓練資料授權鏈路與深度偽造風險。目前無公開資料集評分，歡迎提交可查證資料。',
      ja: 'メディアのC2PA来歴署名、学習データ許諾チェーン、ディープフェイク真偽を監査。検証可能な根拠が揃うまで意図的に未採点。',
      ko: '미디어 콘텐츠의 C2PA 출처 서명, 학습 데이터 라이선스 및 딥페이크 진위를 감사합니다. 검증된 출처가 확보될 때까지 의도적으로 미채점 상태로 둡니다.',
      es: 'Audita cadenas de procedencia C2PA, licencias de datos de entrenamiento y autenticidad de medios sintéticos. Sin puntaje hasta contar con evidencia.',
      fr: 'Audite les chaînes de provenance C2PA, les licences de données d’entraînement et l’authenticité des médias synthétiques. Volontairement non noté.',
      de: 'Prüft C2PA-Herkunftsketten, Trainingsdatenlizenzen und Authentizität synthetischer Medien. Bewusst unbewertet bis belegte Studien vorliegen.'
    }
  },
  'global-emerging-ai-compute-cluster-sre': {
    title: {
      en: 'AI Compute Cluster & Liquid-Cooling SRE',
      'zh-CN': '智算集群运维与液冷能效调度师',
      'zh-TW': '智算叢集維運與液冷能效調度師',
      ja: 'AI計算クラスター・液冷設備SREエンジニア',
      ko: 'AI 컴퓨팅 클러스터 및 액체 냉각 SRE',
      es: 'Ingeniero SRE de clústeres de cómputo IA y refrigeración líquida',
      fr: 'Ingénieur SRE de clusters de calcul IA et refroidissement liquide',
      de: 'SRE für KI-Rechencluster & Flüssigkühlung'
    },
    subCategory: {
      en: '2026 Emerging AI Infrastructure Role (Unverified)',
      'zh-CN': '2026 新兴算力基建职业（待核验）',
      'zh-TW': '2026 新興算力基建職業（待核驗）',
      ja: '2026年新興AIインフラ職種（未検証）',
      ko: '2026 신흥 AI 인프라 직종 (미검증)',
      es: 'Rol emergente de infraestructura IA 2026 (sin verificar)',
      fr: 'Métier émergent d’infrastructure IA 2026 (non vérifié)',
      de: 'Neues KI-Infrastruktur-Berufsbild 2026 (ungeprüft)'
    },
    summary: {
      en: 'Blends hands-on liquid-cooled datacenter maintenance with large-scale GPU fault orchestration. Open for verifiable industry citations.',
      'zh-CN': '兼具现场硬件/液冷机房实操与大规模 GPU 集群故障自愈编排。尚未在标准职业大典中细分评分，等待社区实证。',
      'zh-TW': '兼具現場硬體/液冷機房實作與大規模 GPU 叢集故障自癒編排。尚未在標準職業大典中細分評分，等待社群實證。',
      ja: '液冷データセンターの現場保守と大規模GPUクラスター障害復旧のオーケストレーションを兼ねる職種。標準分類未収録。',
      ko: '액체 냉각 데이터센터 현장 유지보수와 대규모 GPU 클러스터 장애 복구 오케스트레이션을 겸합니다. 표준 직업 분류에 아직 미수록되어 있습니다.',
      es: 'Combina mantenimiento presencial de centros de datos refrigerados por líquido con orquestación de fallos en clústeres GPU. Abierto a fuentes verificables.',
      fr: 'Allie maintenance terrain de datacenters à refroidissement liquide et orchestration des pannes sur grands clusters GPU. Ouvert aux citations.',
      de: 'Verbindet Vor-Ort-Wartung flüssiggekühlter Rechenzentren mit Fehlerorchestrierung großer GPU-Cluster. Offen für verifizierbare Branchenquellen.'
    }
  },
  'global-emerging-aging-home-adaptation': {
    title: {
      en: 'Aging-in-Place Home Adaptation Specialist',
      'zh-CN': '居家适老化环境评估与改造师',
      'zh-TW': '居家適老化環境評估與改造師',
      ja: '高齢者向け住環境評価・バリアフリー改修専門員',
      ko: '고령친화 주거 환경 평가 및 개조 전문가',
      es: 'Especialista en adaptación domiciliaria para el envejecimiento',
      fr: 'Spécialiste en adaptation du logement au vieillissement',
      de: 'Fachkraft für altersgerechte Wohnraumanpassung'
    },
    subCategory: {
      en: '2026 Emerging Elder-Care Environment Role (Unverified)',
      'zh-CN': '2026 新兴银发照护职业（待核验）',
      'zh-TW': '2026 新興銀髮照護職業（待核驗）',
      ja: '2026年新興シニアケア環境職種（未検証）',
      ko: '2026 신흥 시니어 케어 환경 직종 (미검증)',
      es: 'Rol emergente de entorno geriátrico 2026 (sin verificar)',
      fr: 'Métier émergent d’habitat senior 2026 (non vérifié)',
      de: 'Neues Pflegeumfeld-Berufsbild 2026 (ungeprüft)'
    },
    summary: {
      en: 'Combines geriatric mobility assessment with on-site residential accessibility retrofitting. Not yet independently scored.',
      'zh-CN': '结合老年医学评估与现场无障碍施工改造的复合岗位。尚未被主流 AI 暴露指数单独编码，开放提交实证来源。',
      'zh-TW': '結合老年醫學評估與現場無障礙施工改造的複合職位。尚未被主流 AI 暴露指數單獨編碼，開放提交實證來源。',
      ja: '老年医学に基づく動作評価と現場でのバリアフリー住宅改修を組み合わせる複合職種。主要AI露出指数には未収載。',
      ko: '노인의학 이동성 평가와 현장 무장애 주거 개조 시공을 결합한 복합 직종입니다. 주요 AI 노출 지수에 아직 독립 분류되지 않았습니다.',
      es: 'Combina evaluación geriátrica de movilidad con reformas presenciales de accesibilidad residencial. Aún sin evaluación independiente.',
      fr: 'Associe évaluation gériatrique de la mobilité et travaux d’accessibilité à domicile sur site. Non encore évalué indépendamment.',
      de: 'Kombiniert geriatrische Mobilitätsbewertung mit barrierefreiem Wohnungsumbau vor Ort. Noch nicht eigenständig bewertet.'
    }
  },
  'global-emerging-solid-state-battery-tech': {
    title: {
      en: 'Solid-State Battery Pilot Process Technician',
      'zh-CN': '固态电池中试工艺与电化学检测技师',
      'zh-TW': '固態電池中試製程與電化學檢測技師',
      ja: '全固体電池パイロット工程・電気化学検査技師',
      ko: '전고체 배터리 파일럿 공정 및 전기화학 검사 기술자',
      es: 'Técnico de procesos piloto y ensayo electroquímico de baterías de estado sólido',
      fr: 'Technicien procédés pilotes et essais électrochimiques batteries solides',
      de: 'Techniker für Festkörperbatterie-Pilotprozesse & Elektrochemieprüfung'
    },
    subCategory: {
      en: '2026 Emerging Energy Storage Role (Unverified)',
      'zh-CN': '2026 新兴新能源制造职业（待核验）',
      'zh-TW': '2026 新興新能源製造職業（待核驗）',
      ja: '2026年新興次世代蓄電池職種（未検証）',
      ko: '2026 신흥 차세대 에너지 저장 직종 (미검증)',
      es: 'Rol emergente de almacenamiento energético 2026 (sin verificar)',
      fr: 'Métier émergent du stockage d’énergie 2026 (non vérifié)',
      de: 'Neues Energiespeicher-Berufsbild 2026 (ungeprüft)'
    },
    summary: {
      en: 'Operates dry-room pilot lines and electrochemical failure testing for solid-state cells. Open for verifiable empirical submissions.',
      'zh-CN': '负责干法电极与固态电解质中试线装调、干燥房实操及失效分析。尚无公开 AI 暴露数据集覆盖，欢迎提交行业依据。',
      'zh-TW': '負責乾法電極與固態電解質中試線裝調、乾燥房實作及失效分析。尚無公開 AI 暴露資料集涵蓋，歡迎提交產業依據。',
      ja: 'ドライ電極・固体電解質パイロットラインの立ち上げ、ドライルーム作業、電気化学的故障解析を担う職種。公開AI露出データ未収録。',
      ko: '건식 전극 및 고체 전해질 파일럿 라인 운용, 드라이룸 작업 및 전기화학적 불량 분석을 담당합니다. 공개 AI 노출 데이터셋에 아직 미수록 상태입니다.',
      es: 'Opera líneas piloto en sala seca y ensayos electroquímicos de fallo para celdas de estado sólido. Abierto a evidencia empírica verificable.',
      fr: 'Exploite les lignes pilotes en salle sèche et les tests électrochimiques de défaillance des cellules solides. Ouvert aux soumissions vérifiables.',
      de: 'Betreibt Trockenraum-Pilotlinien und elektrochemische Fehleranalysen für Festkörperzellen. Offen für verifizierbare Branchennachweise.'
    }
  }
};

export const US_SUBCATEGORY_I18N = {
  'architecture and engineering': {
    en: 'Architecture & Engineering',
    'zh-CN': '建筑与工程技术',
    'zh-TW': '建築與工程技術',
    ja: '建築・エンジニアリング',
    ko: '건축 및 엔지니어링',
    es: 'Arquitectura e ingeniería',
    fr: 'Architecture et ingénierie',
    de: 'Architektur & Ingenieurwesen'
  },
  'arts and design': {
    en: 'Arts & Design',
    'zh-CN': '艺术与设计',
    'zh-TW': '藝術與設計',
    ja: '芸術・デザイン',
    ko: '예술 및 디자인',
    es: 'Arte y diseño',
    fr: 'Arts et design',
    de: 'Kunst & Design'
  },
  'building and grounds cleaning': {
    en: 'Building & Grounds Cleaning',
    'zh-CN': '楼宇与场地保洁维护',
    'zh-TW': '大樓與場地清潔維護',
    ja: 'ビル・施設清掃管理',
    ko: '건물 및 부지 청소·관리',
    es: 'Limpieza de edificios y terrenos',
    fr: 'Entretien des bâtiments et espaces',
    de: 'Gebäude- & Geländereinigung'
  },
  'business and financial': {
    en: 'Business & Financial',
    'zh-CN': '商业与金融',
    'zh-TW': '商業與金融',
    ja: 'ビジネス・金融',
    ko: '경영 및 금융',
    es: 'Negocios y finanzas',
    fr: 'Affaires et finance',
    de: 'Wirtschaft & Finanzen'
  },
  'community and social service': {
    en: 'Community & Social Service',
    'zh-CN': '社区与社会服务',
    'zh-TW': '社區與社會服務',
    ja: '地域福祉・社会サービス',
    ko: '지역사회 및 사회복지',
    es: 'Servicio comunitario y social',
    fr: 'Services communautaires et sociaux',
    de: 'Gemeinwesen & Sozialdienst'
  },
  'computer and information technology': {
    en: 'Computer & Information Technology',
    'zh-CN': '计算机与信息技术',
    'zh-TW': '電腦與資訊科技',
    ja: 'コンピュータ・情報技術',
    ko: '컴퓨터 및 정보기술',
    es: 'Informática y tecnología de la información',
    fr: 'Informatique et technologies de l’information',
    de: 'Informatik & Informationstechnik'
  },
  'construction and extraction': {
    en: 'Construction & Extraction',
    'zh-CN': '建筑施工与采掘',
    'zh-TW': '建築施工與採掘',
    ja: '建設・採掘',
    ko: '건설 및 채굴',
    es: 'Construcción y extracción',
    fr: 'Construction et extraction',
    de: 'Bauwesen & Rohstoffgewinnung'
  },
  'education training and library': {
    en: 'Education, Training & Library',
    'zh-CN': '教育、培训与图书情报',
    'zh-TW': '教育、培訓與圖書資訊',
    ja: '教育・研修・図書館',
    ko: '교육·훈련 및 도서관',
    es: 'Educación, formación y bibliotecas',
    fr: 'Éducation, formation et bibliothèques',
    de: 'Bildung, Schulung & Bibliothek'
  },
  'entertainment and sports': {
    en: 'Entertainment & Sports',
    'zh-CN': '文娱与体育',
    'zh-TW': '娛樂與體育',
    ja: 'エンターテインメント・スポーツ',
    ko: '엔터테인먼트 및 스포츠',
    es: 'Entretenimiento y deportes',
    fr: 'Divertissement et sports',
    de: 'Unterhaltung & Sport'
  },
  'farming fishing and forestry': {
    en: 'Farming, Fishing & Forestry',
    'zh-CN': '农林牧渔',
    'zh-TW': '農林牧漁',
    ja: '農業・漁業・林業',
    ko: '농업·어업·임업',
    es: 'Agricultura, pesca y silvicultura',
    fr: 'Agriculture, pêche et sylviculture',
    de: 'Land-, Fischerei- & Forstwirtschaft'
  },
  'food preparation and serving': {
    en: 'Food Preparation & Serving',
    'zh-CN': '餐饮制作与服务',
    'zh-TW': '餐飲製作與服務',
    ja: '調理・飲食サービス',
    ko: '조리 및 외식 서비스',
    es: 'Preparación y servicio de alimentos',
    fr: 'Restauration et service alimentaire',
    de: 'Gastronomie & Verpflegung'
  },
  healthcare: {
    en: 'Healthcare',
    'zh-CN': '医疗与健康护理',
    'zh-TW': '醫療與健康照護',
    ja: '医療・ヘルスケア',
    ko: '의료 및 보건',
    es: 'Atención sanitaria',
    fr: 'Santé et soins',
    de: 'Gesundheitswesen'
  },
  'installation maintenance and repair': {
    en: 'Installation, Maintenance & Repair',
    'zh-CN': '设备安装、维护与修理',
    'zh-TW': '設備安裝、維護與修理',
    ja: '設置・保守・修理',
    ko: '설치·유지보수 및 수리',
    es: 'Instalación, mantenimiento y reparación',
    fr: 'Installation, maintenance et réparation',
    de: 'Installation, Wartung & Reparatur'
  },
  legal: {
    en: 'Legal',
    'zh-CN': '法律与合规',
    'zh-TW': '法律與合規',
    ja: '法律・法務',
    ko: '법률 및 법무',
    es: 'Derecho y ámbito jurídico',
    fr: 'Droit et juridique',
    de: 'Rechtswesen'
  },
  'life physical and social science': {
    en: 'Life, Physical & Social Science',
    'zh-CN': '生命、物理与社会科学',
    'zh-TW': '生命、物理與社會科學',
    ja: '生命・物理・社会科学',
    ko: '생명·물리·사회과학',
    es: 'Ciencias de la vida, físicas y sociales',
    fr: 'Sciences de la vie, physiques et sociales',
    de: 'Lebens-, Natur- & Sozialwissenschaften'
  },
  management: {
    en: 'Management',
    'zh-CN': '企业管理',
    'zh-TW': '企業管理',
    ja: 'マネジメント・経営管理',
    ko: '경영 및 관리',
    es: 'Dirección y gestión',
    fr: 'Direction et management',
    de: 'Management & Führung'
  },
  math: {
    en: 'Mathematics & Data Science',
    'zh-CN': '数学与数据科学',
    'zh-TW': '數學與資料科學',
    ja: '数学・データサイエンス',
    ko: '수학 및 데이터 과학',
    es: 'Matemáticas y ciencia de datos',
    fr: 'Mathématiques et science des données',
    de: 'Mathematik & Datenwissenschaft'
  },
  'media and communication': {
    en: 'Media & Communication',
    'zh-CN': '传媒与传播',
    'zh-TW': '媒體與傳播',
    ja: 'メディア・コミュニケーション',
    ko: '미디어 및 커뮤니케이션',
    es: 'Medios y comunicación',
    fr: 'Médias et communication',
    de: 'Medien & Kommunikation'
  },
  military: {
    en: 'Military',
    'zh-CN': '军事与国防',
    'zh-TW': '軍事與國防',
    ja: '軍事・防衛',
    ko: '군사 및 국방',
    es: 'Fuerzas armadas',
    fr: 'Défense et militaire',
    de: 'Militär & Verteidigung'
  },
  'office and administrative support': {
    en: 'Office & Administrative Support',
    'zh-CN': '办公与行政支持',
    'zh-TW': '辦公與行政支援',
    ja: '事務・オフィスサポート',
    ko: '사무 및 행정 지원',
    es: 'Oficina y apoyo administrativo',
    fr: 'Bureau et soutien administratif',
    de: 'Büro & Verwaltungsunterstützung'
  },
  'personal care and service': {
    en: 'Personal Care & Service',
    'zh-CN': '个人护理与生活服务',
    'zh-TW': '個人護理與生活服務',
    ja: 'パーソナルケア・生活サービス',
    ko: '개인 돌봄 및 생활 서비스',
    es: 'Cuidado personal y servicios',
    fr: 'Soins personnels et services',
    de: 'Persönliche Dienste & Pflege'
  },
  production: {
    en: 'Production & Manufacturing',
    'zh-CN': '工业生产与制造',
    'zh-TW': '工業生產與製造',
    ja: '生産・製造',
    ko: '생산 및 제조',
    es: 'Producción y manufactura',
    fr: 'Production et fabrication',
    de: 'Produktion & Fertigung'
  },
  'protective service': {
    en: 'Protective Service',
    'zh-CN': '公共安全与防护',
    'zh-TW': '公共安全與防護',
    ja: '保安・防災・警備',
    ko: '치안·소방 및 보안',
    es: 'Servicios de protección y seguridad',
    fr: 'Services de protection et sécurité',
    de: 'Schutz- & Sicherheitsdienste'
  },
  sales: {
    en: 'Sales',
    'zh-CN': '销售与商业拓展',
    'zh-TW': '銷售與商業拓展',
    ja: '営業・販売',
    ko: '영업 및 판매',
    es: 'Ventas',
    fr: 'Vente et commerce',
    de: 'Vertrieb & Verkauf'
  },
  'transportation and material moving': {
    en: 'Transportation & Material Moving',
    'zh-CN': '交通运输与物料搬运',
    'zh-TW': '交通運輸與物料搬運',
    ja: '運輸・荷役・物流',
    ko: '운송 및 물류 하역',
    es: 'Transporte y movimiento de materiales',
    fr: 'Transport et manutention',
    de: 'Transport & Güterbewegung'
  },
  'O*NET SOC 11': {
    en: 'Management (SOC 11)',
    'zh-CN': '管理岗位 (SOC 11)',
    'zh-TW': '管理職位 (SOC 11)',
    ja: '管理職 (SOC 11)',
    ko: '관리직 (SOC 11)',
    es: 'Dirección (SOC 11)',
    fr: 'Direction (SOC 11)',
    de: 'Management (SOC 11)'
  },
  'O*NET SOC 13': {
    en: 'Business & Financial Operations (SOC 13)',
    'zh-CN': '商业与金融运营 (SOC 13)',
    'zh-TW': '商業與金融營運 (SOC 13)',
    ja: 'ビジネス・金融運営 (SOC 13)',
    ko: '경영·금융 운영 (SOC 13)',
    es: 'Operaciones empresariales y financieras (SOC 13)',
    fr: 'Opérations financières et gestion (SOC 13)',
    de: 'Wirtschafts- & Finanzbetrieb (SOC 13)'
  },
  'O*NET SOC 15': {
    en: 'Computer & Mathematical (SOC 15)',
    'zh-CN': '计算机与数学 (SOC 15)',
    'zh-TW': '電腦與數學 (SOC 15)',
    ja: 'コンピュータ・数理 (SOC 15)',
    ko: '컴퓨터·수학 (SOC 15)',
    es: 'Informática y matemáticas (SOC 15)',
    fr: 'Informatique et mathématiques (SOC 15)',
    de: 'Informatik & Mathematik (SOC 15)'
  },
  'O*NET SOC 17': {
    en: 'Architecture & Engineering (SOC 17)',
    'zh-CN': '建筑与工程 (SOC 17)',
    'zh-TW': '建築與工程 (SOC 17)',
    ja: '建築・工学 (SOC 17)',
    ko: '건축·공학 (SOC 17)',
    es: 'Arquitectura e ingeniería (SOC 17)',
    fr: 'Architecture et ingénierie (SOC 17)',
    de: 'Architektur & Ingenieurwesen (SOC 17)'
  },
  'O*NET SOC 19': {
    en: 'Life, Physical & Social Science (SOC 19)',
    'zh-CN': '科研与社会科学 (SOC 19)',
    'zh-TW': '科研與社會科學 (SOC 19)',
    ja: '自然科学・社会科学 (SOC 19)',
    ko: '자연·사회과학 (SOC 19)',
    es: 'Ciencias físicas y sociales (SOC 19)',
    fr: 'Sciences naturelles et sociales (SOC 19)',
    de: 'Natur- & Sozialwissenschaften (SOC 19)'
  },
  'O*NET SOC 21': {
    en: 'Community & Social Service (SOC 21)',
    'zh-CN': '社区与社会服务 (SOC 21)',
    'zh-TW': '社區與社會服務 (SOC 21)',
    ja: '地域福祉・社会サービス (SOC 21)',
    ko: '지역사회·복지 (SOC 21)',
    es: 'Servicio social y comunitario (SOC 21)',
    fr: 'Action sociale (SOC 21)',
    de: 'Sozial- & Gemeinwesen (SOC 21)'
  },
  'O*NET SOC 23': {
    en: 'Legal Occupations (SOC 23)',
    'zh-CN': '法律职业 (SOC 23)',
    'zh-TW': '法律職業 (SOC 23)',
    ja: '法務職 (SOC 23)',
    ko: '법률 직종 (SOC 23)',
    es: 'Ocupaciones jurídicas (SOC 23)',
    fr: 'Métiers juridiques (SOC 23)',
    de: 'Rechtsberufe (SOC 23)'
  },
  'O*NET SOC 25': {
    en: 'Education & Library (SOC 25)',
    'zh-CN': '教育与图书情报 (SOC 25)',
    'zh-TW': '教育與圖書資訊 (SOC 25)',
    ja: '教育・図書館 (SOC 25)',
    ko: '교육·도서관 (SOC 25)',
    es: 'Educación y bibliotecas (SOC 25)',
    fr: 'Éducation et bibliothèques (SOC 25)',
    de: 'Bildung & Bibliothek (SOC 25)'
  },
  'O*NET SOC 27': {
    en: 'Arts, Design, Media & Sports (SOC 27)',
    'zh-CN': '艺术、设计、文娱与传媒 (SOC 27)',
    'zh-TW': '藝術、設計、娛樂與媒體 (SOC 27)',
    ja: '芸術・デザイン・メディア (SOC 27)',
    ko: '예술·디자인·미디어 (SOC 27)',
    es: 'Arte, diseño y medios (SOC 27)',
    fr: 'Arts, design et médias (SOC 27)',
    de: 'Kunst, Design & Medien (SOC 27)'
  },
  'O*NET SOC 29': {
    en: 'Healthcare Practitioners & Technical (SOC 29)',
    'zh-CN': '医疗执业与技术 (SOC 29)',
    'zh-TW': '醫療執業與技術 (SOC 29)',
    ja: '医療専門・技術職 (SOC 29)',
    ko: '의료 전문·기술 (SOC 29)',
    es: 'Profesionales y técnicos sanitarios (SOC 29)',
    fr: 'Praticiens et techniciens de santé (SOC 29)',
    de: 'Medizinische Fach- & Technikberufe (SOC 29)'
  },
  'O*NET SOC 31': {
    en: 'Healthcare Support (SOC 31)',
    'zh-CN': '医疗照护支持 (SOC 31)',
    'zh-TW': '醫療照護支援 (SOC 31)',
    ja: '医療・介護補助 (SOC 31)',
    ko: '의료 돌봄 지원 (SOC 31)',
    es: 'Apoyo sanitario (SOC 31)',
    fr: 'Soutien aux soins de santé (SOC 31)',
    de: 'Gesundheitsunterstützung (SOC 31)'
  },
  'O*NET SOC 33': {
    en: 'Protective Service (SOC 33)',
    'zh-CN': '安保与消防防护 (SOC 33)',
    'zh-TW': '安保與消防防護 (SOC 33)',
    ja: '保安・消防・警備 (SOC 33)',
    ko: '보안·소방 보호 (SOC 33)',
    es: 'Servicios de protección (SOC 33)',
    fr: 'Sécurité et protection (SOC 33)',
    de: 'Schutz- & Sicherheitsdienst (SOC 33)'
  },
  'O*NET SOC 35': {
    en: 'Food Preparation & Serving (SOC 35)',
    'zh-CN': '餐饮服务 (SOC 35)',
    'zh-TW': '餐飲服務 (SOC 35)',
    ja: '飲食・調理サービス (SOC 35)',
    ko: '조리·외식 서비스 (SOC 35)',
    es: 'Hostelería y cocina (SOC 35)',
    fr: 'Restauration (SOC 35)',
    de: 'Gastronomie & Küche (SOC 35)'
  },
  'O*NET SOC 37': {
    en: 'Building & Grounds Cleaning (SOC 37)',
    'zh-CN': '清洁与场地维护 (SOC 37)',
    'zh-TW': '清潔與場地維護 (SOC 37)',
    ja: '清掃・施設維持 (SOC 37)',
    ko: '청소·시설 관리 (SOC 37)',
    es: 'Limpieza y mantenimiento (SOC 37)',
    fr: 'Nettoyage et entretien (SOC 37)',
    de: 'Reinigung & Gebäudepflege (SOC 37)'
  },
  'O*NET SOC 39': {
    en: 'Personal Care & Service (SOC 39)',
    'zh-CN': '个人护理与生活服务 (SOC 39)',
    'zh-TW': '個人護理與生活服務 (SOC 39)',
    ja: 'パーソナルケア・接客 (SOC 39)',
    ko: '개인 돌봄·서비스 (SOC 39)',
    es: 'Cuidado personal (SOC 39)',
    fr: 'Services à la personne (SOC 39)',
    de: 'Persönliche Dienstleistungen (SOC 39)'
  },
  'O*NET SOC 41': {
    en: 'Sales & Related (SOC 41)',
    'zh-CN': '销售岗位 (SOC 41)',
    'zh-TW': '銷售職位 (SOC 41)',
    ja: '営業・販売職 (SOC 41)',
    ko: '영업·판매직 (SOC 41)',
    es: 'Ventas y afines (SOC 41)',
    fr: 'Vente et commerce (SOC 41)',
    de: 'Vertrieb & Handel (SOC 41)'
  },
  'O*NET SOC 43': {
    en: 'Office & Administrative Support (SOC 43)',
    'zh-CN': '行政与办公支持 (SOC 43)',
    'zh-TW': '行政與辦公支援 (SOC 43)',
    ja: '事務・管理補助 (SOC 43)',
    ko: '행정·사무 지원 (SOC 43)',
    es: 'Apoyo administrativo (SOC 43)',
    fr: 'Soutien administratif (SOC 43)',
    de: 'Büro & Verwaltung (SOC 43)'
  },
  'O*NET SOC 45': {
    en: 'Farming, Fishing & Forestry (SOC 45)',
    'zh-CN': '农林牧渔 (SOC 45)',
    'zh-TW': '農林牧漁 (SOC 45)',
    ja: '農林水産業 (SOC 45)',
    ko: '농림어업 (SOC 45)',
    es: 'Agricultura y pesca (SOC 45)',
    fr: 'Agriculture et forêt (SOC 45)',
    de: 'Land- & Forstwirtschaft (SOC 45)'
  },
  'O*NET SOC 47': {
    en: 'Construction & Extraction (SOC 47)',
    'zh-CN': '建筑与采掘 (SOC 47)',
    'zh-TW': '建築與採掘 (SOC 47)',
    ja: '建設・採掘 (SOC 47)',
    ko: '건설·채굴 (SOC 47)',
    es: 'Construcción y extracción (SOC 47)',
    fr: 'Construction et extraction (SOC 47)',
    de: 'Bau & Gewinnung (SOC 47)'
  },
  'O*NET SOC 49': {
    en: 'Installation, Maintenance & Repair (SOC 49)',
    'zh-CN': '安装、维修与保养 (SOC 49)',
    'zh-TW': '安裝、維修與保養 (SOC 49)',
    ja: '設置・整備・修理 (SOC 49)',
    ko: '설치·정비·수리 (SOC 49)',
    es: 'Instalación y reparación (SOC 49)',
    fr: 'Installation et réparation (SOC 49)',
    de: 'Installation & Reparatur (SOC 49)'
  },
  'O*NET SOC 51': {
    en: 'Production Occupations (SOC 51)',
    'zh-CN': '工业生产制造 (SOC 51)',
    'zh-TW': '工業生產製造 (SOC 51)',
    ja: '製造・生産職 (SOC 51)',
    ko: '산업 생산 제조 (SOC 51)',
    es: 'Producción industrial (SOC 51)',
    fr: 'Production industrielle (SOC 51)',
    de: 'Fertigungsberufe (SOC 51)'
  },
  'O*NET SOC 53': {
    en: 'Transportation & Material Moving (SOC 53)',
    'zh-CN': '交通运输与物流 (SOC 53)',
    'zh-TW': '交通運輸與物流 (SOC 53)',
    ja: '運輸・物流 (SOC 53)',
    ko: '운송·물류 (SOC 53)',
    es: 'Transporte y logística (SOC 53)',
    fr: 'Transport et manutention (SOC 53)',
    de: 'Transport & Logistik (SOC 53)'
  }
};

export const CN_RUBRIC_I18N = {
  '非常高的替代可能，工作产出几乎完全数字化': {
    en: 'Very high automation potential; core work output is almost entirely digital.',
    'zh-CN': '非常高的替代可能，工作产出几乎完全数字化',
    'zh-TW': '極高的替代可能，工作產出幾乎完全數位化',
    ja: '代替可能性が極めて高く、業務成果物のほぼすべてがデジタル完結。',
    ko: '대체 가능성이 매우 높으며 업무 산출물이 거의 완전히 디지털화되어 있음.',
    es: 'Potencial de automatización muy alto; el trabajo es casi por completo digital.',
    fr: 'Potentiel d’automatisation très élevé ; la production est presque entièrement numérique.',
    de: 'Sehr hohes Automatisierungspotenzial; die Arbeitsleistung ist nahezu vollständig digital.'
  },
  '较高替代可能，大部分工作可由AI完成': {
    en: 'High automation potential; most routine and analytical tasks can be completed by AI.',
    'zh-CN': '较高替代可能，大部分工作可由AI完成',
    'zh-TW': '較高替代可能，大部分工作可由 AI 完成',
    ja: '代替可能性が高く、業務の大半をAIで遂行可能。',
    ko: '대체 가능성이 높으며 대부분의 업무를 AI가 수행할 수 있음.',
    es: 'Alto potencial de automatización; gran parte del trabajo puede ser realizada por la IA.',
    fr: 'Potentiel d’automatisation élevé ; la majorité des tâches peut être réalisée par l’IA.',
    de: 'Hohes Automatisierungspotenzial; ein Großteil der Aufgaben ist durch KI ausführbar.'
  },
  '中等替代可能，部分可自动化但仍需人工参与': {
    en: 'Moderate automation potential; parts are automatable, yet human judgment and involvement remain essential.',
    'zh-CN': '中等替代可能，部分可自动化但仍需人工参与',
    'zh-TW': '中等替代可能，部分可自動化但仍需人工參與',
    ja: '中程度の代替可能性。一部は自動化可能だが人間の関与が依然不可欠。',
    ko: '중간 수준의 대체 가능성. 일부는 자동화 가능하나 인간의 참여가 여전히 필수적임.',
    es: 'Potencial moderado; partes automatizables, pero la participación humana sigue siendo necesaria.',
    fr: 'Potentiel modéré ; une partie est automatisable mais l’intervention humaine reste indispensable.',
    de: 'Mittleres Potenzial; Teilaufgaben automatisierbar, menschliche Mitwirkung bleibt jedoch nötig.'
  },
  '替代难度很高，需精细手工操作或特定物理环境': {
    en: 'Very difficult to automate; relies on fine manual dexterity or specific physical environments.',
    'zh-CN': '替代难度很高，需精细手工操作或特定物理环境',
    'zh-TW': '替代難度極高，需精細手工操作或特定實體環境',
    ja: '代替が極めて困難。繊細な手作業や固有の物理環境への対応が必要。',
    ko: '대체 난이도가 매우 높으며 정밀 수작업이나 특정 물리적 환경이 요구됨.',
    es: 'Muy difícil de automatizar; exige destreza manual fina o entornos físicos específicos.',
    fr: 'Très difficile à automatiser ; exige une dextérité manuelle fine ou un milieu physique spécifique.',
    de: 'Sehr schwer automatisierbar; erfordert feinmotorische Handarbeit oder spezifische Einsatzorte.'
  },
  '几乎不可能被替代，需大量体力劳动或复杂物理环境': {
    en: 'Virtually irreplaceable; requires intensive physical labor or unstructured real-world environments.',
    'zh-CN': '几乎不可能被替代，需大量体力劳动或复杂物理环境',
    'zh-TW': '幾乎不可能被替代，需大量體力勞動或複雜實體環境',
    ja: '代替はほぼ不可能。重度の身体作業や複雑な実世界環境での作業が必要。',
    ko: '거의 대체 불가능하며 강도 높은 육체노동이나 복잡한 물리 환경이 필수적임.',
    es: 'Prácticamente irremplazable; requiere intenso trabajo físico o entornos físicos complejos.',
    fr: 'Quasi irremplaçable ; implique un travail physique intense ou un environnement complexe.',
    de: 'Nahezu unersetzlich; erfordert intensive körperliche Arbeit oder komplexe physische Umgebungen.'
  }
};

export const ENTRY_EDUCATION_I18N = {
  "Bachelor's degree": {
    en: "Bachelor's degree",
    'zh-CN': '本科学位',
    'zh-TW': '學士學位',
    ja: '学士号（大卒）',
    ko: '학사 학위',
    es: 'Título universitario (Grado)',
    fr: 'Licence / Bachelor',
    de: 'Bachelorabschluss'
  },
  "Associate's degree": {
    en: "Associate's degree",
    'zh-CN': '大专 / 副学士学位',
    'zh-TW': '副學士 / 專科學歷',
    ja: '準学士号（短大・高専卒）',
    ko: '전문학사 학위',
    es: 'Título técnico superior (Associate)',
    fr: 'Diplôme bac+2 (DUT/BTS)',
    de: 'Fachschul- / Associate-Abschluss'
  },
  'High school diploma or equivalent': {
    en: 'High school diploma or equivalent',
    'zh-CN': '高中毕业或同等学历',
    'zh-TW': '高中畢業或同等學歷',
    ja: '高校卒業または同等資格',
    ko: '고등학교 졸업 또는 동등 학력',
    es: 'Bachillerato o equivalente',
    fr: 'Baccalauréat ou équivalent',
    de: 'Abitur / Schulabschluss oder gleichwertig'
  },
  "Master's degree": {
    en: "Master's degree",
    'zh-CN': '硕士学位',
    'zh-TW': '碩士學位',
    ja: '修士号（大学院卒）',
    ko: '석사 학위',
    es: 'Máster universitario',
    fr: 'Master',
    de: 'Masterabschluss'
  },
  'Doctoral or professional degree': {
    en: 'Doctoral or professional degree',
    'zh-CN': '博士或专业执业学位',
    'zh-TW': '博士或專業執業學位',
    ja: '博士号または専門職学位',
    ko: '박사 또는 전문 학위',
    es: 'Doctorado o título profesional',
    fr: 'Doctorat ou diplôme professionnel',
    de: 'Promotion oder Staatsexamen'
  },
  'Postsecondary nondegree award': {
    en: 'Postsecondary nondegree award',
    'zh-CN': '高中后职业技能证书',
    'zh-TW': '高中後職業技能證書',
    ja: '中等後非学位職業資格',
    ko: '고등 직업 자격 수료증',
    es: 'Certificado técnico postsecundario',
    fr: 'Certificat professionnel postsecondaire',
    de: 'Berufsausbildung / Zertifikat'
  },
  'No formal educational credential': {
    en: 'No formal educational credential',
    'zh-CN': '无正式学历门槛',
    'zh-TW': '無正式學歷門檻',
    ja: '公的学歴要件なし',
    ko: '공식 학력 요건 없음',
    es: 'Sin titulación formal requerida',
    fr: 'Aucun diplôme formel requis',
    de: 'Kein formaler Abschluss erforderlich'
  },
  'Some college, no degree': {
    en: 'Some college, no degree',
    'zh-CN': '部分大学课程（无学位）',
    'zh-TW': '部分大學課程（無學位）',
    ja: '大学中退・一部単位取得',
    ko: '대학 일부 이수 (학위 없음)',
    es: 'Estudios universitarios incompletos',
    fr: 'Études supérieures sans diplôme',
    de: 'Teilstudium ohne Abschluss'
  },
  'See How to Become One': {
    en: 'Varies by specialty (see BLS path)',
    'zh-CN': '视细分方向而定（见 BLS 指南）',
    'zh-TW': '視細分方向而定（見 BLS 指南）',
    ja: '専門分野により異なる（BLS案内参照）',
    ko: '세부 분야별 상이 (BLS 안내 참조)',
    es: 'Varía según especialidad (ver guía BLS)',
    fr: 'Variable selon la spécialité (voir BLS)',
    de: 'Je nach Fachrichtung (siehe BLS)'
  }
};

export const CITATION_SOURCES_I18N = {
  'karpathy-jobs': {
    en: 'karpathy/jobs (US BLS OOH)',
    'zh-CN': 'karpathy/jobs（美国劳工部 BLS OOH）',
    'zh-TW': 'karpathy/jobs（美國勞工部 BLS OOH）',
    ja: 'karpathy/jobs（米国労働統計局 BLS OOH）',
    ko: 'karpathy/jobs (미국 노동통계국 BLS OOH)',
    es: 'karpathy/jobs (BLS OOH EE.UU.)',
    fr: 'karpathy/jobs (BLS OOH États-Unis)',
    de: 'karpathy/jobs (US BLS OOH)'
  },
  'microsoft-working-with-ai': {
    en: 'microsoft/working-with-ai (NeurIPS)',
    'zh-CN': 'microsoft/working-with-ai（微软研究院 NeurIPS）',
    'zh-TW': 'microsoft/working-with-ai（微軟研究院 NeurIPS）',
    ja: 'microsoft/working-with-ai（Microsoft Research NeurIPS）',
    ko: 'microsoft/working-with-ai (Microsoft Research NeurIPS)',
    es: 'microsoft/working-with-ai (Microsoft Research NeurIPS)',
    fr: 'microsoft/working-with-ai (Microsoft Research NeurIPS)',
    de: 'microsoft/working-with-ai (Microsoft Research NeurIPS)'
  },
  'openai-gpts-are-gpts': {
    en: 'openai/GPTs-are-GPTs (OpenAI & UPenn)',
    'zh-CN': 'openai/GPTs-are-GPTs（OpenAI 与宾夕法尼亚大学）',
    'zh-TW': 'openai/GPTs-are-GPTs（OpenAI 與賓夕法尼亞大學）',
    ja: 'openai/GPTs-are-GPTs（OpenAI・ペンシルベニア大学）',
    ko: 'openai/GPTs-are-GPTs (OpenAI·펜실베이니아대)',
    es: 'openai/GPTs-are-GPTs (OpenAI y UPenn)',
    fr: 'openai/GPTs-are-GPTs (OpenAI et UPenn)',
    de: 'openai/GPTs-are-GPTs (OpenAI & UPenn)'
  },
  'optima-china-jobs': {
    en: 'Optima-Chat/china-jobs (China GB-2022 Catalog)',
    'zh-CN': 'Optima-Chat/china-jobs（国家职业分类大典 2022）',
    'zh-TW': 'Optima-Chat/china-jobs（中國國家職業分類大典 2022）',
    ja: 'Optima-Chat/china-jobs（中国国家職業分類大典 2022）',
    ko: 'Optima-Chat/china-jobs (중국 국가직업분류대전 2022)',
    es: 'Optima-Chat/china-jobs (Catálogo China GB-2022)',
    fr: 'Optima-Chat/china-jobs (Catalogue Chine GB-2022)',
    de: 'Optima-Chat/china-jobs (China GB-2022 Katalog)'
  }
};

export const CITATION_METRICS_I18N = {
  'AI Exposure Score': {
    en: 'AI Exposure Score',
    'zh-CN': 'AI 任务暴露度评分',
    'zh-TW': 'AI 任務暴露度評分',
    ja: 'AI露出度スコア',
    ko: 'AI 노출도 점수',
    es: 'Puntaje de exposición a la IA',
    fr: 'Score d’exposition à l’IA',
    de: 'KI-Expositions-Score'
  },
  'Empirical AI Applicability (Bing Copilot)': {
    en: 'Empirical AI Applicability (Bing Copilot)',
    'zh-CN': '真实 AI 适用度指数（Bing Copilot）',
    'zh-TW': '真實 AI 適用度指數（Bing Copilot）',
    ja: '実証AI適用度指数（Bing Copilot）',
    ko: '실증 AI 적용도 지수 (Bing Copilot)',
    es: 'Aplicabilidad empírica de IA (Bing Copilot)',
    fr: 'Applicabilité empirique de l’IA (Bing Copilot)',
    de: 'Empirische KI-Anwendbarkeit (Bing Copilot)'
  },
  'Human Annotator Exposure (β = E1 + 0.5·E2)': {
    en: 'Human Annotator Exposure (β = E1 + 0.5·E2)',
    'zh-CN': '人类专家标注暴露度（β = E1 + 0.5·E2）',
    'zh-TW': '人類專家標註暴露度（β = E1 + 0.5·E2）',
    ja: '専門家アノテーション露出度（β = E1 + 0.5·E2）',
    ko: '인간 전문가 주석 노출도 (β = E1 + 0.5·E2)',
    es: 'Exposición anotada por expertos (β = E1 + 0.5·E2)',
    fr: 'Exposition annotée par experts (β = E1 + 0.5·E2)',
    de: 'Expertenbewertete Exposition (β = E1 + 0.5·E2)'
  },
  'GPT-4 Exposure (β)': {
    en: 'GPT-4 Exposure (β)',
    'zh-CN': 'GPT-4 评估任务暴露度（β）',
    'zh-TW': 'GPT-4 評估任務暴露度（β）',
    ja: 'GPT-4評価タスク露出度（β）',
    ko: 'GPT-4 평가 업무 노출도 (β)',
    es: 'Exposición estimada por GPT-4 (β)',
    fr: 'Exposition estimée par GPT-4 (β)',
    de: 'GPT-4-Exposition (β)'
  },
  'AI 替代可能性评分': {
    en: 'AI Replaceability Score',
    'zh-CN': 'AI 替代可能性评分',
    'zh-TW': 'AI 替代可能性評分',
    ja: 'AI代替可能性スコア',
    ko: 'AI 대체 가능성 점수',
    es: 'Puntaje de reemplazabilidad por IA',
    fr: 'Score de remplaçabilité par l’IA',
    de: 'KI-Ersetzbarkeits-Score'
  }
};

export const CITATION_RAW_SCALES_I18N = {
  '0–10': {
    en: '0–10',
    'zh-CN': '0–10 分制',
    'zh-TW': '0–10 分制',
    ja: '0–10点尺度',
    ko: '0–10 척도',
    es: 'escala 0–10',
    fr: 'échelle 0–10',
    de: 'Skala 0–10'
  },
  '0.00–0.50 observed empirical index': {
    en: '0.00–0.50 observed empirical index',
    'zh-CN': '0.00–0.50 观测实证指数',
    'zh-TW': '0.00–0.50 觀測實證指數',
    ja: '0.00–0.50 実測適用指数',
    ko: '0.00–0.50 실측 적용 지수',
    es: 'índice empírico observado 0.00–0.50',
    fr: 'indice empirique observé 0.00–0.50',
    de: 'beobachteter empirischer Index 0.00–0.50'
  },
  '0.00–1.00 task share': {
    en: '0.00–1.00 task share',
    'zh-CN': '0.00–1.00 任务占比',
    'zh-TW': '0.00–1.00 任務佔比',
    ja: '0.00–1.00 タスク比率',
    ko: '0.00–1.00 업무 비중',
    es: 'proporción de tareas 0.00–1.00',
    fr: 'part des tâches 0.00–1.00',
    de: 'Aufgabenanteil 0.00–1.00'
  }
};

export const CITATION_NORM_NOTES_I18N = {
  'Direct 0–10 scale from BLS OOH task rubric': {
    en: 'Direct 0–10 scale from BLS OOH task rubric',
    'zh-CN': '直接采用 BLS OOH 任务量表 0–10 原始分',
    'zh-TW': '直接採用 BLS OOH 任務量表 0–10 原始分',
    ja: 'BLS OOHタスク評価基準の0–10スコアをそのまま採用',
    ko: 'BLS OOH 직무 기준의 0–10 원점수를 직접 사용',
    es: 'Escala directa 0–10 según rúbrica de tareas BLS OOH',
    fr: 'Échelle directe 0–10 issue de la grille de tâches BLS OOH',
    de: 'Direkte 0–10-Skala aus dem BLS-OOH-Aufgabenraster'
  },
  'Normalized via min(10, raw / 0.50 × 10); max observed is 0.4922': {
    en: 'Normalized via min(10, raw / 0.50 × 10); max observed is 0.4922',
    'zh-CN': '按 min(10, 原始值 / 0.50 × 10) 线性折算；数据集观测最高值为 0.4922',
    'zh-TW': '依 min(10, 原始值 / 0.50 × 10) 線性換算；資料集觀測最高值為 0.4922',
    ja: 'min(10, 原数値 / 0.50 × 10) で線形正規化（実測最大値 0.4922）',
    ko: 'min(10, 원점수 / 0.50 × 10)으로 선형 환산 (최대 실측치 0.4922)',
    es: 'Normalizado con min(10, valor / 0.50 × 10); máximo observado 0.4922',
    fr: 'Normalisé via min(10, brut / 0,50 × 10) ; maximum observé 0,4922',
    de: 'Normiert via min(10, Rohwert / 0,50 × 10); beobachtetes Maximum 0,4922'
  },
  'Direct linear scaling raw β × 10 to 0–10 scale': {
    en: 'Direct linear scaling raw β × 10 to 0–10 scale',
    'zh-CN': '按原始比例 β × 10 线性映射至 0–10 统一对比轴',
    'zh-TW': '依原始比例 β × 10 線性對應至 0–10 統一比較軸',
    ja: '元のβ値に10を掛けて0–10比較軸へ線形換算',
    ko: '원시 β 값에 10을 곱해 0–10 비교 축으로 선형 환산',
    es: 'Escalado lineal directo β × 10 al eje 0–10',
    fr: 'Mise à l’échelle linéaire directe β × 10 sur l’axe 0–10',
    de: 'Direkte lineare Skalierung β × 10 auf die 0–10-Achse'
  },
  'Direct 0–10 rubric score mapped to GB 2022 occupational catalog': {
    en: 'Direct 0–10 rubric score mapped to China GB-2022 occupational catalog',
    'zh-CN': '直接采用对应《国家职业分类大典 2022》的 0–10 替代量表评分',
    'zh-TW': '直接採用對應《國家職業分類大典 2022》的 0–10 替代量表評分',
    ja: '中国国家職業分類大典2022対応の0–10評価スコアをそのまま採用',
    ko: '중국 국가직업분류대전 2022 대응 0–10 기준 점수를 직접 사용',
    es: 'Puntaje directo 0–10 mapeado al catálogo ocupacional GB-2022 de China',
    fr: 'Score direct 0–10 appliqué au catalogue professionnel chinois GB-2022',
    de: 'Direkter 0–10-Wert gemäß chinesischem GB-2022-Berufskatalog'
  }
};

export const TEMPLATES_I18N = {
  en: {
    cnSummaryJoin: '{major} · {middle}. {rubric}',
    cnSummaryNoRubric: '{major} · {middle}',
    cnSubCategoryJoin: ' / ',
    cnGroupEstimate: 'CN 2020 Census middle group: {group}',
    msExcerpt: 'Empirical real-world usage applicability across 200k anonymized Copilot tasks: {pct}% index.',
    oaExcerpt: 'Human β={human}, GPT-4 β={gpt} across O*NET tasks.',
    changelogSyncTitle: 'Upstream open-dataset sync & cross-source reconciliation ({total} occupations)',
    changelogSyncSummary: 'Fetched and SHA-256 verified {sources}: {verified} cited occupations ({multiSource} multi-source reconciled) plus {unverified} explicitly unscored emerging roles open for community submissions.'
  },
  'zh-CN': {
    cnSummaryJoin: '{major} · {middle}。{rubric}',
    cnSummaryNoRubric: '{major} · {middle}',
    cnSubCategoryJoin: ' / ',
    cnGroupEstimate: '七普中类估算：{group}',
    msExcerpt: '基于 20 万条匿名 Bing Copilot 真实对话任务测算的实际适用度指数：{pct}%。',
    oaExcerpt: 'O*NET 任务暴露度评估：人类专家 β={human}，GPT-4 β={gpt}。',
    changelogSyncTitle: '全量上游开源数据集同步与多源交叉核验（{total} 个职业）',
    changelogSyncSummary: '已从 {sources} 拉取并校验 SHA-256 指纹：收录 {verified} 个有出处职业（其中 {multiSource} 个具备多数据源交叉区间），并显式保留 {unverified} 个新兴待核验岗位供社区提交证据。'
  },
  'zh-TW': {
    cnSummaryJoin: '{major} · {middle}。{rubric}',
    cnSummaryNoRubric: '{major} · {middle}',
    cnSubCategoryJoin: ' / ',
    cnGroupEstimate: '七普中類估算：{group}',
    msExcerpt: '基於 20 萬筆匿名 Bing Copilot 真實對話任務測算的實際適用度指數：{pct}%。',
    oaExcerpt: 'O*NET 任務暴露度評估：人類專家 β={human}，GPT-4 β={gpt}。',
    changelogSyncTitle: '全量上游開源資料集同步與多源交叉核驗（{total} 個職業）',
    changelogSyncSummary: '已從 {sources} 拉取並校驗 SHA-256 指紋：收錄 {verified} 個有出處職業（其中 {multiSource} 個具備多資料源交叉區間），並顯式保留 {unverified} 個新興待核驗職位供社群提交證據。'
  },
  ja: {
    cnSummaryJoin: '{major}・{middle}。{rubric}',
    cnSummaryNoRubric: '{major}・{middle}',
    cnSubCategoryJoin: ' / ',
    cnGroupEstimate: '中国2020年国勢調査・中分類推計：{group}',
    msExcerpt: '20万件の匿名Bing Copilot実利用タスクに基づく実証適用度指数：{pct}%。',
    oaExcerpt: 'O*NETタスク露出度評価：人間専門家 β={human}、GPT-4 β={gpt}。',
    changelogSyncTitle: '全一次オープンデータセット同期および複数出典突合（{total}職種）',
    changelogSyncSummary: '{sources} のデータを取得しSHA-256検証を完了：出典付き{verified}職種（うち{multiSource}職種は複数出典で突合済み）に加え、未評価の新興{unverified}職種をコミュニティ提出枠として明示収録。'
  },
  ko: {
    cnSummaryJoin: '{major} · {middle}. {rubric}',
    cnSummaryNoRubric: '{major} · {middle}',
    cnSubCategoryJoin: ' / ',
    cnGroupEstimate: '중국 2020 인구조사 중분류 추정: {group}',
    msExcerpt: '20만 건의 익명 Bing Copilot 실제 작업 기반 실증 적용도 지수: {pct}%.',
    oaExcerpt: 'O*NET 직무 노출도 평가: 인간 전문가 β={human}, GPT-4 β={gpt}.',
    changelogSyncTitle: '전체 원천 오픈 데이터셋 동기화 및 다중 출처 교차 검증 ({total}개 직업)',
    changelogSyncSummary: '{sources}에서 데이터를 수집해 SHA-256 무결성을 검증했습니다: 출처 확인 {verified}개 직업(다중 출처 교차 구간 {multiSource}개 포함)과 커뮤니티 근거 제출용 미검증 신흥 직종 {unverified}개를 투명하게 수록했습니다.'
  },
  es: {
    cnSummaryJoin: '{major} · {middle}. {rubric}',
    cnSummaryNoRubric: '{major} · {middle}',
    cnSubCategoryJoin: ' / ',
    cnGroupEstimate: 'Grupo medio del Censo de China 2020: {group}',
    msExcerpt: 'Índice empírico de aplicabilidad real en 200.000 tareas anónimas de Copilot: {pct}%.',
    oaExcerpt: 'Exposición en tareas O*NET: expertos humanos β={human}, GPT-4 β={gpt}.',
    changelogSyncTitle: 'Sincronización de conjuntos abiertos y conciliación multifuente ({total} ocupaciones)',
    changelogSyncSummary: 'Descargado y verificado por SHA-256 desde {sources}: {verified} ocupaciones citadas ({multiSource} conciliadas con varias fuentes) más {unverified} roles emergentes sin puntaje abiertos a evidencia comunitaria.'
  },
  fr: {
    cnSummaryJoin: '{major} · {middle}. {rubric}',
    cnSummaryNoRubric: '{major} · {middle}',
    cnSubCategoryJoin: ' / ',
    cnGroupEstimate: 'Groupe moyen du recensement Chine 2020 : {group}',
    msExcerpt: 'Indice empirique d’applicabilité réelle sur 200 000 tâches Copilot anonymisées : {pct} %.',
    oaExcerpt: 'Exposition sur les tâches O*NET : experts humains β={human}, GPT-4 β={gpt}.',
    changelogSyncTitle: 'Synchronisation des jeux ouverts et recoupement multi-sources ({total} métiers)',
    changelogSyncSummary: 'Récupéré et vérifié par SHA-256 depuis {sources} : {verified} métiers sourcés ({multiSource} recoupés par plusieurs sources) plus {unverified} métiers émergents volontairement non notés ouverts aux preuves.'
  },
  de: {
    cnSummaryJoin: '{major} · {middle}. {rubric}',
    cnSummaryNoRubric: '{major} · {middle}',
    cnSubCategoryJoin: ' / ',
    cnGroupEstimate: 'Mittelgruppe China-Zensus 2020: {group}',
    msExcerpt: 'Empirischer Anwendungsindex über 200.000 anonymisierte Copilot-Aufgaben: {pct} %.',
    oaExcerpt: 'O*NET-Aufgabenexposition: menschliche Experten β={human}, GPT-4 β={gpt}.',
    changelogSyncTitle: 'Synchronisation offener Datensätze & Quellenabgleich ({total} Berufe)',
    changelogSyncSummary: 'Abgerufen und per SHA-256 geprüft aus {sources}: {verified} belegte Berufe ({multiSource} mehrfach quergeprüft) sowie {unverified} bewusst unbewertete neue Berufsbilder offen für Community-Nachweise.'
  }
};

export const SOURCES_I18N = {
  'optima-china-jobs': {
    en: {
      organization: 'Optima-Chat (China 2022 National Occupational Classification & 7th Census Table 4-6)',
      methodology: 'Covers all 1,639 roles in China’s 2022 National Occupational Classification on a 0–10 rubric paired with 2020 7th National Census middle-category employment estimates.',
      scaleDescription: 'Native 0–10 scale (0–1 near-irreplaceable, 8–10 highly automatable)',
      license: 'Open Source (GitHub)'
    },
    'zh-CN': {
      organization: 'Optima-Chat（基于人社部《国家职业分类大典 2022》与国家统计局七普表 4-6）',
      methodology: '覆盖中国 2022 版《国家职业分类大典》全部 1,639 个职业，按中类基线与逐职业覆写给出 0–10 替代可能性评分，并结合第七次全国人口普查表 4-6 估算中类就业规模。',
      scaleDescription: '原始分 0–10（0–1 几乎不可替代，8–10 高度可替代）',
      license: '开源协议 (GitHub)'
    },
    'zh-TW': {
      organization: 'Optima-Chat（基於中國《國家職業分類大典 2022》與七普表 4-6）',
      methodology: '涵蓋中國 2022 版《國家職業分類大典》全部 1,639 個職業，依中類基準與逐職業覆寫給出 0–10 替代可能性評分，並結合第七次全國人口普查表 4-6 估算中類就業規模。',
      scaleDescription: '原始分 0–10（0–1 幾乎不可替代，8–10 高度可替代）',
      license: '開源授權 (GitHub)'
    },
    ja: {
      organization: 'Optima-Chat（中国国家職業分類大典2022・第7回人口調査表4-6準拠）',
      methodology: '中国2022年版職業分類大典の全1,639職種を0–10基準で評価し、第7回全国人口調査表4-6に基づく中分類就業者推計を統合。',
      scaleDescription: '原スコア 0–10（0–1 代替極めて困難、8–10 高度代替可能）',
      license: 'オープンソース (GitHub)'
    },
    ko: {
      organization: 'Optima-Chat (중국 국가직업분류대전 2022 및 제7차 인구조사 표 4-6 기반)',
      methodology: '중국 2022년 직업분류대전 전체 1,639개 직종을 0–10 척도로 평가하고 제7차 전국인구조사 표 4-6 중분류 고용 규모 추정치를 결합했습니다.',
      scaleDescription: '원점수 0–10 (0–1 거의 대체 불가, 8–10 고도 자동화 가능)',
      license: '오픈소스 (GitHub)'
    },
    es: {
      organization: 'Optima-Chat (Catálogo Ocupacional de China 2022 y 7.º Censo Nacional Tabla 4-6)',
      methodology: 'Cubre los 1.639 roles de la Clasificación Ocupacional de China 2022 en una escala 0–10 junto con estimaciones de empleo del 7.º Censo Nacional 2020.',
      scaleDescription: 'Escala nativa 0–10 (0–1 casi irremplazable, 8–10 altamente automatizable)',
      license: 'Código abierto (GitHub)'
    },
    fr: {
      organization: 'Optima-Chat (Nomenclature professionnelle chinoise 2022 et 7e recensement)',
      methodology: 'Couvre les 1 639 métiers de la nomenclature chinoise 2022 sur une échelle 0–10 avec les estimations d’effectifs du 7e recensement national 2020.',
      scaleDescription: 'Échelle native 0–10 (0–1 quasi irremplaçable, 8–10 fortement automatisable)',
      license: 'Open Source (GitHub)'
    },
    de: {
      organization: 'Optima-Chat (Chinesischer Berufskatalog 2022 & 7. Volkszählung Tabelle 4-6)',
      methodology: 'Erfasst alle 1.639 Berufe des chinesischen Berufskatalogs 2022 auf einer 0–10-Skala samt Beschäftigungsschätzungen des 7. Zensus 2020.',
      scaleDescription: 'Originalskala 0–10 (0–1 kaum ersetzbar, 8–10 stark automatisierbar)',
      license: 'Open Source (GitHub)'
    }
  },
  'karpathy-jobs': {
    en: {
      organization: 'Andrej Karpathy · US Bureau of Labor Statistics (BLS OOH)',
      methodology: 'Scores 342 US BLS Occupational Outlook Handbook roles (0–10) with explicit rationales alongside official 2024 employment, 2034 projections, and median pay.',
      scaleDescription: 'Native 0–10 exposure score with per-role rationale and BLS OOH URL',
      license: 'MIT'
    },
    'zh-CN': {
      organization: 'Andrej Karpathy · 美国劳工统计局 (BLS OOH)',
      methodology: '基于美国劳工统计局《职业展望手册》（BLS OOH）342 个职业官方描述、2024 就业人数、2034 预测与薪资中位数，按数字任务暴露度给出 0–10 评分及逐条理由。',
      scaleDescription: '原始分 0–10（附逐岗位文字理由与 BLS 官方链接）',
      license: 'MIT'
    },
    'zh-TW': {
      organization: 'Andrej Karpathy · 美國勞工統計局 (BLS OOH)',
      methodology: '基於美國勞工統計局《職業展望手冊》（BLS OOH）342 個職業官方描述、2024 就業人數、2034 預測與薪資中位數，依數位任務暴露度給出 0–10 評分與逐條理由。',
      scaleDescription: '原始分 0–10（附逐職位文字理由與 BLS 官方連結）',
      license: 'MIT'
    },
    ja: {
      organization: 'Andrej Karpathy · 米国労働統計局 (BLS OOH)',
      methodology: '米国労働統計局『職業展望ハンドブック』（BLS OOH）342職種の公式記述・2024年就業者数・2034年予測・年収中央値に基づき、0–10露出度と根拠文を付与。',
      scaleDescription: '原スコア 0–10（職種別の評価根拠文とBLS公式URL付き）',
      license: 'MIT'
    },
    ko: {
      organization: 'Andrej Karpathy · 미국 노동통계국 (BLS OOH)',
      methodology: '미국 노동통계국 직업전망편람(BLS OOH) 342개 직종의 공식 설명, 2024년 고용, 2034년 전망 및 중위 연봉과 함께 0–10 노출 점수와 상세 근거를 제공합니다.',
      scaleDescription: '원점수 0–10 (직종별 상세 평가 근거 및 BLS 공식 URL 포함)',
      license: 'MIT'
    },
    es: {
      organization: 'Andrej Karpathy · Oficina de Estadísticas Laborales de EE.UU. (BLS OOH)',
      methodology: 'Evalúa 342 ocupaciones del manual BLS OOH (0–10) con justificación detallada junto con empleo oficial 2024, proyección 2034 y salario mediano.',
      scaleDescription: 'Puntaje nativo 0–10 con justificación por rol y enlace oficial BLS OOH',
      license: 'MIT'
    },
    fr: {
      organization: 'Andrej Karpathy · Bureau of Labor Statistics des États-Unis (BLS OOH)',
      methodology: 'Note 342 métiers du manuel BLS OOH (0–10) avec justifications détaillées, effectifs officiels 2024, projections 2034 et salaire médian.',
      scaleDescription: 'Score natif 0–10 avec justification par métier et lien officiel BLS OOH',
      license: 'MIT'
    },
    de: {
      organization: 'Andrej Karpathy · US Bureau of Labor Statistics (BLS OOH)',
      methodology: 'Bewertet 342 US-BLS-OOH-Berufe (0–10) mit ausführlicher Begründung sowie amtlichen Beschäftigungszahlen 2024, Prognosen 2034 und Mediangehalt.',
      scaleDescription: 'Originalskala 0–10 mit Einzelbegründung und offizieller BLS-OOH-URL',
      license: 'MIT'
    }
  },
  'microsoft-working-with-ai': {
    en: {
      organization: 'Microsoft Research (NeurIPS Paper)',
      methodology: 'Maps 200,000 real anonymized Bing Copilot conversations onto 785 O*NET occupations to measure empirical non-physical AI applicability.',
      scaleDescription: 'Raw empirical score 0.00–0.4922; normalized linearly via raw / 0.50 × 10 while retaining raw value',
      license: 'MIT / Research Open Data'
    },
    'zh-CN': {
      organization: '微软研究院 (NeurIPS 论文)',
      methodology: '基于 20 万条真实匿名 Bing Copilot 对话映射到 785 个 O*NET 职业任务，测算真实使用中的 AI 适用度（排除物理操作任务）。',
      scaleDescription: '原始适用度 0.00–0.4922；跨源对比按 raw / 0.50 × 10 透明换算并保留原始值',
      license: 'MIT / 开源研究数据'
    },
    'zh-TW': {
      organization: '微軟研究院 (NeurIPS 論文)',
      methodology: '基於 20 萬筆真實匿名 Bing Copilot 對話對應至 785 個 O*NET 職業任務，測算真實使用中的 AI 適用度（排除實體操作任務）。',
      scaleDescription: '原始適用度 0.00–0.4922；跨源比較依 raw / 0.50 × 10 透明換算並保留原始值',
      license: 'MIT / 開源研究資料'
    },
    ja: {
      organization: 'Microsoft Research（NeurIPS 論文）',
      methodology: '20万件の匿名Bing Copilot実対話を785のO*NET職種タスクへマッピングし、非物理タスクにおける実証的なAI適用度を計測。',
      scaleDescription: '原数値 0.00–0.4922；原数値を保持しつつ raw / 0.50 × 10 で0–10軸へ線形正規化',
      license: 'MIT / オープン研究データ'
    },
    ko: {
      organization: 'Microsoft Research (NeurIPS 논문)',
      methodology: '20만 건의 실제 익명 Bing Copilot 대화를 785개 O*NET 직무 과제에 매핑하여 비물리적 업무의 실증 AI 적용도를 측정했습니다.',
      scaleDescription: '원점수 0.00–0.4922; 원값을 유지하면서 raw / 0.50 × 10으로 선형 환산',
      license: 'MIT / 오픈 연구 데이터'
    },
    es: {
      organization: 'Microsoft Research (Artículo NeurIPS)',
      methodology: 'Mapea 200.000 conversaciones reales anónimas de Bing Copilot sobre 785 ocupaciones O*NET para medir la aplicabilidad empírica de la IA.',
      scaleDescription: 'Índice empírico bruto 0.00–0.4922; normalizado linealmente vía valor / 0.50 × 10 conservando el bruto',
      license: 'MIT / Datos abiertos de investigación'
    },
    fr: {
      organization: 'Microsoft Research (Article NeurIPS)',
      methodology: 'Associe 200 000 conversations réelles anonymisées de Bing Copilot à 785 métiers O*NET pour mesurer l’applicabilité empirique de l’IA.',
      scaleDescription: 'Score empirique brut 0,00–0,4922 ; normalisé linéairement via brut / 0,50 × 10 en gardant la valeur brute',
      license: 'MIT / Données de recherche ouvertes'
    },
    de: {
      organization: 'Microsoft Research (NeurIPS-Studie)',
      methodology: 'Ordnet 200.000 anonymisierte Bing-Copilot-Gespräche 785 O*NET-Berufen zu, um die empirische KI-Anwendbarkeit bei nicht-physischen Aufgaben zu messen.',
      scaleDescription: 'Rohwert 0,00–0,4922; linear normiert via Rohwert / 0,50 × 10 unter Beibehaltung des Rohwerts',
      license: 'MIT / Offene Forschungsdaten'
    }
  },
  'openai-gpts-are-gpts': {
    en: {
      organization: 'OpenAI · University of Pennsylvania',
      methodology: 'Human annotators and GPT-4 score O*NET tasks for direct LLM acceleration (E1) and LLM-powered tooling (E2), yielding occupation exposure β = E1 + 0.5·E2.',
      scaleDescription: 'Raw task share 0.00–1.00 (β index); scaled linearly by β × 10 onto 0–10 comparison axis',
      license: 'Open Research Data (GitHub)'
    },
    'zh-CN': {
      organization: 'OpenAI · 宾夕法尼亚大学',
      methodology: '由人类专家与 GPT-4 分别按 O*NET 任务标注 LLM 直接加速（E1）与结合外部软件加速（E2）比例，形成 β = E1 + 0.5·E2 职业暴露度。',
      scaleDescription: '原始比例 0.00–1.00（β 指数）；按 β × 10 线性映射至 0–10 对比轴',
      license: '开源研究数据 (GitHub)'
    },
    'zh-TW': {
      organization: 'OpenAI · 賓夕法尼亞大學',
      methodology: '由人類專家與 GPT-4 分別依 O*NET 任務標註 LLM 直接加速（E1）與結合外部軟體加速（E2）比例，形成 β = E1 + 0.5·E2 職業暴露度。',
      scaleDescription: '原始比例 0.00–1.00（β 指數）；依 β × 10 線性對應至 0–10 比較軸',
      license: '開源研究資料 (GitHub)'
    },
    ja: {
      organization: 'OpenAI・ペンシルベニア大学',
      methodology: '人間専門家とGPT-4がO*NETタスクごとにLLM直接高速化（E1）と連携ツール高速化（E2）を評価し、職種露出度 β = E1 + 0.5·E2 を算出。',
      scaleDescription: 'タスク比率 0.00–1.00（β指数）；β × 10 で0–10比較軸へ線形換算',
      license: 'オープン研究データ (GitHub)'
    },
    ko: {
      organization: 'OpenAI · 펜실베이니아대학교',
      methodology: '인간 전문가와 GPT-4가 O*NET 과업별로 LLM 직접 가속(E1) 및 외부 도구 결합 가속(E2) 비중을 평가하여 직종 노출도 β = E1 + 0.5·E2를 산출했습니다.',
      scaleDescription: '원시 과업 비중 0.00–1.00 (β 지수); β × 10으로 0–10 비교 축에 선형 환산',
      license: '오픈 연구 데이터 (GitHub)'
    },
    es: {
      organization: 'OpenAI · Universidad de Pensilvania',
      methodology: 'Anotadores humanos y GPT-4 evalúan tareas O*NET según aceleración directa por LLM (E1) y con herramientas (E2), generando la exposición β = E1 + 0.5·E2.',
      scaleDescription: 'Proporción de tareas 0.00–1.00 (índice β); escalado linealmente β × 10 al eje 0–10',
      license: 'Datos abiertos de investigación (GitHub)'
    },
    fr: {
      organization: 'OpenAI · Université de Pennsylvanie',
      methodology: 'Des experts humains et GPT-4 évaluent chaque tâche O*NET selon l’accélération directe par LLM (E1) et outillée (E2), produisant l’indice β = E1 + 0,5·E2.',
      scaleDescription: 'Part des tâches 0,00–1,00 (indice β) ; mis à l’échelle linéairement β × 10 sur l’axe 0–10',
      license: 'Données de recherche ouvertes (GitHub)'
    },
    de: {
      organization: 'OpenAI · University of Pennsylvania',
      methodology: 'Menschliche Gutachter und GPT-4 bewerten O*NET-Aufgaben nach direkter LLM-Beschleunigung (E1) und Tool-gestützter Beschleunigung (E2) zum Index β = E1 + 0,5·E2.',
      scaleDescription: 'Aufgabenanteil 0,00–1,00 (β-Index); linear per β × 10 auf die 0–10-Skala abgebildet',
      license: 'Offene Forschungsdaten (GitHub)'
    }
  }
};
