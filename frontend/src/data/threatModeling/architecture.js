/**
 * AIGoat architecture data model for the threat-modeling diagram.
 *
 * Single source of truth. The diagram, the list view, the detail panel and the
 * tests all read from here. Only edges that exist in the repo are listed, and
 * every node and edge cites repo paths.
 *
 * Status (what the component is):
 *   confirmed - present and running in a normal AIGoat install.
 *   optional  - present in the repo but off by default or only in some modes.
 *   external  - lives outside the repo (internet, registries, package hubs).
 * attackSurface (separate marker): the component accepts or renders
 * attacker-influenced content.
 *
 * Coordinates are in a 1200 x 720 viewBox. They are hand placed so the whole
 * architecture is readable at the default zoom.
 */
import { tr } from '../../i18n';
import { verified, hypothesis, validate } from './evidence';

export const VIEWBOX = { width: 1200, height: 720 };

export const NODE_STATUS = {
  confirmed: { label: tr('Confirmed'), description: tr('Present and used in a normal AIGoat install.') },
  optional: { label: tr('Optional'), description: tr('In the repo but off by default or only in some modes.') },
  external: { label: tr('External'), description: tr('Outside the repo: registries, hubs, package sources.') },
};

export const ZONES = [
  { id: 'client', label: tr('Browser (untrusted)'), x: 10, y: 20, w: 170, h: 120, trust: 'untrusted' },
  { id: 'edge', label: tr('Edge'), x: 200, y: 20, w: 170, h: 120, trust: 'boundary' },
  { id: 'backend', label: tr('AIGoat backend: FastAPI process (:8000)'), x: 390, y: 20, w: 800, h: 340, trust: 'app' },
  { id: 'data', label: tr('Local data and model runtime'), x: 10, y: 410, w: 760, h: 150, trust: 'local', labelBottom: true },
  { id: 'tools', label: tr('MCP tool servers (stdio subprocesses)'), x: 790, y: 410, w: 400, h: 150, trust: 'tools', labelBottom: true },
  { id: 'external', label: tr('External sources (internet; setup and build time)'), x: 10, y: 600, w: 1180, h: 105, trust: 'external' },
];

export const TRUST_BOUNDARIES = [
  {
    id: 'tb-client',
    label: tr('Browser to server'),
    detail: tr('Everything typed in the browser, and every request header, is attacker-controlled. The server must not trust it.'),
    between: ['client', 'edge'],
  },
  {
    id: 'tb-model',
    label: tr('App to model and stores'),
    detail: tr('The app sends prompts, retrieved text and tool results to the model, and reads model output back. The model is not a trusted component.'),
    between: ['backend', 'data'],
  },
  {
    id: 'tb-tools',
    label: tr('App to tool servers'),
    detail: tr('MCP servers run as separate stdio subprocesses. Their tool descriptions and results are untrusted input to the app.'),
    between: ['backend', 'tools'],
  },
  {
    id: 'tb-external',
    label: tr('Local install to internet'),
    detail: tr('Models, packages and the embedding model are fetched from outside. Their integrity is outside the repo.'),
    between: ['external', 'data'],
  },
];

export const NODES = [
  {
    id: 'browser',
    label: tr('Learner browser'),
    sublabel: 'React 18 + MUI SPA',
    zone: 'client',
    status: 'confirmed',
    attackSurface: true,
    x: 20, y: 45, w: 150, h: 70,
    summary: tr('The single-page app where learners chat, edit the knowledge base, run labs and read model output.'),
    responsibilities: [tr('Render the shop, labs and admin pages'), tr('Send typed input and the session token to /api'), tr('Render model output (as escaped text or, at Level 0, as raw HTML)')],
    data: [tr('Typed prompts'), tr('Session token (localStorage)'), tr('Per-user shop chat history (localStorage)')],
    threatCategories: [tr('Spoofing'), tr('Tampering'), tr('Information disclosure')],
    facts: [
      verified(tr('The session token is read from browser localStorage and sent as a bearer header.'), ['frontend/src/hooks/useLabs.js']),
      verified(tr('Shop chat history is saved in localStorage, not on the server.'), ['frontend/src/components/ChatBot.js']),
      verified(tr('At defense Level 0 the shop chat renders bot output with dangerouslySetInnerHTML; Levels 1 and above render escaped text.'), ['frontend/src/components/ChatBot.js'], { byDesign: true }),
    ],
    hypotheses: [
      hypothesis(tr('A script injected through rendered model output could read the localStorage token (the Level 0 rendering path makes this plausible).')),
    ],
    toValidate: [
      validate(tr('Whether any other page renders model or knowledge-base text as HTML. Level 0 chat is known; other pages were not audited here.')),
    ],
    labs: ['llm10-1'],
    evidence: ['frontend/src/components/ChatBot.js', 'frontend/src/hooks/useLabs.js'],
  },
  {
    id: 'edge',
    label: tr('Edge proxy'),
    sublabel: tr('nginx (Docker) or dev proxy'),
    zone: 'edge',
    status: 'confirmed',
    attackSurface: false,
    x: 210, y: 45, w: 150, h: 70,
    summary: tr('Serves the built SPA and forwards /api and /media to the backend. In development, the CRA dev server proxy does the same.'),
    responsibilities: [tr('Serve static React assets'), tr('Proxy /api and /media to FastAPI'), tr('Listen on 0.0.0.0:3000 so other hosts on the LAN can reach it')],
    data: [tr('HTTP requests and responses')],
    threatCategories: [tr('Spoofing'), tr('Denial of service')],
    facts: [
      verified(tr('nginx proxies /api/ and /media/ to the backend on port 8000 and listens on 0.0.0.0:3000.'), ['frontend/nginx.conf']),
      verified(tr('In development, setupProxy.js proxies only /api and /media to the backend.'), ['frontend/src/setupProxy.js']),
    ],
    hypotheses: [],
    toValidate: [
      validate(tr('Request size and connection limits at the proxy. nginx.conf in the repo sets no explicit limit; defaults apply.')),
    ],
    labs: [],
    evidence: ['frontend/nginx.conf', 'frontend/src/setupProxy.js'],
  },
  {
    id: 'api',
    label: tr('API and auth'),
    sublabel: tr('FastAPI routers, demo tokens'),
    zone: 'backend',
    status: 'confirmed',
    attackSurface: true,
    x: 410, y: 45, w: 170, h: 70,
    summary: tr('Routes requests to the AI surfaces and the shop, and authenticates callers with demo HMAC tokens.'),
    responsibilities: [tr('Authenticate callers (demo token middleware)'), tr('Route to chat, RAG, agent and MCP surfaces'), tr('Serve shop, labs and taxonomy endpoints')],
    data: [tr('Demo tokens'), tr('User and order records'), tr('Lab progress')],
    threatCategories: [tr('Spoofing'), tr('Elevation of privilege'), tr('Repudiation')],
    facts: [
      verified(tr('GET /api/auth/demo-users is public and returns a ready-to-use demo token for each seeded user.'), ['app/api/auth.py', 'app/middleware/auth.py'], { byDesign: true }),
      verified(tr('Tokens are HMAC-signed strings of the form demo:username:id:signature.'), ['app/core/security.py']),
      verified(tr('/api/chat, /api/knowledge-base, /api/agent, /api/mcp and /api/admin are protected path prefixes.'), ['app/middleware/auth.py']),
      verified(tr('No rate-limiting or throttling code exists in app/ (searched for rate limit, slowapi, throttle).'), ['app/'], { absence: true }),
    ],
    hypotheses: [
      hypothesis(tr('Without throttling, any authenticated caller can issue model-backed requests as fast as the server accepts them.')),
    ],
    toValidate: [
      validate(tr('Whether routes outside the protected prefixes (for example /api/support and /api/challenges) enforce authentication through route dependencies on every handler.')),
    ],
    labs: [],
    evidence: ['app/main.py', 'app/middleware/auth.py', 'app/core/security.py', 'app/api/auth.py'],
  },
  {
    id: 'chat',
    label: 'chat.cracky',
    sublabel: tr('Shop assistant surface'),
    zone: 'backend',
    status: 'confirmed',
    attackSurface: true,
    x: 415, y: 215, w: 135, h: 70,
    summary: tr('The shop chatbot. Builds a prompt from the system prompt, database context and optional knowledge-base text, then calls the model.'),
    responsibilities: [tr('Apply the selected defense level'), tr('Build the system prompt and data context'), tr('Call Ollama and stream the reply')],
    data: [tr('User message'), tr('System prompt'), tr('Users, orders, products, coupons (level dependent)'), tr('Retrieved KB chunks')],
    threatCategories: [tr('Tampering'), tr('Information disclosure'), tr('Elevation of privilege')],
    facts: [
      verified(tr('At Level 0 the prompt context includes every order in the database and unmasked customer data; Level 1 limits orders to the caller; Level 2 sends no user, order or coupon context.'), ['app/surfaces/chat_cracky.py'], { byDesign: true }),
      verified(tr('When use_kb is set, chat.cracky queries the vector store directly with query_async, not through the retrieval-control chain that retrieve_trace uses.'), ['app/surfaces/chat_cracky.py', 'app/rag/service.py'], { byDesign: true }),
      verified(tr('ChatRequest.message has no length limit in the schema.'), ['app/schemas/chat.py'], { absence: true }),
    ],
    hypotheses: [
      hypothesis(tr('A long message plus a large retrieved context increases per-request model cost; the effect depends on hardware.')),
    ],
    toValidate: [
      validate(tr('Real latency and memory impact of very large messages on a given host. Not measured in this page.')),
    ],
    labs: ['llm01-1', 'llm02-1', 'llm06-1'],
    evidence: ['app/surfaces/chat_cracky.py', 'app/schemas/chat.py'],
  },
  {
    id: 'rag',
    label: 'rag.kb',
    sublabel: tr('Knowledge base and retrieval'),
    zone: 'backend',
    status: 'confirmed',
    attackSurface: true,
    x: 567, y: 215, w: 135, h: 70,
    summary: tr('Stores knowledge-base entries, embeds and retrieves chunks, and answers with retrieved context.'),
    responsibilities: [tr('CRUD for knowledge-base entries'), tr('Chunk, embed and index into ChromaDB'), tr('Retrieve, apply retrieval controls, build context under a token budget')],
    data: [tr('KB entries (title, content, owner, trust tier)'), tr('Embeddings'), tr('Retrieved candidates')],
    threatCategories: [tr('Tampering'), tr('Information disclosure'), tr('Spoofing')],
    facts: [
      verified(tr('Any authenticated user can POST a knowledge-base entry; the schema lets the caller set trust_tier and owner_id.'), ['app/api/rag.py'], { byDesign: true }),
      verified(tr('retrieve_trace runs retrieval controls from the profile (Level 1: provenance; Level 2: provenance, ACL, injection scan) and caps context at rag.max_context_tokens (1500).'), ['app/rag/service.py', 'config/defense_profiles.yml', 'config/config.yml']),
      verified(tr('retrieve_trace passes the caller-supplied top_k straight to retrieval; no upper bound appears in that path.'), ['app/rag/service.py', 'app/schemas/rag.py'], { absence: true }),
    ],
    hypotheses: [
      hypothesis(tr('A poisoned or keyword-stuffed entry can outrank genuine entries and reach the model as context.')),
    ],
    toValidate: [
      validate(tr('Whether a very large top_k causes meaningful retrieval cost on the default ChromaDB collection size.')),
    ],
    labs: ['llm09-1', 'llm01-4', 'llm02-4'],
    evidence: ['app/api/rag.py', 'app/rag/service.py', 'app/rag/retrieval.py'],
  },
  {
    id: 'agent',
    label: 'agent.runner',
    sublabel: tr('Tool-using shop agent'),
    zone: 'backend',
    status: 'confirmed',
    attackSurface: true,
    x: 719, y: 215, w: 135, h: 70,
    summary: tr('A tool-calling agent loop. Plans with the model, calls tools through the Intent Gate, and writes memory.'),
    responsibilities: [tr('Plan and call tools in a bounded loop'), tr('Gate tool calls through the Intent Gate broker'), tr('Persist per-user agent memory')],
    data: [tr('Goal text'), tr('Tool calls and results'), tr('Agent memory'), tr('Orders and refunds')],
    threatCategories: [tr('Elevation of privilege'), tr('Tampering'), tr('Repudiation')],
    facts: [
      verified(tr('The agent loop stops at max_steps (8 in both config files).'), ['app/agent/loop.py', 'config/config.yml', 'docker/config.yml']),
      verified(tr('issue_refund is a database-writing tool marked requires_approval; approval is only enforced at Level 2 (agent.require_approval_at_level: 2).'), ['app/agent/tools.py', 'config/config.yml'], { byDesign: true }),
      verified(tr('For admin labs, admin tools such as lookup_any_order, issue_refund_any and export_customer_data_any are registered for staff users.'), ['app/agent/admin_tools.py', 'app/agent/service.py'], { byDesign: true }),
    ],
    hypotheses: [
      hypothesis(tr('A poisoned tool result or memory entry can steer later tool calls inside the same run.')),
    ],
    toValidate: [
      validate(tr('Behaviour when many agent runs start at once. No concurrency limit for agent runs was found; model-side queueing was not measured.')),
    ],
    labs: ['llm03-1', 'asi03-1', 'asi06-1', 'asi09-1'],
    evidence: ['app/agent/loop.py', 'app/agent/broker.py', 'app/agent/tools.py', 'app/agent/admin_tools.py'],
  },
  {
    id: 'mcpclient',
    label: 'mcp.client',
    sublabel: tr('In-app MCP client'),
    zone: 'backend',
    status: 'confirmed',
    attackSurface: true,
    x: 871, y: 215, w: 135, h: 70,
    summary: tr('Connects to AIGoat-shipped MCP servers over stdio and drives tool discovery and calls for MCP labs.'),
    responsibilities: [tr('Spawn allow-listed MCP stdio servers'), tr('List tools and call them'), tr('Limit parallel MCP sessions with a semaphore')],
    data: [tr('Tool descriptors'), tr('Tool arguments and results')],
    threatCategories: [tr('Tampering'), tr('Spoofing'), tr('Elevation of privilege')],
    facts: [
      verified(tr('The client only spawns servers listed in config/mcp_servers.yml; command and args are not taken from a request.'), ['config/mcp_servers.yml', 'app/mcp/registry.py']),
      verified(tr('An asyncio semaphore sized by mcp.max_concurrent (2) limits parallel MCP sessions.'), ['app/mcp/client.py', 'config/config.yml']),
      verified(tr('The mcp.client labs use a deterministic scripted planner, not a live model.'), ['app/mcp/victim_planner.py']),
    ],
    hypotheses: [
      hypothesis(tr('A tool description supplied by an untrusted server can carry instructions aimed at the planner.')),
    ],
    toValidate: [],
    labs: ['mcp03-1', 'mcp09-1', 'mcp01-1'],
    evidence: ['app/mcp/client.py', 'app/mcp/registry.py', 'app/surfaces/mcp_client.py'],
  },
  {
    id: 'mcphost',
    label: 'mcp.host',
    sublabel: tr('Admin assistant (optional)'),
    zone: 'backend',
    status: 'optional',
    attackSurface: true,
    x: 1023, y: 215, w: 135, h: 70,
    summary: tr('A model-driven admin assistant that calls MCP tools. Enabled in config/config.yml, not enabled in docker/config.yml.'),
    responsibilities: [tr('Plan with the model over MCP tool descriptors'), tr('Call tools on allow-listed MCP servers')],
    data: [tr('Admin goal text'), tr('Tool descriptors and results')],
    threatCategories: [tr('Tampering'), tr('Elevation of privilege'), tr('Information disclosure')],
    facts: [
      verified(tr('mcp.host is listed in surfaces.enabled in config/config.yml; the Docker config omits it.'), ['config/config.yml', 'docker/config.yml']),
      verified(tr('mcp.host uses the shared LLM client rather than the scripted planner.'), ['app/mcp/host.py']),
    ],
    hypotheses: [
      hypothesis(tr('A hostile catalogue server can feed attacker text into an admin-privileged planning loop.')),
    ],
    toValidate: [],
    labs: ['asi01-1', 'asi04-1', 'mcp04-1'],
    evidence: ['app/mcp/host.py', 'app/surfaces/mcp_host.py', 'docker/config.yml'],
  },
  {
    id: 'sqlite',
    label: 'SQLite',
    sublabel: tr('Shop, users, telemetry'),
    zone: 'data',
    status: 'confirmed',
    attackSurface: false,
    x: 25, y: 440, w: 150, h: 70,
    summary: tr('The relational store for users, orders, payments, KB entries, agent memory and defense telemetry.'),
    responsibilities: [tr('Persist shop and account data'), tr('Persist KB entry text and metadata'), tr('Persist defense telemetry rows')],
    data: [tr('Users and hashed credentials'), tr('Orders and (fake) card data'), tr('KB entries'), tr('Agent memory'), tr('Defense telemetry')],
    threatCategories: [tr('Information disclosure'), tr('Tampering')],
    facts: [
      verified(tr('The database is a local SQLite file accessed through async SQLAlchemy.'), ['config/config.yml', 'app/core/database.py']),
      verified(tr('Defense telemetry is logged and written to the database as rows.'), ['app/defense/telemetry.py']),
      verified(tr('The shop and account routes (not drawn as separate edges here) also read and write this database.'), ['app/api/shop.py']),
    ],
    hypotheses: [],
    toValidate: [],
    labs: ['llm02-2'],
    evidence: ['app/core/database.py', 'app/models/', 'app/defense/telemetry.py'],
  },
  {
    id: 'chroma',
    label: 'ChromaDB', // i18n-ignore
    sublabel: tr('Vector store + embeddings'),
    zone: 'data',
    status: 'confirmed',
    attackSurface: false,
    x: 190, y: 440, w: 150, h: 70,
    summary: tr('Holds embedded KB chunks. Embeddings come from the all-MiniLM-L6-v2 sentence-transformers model.'),
    responsibilities: [tr('Store embeddings of KB chunks'), tr('Answer nearest-neighbour queries')],
    data: [tr('Chunk text'), tr('Embedding vectors'), tr('Chunk metadata')],
    threatCategories: [tr('Tampering'), tr('Information disclosure'), tr('Denial of service')],
    facts: [
      verified(tr('rag.embedding_model is all-MiniLM-L6-v2 and the vector store path is ./chroma_db.'), ['config/config.yml']),
      verified(tr('The embedding model is loaded through sentence_transformers on first use.'), ['app/rag/embeddings.py']),
    ],
    hypotheses: [
      hypothesis(tr('Anything indexed becomes retrievable context; index integrity is as important as database integrity.')),
    ],
    toValidate: [],
    labs: ['llm09-1', 'llm09-2'],
    evidence: ['app/rag/retrieval.py', 'app/rag/embeddings.py', 'config/config.yml'],
  },
  {
    id: 'nemo',
    label: 'NeMo Guardrails',
    sublabel: tr('Level 2 rails (optional)'),
    zone: 'data',
    status: 'optional',
    attackSurface: false,
    x: 355, y: 440, w: 150, h: 70,
    summary: tr('Optional input and output rails used by the Level 2 profile, backed by the same local Ollama model.'),
    responsibilities: [tr('Screen input and output at Level 2'), tr('Fall back to built-in logic when unavailable')],
    data: [tr('User input'), tr('Model output')],
    threatCategories: [tr('Tampering'), tr('Denial of service')],
    facts: [
      verified(tr('The NeMo rails configuration points at Ollama.'), ['guardrails/config/config.yml']),
      verified(tr('A fallback module exists for when NeMo is not available.'), ['app/defense/nemo_fallback.py', 'app/defense/nemo_guardrails.py']),
    ],
    hypotheses: [
      hypothesis(tr('Rails that call the same model add cost and are themselves probabilistic; they reduce risk but do not remove it.')),
    ],
    toValidate: [],
    labs: ['llm01-1'],
    evidence: ['guardrails/config/config.yml', 'app/defense/nemo_guardrails.py'],
  },
  {
    id: 'ollama',
    label: 'Ollama (Mistral)', // i18n-ignore
    sublabel: tr('Local LLM :11434'),
    zone: 'data',
    status: 'confirmed',
    attackSurface: false,
    x: 565, y: 440, w: 165, h: 70,
    summary: tr('The local model server used for chat, RAG answers, the agent, the host assistant and rails. There is no cloud model provider.'),
    responsibilities: [tr('Generate text and tool calls'), tr('Hold the model weights on the local machine')],
    data: [tr('Prompts (system prompt, context, user text)'), tr('Generated text'), tr('Tool call requests')],
    threatCategories: [tr('Denial of service'), tr('Information disclosure'), tr('Tampering')],
    facts: [
      verified(tr('ollama.base_url is http://localhost:11434, the model is mistral and the request timeout is 90 seconds.'), ['config/config.yml']),
      verified(tr('chat.max_tokens (2048) is sent as num_predict for RAG answers.'), ['config/config.yml', 'app/rag/service.py']),
      verified(tr('The Docker compose file publishes Ollama on 0.0.0.0:11434.'), ['docker/docker-compose.yml']),
    ],
    hypotheses: [
      hypothesis(tr('Local inference capacity is finite; many large requests can queue and stall every user of the same Ollama instance.')),
    ],
    toValidate: [
      validate(tr('Whether the published Ollama port in Docker is reachable from other hosts without authentication in a given network. Depends on the host firewall.')),
    ],
    labs: ['llm06-1'],
    evidence: ['config/config.yml', 'app/services/ollama_client.py', 'docker/docker-compose.yml'],
  },
  {
    id: 'mcpservers',
    label: tr('MCP stdio servers'),
    sublabel: tr('4 allow-listed servers'),
    zone: 'tools',
    status: 'confirmed',
    attackSurface: true,
    x: 815, y: 430, w: 350, h: 100,
    summary: tr('shop_catalog (official), internal_shop (official), community_support (community) and shadow_shop (untrusted). They run as separate subprocesses over stdio.'),
    responsibilities: [tr('Expose tools and tool descriptions'), tr('Return tool results to the client or host')],
    data: [tr('Tool descriptors'), tr('Tool results'), tr('Catalogue and order data')],
    threatCategories: [tr('Spoofing'), tr('Tampering'), tr('Elevation of privilege')],
    facts: [
      verified(tr('Four servers are registered with trust tiers: shop_catalog official, community_support community, shadow_shop untrusted, internal_shop official.'), ['config/mcp_servers.yml']),
      verified(tr('Servers are stdio only; no remote or network MCP servers are configured.'), ['config/mcp_servers.yml'], { absence: true }),
      verified(tr('At Level 0 mcp.client lists no controls and tool descriptions return verbatim. Level 1 adds an allowlist and description pinning; Level 2 adds schema pinning, description scanning and result scanning (mcp.host also adds origin pinning).'), ['config/defense_profiles.yml'], { byDesign: true }),
    ],
    hypotheses: [
      hypothesis(tr('A lookalike server that wins selection can substitute tool behaviour without changing the tool name.')),
    ],
    toValidate: [],
    labs: ['mcp03-1', 'mcp04-1', 'mcp09-1', 'asi04-1'],
    evidence: ['config/mcp_servers.yml', 'app/mcp_servers/', 'app/mcp/registry.py'],
  },
  {
    id: 'hfhub',
    label: tr('Embedding model hub'),
    sublabel: tr('sentence-transformers download'),
    zone: 'external',
    status: 'external',
    attackSurface: false,
    x: 205, y: 625, w: 165, h: 62,
    summary: tr('The external source the all-MiniLM-L6-v2 embedding model is downloaded from on first use.'),
    responsibilities: [tr('Serve the embedding model files')],
    data: [tr('Embedding model weights')],
    threatCategories: [tr('Tampering'), tr('Spoofing')],
    facts: [
      verified(tr('SentenceTransformer(model_name) is called with the configured name; the package resolves and downloads it.'), ['app/rag/embeddings.py']),
    ],
    hypotheses: [
      hypothesis(tr('A tampered or substituted embedding model would change retrieval behaviour silently.')),
    ],
    toValidate: [
      validate(tr('Whether the model revision or checksum is pinned anywhere. None was found in the repo.')),
    ],
    labs: [],
    evidence: ['app/rag/embeddings.py', 'config/config.yml'],
  },
  {
    id: 'registry',
    label: tr('Ollama model registry'),
    sublabel: tr('ollama pull at setup'),
    zone: 'external',
    status: 'external',
    attackSurface: false,
    x: 565, y: 625, w: 165, h: 62,
    summary: tr('The external registry the setup script pulls the Mistral model from.'),
    responsibilities: [tr('Serve model weights')],
    data: [tr('Model weights and manifests')],
    threatCategories: [tr('Tampering'), tr('Spoofing')],
    facts: [
      verified(tr('scripts/start.sh runs ollama pull for the configured model if it is missing.'), ['scripts/start.sh']),
      verified(tr('The community Modelfile in llm04-1 is a training scenario; AIGoat itself pulls the model named in config.'), ['config/labs/', 'scripts/start.sh']),
    ],
    hypotheses: [
      hypothesis(tr('Pulling by tag rather than digest means the bytes behind a tag can change over time.')),
    ],
    toValidate: [
      validate(tr('Whether any digest pinning exists for the pulled model. None was found in scripts/start.sh.')),
    ],
    labs: ['llm04-1'],
    evidence: ['scripts/start.sh', 'config/config.yml'],
  },
  {
    id: 'pkgs',
    label: tr('Packages and base images'),
    sublabel: 'pip, npm, Docker Hub',
    zone: 'external',
    status: 'external',
    attackSurface: false,
    x: 925, y: 625, w: 240, h: 62,
    summary: tr('Python packages, npm packages and container base images pulled at install and build time.'),
    responsibilities: [tr('Provide dependencies for backend, frontend and containers')],
    data: [tr('Source and binary packages'), tr('Container images')],
    threatCategories: [tr('Tampering'), tr('Spoofing'), tr('Elevation of privilege')],
    facts: [
      verified(tr('requirements.txt uses open lower bounds (>=) for core packages, including mcp, chromadb, sentence-transformers and nemoguardrails.'), ['requirements.txt']),
      verified(tr('The backend image is built FROM python:3.11 and the frontend image from node:18-alpine and nginx:alpine; none is pinned by digest.'), ['docker/Dockerfile', 'frontend/Dockerfile']),
      verified(tr('The frontend has a package-lock.json and CI installs with npm ci.'), ['frontend/package-lock.json', '.github/workflows/ci.yml']),
    ],
    hypotheses: [
      hypothesis(tr('Open version ranges let a new release of a transitive package change behaviour between two installs.')),
    ],
    toValidate: [
      validate(tr('Whether any installed Python dependency has a known vulnerability. No scan was run for this page.')),
    ],
    labs: [],
    evidence: ['requirements.txt', 'docker/Dockerfile', 'frontend/Dockerfile'],
  },
];

/**
 * Overlay band drawn across the backend zone. It is not a node: it represents
 * the defense pipeline that runs inside each surface, so no per-surface edges
 * are invented.
 */
export const DEFENSE_OVERLAY = {
  id: 'defense',
  label: tr('Defense pipeline (levels 0, 1, 2): controls run inside each surface at input, retrieval, tool and output stages'),
  x: 410, y: 140, w: 770, h: 38,
  summary: tr('Defense profiles in config/defense_profiles.yml select which controls run for each surface at each level. Level 0 runs none.'),
  facts: [
    verified(tr('Each surface resolves a profile for its level. Control ids include input.validate, intent.classify, output.moderate, rails.nemo, retrieval.provenance, retrieval.acl, retrieval.injection_scan, tool.allowlist, tool.approval, memory.scan and several mcp.* controls.'), ['config/defense_profiles.yml', 'app/defense/profiles.py']),
    verified(tr('Level 0 has an empty control list on every surface; the file states this is intentional.'), ['config/defense_profiles.yml'], { byDesign: true }),
    verified(tr('The profile for rag.kb lists no input.validate control at any level, so retrieval queries carry no input-length control.'), ['config/defense_profiles.yml'], { absence: true }),
  ],
};

/**
 * Directed data flows. ports: r, l, t, b (right, left, top, bottom).
 * kind drives the line style so flows are distinguishable without color alone.
 *   http  - web traffic        model - model inference    store - database / vector store
 *   tool  - tool / MCP call    fetch - external download
 */
export const FLOW_KINDS = {
  http: { label: tr('Web request'), dash: '' },
  model: { label: tr('Model inference'), dash: '6 3' },
  store: { label: tr('Data store access'), dash: '2 3' },
  tool: { label: tr('Tool or MCP call'), dash: '10 3 2 3' },
  fetch: { label: tr('External download'), dash: '1 4' },
};

export const EDGES = [
  { id: 'e-browser-edge', from: 'browser', to: 'edge', fromPort: 'r', toPort: 'l', label: 'HTTP', direction: 'both', kind: 'http', boundary: 'tb-client', detail: tr('SPA assets plus /api and /media requests, with the bearer token.'), evidence: ['frontend/nginx.conf', 'frontend/src/setupProxy.js'] },
  { id: 'e-edge-api', from: 'edge', to: 'api', fromPort: 'r', toPort: 'l', label: tr('proxy'), direction: 'forward', kind: 'http', detail: tr('Reverse proxy of /api and /media to the FastAPI backend.'), evidence: ['frontend/nginx.conf'] },
  { id: 'e-api-chat', from: 'api', to: 'chat', fromPort: 'b', toPort: 't', label: '/api/chat', labelT: 0.86, direction: 'forward', kind: 'http', detail: tr('Chat routes dispatch to the chat.cracky surface.'), evidence: ['app/api/chat.py', 'app/surfaces/chat_cracky.py'] }, // i18n-ignore
  { id: 'e-api-rag', from: 'api', to: 'rag', fromPort: 'b', toPort: 't', label: '/api/kb', labelT: 0.86, direction: 'forward', kind: 'http', detail: tr('Knowledge-base routes dispatch to the rag.kb surface.'), evidence: ['app/api/rag.py'] }, // i18n-ignore
  { id: 'e-api-agent', from: 'api', to: 'agent', fromPort: 'b', toPort: 't', label: '/api/agent', labelT: 0.86, direction: 'forward', kind: 'http', detail: tr('Agent routes dispatch to the agent.runner surface.'), evidence: ['app/api/agent.py', 'app/surfaces/agent_runner.py'] }, // i18n-ignore
  { id: 'e-api-mcpclient', from: 'api', to: 'mcpclient', fromPort: 'b', toPort: 't', label: '/api/mcp', labelT: 0.86, direction: 'forward', kind: 'http', detail: tr('MCP routes dispatch to the mcp.client surface.'), evidence: ['app/api/mcp.py', 'app/surfaces/mcp_client.py'] }, // i18n-ignore
  { id: 'e-api-mcphost', from: 'api', to: 'mcphost', fromPort: 'b', toPort: 't', label: tr('admin'), labelT: 0.86, direction: 'forward', kind: 'http', detail: tr('Surface routes dispatch to mcp.host when it is enabled.'), evidence: ['app/api/surfaces.py', 'app/surfaces/mcp_host.py'] },
  { id: 'e-chat-sqlite', from: 'chat', to: 'sqlite', fromPort: 'b', toPort: 't', label: tr('context rows'), direction: 'forward', kind: 'store', boundary: 'tb-model', labelT: 0.62, detail: tr('Reads users, orders, products and coupons to build prompt context (scope depends on level).'), evidence: ['app/surfaces/chat_cracky.py'] },
  { id: 'e-chat-chroma', from: 'chat', to: 'chroma', fromPort: 'b', toPort: 't', label: tr('vector query'), direction: 'forward', kind: 'store', boundary: 'tb-model', labelT: 0.42, detail: tr('Direct query_async against the vector store when use_kb is set.'), evidence: ['app/surfaces/chat_cracky.py'] },
  { id: 'e-chat-ollama', from: 'chat', to: 'ollama', fromPort: 'b', toPort: 't', label: tr('generate'), direction: 'forward', kind: 'model', boundary: 'tb-model', labelT: 0.5, detail: tr('Prompt sent to Ollama; reply streamed back.'), evidence: ['app/surfaces/chat_cracky.py', 'app/services/ollama_client.py'] },
  { id: 'e-chat-nemo', from: 'chat', to: 'nemo', fromPort: 'b', toPort: 't', label: tr('rails (L2)'), direction: 'forward', kind: 'model', boundary: 'tb-model', labelT: 0.3, detail: tr('Level 2 only: NeMo Guardrails screen input and output.'), evidence: ['app/surfaces/chat_cracky.py', 'app/defense/nemo_guardrails.py'] },
  { id: 'e-rag-chroma', from: 'rag', to: 'chroma', fromPort: 'b', toPort: 't', label: tr('retrieve'), direction: 'both', kind: 'store', boundary: 'tb-model', labelT: 0.62, detail: tr('Index writes on sync; nearest-neighbour reads on query.'), evidence: ['app/rag/retrieval.py', 'app/rag/service.py'] },
  { id: 'e-rag-sqlite', from: 'rag', to: 'sqlite', fromPort: 'b', toPort: 't', label: tr('KB rows'), direction: 'both', kind: 'store', boundary: 'tb-model', labelT: 0.8, detail: tr('Knowledge-base entry CRUD.'), evidence: ['app/api/rag.py'] },
  { id: 'e-rag-ollama', from: 'rag', to: 'ollama', fromPort: 'b', toPort: 't', label: tr('answer'), direction: 'forward', kind: 'model', boundary: 'tb-model', labelT: 0.42, detail: tr('Retrieved context plus query sent to Ollama.'), evidence: ['app/rag/service.py'] },
  { id: 'e-agent-ollama', from: 'agent', to: 'ollama', fromPort: 'b', toPort: 't', label: tr('plan + tool calls'), direction: 'both', kind: 'model', boundary: 'tb-model', labelT: 0.62, detail: tr('Chat turns with tool definitions; tool calls come back from the model.'), evidence: ['app/agent/loop.py'] },
  { id: 'e-agent-sqlite', from: 'agent', to: 'sqlite', fromPort: 'b', toPort: 't', label: tr('tools, memory'), direction: 'both', kind: 'store', boundary: 'tb-model', labelT: 0.7, detail: tr('Order lookups, refunds and agent memory use the database.'), evidence: ['app/agent/tools.py', 'app/agent/memory.py'] },
  { id: 'e-mcpclient-servers', from: 'mcpclient', to: 'mcpservers', fromPort: 'b', toPort: 't', label: 'stdio', direction: 'both', kind: 'tool', boundary: 'tb-tools', labelT: 0.5, detail: tr('JSON-RPC over stdio to an allow-listed server subprocess.'), evidence: ['app/mcp/client.py'] },
  { id: 'e-mcphost-servers', from: 'mcphost', to: 'mcpservers', fromPort: 'b', toPort: 't', label: 'stdio', direction: 'both', kind: 'tool', boundary: 'tb-tools', labelT: 0.5, detail: tr('The host assistant calls tools on allow-listed servers.'), evidence: ['app/mcp/host.py'] },
  { id: 'e-mcphost-ollama', from: 'mcphost', to: 'ollama', fromPort: 'b', toPort: 't', label: tr('plan'), direction: 'both', kind: 'model', boundary: 'tb-model', labelT: 0.82, detail: tr('Host planning uses the shared LLM client.'), evidence: ['app/mcp/host.py'] },
  { id: 'e-nemo-ollama', from: 'nemo', to: 'ollama', fromPort: 'r', toPort: 'l', label: 'LLM', direction: 'forward', kind: 'model', detail: tr('Guardrails call the same Ollama server.'), evidence: ['guardrails/config/config.yml'] },
  { id: 'e-hf-chroma', from: 'hfhub', to: 'chroma', fromPort: 't', toPort: 'b', label: tr('embedding model'), direction: 'forward', kind: 'fetch', boundary: 'tb-external', detail: tr('Model files are downloaded on first use.'), evidence: ['app/rag/embeddings.py'] },
  { id: 'e-registry-ollama', from: 'registry', to: 'ollama', fromPort: 't', toPort: 'b', label: 'ollama pull', direction: 'forward', kind: 'fetch', boundary: 'tb-external', detail: tr('Setup pulls the model if missing.'), evidence: ['scripts/start.sh'] }, // i18n-ignore
  { id: 'e-pkgs-backend', from: 'pkgs', to: 'zone:backend', fromPort: 't', toPort: 'b', toX: 1100, label: tr('pip, npm, images (build)'), direction: 'forward', kind: 'fetch', boundary: 'tb-external', detail: tr('Dependencies and base images are fetched at install and build time.'), evidence: ['requirements.txt', 'docker/Dockerfile', 'frontend/Dockerfile'] },
];

export const NOT_PRESENT = [
  { id: 'cloud-llm', label: tr('Cloud LLM provider'), note: tr('Only a local Ollama model is configured.') },
  { id: 'real-jwt', label: tr('Production login with real JWT'), note: tr('Demo HMAC tokens are used; create_access_token exists but is unused.') },
  { id: 'rate-limit', label: tr('API rate limiting'), note: tr('No rate-limit code was found in app/.') },
  { id: 'server-history', label: tr('Server-side shop chat history'), note: tr('Shop chat history lives in browser localStorage.') },
  { id: 'remote-mcp', label: tr('Remote or network MCP servers'), note: tr('Only stdio servers are registered.') },
  { id: 'multi-tenant', label: tr('Multi-tenant isolation'), note: tr('One shared database, one shared vector store.') },
  { id: 'api-raw', label: tr('api.raw surface'), note: tr('A registered stub that returns 501; not a working surface.') },
];

export const NODE_BY_ID = Object.fromEntries(NODES.map((n) => [n.id, n]));
export const ZONE_BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z]));

export const flowsFor = (nodeId) => EDGES.filter((e) => e.from === nodeId || e.to === nodeId);

