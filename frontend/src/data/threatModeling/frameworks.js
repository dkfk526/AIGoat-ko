/**
 * Framework catalogue for the threat-modeling workbench.
 *
 * Titles, versions and URLs were checked against the official sources while
 * writing this file. Notes marked "AIGoat example" are teaching commentary,
 * not part of the upstream framework.
 *
 * The category is deliberate. Do not collapse them:
 *   methodology   - a repeatable way to find threats in a system you describe.
 *   ai-framework  - an AI security framework and risk-to-control resource.
 *   attack-kb     - a knowledge base of observed attacker behaviour.
 *   taxonomy      - a vulnerability or risk taxonomy with guidance.
 *   risk-mgmt     - an organisation-level risk management framework.
 */

import { tr } from '../../i18n';

export const FRAMEWORK_CATEGORIES = {
  methodology: {
    label: tr('Threat modeling methodology'),
    description: tr('A repeatable process for finding threats in a system you have drawn.'),
  },
  'ai-framework': {
    label: tr('AI security framework and risk-to-control resource'),
    description: tr('Maps AI-specific risks to controls across the AI lifecycle. Not a step-by-step threat modeling method.'),
  },
  'attack-kb': {
    label: tr('Attack knowledge base'),
    description: tr('Observed adversary tactics and techniques against AI systems.'),
  },
  taxonomy: {
    label: tr('Vulnerability taxonomy and guidance'),
    description: tr('A ranked list of weakness classes with guidance. A vocabulary, not a method.'),
  },
  'risk-mgmt': {
    label: tr('Risk management framework'),
    description: tr('Organisation-level governance and risk management for AI.'),
  },
};

export const FRAMEWORKS = [
  {
    id: 'stride',
    name: 'STRIDE',
    category: 'methodology',
    publisher: 'Microsoft',
    version: tr('Established mnemonic (no version number)'),
    purpose: tr('Ask six questions of every element and data flow in a diagram: Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege.'),
    bestTime: tr('Design and review time, once you have a data-flow diagram.'),
    scope: tr('Components, data flows and trust boundaries of a system.'),
    threatsFound: tr('Per-element security threats, including those on AI-specific flows (prompt in, retrieved chunk in, tool result in, model output out).'),
    strengths: [tr('Easy to teach and to apply to a diagram'), tr('Forces a question on every arrow, not only the ones people worry about')],
    limits: [tr('Says nothing AI-specific by itself'), tr('Does not rank or prioritise threats')],
    aigoatExample: tr('Use the diagram above: for the arrow from the agent to the database, ask what Tampering and Elevation of privilege look like for issue_refund.'),
    url: 'https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats',
    urlLabel: 'Microsoft Threat Modeling Tool: STRIDE threats',
  },
  {
    id: 'pasta',
    name: 'PASTA',
    category: 'methodology',
    publisher: tr('Process for Attack Simulation and Threat Analysis (Wiley, 2015: Risk Centric Threat Modeling)'),
    version: tr('Seven stages'),
    purpose: tr('A risk-centric, seven-stage process: define objectives, define technical scope, application decomposition, threat analysis, vulnerability and weakness analysis, attack modeling, risk and impact analysis.'),
    bestTime: tr('When you need to tie technical threats to business impact and decide what to fix first.'),
    scope: tr('A whole application or product, from business objectives to residual risk.'),
    threatsFound: tr('Attack paths ranked by business impact. It is a process wrapper around other techniques.'),
    strengths: [tr('Starts from business objectives'), tr('Combines threats, weaknesses and impact in one flow')],
    limits: [tr('Heavier than STRIDE'), tr('Not AI-specific; AI knowledge has to come from other sources')],
    aigoatExample: tr('Stage 7 for a refund scenario: what does an unauthorised refund cost, and which control is cheapest to ship first?'),
    url: 'https://www.wiley.com/en-us/Risk+Centric+Threat+Modeling%3A+Process+for+Attack+Simulation+and+Threat+Analysis-p-9780470500965',
    urlLabel: 'Risk Centric Threat Modeling (Wiley)',
  },
  {
    id: 'linddun',
    name: 'LINDDUN',
    category: 'methodology',
    publisher: tr('LINDDUN privacy threat modeling project (linddun.org)'),
    version: tr('Seven threat types; LINDDUN GO and PRO variants'),
    purpose: tr('Privacy threat modeling over a data-flow diagram. Seven types: Linking, Identifying, Non-repudiation, Detecting, Data disclosure, Unawareness and unintervenability, Non-compliance.'),
    bestTime: tr('Whenever a flow carries personal data (prompts, orders, profiles, retrieved documents).'),
    scope: tr('Privacy threats on data flows, stores and processes.'),
    threatsFound: tr('Privacy threats such as linkage across stores, excessive disclosure, lack of user awareness or control.'),
    strengths: [tr('Systematic privacy coverage that STRIDE lacks'), tr('Lightweight GO variant for workshops')],
    limits: [tr('Privacy only'), tr('Not AI-specific; model memorisation and inference need AI sources')],
    aigoatExample: tr('The Level 0 chat prompt puts every customer\'s orders in context: ask which LINDDUN types that touches.'),
    url: 'https://linddun.org/threat-types/',
    urlLabel: tr('LINDDUN privacy threat types'),
  },
  {
    id: 'attack-trees',
    name: tr('Attack Trees'),
    category: 'methodology',
    publisher: 'Bruce Schneier (1999)',
    version: tr('Technique (no version number)'),
    purpose: tr('Put an attacker goal at the root and break it into AND/OR sub-goals down to concrete steps, then annotate leaves with cost, skill or likelihood.'),
    bestTime: tr('When one outcome matters most (for example an unauthorised refund) and you want to see every path to it.'),
    scope: tr('One attacker goal at a time.'),
    threatsFound: tr('Alternative paths to the same goal, and the cheapest path to cut.'),
    strengths: [tr('Shows which single control removes the most paths'), tr('Works well with the output of STRIDE or ATLAS')],
    limits: [tr('One goal per tree'), tr('Quality depends on the analyst imagining the branches')],
    aigoatExample: tr('Root: refund an order I do not own. Branches: steer the agent, poison its memory, poison a tool result, or abuse an admin tool.'),
    url: 'https://www.schneier.com/academic/archives/1999/12/attack_trees.html',
    urlLabel: 'Attack Trees (Schneier, 1999)',
  },
  {
    id: 'atlas',
    name: 'MITRE ATLAS',
    category: 'attack-kb',
    publisher: 'MITRE',
    version: tr('Content release v2026.09 (16 tactics, 120 techniques, 88 sub-techniques, 40 mitigations, 73 case studies)'),
    purpose: tr('A matrix of adversary tactics and techniques against AI-enabled systems, with mitigations and real case studies.'),
    bestTime: tr('After you know the architecture and want named, realistic attacker moves and detection ideas.'),
    scope: tr('Adversary behaviour against AI systems across the attack lifecycle.'),
    threatsFound: tr('Technique-level attack steps (for example AML.T0051.001 indirect prompt injection, AML.T0070 RAG poisoning, AML.T0053 AI agent tool invocation).'),
    strengths: [tr('Names techniques with stable IDs'), tr('Grounded in observed attacks and case studies')],
    limits: [tr('A catalogue of attacker behaviour, not a method for finding threats in your design'), tr('Does not tell you which control to build')],
    aigoatExample: tr('Use ATLAS IDs to label each step of an attack path found with STRIDE or an attack tree.'),
    url: 'https://atlas.mitre.org',
    urlLabel: 'MITRE ATLAS',
  },
  {
    id: 'owasp-llm',
    name: 'OWASP Top 10 for LLM Applications (2026)', // i18n-ignore
    category: 'taxonomy',
    publisher: 'OWASP GenAI Security Project',
    version: tr('2026 edition, published 2026-08-04 (supersedes 2025)'),
    purpose: tr('Ten ranked weakness classes for LLM applications: LLM01 Prompt Injection through LLM10 Improper Output Handling.'),
    bestTime: tr('To name and communicate a weakness class once you have found a threat.'),
    scope: tr('Weakness classes in LLM-based applications.'),
    threatsFound: tr('Named weakness classes. It does not find threats in your design on its own.'),
    strengths: [tr('Widely recognised vocabulary'), tr('Includes an application architecture and threat modeling appendix')],
    limits: [tr('A top-ten list, not a method or a complete control set'), tr('Edition numbering differs between 2025 and 2026')],
    aigoatExample: tr('AIGoat labs carry an OWASP LLM 2026 primary risk, for example llm06-1 maps to LLM06 Unbounded Consumption.'),
    url: 'https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/',
    urlLabel: 'OWASP Top 10 for LLM Applications 2026',
  },
  {
    id: 'owasp-agentic',
    name: 'OWASP Top 10 for Agentic Applications (2026)', // i18n-ignore
    category: 'taxonomy',
    publisher: 'OWASP GenAI Security Project',
    version: tr('2026, published 2025-12-09 (ASI01 to ASI10)'),
    purpose: tr('Ten ranked risk classes for autonomous, tool-using AI agents, such as ASI01 Agent Goal Hijack, ASI02 Tool Misuse and Exploitation and ASI03 Identity and Privilege Abuse.'),
    bestTime: tr('When the system plans, calls tools or acts across systems.'),
    scope: tr('Agentic applications: goals, tools, identity, memory, inter-agent communication.'),
    threatsFound: tr('Named agent-specific risk classes.'),
    strengths: [tr('Covers agent concerns the LLM list only touches'), tr('Pairs well with an agent-flow diagram')],
    limits: [tr('A taxonomy, not a method'), tr('Newer; terminology is still settling')],
    aigoatExample: tr('asi03-1 (export another customer) maps to ASI03 Identity and Privilege Abuse.'),
    url: 'https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/',
    urlLabel: 'OWASP Top 10 for Agentic Applications 2026',
  },
  {
    id: 'nist-ai-rmf',
    name: 'NIST AI RMF', // i18n-ignore
    category: 'risk-mgmt',
    publisher: 'NIST',
    version: tr('AI RMF 1.0 (NIST AI 100-1, January 2023); Generative AI Profile (NIST AI 600-1, July 2024); Adversarial ML taxonomy (NIST AI 100-2 E2025)'),
    purpose: tr('Govern, Map, Measure and Manage AI risk across an organisation. The Generative AI Profile adds GenAI-specific risks and actions; AI 100-2 gives a taxonomy of attacks and mitigations.'),
    bestTime: tr('Programme level: ownership, measurement, acceptance of residual risk.'),
    scope: tr('Organisation and system level risk management, including trustworthiness.'),
    threatsFound: tr('It does not find threats. It structures who owns risk, how it is measured and how it is treated.'),
    strengths: [tr('Common language for risk owners and auditors'), tr('Voluntary and sector-neutral')],
    limits: [tr('No technical threat discovery'), tr('Needs a method such as STRIDE or PASTA beneath it')],
    aigoatExample: tr('Level 0 is a documented teaching baseline (Map). Evaluators are Measure. Raising a lab to Level 2 is Manage.'),
    url: 'https://www.nist.gov/itl/ai-risk-management-framework',
    urlLabel: 'NIST AI Risk Management Framework',
  },
  {
    id: 'saif',
    name: 'Google SAIF (Secure AI Framework)', // i18n-ignore
    category: 'ai-framework',
    publisher: 'Google',
    version: tr('Living framework with a SAIF Map; risk map content shared with the Coalition for Secure AI (CoSAI)'),
    purpose: tr('Secure-by-default guidance for AI across the lifecycle. Six core elements, a SAIF Map with four component areas (Data, Infrastructure, Model, Application), AI-specific risks mapped to controls, and an agent extension.'),
    bestTime: tr('When you need to locate a risk in an AI component and pick candidate controls, as a model creator, a model consumer, or both.'),
    scope: tr('The AI development and deployment lifecycle, plus agentic systems.'),
    threatsFound: tr('Not a threat-discovery method. It names AI risks (for example Prompt Injection, Rogue Actions, Denial of ML Service) and maps each to controls and to the party that can mitigate it.'),
    strengths: [tr('Places risks in components'), tr('Official risk-to-control mapping'), tr('Agent-specific components, risks and controls')],
    limits: [tr('The six elements are not chronological steps'), tr('It does not decide likelihood or business impact for you')],
    aigoatExample: tr('AIGoat is a model consumer: it uses a local model inside an app and agents. The Application, Model and Agent parts of the map are the most relevant.'),
    url: 'https://saif.google/secure-ai-framework',
    urlLabel: 'Google SAIF: Secure AI Framework',
    extraLinks: [
      { label: tr('SAIF risks'), url: 'https://saif.google/secure-ai-framework/risks' },
      { label: tr('SAIF controls'), url: 'https://saif.google/secure-ai-framework/controls' },
      { label: tr('SAIF components'), url: 'https://saif.google/secure-ai-framework/components' },
      { label: tr('SAIF: focus on agents'), url: 'https://saif.google/focus-on-agents' },
    ],
  },
  {
    id: 'owasp-ai-exchange',
    name: 'OWASP AI Exchange', // i18n-ignore
    category: 'ai-framework',
    publisher: tr('OWASP (Flagship project)'),
    version: tr('Latest version 1.0 on the OWASP project page; living website of 200+ pages'),
    purpose: tr('A broad AI security and privacy resource: threats, controls, an AI security matrix, a periodic table of threats and controls, testing guidance, privacy guidance and a risk analysis section that includes a decision tree.'),
    bestTime: tr('When you need detailed, practical threat and control guidance for AI and data-centric systems, including agentic and RAG systems, and testing and privacy guidance.'),
    scope: tr('AI security and privacy across development time and runtime, for predictive and generative AI.'),
    threatsFound: tr('Threat families (for example development-time poisoning and supply chain, runtime input threats, augmentation data leak and manipulation, agent escape) each linked to named controls.'),
    strengths: [tr('Threats and controls in one place'), tr('Covers testing and privacy'), tr('Includes an agentic AI overview and a RAG systems overview')],
    limits: [tr('Large; needs a risk analysis step to select what applies'), tr('Not a diagramming method; it works best next to one')],
    aigoatExample: tr('For unbounded consumption, the Exchange names runtime controls such as RATE LIMIT, DOS INPUT VALIDATION and LIMIT RESOURCES.'),
    url: 'https://owaspai.org',
    urlLabel: 'OWASP AI Exchange',
    extraLinks: [
      { label: tr('AI security overview and risk analysis'), url: 'https://owaspai.org/docs/ai_security_overview/' },
      { label: tr('General controls'), url: 'https://owaspai.org/docs/1_general_controls/' },
      { label: tr('Development-time threats'), url: 'https://owaspai.org/docs/3_development_time_threats/' },
      { label: tr('Runtime application security threats'), url: 'https://owaspai.org/docs/4_runtime_application_security_threats/' },
      { label: tr('AI security testing'), url: 'https://owaspai.org/docs/5_testing/' },
      { label: tr('AI privacy'), url: 'https://owaspai.org/docs/6_privacy/' },
      { label: tr('OWASP project page'), url: 'https://owasp.org/projects/ai-exchange' },
    ],
  },
];


/**
 * Comparison matrix columns that go beyond the card text. Each cell is a short
 * analytical statement by AIGoat. "None" means the resource does not do that
 * job; it is not a weakness of the resource.
 */
export const MATRIX_COLUMNS = [
  { key: 'purpose', label: tr('Primary purpose') },
  { key: 'lifecycle', label: tr('Scope and lifecycle coverage') },
  { key: 'discovery', label: tr('Threat discovery') },
  { key: 'riskAssessment', label: tr('Risk assessment') },
  { key: 'mitigation', label: tr('Mitigation selection') },
  { key: 'bestUse', label: tr('Best use') },
  { key: 'limits', label: tr('Limits and complements') },
];

export const MATRIX = {
  stride: {
    purpose: tr('Find threats per element and flow.'),
    lifecycle: tr('Design and review of a described system.'),
    discovery: tr('Strong: six questions on every element and arrow.'),
    riskAssessment: tr('None built in; pair with a rating method.'),
    mitigation: tr('Generic property-to-control hints only.'),
    bestUse: tr('First pass on a data-flow diagram.'),
    limits: tr('Not AI-specific. Add ATLAS, SAIF or the AI Exchange for AI content.'),
  },
  pasta: {
    purpose: tr('Link technical threats to business impact.'),
    lifecycle: tr('Business objectives through residual risk.'),
    discovery: tr('Moderate: threat and attack modeling stages.'),
    riskAssessment: tr('Strong: dedicated risk and impact stage.'),
    mitigation: tr('Prioritised by impact.'),
    bestUse: tr('Deciding what to fix first.'),
    limits: tr('Heavy; needs AI knowledge from other sources.'),
  },
  linddun: {
    purpose: tr('Find privacy threats.'),
    lifecycle: tr('Design and review of data flows.'),
    discovery: tr('Strong for privacy threats only.'),
    riskAssessment: tr('Light; prioritise with your own scale.'),
    mitigation: tr('Privacy-enhancing mitigation guidance.'),
    bestUse: tr('Any flow carrying personal data.'),
    limits: tr('Privacy only. Add STRIDE for security properties.'),
  },
  'attack-trees': {
    purpose: tr('Enumerate paths to one attacker goal.'),
    lifecycle: tr('Any stage once a goal is chosen.'),
    discovery: tr('Strong for one goal; none outside it.'),
    riskAssessment: tr('Leaf cost and likelihood ratings.'),
    mitigation: tr('Shows which control cuts the most paths.'),
    bestUse: tr('Deep dive on a high-value outcome.'),
    limits: tr('One goal per tree. Seed it from STRIDE or ATLAS.'),
  },
  atlas: {
    purpose: tr('Catalogue adversary techniques against AI.'),
    lifecycle: tr('Attack lifecycle from reconnaissance to impact.'),
    discovery: tr('Supplies technique ideas; not a method for your design.'),
    riskAssessment: tr('None; observed case studies inform likelihood.'),
    mitigation: tr('Lists technique-level mitigations.'),
    bestUse: tr('Naming attacker steps and planning tests.'),
    limits: tr('Attacker view only. Pair with a method and a control source.'),
  },
  'owasp-llm': {
    purpose: tr('Name ten weakness classes for LLM apps.'),
    lifecycle: tr('Application level.'),
    discovery: tr('A checklist of classes; not a method.'),
    riskAssessment: tr('Ranking only.'),
    mitigation: tr('Guidance per class.'),
    bestUse: tr('Shared vocabulary for findings.'),
    limits: tr('Top ten, not a full control set.'),
  },
  'owasp-agentic': {
    purpose: tr('Name ten risk classes for agentic apps.'),
    lifecycle: tr('Agent runtime and integration.'),
    discovery: tr('A checklist of agent risk classes.'),
    riskAssessment: tr('Ranking only.'),
    mitigation: tr('Guidance per class.'),
    bestUse: tr('Naming agent risks.'),
    limits: tr('Taxonomy, not a method.'),
  },
  'nist-ai-rmf': {
    purpose: tr('Govern, map, measure and manage AI risk.'),
    lifecycle: tr('Whole organisation and AI lifecycle.'),
    discovery: tr('None directly.'),
    riskAssessment: tr('Strong: structures measurement and ownership.'),
    mitigation: tr('Manage function; profile actions for GenAI.'),
    bestUse: tr('Governance and audit conversations.'),
    limits: tr('Needs a threat method beneath it.'),
  },
  saif: {
    purpose: tr('Locate AI risks in components and map them to controls.'),
    lifecycle: tr('Data, infrastructure, model and application, plus agents.'),
    discovery: tr('Prompts you with official AI risks per component; not a method.'),
    riskAssessment: tr('Risk self assessment and governance controls; no scoring for your system.'),
    mitigation: tr('Strong: official risk-to-control mapping and who can mitigate.'),
    bestUse: tr('Mapping AI risks and controls across the lifecycle.'),
    limits: tr('Complements STRIDE, PASTA, LINDDUN and attack trees; does not replace them.'),
  },
  'owasp-ai-exchange': {
    purpose: tr('Broad AI security and privacy threats, controls and tests.'),
    lifecycle: tr('Development time and runtime; predictive and generative AI.'),
    discovery: tr('Strong threat coverage and a risk-analysis decision tree; not a diagram method.'),
    riskAssessment: tr('Risk analysis section for selecting threats and controls.'),
    mitigation: tr('Strong: named controls, testing and privacy guidance.'),
    bestUse: tr('Enriching a threat inventory and choosing controls.'),
    limits: tr('Large; select with a risk analysis. Pair with a diagram method.'),
  },
};

export const FRAMEWORK_BY_ID = Object.fromEntries(FRAMEWORKS.map((f) => [f.id, f]));

/** Official SAIF facts used by the scenarios and the SAIF explainer. */
export const SAIF_ELEMENTS = [
  tr('Expand strong security foundations to the AI ecosystem'),
  tr('Extend detection and response to bring AI into an organization\u2019s threat universe'),
  tr('Automate defenses to keep pace with existing and new threats'),
  tr('Harmonize platform-level controls to ensure consistent security across the organization'),
  tr('Adapt controls to adjust mitigations and create faster feedback loops for AI deployment'),
  tr('Contextualize AI system risks in surrounding business processes'),
];

export const SAIF_COMPONENT_AREAS = [
  { area: 'Data', components: ['Data Sources', 'Data Filtering and Processing', 'Training Data'] },
  { area: 'Infrastructure', components: ['Model Frameworks and Code', 'Training, Tuning, and Evaluation', 'Data and Model Storage', 'Model Serving'] },
  { area: 'Model', components: ['The Model', 'Input Handling', 'Output Handling'] },
  { area: 'Application', components: ['Application', 'Agent'] },
];

export const SAIF_AGENT_COMPONENTS = [
  tr('Application and Perception'),
  tr('Reasoning core'),
  tr('Orchestration (agent memory, tools, content for RAG, optional auxiliary models)'),
  tr('Response rendering'),
];

/**
 * Official SAIF risk to control mapping, copied from the SAIF risks page.
 * Only the risks used by the scenarios are listed. "who" is the party the SAIF
 * page says can mitigate the risk.
 */
export const SAIF_RISKS = {
  'Data Poisoning': { who: tr('Model Creators'), controls: ['Training Data Sanitization', 'Secure-by-Default ML Tooling', 'Model and Data Integrity Management', 'Model and Data Access Control', 'Model and Data Inventory Management'] },
  'Model Source Tampering': { who: tr('Model Creators'), controls: ['Secure-by-Default ML Tooling', 'Model and Data Integrity Management', 'Model and Data Access Control', 'Model and Data Inventory Management'] },
  'Model Deployment Tampering': { who: tr('Model Creators, Model Consumers'), controls: ['Secure-by-Default ML Tooling'] },
  'Denial of ML Service': { who: tr('Model Consumers'), controls: ['Application Access Management'] },
  'Insecure Integrated Component': { who: tr('Model Consumers'), controls: ['Agent Permissions'] },
  'Prompt Injection': { who: tr('Model Creators, Model Consumers'), controls: ['Input Validation and Sanitization', 'Adversarial Training and Testing', 'Output Validation and Sanitization'] },
  'Sensitive Data Disclosure': { who: tr('Model Creators, Model Consumers'), controls: ['Privacy Enhancing Technologies', 'User Data Management', 'Output Validation and Sanitization', 'Agent Permissions', 'Agent User Control', 'Agent Observability'] },
  'Insecure Model Output': { who: tr('Model Consumers'), controls: ['Output Validation and Sanitization'] },
  'Rogue Actions': { who: tr('Model Consumers'), controls: ['Agent Permissions', 'Agent User Control', 'Agent Observability', 'Output Validation and Sanitization'] },
};

/** OWASP AI Exchange control names that appear in the checked pages. */
export const AIX_CONTROLS = [
  'LEAST MODEL PRIVILEGE', 'INPUT SEGREGATION', 'PROMPT INJECTION I/O HANDLING', 'LIMIT RESOURCES',
  'RATE LIMIT', 'DOS INPUT VALIDATION', 'MONITOR USE', 'OVERSIGHT', 'MODEL ACCESS CONTROL',
  'AUGMENTATION DATA CONFIDENTIALITY', 'AUGMENTATION DATA INTEGRITY', 'ENCODE MODEL OUTPUT',
  'SENSITIVE OUTPUT HANDLING', 'DATA MINIMIZE', 'SUPPLY CHAIN MANAGE', 'DEV SECURITY',
  'SEGREGATE DATA', 'CONTINUOUS VALIDATION', 'MODEL INPUT CONFIDENTIALITY', 'ALLOWED DATA',
];

/**
 * Role each framework plays inside a scenario. Used to label the five lenses.
 * "discovery" lenses find threats; the others contextualise, map or manage them.
 */
export const LENS_ROLES = [
  {
    id: 'discovery',
    label: tr('Threat discovery'),
    frameworks: tr('STRIDE, LINDDUN or Attack Trees'),
    description: tr('Finds threats in the diagram. Use the one that fits; do not force all three.'),
  },
  {
    id: 'context',
    label: tr('Attack and vulnerability context'),
    frameworks: tr('MITRE ATLAS and OWASP guidance'),
    description: tr('Names the attacker technique (ATLAS) and the weakness class (OWASP LLM, OWASP Agentic).'),
  },
  {
    id: 'saif',
    label: 'Google SAIF', // i18n-ignore
    frameworks: 'Google SAIF',
    description: tr('Places the risk in an AI component area, names the official SAIF risk, and lists the official candidate controls.'),
  },
  {
    id: 'aix',
    label: 'OWASP AI Exchange', // i18n-ignore
    frameworks: 'OWASP AI Exchange',
    description: tr('Gives AI security and privacy threat, control, testing and guidance content for the same scenario.'),
  },
  {
    id: 'risk',
    label: tr('Business impact and risk management'),
    frameworks: tr('PASTA or NIST AI RMF'),
    description: tr('Ties the technical threat to impact and ownership.'),
  },
];
