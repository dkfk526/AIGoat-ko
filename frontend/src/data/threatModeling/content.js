/**
 * Prose and reference data for the intro, "why it matters" and references
 * sections. No hardcoded secrets, no telemetry. Links were checked for an HTTP
 * 200 response when this file was written (2026-10-09).
 */

import { tr } from '../../i18n';

export const LINKS_CHECKED_ON = '2026-10-09';

export const INTRO = {
  lead: tr('Threat modeling is a structured way to ask what can go wrong in a system you have drawn, before an attacker answers it for you. This workbench applies it to AIGoat itself.'),
  steps: [
    { title: tr('See the architecture'), body: tr('Start with the diagram. Every box and arrow is in the repo, and each cites its source files.') },
    { title: tr('Pick a framework for the question'), body: tr('Frameworks answer different questions. The explorer and the selection guide show which one fits.') },
    { title: tr('Work a scenario'), body: tr('Six scenarios show how methods, attack knowledge, SAIF and the AI Exchange look at the same system.') },
  ],
  legendIntro: tr('Read every claim by its label. Nothing here calls a missing control or a hypothetical path a confirmed vulnerability.'),
};

export const WHY_IT_MATTERS = [
  {
    id: 'probabilistic',
    title: tr('Model behaviour is probabilistic'),
    body: tr('A model follows instructions most of the time, not every time. A rule written in a prompt is a request, not an enforced policy, so the design cannot depend on the model obeying it.'),
    aigoat: tr('Level 0 prompts hold guidance only; Levels 1 and 2 add code-level controls around the model.'),
  },
  {
    id: 'injection',
    title: tr('Direct and indirect prompt injection'),
    body: tr('Direct injection arrives in the user message. Indirect injection arrives through content the system fetches: documents, web pages, tool results. Both exploit that instructions and data share one text channel.'),
    aigoat: tr('Labs llm01-1 (direct) and llm01-4 (indirect through a retrieved document).'),
  },
  {
    id: 'retrieval',
    title: tr('Retrieved content is untrusted'),
    body: tr('Anything that can be indexed can be retrieved and placed in a prompt. Who may write to the index, and how ranking can be manipulated, are security questions.'),
    aigoat: tr('Any signed-in user can add a knowledge-base entry; labs llm09-1 and llm09-2.'),
  },
  {
    id: 'tools',
    title: tr('Tools, MCP and agent autonomy'),
    body: tr('When a model can call tools, a wrong decision becomes an action. Tool descriptions and results are inputs too, and a connected server is part of your trust boundary.'),
    aigoat: tr('agent.runner tools and MCP stdio servers with trust tiers.'),
  },
  {
    id: 'confused-deputy',
    title: tr('Excessive permissions and confused deputies'),
    body: tr('An agent that holds more privilege than the person asking can be steered into using it for them. Authorization has to be checked in code on the object, outside the model.'),
    aigoat: tr('Shop tools filter by caller id; admin tools do not (by design in the admin labs).'),
  },
  {
    id: 'privacy',
    title: tr('Sensitive data and privacy'),
    body: tr('Data placed in a prompt can come back out. Logs, history and embeddings are further copies. Threat modeling asks where each copy lives and who can read it.'),
    aigoat: tr('The Level 0 chat context scope, localStorage chat history and telemetry previews.'),
  },
  {
    id: 'multi-step',
    title: tr('Multi-step paths across components'),
    body: tr('Each component can look reasonable alone while a path across three of them is unsafe: untrusted content, then retrieval, then a tool, then a database write.'),
    aigoat: tr('Scenarios 2 and 4 chain retrieval or tool content into a write.'),
  },
  {
    id: 'third-party',
    title: tr('Third-party models and dependencies'),
    body: tr('Models, embeddings, packages, images and tool servers come from outside. You inherit their integrity, which makes pinning and provenance part of the model.'),
    aigoat: tr('Scenario 5, including lab llm04-1 (a simulated community Modelfile).'),
  },
  {
    id: 'consumption',
    title: tr('Resource exhaustion and uncontrolled consumption'),
    body: tr('Inference is expensive and shared. Limits on rate, input size, output size, loops and concurrency are availability controls and, with a metered provider, cost controls.'),
    aigoat: tr('Scenario 6 and lab llm06-1.'),
  },
  {
    id: 'tradeoffs',
    title: tr('Security trade-offs'),
    body: tr('Every control costs something. Tight output filters reduce helpfulness, approvals add friction and invite rubber-stamping, and strict retrieval hides useful documents. Threat modeling makes the trade-off explicit and owned.'),
    aigoat: tr('Level 2 removes order context entirely, so the assistant can no longer answer order questions from it.'),
  },
];

export const PRACTICES = [
  {
    id: 'threat-modeling',
    name: tr('Threat modeling'),
    asks: tr('What could go wrong in this design, and what should we build in?'),
    when: tr('Design and every significant change.'),
    output: tr('A list of threats, assumptions and chosen mitigations tied to a diagram.'),
    note: tr('Finds design flaws before there is anything to scan.'),
  },
  {
    id: 'red-teaming',
    name: tr('AI red teaming'),
    asks: tr('Can an adversary make this system misbehave in practice?'),
    when: tr('After there is a running system or prototype.'),
    output: tr('Demonstrated attacks, transcripts and impact.'),
    note: tr('Validates threat model hypotheses and finds ones nobody imagined. It does not replace a design review.'),
  },
  {
    id: 'scanning',
    name: tr('Vulnerability scanning'),
    asks: tr('Do known weaknesses exist in components and dependencies?'),
    when: tr('Continuously, in CI and on deployed assets.'),
    output: tr('A list of known issues with versions.'),
    note: tr('Good at known issues. Blind to design flaws and to model behaviour.'),
  },
  {
    id: 'pentest',
    name: tr('Penetration testing'),
    asks: tr('Can a tester break into the deployed system?'),
    when: tr('Before release and periodically.'),
    output: tr('Exploited findings in a defined scope.'),
    note: tr('Covers conventional paths well. AI-specific paths need AI-aware testers and scope.'),
  },
  {
    id: 'risk-mgmt',
    name: tr('AI risk management'),
    asks: tr('Who owns each AI risk, how is it measured, and what do we accept?'),
    when: tr('Continuously, at organisation level.'),
    output: tr('Risk register, owners, metrics and accepted residual risk.'),
    note: tr('Gives threat modeling its priorities and gives findings an owner.'),
  },
];

export const PRACTICE_COMPLEMENT = tr('They complement each other: threat modeling produces hypotheses and priorities; red teaming and penetration testing validate them; scanning keeps known issues down; risk management decides what to accept and who owns it.');

export const LIFECYCLE = [
  { id: 'assets', title: tr('Identify assets and trust boundaries'), body: tr('List what you must protect and draw where trust changes: browser to server, app to model, app to tools, local to external.') },
  { id: 'enumerate', title: tr('Enumerate threats'), body: tr('Walk each element and flow with a method such as STRIDE, LINDDUN or attack trees, and enrich with ATLAS, SAIF and the AI Exchange.') },
  { id: 'evaluate', title: tr('Evaluate risk'), body: tr('Rate likelihood and impact with stated assumptions. Separate verified facts from hypotheses.') },
  { id: 'mitigate', title: tr('Select mitigations'), body: tr('Prefer controls enforced in code outside the model. Record the cost, the residual risk and the owner.') },
  { id: 'validate', title: tr('Validate assumptions'), body: tr('Test the hypotheses: run the lab, red team the path, scan the dependency. Move claims from hypothesis to verified or discard them.') },
  { id: 'revisit', title: tr('Revisit when the architecture changes'), body: tr('A new tool, a new data source or a new model changes the diagram. Update it and repeat.') },
];

export const REFERENCE_GROUPS = [
  {
    id: 'saif',
    title: 'Google SAIF', // i18n-ignore
    items: [
      { label: tr('SAIF home'), url: 'https://saif.google', note: tr('Overview and SAIF Map tour.') },
      { label: 'SAIF Map (Secure AI Framework)', url: 'https://saif.google/secure-ai-framework', note: tr('Four component areas: Data, Infrastructure, Model, Application.') }, // i18n-ignore
      { label: tr('SAIF components'), url: 'https://saif.google/secure-ai-framework/components', note: tr('Component descriptions.') },
      { label: tr('SAIF risks'), url: 'https://saif.google/secure-ai-framework/risks', note: tr('Risks mapped to controls and to model creators or consumers.') },
      { label: tr('SAIF controls'), url: 'https://saif.google/secure-ai-framework/controls', note: tr('Control descriptions mapped to risks.') },
      { label: tr('SAIF AI development primer'), url: 'https://saif.google/ai-development-primer', note: tr('The AI development lifecycle and its risks.') },
      { label: tr('SAIF: focus on agents'), url: 'https://saif.google/focus-on-agents', note: tr('Agent components, risks and controls.') },
      { label: tr('Google SAIF overview (six core elements)'), url: 'https://safety.google/intl/en_us/safety/saif/', note: tr('The original six core elements.') },
    ],
  },
  {
    id: 'aix',
    title: 'OWASP AI Exchange', // i18n-ignore
    items: [
      { label: tr('OWASP AI Exchange project page'), url: 'https://owasp.org/projects/ai-exchange', note: tr('Flagship OWASP project.') },
      { label: tr('OWASP AI Exchange website'), url: 'https://owaspai.org', note: tr('The full guidance.') },
      { label: tr('AI security overview and risk analysis'), url: 'https://owaspai.org/docs/ai_security_overview/', note: tr('Threat map, agentic and RAG overviews, risk analysis.') },
      { label: tr('General controls'), url: 'https://owaspai.org/docs/1_general_controls/', note: tr('Governance, data limitation, limiting unwanted behaviour.') },
      { label: tr('Development-time threats'), url: 'https://owaspai.org/docs/3_development_time_threats/', note: tr('Poisoning and supply chain.') },
      { label: tr('Runtime application security threats'), url: 'https://owaspai.org/docs/4_runtime_application_security_threats/', note: tr('Output injection, data leaks, agents.') },
      { label: tr('AI security testing'), url: 'https://owaspai.org/docs/5_testing/', note: tr('Testing approaches including agentic and RAG.') },
      { label: tr('AI privacy'), url: 'https://owaspai.org/docs/6_privacy/', note: tr('Privacy guidance for AI.') },
    ],
  },
  {
    id: 'owasp',
    title: tr('OWASP vulnerability taxonomies'),
    items: [
      { label: 'OWASP Top 10 for LLM Applications 2026', url: 'https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/', note: tr('Published 2026-08-04.') }, // i18n-ignore
      { label: 'OWASP GenAI Security Project: LLM Top 10', url: 'https://genai.owasp.org/llm-top-10/', note: tr('Landing page for the list.') }, // i18n-ignore
      { label: 'OWASP Top 10 for Agentic Applications 2026', url: 'https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/', note: tr('Published 2025-12-09.') }, // i18n-ignore
      { label: 'OWASP MCP Top 10', url: 'https://owasp.org/www-project-mcp-top-10/', note: tr('Beta in the AIGoat manifest; identifiers may change.') }, // i18n-ignore
    ],
  },
  {
    id: 'atlas',
    title: tr('Attack knowledge base'),
    items: [
      { label: 'MITRE ATLAS', url: 'https://atlas.mitre.org', note: tr('Tactics, techniques, mitigations and case studies.') },
    ],
  },
  {
    id: 'nist',
    title: tr('Risk management'),
    items: [
      { label: 'NIST AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework', note: tr('Program page.') }, // i18n-ignore
      { label: 'NIST AI 100-1: AI RMF 1.0 (PDF)', url: 'https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf', note: tr('Govern, Map, Measure, Manage.') }, // i18n-ignore
      { label: 'NIST AI 600-1: Generative AI Profile (PDF)', url: 'https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf', note: tr('GenAI-specific risks and actions.') }, // i18n-ignore
      { label: 'NIST AI 100-2 E2025: Adversarial Machine Learning', url: 'https://csrc.nist.gov/pubs/ai/100/2/e2025/final', note: tr('Taxonomy and terminology of attacks and mitigations.') }, // i18n-ignore
    ],
  },
  {
    id: 'methods',
    title: tr('Threat modeling methods'),
    items: [
      { label: tr('STRIDE threats (Microsoft Threat Modeling Tool)'), url: 'https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats', note: tr('Six threat categories.') },
      { label: tr('LINDDUN privacy threat types'), url: 'https://linddun.org/threat-types/', note: tr('Seven privacy threat types.') },
      { label: 'Attack Trees (Schneier, 1999)', url: 'https://www.schneier.com/academic/archives/1999/12/attack_trees.html', note: tr('The original article.') }, // i18n-ignore
      { label: 'Risk Centric Threat Modeling (PASTA, Wiley)', url: 'https://www.wiley.com/en-us/Risk+Centric+Threat+Modeling%3A+Process+for+Attack+Simulation+and+Threat+Analysis-p-9780470500965', note: tr('Seven-stage process.') }, // i18n-ignore
      { label: 'MAESTRO (Cloud Security Alliance)', url: 'https://labs.cloudsecurityalliance.org/maestro/', note: tr('Layered threat modeling for agentic AI; mentioned for further reading.') }, // i18n-ignore
    ],
  },
];
