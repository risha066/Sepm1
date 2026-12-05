export interface TextbookChunk {
  id: string;
  module: number;
  moduleTitle: string;
  textbookId: 'pressman-7e' | 'hughes-6e';
  textbook: string;
  author: string;
  edition: string;
  chapter: number;
  chapterTitle: string;
  section: string;
  sectionTitle: string;
  topic: string;
  pdfPageNumber: number | null;
  printedPageNumber: number | null;
  content: string;
  keyTerms: string[];
  keywords: string[];
  synonyms: string[];
  adjacentIds?: string[];
  diagramRecommended?: boolean;
  diagramTitle?: string;
  mermaidDiagram?: string;
  comparisonTable?: string;
}

export const SEPM_KNOWLEDGE_BASE: TextbookChunk[] = [
  // ==========================================
  // MODULE 1: Pressman Chapter 1 & 2
  // ==========================================
  {
    id: 'mod1-pressman-ch1-1',
    module: 1,
    moduleTitle: 'Module 1: Software & Software Engineering Foundations',
    textbookId: 'pressman-7e',
    textbook: "Software Engineering: A Practitioner's Approach",
    author: 'Roger S. Pressman',
    edition: '7th Edition',
    chapter: 1,
    chapterTitle: 'Software and Software Engineering',
    section: '1.1',
    sectionTitle: 'The Nature of Software',
    topic: 'Dual role of software, characteristics of software vs hardware, wear-out vs deterioration, and application domains',
    pdfPageNumber: 25,
    printedPageNumber: 4,
    content: `Definition and Dual Role of Software: Software consists of (1) instructions (computer programs) that provide desired features, function, and performance when executed, (2) data structures enabling programs to manipulate information, and (3) descriptive information (hard copy and virtual) describing the operation and use of programs. Software plays a dual role: it is both a product (delivering computing potential across hardware or networks) and a vehicle for delivering a product (controlling the computer, communicating information, and managing other programs).

Characteristics of Software (Distinguishing Software from Hardware):
1. Software is developed or engineered; it is not manufactured in the classical sense. Although similarities exist between software development and hardware manufacturing, their activities are fundamentally different. High quality in software is achieved through good design, whereas manufacturing introduces quality problems in hardware that do not exist (or are easily corrected) in software. Software costs are concentrated in engineering, meaning software projects cannot be managed as if they were manufacturing projects.
2. Software does not wear out. Hardware exhibits a "bathtub curve" failure rate: high initial failure ("infant mortality"), a steady-state period, and rising failure rates due to physical wear, dust, vibration, and temperature. Software is not susceptible to environmental maladies that cause hardware to wear out. Theoretically, its failure rate curve should flatten. However, undiscovered defects cause early failures, and over its lifetime software undergoes changes. Each change may introduce new defects, causing the failure rate curve to spike and gradually rise — software does not wear out, it deteriorates due to accumulated change side effects.
3. Although the industry is moving toward component-based construction, most software continues to be custom-built. Hardware components are standardized and assembled from catalogs of reusable parts, whereas software components are typically designed and built for specific systems, though reusable patterns and libraries are increasingly adopted.

Software Application Domains: System software, Application software, Engineering/scientific software, Embedded software, Product-line software, Web applications (WebApps), and Artificial intelligence software. Legacy software refers to older programs developed decades ago that still perform critical business functions and must be adapted, enhanced, and maintained to meet new business needs.`,
    keyTerms: [
      'Dual role (product & vehicle)',
      'Engineered, not manufactured',
      'Bathtub curve vs deterioration curve',
      'Custom-built software',
      'Legacy software',
      'Software application domains',
    ],
    keywords: [
      'nature of software',
      'characteristics of software',
      'wear out',
      'deterioration',
      'bathtub curve',
      'hardware vs software',
      'custom-built',
      'legacy software',
      'application domains',
      'what is software',
    ],
    synonyms: ['software characteristics', 'software properties', 'software vs hardware', 'failure curve'],
    adjacentIds: ['mod1-pressman-ch1-importance'],
    diagramRecommended: true,
    diagramTitle: 'Software Failure Rate (Deterioration) vs Hardware Bathtub Curve',
    mermaidDiagram: `flowchart LR
    A[Initial Defects / Infant Mortality] --> B[Corrected Defects & Steady Operation]
    B --> C[Change Request Applied]
    C --> D[Side Effects Introduce New Defects]
    D --> E[Failure Rate Spikes & Software Deteriorates]
    E --> C`,
    comparisonTable: `| Aspect | Hardware | Software |
| --- | --- | --- |
| Creation | Manufactured in factories | Developed / engineered |
| Failure Pattern | Wears out physically over time (bathtub curve) | Does not wear out; deteriorates due to changes and defects |
| Construction | Assembled from standardized, interchangeable components | Mostly custom-built (moving toward component reuse) |
| Cost Concentration | Materials, manufacturing, and engineering | Concentrated primarily in engineering design and development |`,
  },
  {
    id: 'mod1-pressman-ch1-2',
    module: 1,
    moduleTitle: 'Module 1: Software & Software Engineering Foundations',
    textbookId: 'pressman-7e',
    textbook: "Software Engineering: A Practitioner's Approach",
    author: 'Roger S. Pressman',
    edition: '7th Edition',
    chapter: 1,
    chapterTitle: 'Software and Software Engineering',
    section: '1.2',
    sectionTitle: 'The Unique Nature of WebApps',
    topic: 'Unique characteristics and attributes of Web Applications (WebApps)',
    pdfPageNumber: 28,
    printedPageNumber: 7,
    content: `Web Applications (WebApps) have evolved from simple hypertext informational websites into sophisticated computing environments that provide standalone features, computing functions, and content integrated with corporate databases and business applications.

Pressman identifies the following defining attributes that distinguish WebApps from traditional software:
1. Network Intensiveness: A WebApp resides on a network and must serve the needs of a diverse community of clients simultaneously across the Internet or an intranet/extranet.
2. Concurrency: A large number of users may access the WebApp at the exact same time, often executing disparate usage patterns across shared resources.
3. Unpredictable Load: The number of users of a WebApp can vary by orders of magnitude from day to day (e.g., 100 users on Monday, 100,000 users on Thursday during an event).
4. Performance: If a WebApp user must wait too long for access, server-side processing, or client-side formatting and display, they may leave for a competitor.
5. Availability: While 100% availability is rarely demanded, users of popular WebApps expect access 24 hours a day, 7 days a week, 365 days a year.
6. Data Driven: The primary function of many WebApps is to use hypermedia to present text, graphics, audio, and video content to the end user, often retrieving real-time data from databases outside the WebApp itself.
7. Content Sensitive: The quality and aesthetic nature of content remains an important determinant of the overall quality of a WebApp.
8. Continuous Evolution: Unlike conventional application software that evolves over planned releases separated by months or years, WebApps evolve continuously — content and functionality may be updated hourly or daily.
9. Immediacy: WebApps often have compressed time-to-market schedules; getting a WebApp online in days or weeks can be critical to business competitiveness.
10. Security: Because WebApps are available via network access, limiting access to sensitive content and protecting transmitted data are paramount; strong security measures must be engineered into the infrastructure.
11. Aesthetics: An undeniable part of a WebApp's appeal is its look and feel. When an application is designed to market or sell products or ideas, aesthetics can have as much to do with success as technical design.`,
    keyTerms: [
      'Network intensiveness',
      'Concurrency',
      'Unpredictable load',
      'Availability (24/7/365)',
      'Data driven & content sensitive',
      'Continuous evolution & immediacy',
      'Security & aesthetics',
    ],
    keywords: [
      'webapps',
      'web applications',
      'unique nature of webapps',
      'network intensiveness',
      'concurrency',
      'unpredictable load',
      'continuous evolution',
      'immediacy',
      'aesthetics',
    ],
    synonyms: ['web app characteristics', 'web engineering attributes', 'webapp features'],
    adjacentIds: ['mod1-pressman-ch1-1'],
    diagramRecommended: false,
  },
  {
    id: 'mod1-pressman-ch1-importance',
    module: 1,
    moduleTitle: 'Module 1: Software & Software Engineering Foundations',
    textbookId: 'pressman-7e',
    textbook: "Software Engineering: A Practitioner's Approach",
    author: 'Roger S. Pressman',
    edition: '7th Edition',
    chapter: 1,
    chapterTitle: 'Software and Software Engineering',
    section: '1.3 - 1.4',
    sectionTitle: 'Software Engineering & The Software Process',
    topic: 'Definition of software engineering, IEEE definition, layered technology (quality focus, process, methods, tools), and importance',
    pdfPageNumber: 30,
    printedPageNumber: 9,
    content: `Definition of Software Engineering:
The IEEE defines software engineering as:
(1) The application of a systematic, disciplined, quantifiable approach to the development, operation, and maintenance of software; that is, the application of engineering to software.
(2) The study of approaches as in (1).

Software Engineering as a Layered Technology:
Pressman presents software engineering as a layered technology built on four interdependent layers:
1. A Quality Focus (Bedrock Layer): Any engineering approach must rest on an organizational commitment to quality. Total quality management, Six Sigma, and continuous process improvement foster a culture that drives increasingly effective approaches to software engineering.
2. Process Layer: The foundation for software engineering is the process layer. The software process is the glue that holds the technology layers together and enables rational and timely development of computer software. Process defines a framework that establishes the context in which technical methods are applied, work products (models, documents, data, reports, forms) are produced, milestones are established, quality is ensured, and change is properly managed.
3. Methods Layer: Software engineering methods provide the technical "how-to's" for building software. Methods encompass a broad array of tasks including communication, requirements analysis, design modeling, program construction, testing, and support.
4. Tools Layer: Software engineering tools provide automated or semi-automated support for the process and the methods. When tools are integrated so that information created by one tool can be used by another, a system for the support of software development, called Computer-Aided Software Engineering (CASE), is established.

Why Software Engineering is Important:
- It brings structure, discipline, manageability, and repeatable engineering practices to complex software projects.
- It mitigates the software crisis where projects run over budget, miss schedules, and suffer poor quality.
- It enables teams to build reliable, maintainable, scalable software systems that accurately satisfy stakeholder requirements.
- It integrates process, technical methods, and automated tools around a continuous commitment to quality.`,
    keyTerms: [
      'IEEE Definition',
      'Layered technology',
      'Quality focus (bedrock)',
      'Process layer (glue)',
      'Methods layer (how-tos)',
      'Tools layer (CASE)',
    ],
    keywords: [
      'software engineering',
      'definition of software engineering',
      'explain software engineering',
      'what is software engineering',
      'importance of software engineering',
      'layered technology',
      'ieee definition',
      'quality focus',
      'process layer',
      'methods layer',
      'tools layer',
      'case',
    ],
    synonyms: ['software engineering layers', 'layered architecture of software engineering', 'why software engineering'],
    adjacentIds: ['mod1-pressman-ch1-1', 'mod1-pressman-ch1-3'],
    diagramRecommended: true,
    diagramTitle: 'Software Engineering Layered Technology',
    mermaidDiagram: `flowchart TB
    T[Tools Layer - Automated & CASE Support] --> M[Methods Layer - Technical How-Tos]
    M --> P[Process Layer - Framework & Glue]
    P --> Q[A Quality Focus - Organizational Bedrock]`,
  },
  {
    id: 'mod1-pressman-ch1-3',
    module: 1,
    moduleTitle: 'Module 1: Software & Software Engineering Foundations',
    textbookId: 'pressman-7e',
    textbook: "Software Engineering: A Practitioner's Approach",
    author: 'Roger S. Pressman',
    edition: '7th Edition',
    chapter: 1,
    chapterTitle: 'Software and Software Engineering',
    section: '1.5 - 1.6',
    sectionTitle: 'Software Engineering Practice & Software Myths',
    topic: 'Polya-inspired practice essence and Management, Customer, and Practitioner software myths',
    pdfPageNumber: 38,
    printedPageNumber: 17,
    content: `Essence of Software Engineering Practice (Adapted from George Polya):
1. Understand the problem (communication and analysis): Identify stakeholders, unknowns, data/functions, and whether the problem can be partitioned.
2. Plan a solution (modeling and software design): Check if similar problems were solved before, identify reusable patterns, and represent the solution with design models.
3. Carry out the plan (code generation): Verify the code against the design and review components for correctness.
4. Examine the result for accuracy (testing and quality assurance): Test each component and validate the software against customer requirements.

Software Myths (Erroneous beliefs held by managers, customers, and practitioners):
1. Management Myths:
   - Myth: "We already have a book full of standards and procedures for building software. Doesn't that provide my people with everything they need to know?" Reality: Standards books are often unused, outdated, or unadaptable to modern practice.
   - Myth: "If we get behind schedule, we can add more programmers and catch up" (the Mongolian Horde concept). Reality (Brooks' Law): Adding people to a late software project makes it later because new staff require training time from existing developers and increase communication paths.
   - Myth: "If I decide to outsource the software project to a third party, I can relax and let that firm build it." Reality: An organization that cannot manage and control software projects internally will struggle to manage outsourced projects.
2. Customer Myths:
   - Myth: "A general statement of objectives is sufficient to begin writing programs — we can fill in the details later." Reality: Ambiguous initial statements lead to major rework; formal, iterative communication is needed to stabilize requirements.
   - Myth: "Software requirements continually change, but change can be easily accommodated because software is flexible." Reality: The impact of change rises dramatically the later it occurs in the development lifecycle.
3. Practitioner's Myths:
   - Myth: "Once we write the program and get it to work, our job is done." Reality: 60% to 80% of all effort expended on software occurs after it is first delivered to the customer (support and maintenance).
   - Myth: "Until I get the program 'running' I have no way of assessing its quality." Reality: Technical reviews applied early in modeling find defects far more cheaply than testing alone.
   - Myth: "The only deliverable work product for a successful project is the working program." Reality: A working program is only one part of a software configuration that includes models, documentation, and support plans.`,
    keyTerms: [
      'Essence of practice (4 steps)',
      "Brooks' Law",
      'Management myths',
      'Customer myths',
      "Practitioner's myths",
      'Technical reviews',
    ],
    keywords: [
      'software myths',
      'brooks law',
      'management myths',
      'customer myths',
      'practitioner myths',
      'essence of practice',
      'software practice',
    ],
    synonyms: ['polya steps', 'misconceptions in software engineering'],
    adjacentIds: ['mod1-pressman-ch1-importance'],
    diagramRecommended: false,
  },
  {
    id: 'mod1-pressman-ch2-1',
    module: 1,
    moduleTitle: 'Module 1: Software & Software Engineering Foundations',
    textbookId: 'pressman-7e',
    textbook: "Software Engineering: A Practitioner's Approach",
    author: 'Roger S. Pressman',
    edition: '7th Edition',
    chapter: 2,
    chapterTitle: 'Process Models',
    section: '2.1 - 2.2',
    sectionTitle: 'A Generic Process Model & Process Assessment',
    topic: 'Generic software process framework, five framework activities, umbrella activities, and process flow patterns',
    pdfPageNumber: 52,
    printedPageNumber: 31,
    content: `A software process is a collection of work activities, actions, and tasks performed when some work product is to be created. Each activity strives to achieve a broad objective and is populated by software engineering actions (such as architectural design), which in turn comprise task sets (specific work tasks, work products, quality assurance points, and milestones).

Five Generic Process Framework Activities:
1. Communication: Heavy collaboration with the customer and stakeholders to understand project objectives and gather requirements that define software features and functions.
2. Planning: Creates a "map" (software project plan) defining technical tasks, likely risks, required resources, work products to be produced, and a work schedule.
3. Modeling: Encompasses creating models (requirements models and design models) that allow developers and customers to better understand software requirements and the design that will achieve them.
4. Construction: Combines code generation (manual or automated) and the testing required to uncover errors in the code.
5. Deployment: Software (as a complete entity or partially completed increment) is delivered to the customer, who evaluates the delivered product and provides feedback.

Umbrella Activities (Applied throughout the entire software process):
1. Software project tracking and control: Allows the team to assess progress against the project plan and take corrective action.
2. Risk management: Assesses risks that may affect the outcome of the project or product quality.
3. Software quality assurance (SQA): Defines and conducts activities required to ensure software quality.
4. Technical reviews: Assesses software engineering work products to uncover and remove errors before they propagate.
5. Measurement: Defines and collects process, project, and product measures to assist in delivering software that meets needs.
6. Software configuration management (SCM): Manages the effects of change throughout the software process.
7. Reusability management: Defines criteria for work product reuse and establishes mechanisms to achieve reusable components.
8. Work product preparation and production: Encompasses activities required to create models, documents, logs, forms, and lists.

Process Flow Patterns (How activities are organized in sequence and time):
- Linear process flow: Executes the five activities in strict sequence from communication through deployment.
- Iterative process flow: Repeats one or more activities before proceeding to the next.
- Evolutionary process flow: Executes activities in a circular manner; each circuit leads to a more complete version of the software.
- Parallel process flow: Executes one or more activities in parallel with other activities (e.g., modeling one aspect while constructing another).`,
    keyTerms: [
      'Communication, Planning, Modeling, Construction, Deployment',
      'Umbrella activities',
      'Task sets',
      'Process flow (Linear, Iterative, Evolutionary, Parallel)',
      'SQA & SCM',
    ],
    keywords: [
      'sdlc',
      'software development life cycle',
      'software development lifecycle',
      'software process',
      'generic process model',
      'process framework',
      'framework activities',
      'umbrella activities',
      'process flow',
      'communication',
      'planning',
      'modeling',
      'construction',
      'deployment',
    ],
    synonyms: ['sdlc', 'software development life cycle', 'process framework diagram', 'generic process framework', 'software process activities'],
    adjacentIds: ['mod1-pressman-ch2-2', 'mod1-pressman-ch2-3'],
    diagramRecommended: true,
    diagramTitle: 'Generic Software Process Framework & Umbrella Activities',
    mermaidDiagram: `flowchart LR
    U[Umbrella Activities: Tracking, Risk Mgmt, SQA, Technical Reviews, SCM, Measurement] -.-> C
    C[1. Communication] --> P[2. Planning]
    P --> M[3. Modeling]
    M --> Co[4. Construction]
    Co --> D[5. Deployment]`,
  },
  {
    id: 'mod1-pressman-ch2-2',
    module: 1,
    moduleTitle: 'Module 1: Software & Software Engineering Foundations',
    textbookId: 'pressman-7e',
    textbook: "Software Engineering: A Practitioner's Approach",
    author: 'Roger S. Pressman',
    edition: '7th Edition',
    chapter: 2,
    chapterTitle: 'Process Models',
    section: '2.4',
    sectionTitle: 'Prescriptive Process Models (Waterfall, V-Model & Incremental)',
    topic: 'Waterfall model (classic life cycle), V-model, Incremental process model, working, advantages, and limitations',
    pdfPageNumber: 64,
    printedPageNumber: 43,
    content: `Prescriptive process models advocate an orderly approach to software engineering by prescribing a defined set of process elements (framework activities, actions, tasks, work products, quality assurance, and change control).

1. The Waterfall Model (Classic Life Cycle):
- Concept & Flow: The oldest paradigm for software engineering, suggesting a systematic, sequential approach that begins with customer specification of requirements and progresses sequentially through Communication (project initiation, requirements gathering) → Planning (estimating, scheduling, tracking) → Modeling (analysis, design) → Construction (code, test) → Deployment (delivery, support, feedback).
- V-Model Variant: Depicts the relationship of quality assurance actions to communication, modeling, and construction actions; as a team moves down the left side of the V, basic problem requirements are refined into detailed technical representations, and moving up the right side executes tests (unit, integration, system, acceptance) validating each modeling level.
- When Appropriate: Useful in situations where requirements are well defined and reasonably stable, and work flows from communication through deployment in a reasonably linear fashion (e.g., well-understood enhancements to an existing system).
- Advantages: Easy to understand and manage; enforces clear documentation and milestones at the end of every phase; works well when requirements are stable.
- Limitations / Problems Encountered:
  1. Real projects rarely follow the sequential flow proposed by the model; iteration always occurs and creates confusion in a rigid waterfall schedule.
  2. It is often difficult for the customer to state all requirements explicitly upfront; the waterfall model requires this and struggles with natural uncertainty at the beginning.
  3. The customer must have patience because a working version of the program will not be available until late in the project time-span, meaning a major blunder undetected until review can be disastrous.
  4. Often leads to "blocking states" where some project team members must wait for other members to complete dependent tasks.

2. The Incremental Process Model:
- Concept & Flow: Combines elements of linear and parallel process flows. It applies linear sequences in a staggered fashion as calendar time progresses. Each linear sequence produces deliverable "increments" of the software.
- Working: The first increment is often a core product addressing basic requirements while supplementary features remain undelivered. The core product is used by the customer, and a plan is developed for the next increment based on evaluation feedback. This continues until the complete product is produced.
- Advantages: Delivers operational software early; useful when staffing is unavailable for a complete implementation by a business deadline; technical risks can be managed incrementally across builds.`,
    keyTerms: [
      'Waterfall Model (Classic Life Cycle)',
      'V-Model',
      'Incremental Process Model',
      'Core product & increments',
      'Blocking states',
      'Sequential flow',
    ],
    keywords: [
      'waterfall model',
      'classic life cycle',
      'v-model',
      'incremental model',
      'prescriptive process models',
      'sequential',
      'waterfall advantages',
      'waterfall disadvantages',
      'waterfall diagram',
    ],
    synonyms: ['waterfall process', 'linear sequential model', 'incremental development'],
    adjacentIds: ['mod1-pressman-ch2-1', 'mod1-pressman-ch2-3'],
    diagramRecommended: true,
    diagramTitle: 'The Waterfall Model (Classic Life Cycle)',
    mermaidDiagram: `flowchart TB
    A[Communication: Project Initiation & Requirements Gathering] --> B[Planning: Estimating, Scheduling & Tracking]
    B --> C[Modeling: Analysis & Design]
    C --> D[Construction: Code Generation & Testing]
    D --> E[Deployment: Delivery, Support & Feedback]`,
    comparisonTable: `| Feature | Waterfall Model | Incremental Model |
| --- | --- | --- |
| Flow Structure | Single linear sequential pass | Staggered linear passes delivering increments |
| Working Software Delivery | Only at the end of the entire project | Early delivery starting with core product (Increment 1) |
| Requirement Flexibility | Assumes stable, complete requirements upfront | Better handles evolving features across increments |
| Risk & Feedback | Late customer feedback; higher late-stage risk | Early customer evaluation after each increment |`,
  },
  {
    id: 'mod1-pressman-ch2-3',
    module: 1,
    moduleTitle: 'Module 1: Software & Software Engineering Foundations',
    textbookId: 'pressman-7e',
    textbook: "Software Engineering: A Practitioner's Approach",
    author: 'Roger S. Pressman',
    edition: '7th Edition',
    chapter: 2,
    chapterTitle: 'Process Models',
    section: '2.5 - 2.6',
    sectionTitle: 'Evolutionary, Concurrent & Unified Process Models',
    topic: 'Prototyping, Spiral Model, Concurrent Development Model, and Unified Process (UP)',
    pdfPageNumber: 72,
    printedPageNumber: 51,
    content: `Evolutionary process models are iterative in nature and enable software engineers to develop increasingly more complete versions of the software over time.

1. Prototyping Model:
- Begins with communication to define overall objectives and known requirements. A quick plan and quick design focus on visible aspects of the software (UI layouts, output formats), leading to construction of a prototype. The prototype is deployed and evaluated by stakeholders, refining requirements iteratively.
- Caution: Developers often compromise design or implementation quality to build a prototype quickly and then mistakenly keep the prototype as the production system.

2. The Spiral Model (Barry Boehm):
- Couples the iterative nature of prototyping with the controlled and systematic aspects of the waterfall model. Software is developed in a series of evolutionary releases. During early iterations, the release might be a model or prototype; in later iterations, increasingly complete versions are engineered.
- Structure: Divided into framework activities around a spiral. As the team moves clockwise around each circuit (starting from the center), it passes through Communication → Planning → Modeling → Construction → Deployment, with explicit risk analysis at every pass.
- Strengths: Realistic approach for large-scale systems and software; uses prototyping as a risk-reduction mechanism at any stage; explicitly addresses risk management at every loop.
- Weaknesses: Can be hard to convince customers that the evolutionary approach is controllable; demands substantial risk assessment expertise.

3. Concurrent Models (Concurrent Engineering):
- Allows a software team to represent iterative and concurrent elements of any process model. Activities (such as Modeling) exist in states simultaneously (e.g., inactive, under development, awaiting changes, under review, baselined, done). Events trigger transitions between states rather than rigid linear sequencing.

4. The Unified Process (UP):
- A "use-case driven, architecture-centric, iterative and incremental" software process aligned with UML. Consists of four major phases (Inception, Elaboration, Construction, Transition) plus Production.`,
    keyTerms: [
      'Prototyping Model',
      'Spiral Model (Barry Boehm)',
      'Risk analysis at every loop',
      'Concurrent Models',
      'Unified Process (Inception, Elaboration, Construction, Transition)',
    ],
    keywords: [
      'evolutionary models',
      'spiral model',
      'prototyping model',
      'concurrent process models',
      'unified process',
      'risk analysis',
    ],
    synonyms: ['boehm spiral', 'iterative prototyping', 'up phases'],
    adjacentIds: ['mod1-pressman-ch2-1', 'mod1-pressman-ch2-2'],
    diagramRecommended: true,
    diagramTitle: 'Spiral Model Iterative Cycle',
    mermaidDiagram: `flowchart LR
    A[Communication] --> B[Planning & Risk Analysis]
    B --> C[Modeling]
    C --> D[Construction]
    D --> E[Deployment & Customer Evaluation]
    E -->|Next Evolutionary Loop| A`,
  },

  // ==========================================
  // MODULE 2: Pressman Chapters 5, 6, 7
  // ==========================================
  {
    id: 'mod2-pressman-ch5-1',
    module: 2,
    moduleTitle: 'Module 2: Requirements Engineering & Modeling',
    textbookId: 'pressman-7e',
    textbook: "Software Engineering: A Practitioner's Approach",
    author: 'Roger S. Pressman',
    edition: '7th Edition',
    chapter: 5,
    chapterTitle: 'Understanding Requirements',
    section: '5.1 - 5.2, 5.5 - 5.7',
    sectionTitle: 'Requirements Engineering Tasks & Establishing the Groundwork',
    topic: 'Seven Requirements Engineering tasks (Inception to Requirements Management) and Establishing Groundwork',
    pdfPageNumber: 145,
    printedPageNumber: 124,
    content: `Requirements Engineering (RE) is a major software engineering action that begins during the communication activity and continues into the modeling activity. It provides the appropriate mechanism for understanding what the customer wants, analyzing need, assessing feasibility, negotiating a reasonable solution, specifying the solution unambiguously, validating the specification, and managing the requirements as they are transformed into an operational system.

The Seven Distinct Tasks of Requirements Engineering:
1. Inception: Establishes a basic understanding of the problem, the people who want a solution, the nature of the desired solution, and the effectiveness of preliminary communication and collaboration between stakeholders and the software team.
2. Elicitation: Gathers requirements from stakeholders by asking what the objectives are, what is to be accomplished, how the system fits business needs, and how it will be used day to day. Overcomes problems of scope, understanding, and volatility.
3. Elaboration: Expands and refines the information obtained during inception and elicitation to develop a refined requirements model identifying all aspects of software function, behavior, and information.
4. Negotiation: Reconciles conflicts among multiple stakeholders where demands exceed budget/schedule or conflict with each other; prioritizes requirements, assesses cost and risk, and reaches win-win compromises.
5. Specification: Produces the final work product of requirements engineering — which may be a written document, a set of graphical models, a formal mathematical model, a collection of usage scenarios, a prototype, or a combination.
6. Validation: Assesses the quality of the specification to ensure all requirements are stated unambiguously, inconsistencies/omissions/errors are detected and corrected, and work products conform to standards (primarily via formal technical reviews).
7. Requirements Management: A set of activities that helps the project team identify, control, and track requirements and changes to requirements at any time as the project proceeds (often using traceability tables).

Establishing the Groundwork:
- Identifying Stakeholders: Anyone who benefits directly or indirectly from the system (business managers, product managers, marketing, internal/external customers, end users, consultants, product engineers, support/maintenance engineers).
- Recognizing Multiple Viewpoints: Different stakeholders hold different perspectives and expectations that must be categorized and reconciled.
- Working Toward Collaboration: Identifying areas of commonality and areas of conflict or inconsistency across stakeholders.
- Asking the First Questions: Context-free questions focusing on the customer, overall goals, benefits, and effectiveness of the meeting.`,
    keyTerms: [
      'Inception',
      'Elicitation',
      'Elaboration',
      'Negotiation',
      'Specification',
      'Validation',
      'Requirements Management',
      'Stakeholders & multiple viewpoints',
    ],
    keywords: [
      'requirements engineering',
      'requirements engineering tasks',
      'inception',
      'elaboration',
      'negotiation',
      'specification',
      'validation',
      'requirements management',
      'groundwork',
      'stakeholders',
    ],
    synonyms: ['re activities', 'requirements process', 'requirements lifecycle', '7 tasks of re'],
    adjacentIds: ['mod2-pressman-ch5-elicitation', 'mod2-pressman-ch5-usecases'],
    diagramRecommended: true,
    diagramTitle: 'Requirements Engineering Process Flowchart',
    mermaidDiagram: `flowchart LR
    A[1. Inception] --> B[2. Elicitation]
    B --> C[3. Elaboration]
    C --> D[4. Negotiation]
    D --> E[5. Specification]
    E --> F[6. Validation]
    F --> G[7. Requirements Management]
    F -.->|Errors or Changes| C`,
  },
  {
    id: 'mod2-pressman-ch5-elicitation',
    module: 2,
    moduleTitle: 'Module 2: Requirements Engineering & Modeling',
    textbookId: 'pressman-7e',
    textbook: "Software Engineering: A Practitioner's Approach",
    author: 'Roger S. Pressman',
    edition: '7th Edition',
    chapter: 5,
    chapterTitle: 'Understanding Requirements',
    section: '5.3',
    sectionTitle: 'Eliciting Requirements',
    topic: 'Requirements elicitation techniques: Collaborative Requirements Gathering, QFD, Usage Scenarios, and Elicitation Work Products',
    pdfPageNumber: 150,
    printedPageNumber: 129,
    content: `Requirements elicitation (also called requirements gathering) combines elements of problem solving, elaboration, negotiation, and specification. Pressman highlights four major structured approaches to elicit requirements effectively:

1. Collaborative Requirements Gathering (Facilitated Application Specification Techniques - FAST):
   - Meetings are conducted and attended by both software engineers and other stakeholders.
   - Rules for preparation and participation are established, and an agenda is suggested that is formal enough to cover all important points yet informal enough to encourage free flow of ideas.
   - A "facilitator" (customer, developer, or outsider) controls the meeting.
   - A "definition mechanism" (worksheets, flip charts, wall stickers, electronic bulletin boards) is used.
   - Goal: Identify the problem, propose elements of the solution, negotiate different approaches, and specify a preliminary set of solution requirements.
   - Prior to the meeting, attendees generate lists of objects, services, constraints, and performance criteria, which are combined into consensus lists during the workshop.

2. Quality Function Deployment (QFD):
   - A quality management technique that translates the needs of the customer into technical requirements for software. QFD concentrates on maximizing customer satisfaction from the software engineering process and emphasizes understanding what is valuable to the customer.
   - Three Types of Requirements in QFD:
     a) Normal requirements: Objectives and goals stated explicitly for a product or system during meetings with the customer. If present, the customer is satisfied (e.g., requested graphical displays, specific system functions).
     b) Expected requirements: Implicit requirements so fundamental that the customer does not explicitly state them; their absence causes significant dissatisfaction (e.g., ease of human/machine interaction, operational correctness, reliability, ease of installation).
     c) Exciting requirements: Features that go beyond the customer's expectations and prove to be very satisfying when present (e.g., unexpected helpful capabilities like automatic synchronization or intelligent features).
   - Uses function deployment, information deployment, and task deployment alongside value analysis.

3. Usage Scenarios:
   - As requirements are gathered, the team develops scenarios (which form the basis for use cases) describing how end users and other actors interact with the system across specific situations.

4. Elicitation Work Products:
   - Output varies with system size, typically including: a statement of need and feasibility, a bounded statement of scope, a list of customers/users/stakeholders, a description of the system's technical environment, a list of requirements and domain constraints, usage scenarios, and any prototypes developed to better define requirements.`,
    keyTerms: [
      'Collaborative Requirements Gathering (FAST)',
      'Quality Function Deployment (QFD)',
      'Normal, Expected, and Exciting requirements',
      'Usage scenarios',
      'Elicitation work products',
      'Facilitator & definition mechanism',
    ],
    keywords: [
      'requirements elicitation',
      'eliciting requirements',
      'collaborative requirements gathering',
      'qfd',
      'quality function deployment',
      'normal requirements',
      'expected requirements',
      'exciting requirements',
      'elicitation work products',
    ],
    synonyms: ['requirements gathering', 'fast meetings', 'elicitation techniques'],
    adjacentIds: ['mod2-pressman-ch5-1', 'mod2-pressman-ch5-usecases'],
    diagramRecommended: true,
    diagramTitle: 'Requirements Elicitation Activities Flowchart',
    mermaidDiagram: `flowchart TB
    A[Establish Groundwork & Identify Stakeholders] --> B[Collaborative Gathering Meeting - FAST]
    B --> C[Create Lists: Objects, Services, Constraints, Criteria]
    C --> D[Apply QFD: Normal, Expected & Exciting Requirements]
    D --> E[Develop Usage Scenarios & Prototypes]
    E --> F[Produce Elicitation Work Products & Scope Statement]`,
  },
  {
    id: 'mod2-pressman-ch5-usecases',
    module: 2,
    moduleTitle: 'Module 2: Requirements Engineering & Modeling',
    textbookId: 'pressman-7e',
    textbook: "Software Engineering: A Practitioner's Approach",
    author: 'Roger S. Pressman',
    edition: '7th Edition',
    chapter: 5,
    chapterTitle: 'Understanding Requirements',
    section: '5.4',
    sectionTitle: 'Developing Use Cases',
    topic: 'Use case modeling: actors, primary vs secondary actors, use-case template, scenarios, exceptions, and example',
    pdfPageNumber: 155,
    printedPageNumber: 134,
    content: `Developing Use Cases:
A use case tells a stylized story about how an end user (playing one of a number of possible roles) interacts with the system under a specific set of circumstances. It captures a contract describing the system's behavior under various conditions as it responds to a request from a stakeholder.

Key Elements of Use Case Modeling:
1. Actors: Represent the different roles that people (or external devices/systems) play as the system operates. An actor communicates with the system and uses it to perform a function.
   - Primary actors: Interact to achieve required system function and derive the intended benefit from the system (they work directly and frequently with the software).
   - Secondary actors: Support the system so that primary actors can do their work.
2. Developing a Use Case (Questions answered by a use case):
   - Who is the primary actor, and who are secondary actors?
   - What are the actor's goals?
   - What preconditions should exist before the story begins?
   - What main tasks or functions are performed by the actor?
   - What exceptions might be considered as the story is described?
   - What variations in the actor's interaction are possible?
   - What system information will the actor acquire, produce, or change?
   - Will the actor have to inform the system about changes in the external environment?
   - What information does the actor desire from the system?
   - Does the actor wish to be informed about unexpected changes?
3. Use-Case Template Structure:
   - Use-Case Name, Primary Actor, Goal in Context, Preconditions, Trigger, Scenario (numbered step-by-step main flow), Exceptions (alternative/error flows), Priority, When Available, Frequency of Use, Channel to Actor, Secondary Actors, Open Issues.
4. Textbook Example (SafeHome Home Security System — Pressman):
   - Use Case: Access camera surveillance via the Internet (ACS-DCV).
   - Actor: Homeowner.
   - Main Scenario: Homeowner logs into SafeHome site, enters user ID and passwords, selects "surveillance", selects specific camera or floor plan icon, views streaming video output.
   - Exceptions: Invalid ID/password, camera unresponsive or system busy.`,
    keyTerms: [
      'Use case',
      'Primary actors vs Secondary actors',
      'Preconditions & Trigger',
      'Main scenario & Exceptions',
      'Use-case template',
      'SafeHome example',
    ],
    keywords: [
      'use case',
      'use cases',
      'use case modeling',
      'use case modelling',
      'actors',
      'primary actor',
      'secondary actor',
      'scenario',
      'use case diagram',
      'safehome',
    ],
    synonyms: ['use-case template', 'actor interaction', 'developing use cases'],
    adjacentIds: ['mod2-pressman-ch6-1', 'mod2-pressman-ch5-elicitation'],
    diagramRecommended: true,
    diagramTitle: 'Use Case Diagram Example (SafeHome Surveillance System)',
    mermaidDiagram: `flowchart LR
    H((Homeowner - Primary Actor)) --> UC1([Log In to System])
    H --> UC2([Select Surveillance Function])
    H --> UC3([Select Camera / Floor Plan])
    H --> UC4([View Camera Output])
    UC4 -.->|extends on error| UC5([Handle Camera Fault / Invalid Password])
    CAM((Camera Hardware - Secondary Actor)) --- UC4`,
  },
  {
    id: 'mod2-pressman-ch6-1',
    module: 2,
    moduleTitle: 'Module 2: Requirements Engineering & Modeling',
    textbookId: 'pressman-7e',
    textbook: "Software Engineering: A Practitioner's Approach",
    author: 'Roger S. Pressman',
    edition: '7th Edition',
    chapter: 6,
    chapterTitle: 'Requirements Modeling: Scenarios, Information, and Analysis Classes',
    section: '6.1 - 6.5',
    sectionTitle: 'Scenario-Based, Data & Flow-Oriented Modeling',
    topic: 'Scenario-based UML modeling (use cases, activity & swimlane diagrams), Data modeling (ERDs), and Flow-oriented modeling (DFDs)',
    pdfPageNumber: 180,
    printedPageNumber: 159,
    content: `Requirements modeling creates technical representations of what the software must do from three complementary views:

1. Scenario-Based Modeling (with UML):
   - Supplements textual use cases with graphical UML diagrams:
   - UML Activity Diagram: Supplements the use case by providing a graphical representation of the flow of interaction within a specific scenario (rounded rectangles for functions, arrows for flow, diamonds for branching decisions, solid horizontal bars for parallel activities).
   - Swimlane Diagrams: A variation of the activity diagram that depicts the flow of activities described by the use case and indicates WHICH actor or analysis class has responsibility for the action described by an activity rectangle (organized in vertical columns/lanes).

2. Data Modeling Concepts:
   - Defines all data objects processed within the system, the relationships between data objects, and other information pertinent to the relationships.
   - Data Objects: Representation of composite information understood by software (e.g., Person, Car) having attributes.
   - Data Attributes: Define the properties of a data object (name an instance, describe the instance, or make reference to another instance).
   - Relationships: Indicate how data objects are connected to one another (represented using Entity Relationship Diagrams — ERDs with cardinality and modality).

3. Flow-Oriented Modeling:
   - Represents how data objects are transformed as they move through the system using Data Flow Diagrams (DFDs).
   - Elements of a DFD: External entities (rectangles), processes/transforms (circles/bubbles), data flows (labeled arrows), and data stores (parallel lines).
   - Context-level DFD (Level 0) represents the entire software system as a single bubble with input and output data; Level 1 and Level 2 DFDs refine processes progressively.`,
    keyTerms: [
      'UML Activity Diagram',
      'Swimlane Diagram',
      'Data Objects, Attributes & Relationships (ERD)',
      'Data Flow Diagrams (DFD Level 0, 1, 2)',
      'Cardinality & Modality',
    ],
    keywords: [
      'scenario-based modeling',
      'uml models',
      'activity diagram',
      'swimlane diagram',
      'data modeling',
      'erd',
      'entity relationship',
      'flow-oriented modeling',
      'dfd',
      'data flow diagram',
    ],
    synonyms: ['requirements modeling', 'information modeling', 'process specification'],
    adjacentIds: ['mod2-pressman-ch5-usecases', 'mod2-pressman-ch7-1'],
    diagramRecommended: true,
    diagramTitle: 'Data Flow & Requirements Modeling Views',
    mermaidDiagram: `flowchart LR
    EXT[External Entity / User] -->|Input Data Flow| P1((Process 1: Validate Request))
    P1 -->|Query| DS[(Data Store)]
    DS -->|Record| P1
    P1 -->|Processed Data| P2((Process 2: Generate Output))
    P2 -->|Result Flow| EXT`,
  },
  {
    id: 'mod2-pressman-ch7-1',
    module: 2,
    moduleTitle: 'Module 2: Requirements Engineering & Modeling',
    textbookId: 'pressman-7e',
    textbook: "Software Engineering: A Practitioner's Approach",
    author: 'Roger S. Pressman',
    edition: '7th Edition',
    chapter: 7,
    chapterTitle: 'Requirements Modeling: Flow, Behavior, Patterns, and WebApps',
    section: '7.1 - 7.3',
    sectionTitle: 'Class-Based, Behavioral & State Modeling',
    topic: 'Class-based modeling (identifying analysis classes, CRC cards, class diagrams) and Behavioral modeling (state diagrams)',
    pdfPageNumber: 215,
    printedPageNumber: 194,
    content: `1. Class-Based Modeling:
   - Represents the objects that the system will manipulate, the operations (methods) applied to the objects to effect the manipulation, relationships (some hierarchical) between the objects, and collaborations that occur between defined classes.
   - Identifying Analysis Classes (Grammatical Parse): Examine usage scenarios and underline nouns (potential classes such as External entities, Things, Occurrences/events, Roles, Organizational units, Places, Structures) and verbs (potential operations). Selection characteristics include retained information, needed services, multiple attributes, common attributes/operations, and essential requirements.
   - Class-Responsibility-Collaborator (CRC) Modeling: Provides a simple means for identifying and organizing classes relevant to system or product requirements. Each CRC index card lists: Class Name, Responsibilities (attributes & operations), and Collaborators (other classes it interacts with to fulfill responsibilities).
   - Associations & Dependencies: UML Class Diagrams depict class attributes, methods, multiplicity (1..1, 0..*, 1..*), and dependencies.

2. Behavioral Modeling:
   - Indicates how software will respond to external events or stimuli.
   - Steps to create a behavioral model:
     1. Evaluate all use cases to fully understand the sequence of interaction within the system.
     2. Identify events that drive the interaction sequence and understand how these events relate to specific objects.
     3. Create a sequence for each use case.
     4. Build a State Diagram (UML State Machine Diagram) for the system.
     5. Review the behavioral model to verify accuracy and consistency.
   - State Representations: Passive states (current status of all attributes of an object) and Active states (current status of an object as it undergoes a continuing transformation or processing). An event (trigger) causes a transition from one state to another, optionally guarded by a condition and producing an action.`,
    keyTerms: [
      'Analysis classes & Grammatical parse',
      'CRC (Class-Responsibility-Collaborator) cards',
      'UML Class Diagram & Multiplicity',
      'Behavioral modeling',
      'Active vs Passive states',
      'UML State Diagram & Transitions',
    ],
    keywords: [
      'class-based modeling',
      'class diagram',
      'crc cards',
      'analysis classes',
      'behavioral modeling',
      'state modeling',
      'state diagram',
      'transitions',
    ],
    synonyms: ['object oriented modeling', 'uml class', 'state machine diagram'],
    adjacentIds: ['mod2-pressman-ch6-1'],
    diagramRecommended: true,
    diagramTitle: 'UML Behavioral State Transition Flow',
    mermaidDiagram: `stateDiagram-v2
    [*] --> Idle
    Idle --> Authenticating: User Enters Credentials
    Authenticating --> ActiveSession: Valid Password [Authorized]
    Authenticating --> ErrorState: Invalid Password [Attempts < 3]
    ErrorState --> Idle: Reset Prompt
    ActiveSession --> [*]: Logout / Timeout`,
  },

  // ==========================================
  // MODULE 3: Pressman Chapters 3 & 4
  // ==========================================
  {
    id: 'mod3-pressman-ch3-1',
    module: 3,
    moduleTitle: 'Module 3: Agile Development',
    textbookId: 'pressman-7e',
    textbook: "Software Engineering: A Practitioner's Approach",
    author: 'Roger S. Pressman',
    edition: '7th Edition',
    chapter: 3,
    chapterTitle: 'Agile Development',
    section: '3.1 - 3.6',
    sectionTitle: 'Agility, Cost of Change, Extreme Programming (XP) & Scrum',
    topic: 'Agility, flattening the cost of change curve, Agile Manifesto, Extreme Programming (XP) values and practices, and Scrum',
    pdfPageNumber: 95,
    printedPageNumber: 74,
    content: `1. What is Agility?
   - Agility is more than effective response to change; it encourages team structures and attitudes that make communication (among team members, technologists, businesspeople, software engineers and managers) more facile. It emphasizes rapid delivery of operational software and de-emphasizes intermediate work products, viewing the customer as a vital part of the team.
   - Agility and the Cost of Change: Conventional software engineering wisdom holds that the cost of change increases nonlinearly (exponentially) as a project progresses. Agile proponents argue that a well-designed agile process "flattens" the cost-of-change curve through incremental delivery, continuous unit/acceptance testing, and pair programming, allowing a team to accommodate changes late in a software project without dramatic cost and time impact.

2. What is an Agile Process?
   - Driven by customer description of what is required; recognizes that plans are short-lived; develops software iteratively with heavy emphasis on construction activities; delivers multiple "software increments"; and adapts as changes occur.
   - Built upon the Agile Manifesto's four core values: Individuals and interactions over processes and tools; Working software over comprehensive documentation; Customer collaboration over contract negotiation; Responding to change over following a plan.

3. Extreme Programming (XP):
   - The most widely used approach to agile software development (proposed by Kent Beck).
   - XP Values: Communication, Simplicity, Feedback, Courage, and Respect.
   - XP Process & Core Practices:
     a) Planning: Customer writes "user stories" on index cards, assigns value/priority, and the team estimates cost in weeks; stories are grouped into releases.
     b) Design: Follows the KIS (Keep It Simple) principle, uses CRC cards, creates "spike solutions" (quick prototypes) for difficult design problems, and encourages continuous Refactoring (modifying internal structure without altering external behavior).
     c) Coding: Emphasizes Test-Driven Development (TDD — writing unit tests before writing the production code) and Pair Programming (two programmers working together at one computer workstation for real-time problem solving and quality assurance).
     d) Testing: Automated unit tests run frequently for continuous integration; customer acceptance tests validate overall features.

4. Scrum (Other Agile Process Models):
   - Developed by Schwaber and Sutherland. Organizes work into Product Backlog (prioritized list of requirements), Sprints (fixed time-boxed work units, typically 30 days/2–4 weeks), Scrum Meetings (short 15-minute daily standup meetings answering what was done, what obstacles exist, and what is planned next), and Demos (delivering the software increment to the customer for evaluation).`,
    keyTerms: [
      'Agility & Flattened Cost of Change Curve',
      'Agile Manifesto (4 values)',
      'Extreme Programming (XP)',
      'XP Values (Communication, Simplicity, Feedback, Courage, Respect)',
      'User Stories, Refactoring, TDD, Pair Programming',
      'Scrum (Product Backlog, Sprints, Daily Scrum, Demos)',
    ],
    keywords: [
      'agile',
      'agile development',
      'agility',
      'cost of change',
      'extreme programming',
      'xp',
      'scrum',
      'test-driven development',
      'tdd',
      'pair programming',
      'refactoring',
      'sprint',
      'user stories',
    ],
    synonyms: ['agile methodology', 'xp practices', 'scrum framework', 'agile manifesto'],
    adjacentIds: ['mod3-pressman-ch4-1'],
    diagramRecommended: true,
    diagramTitle: 'Extreme Programming (XP) Process Flow',
    mermaidDiagram: `flowchart LR
    A[Planning: User Stories & Release Plan] --> B[Design: Simple Design, CRC & Refactoring]
    B --> C[Coding: Pair Programming & Unit Tests / TDD]
    C --> D[Testing: Continuous Integration & Acceptance Tests]
    D -->|Software Increment & Feedback| A`,
    comparisonTable: `| Dimension | Traditional Plan-Driven Process | Agile Process (XP / Scrum) |
| --- | --- | --- |
| Cost of Change | Increases exponentially later in lifecycle | Flattened via frequent increments & automated testing |
| Requirements | Detailed upfront specification | Evolving user stories / product backlog |
| Delivery Cadence | Single complete delivery at end | Frequent working software increments (Sprints) |
| Customer Role | Primarily at start (elicitation) and end | Continuous on-site collaboration & demos |`,
  },
  {
    id: 'mod3-pressman-ch4-1',
    module: 3,
    moduleTitle: 'Module 3: Agile Development',
    textbookId: 'pressman-7e',
    textbook: "Software Engineering: A Practitioner's Approach",
    author: 'Roger S. Pressman',
    edition: '7th Edition',
    chapter: 4,
    chapterTitle: 'Principles that Guide Practice',
    section: '4.1 - 4.3',
    sectionTitle: 'Core Principles & Principles that Guide Framework Activities',
    topic: 'Core software engineering principles (Hooker/Pressman) and principles guiding Communication, Planning, Modeling, Construction, and Deployment',
    pdfPageNumber: 122,
    printedPageNumber: 101,
    content: `Software engineering practice is guided by fundamental principles at both the process level and the technical level.

Core Principles that Guide Process:
1. Be agile — keep technical approaches simple and decisions local.
2. Focus on quality at every step.
3. Be ready to adapt — change is inevitable.
4. Build an effective team built on mutual trust and respect.
5. Establish mechanisms for communication and coordination.
6. Manage change formally or informally.
7. Assess risk and plan contingencies.
8. Create work products that provide value for others.

Core Principles that Guide Practice (David Hooker's 7 Principles):
1. The Reason It All Exists: A software system exists to provide value to its users.
2. KISS (Keep It Simple, Stupid!): Design and implementation should be as simple as possible, but no simpler.
3. Maintain the Vision: A clear architectural vision is essential for project success.
4. What You Produce, Others Will Consume: Always specify, design, and implement knowing someone else will maintain and understand your work.
5. Be Open to the Future: Never design yourself into a corner; build systems that can adapt easily to change.
6. Plan Ahead for Reuse: Reuse saves time and effort; design components for reuse.
7. Think!: Placing clear, complete thought before action almost always produces better results.

Principles Guiding Framework Activities:
- Communication Principles: Listen carefully, prepare before communicating, someone should facilitate, prefer face-to-face communication, take notes and document decisions, strive for collaboration, stay focused and modularize discussion, draw pictures if something is unclear.
- Planning Principles: Understand project scope, involve customer in planning, recognize planning is iterative, estimate based on what you know, consider risk, be realistic, adjust granularity, define how you intend to ensure quality and accommodate change, track the plan frequently.
- Modeling Principles: Primary goal is to build software not models; travel light; strive for the simplest model; build models amenable to change; explicitly state purpose of every model; adapt models to the system; build useful not perfect models.
- Construction Principles: Preparation principles (understand problem/design, choose language, set up unit test environment), Coding principles (constrain algorithms, use structured programming, select data structures, create readable self-documenting code), Validation principles (walkthroughs, unit tests, refactoring).
- Deployment Principles: Manage customer expectations, assemble and test complete delivery packages, establish support regime before delivery, provide instructional materials, fix buggy software first and deliver later.`,
    keyTerms: [
      'Core process principles',
      "Hooker's 7 Core Practice Principles",
      'KISS (Keep It Simple)',
      'Communication & Planning principles',
      'Modeling, Construction & Deployment principles',
    ],
    keywords: [
      'core principles',
      'guiding principles',
      'principles that guide practice',
      'keep it simple',
      'kiss',
      'framework activity principles',
      'hooker principles',
    ],
    synonyms: ['software engineering principles', 'practice principles'],
    adjacentIds: ['mod3-pressman-ch3-1'],
    diagramRecommended: false,
  },

  // ==========================================
  // MODULE 4: Hughes, Cotterell & Mall Chapters 1 & 2
  // ==========================================
  {
    id: 'mod4-hughes-ch1-1',
    module: 4,
    moduleTitle: 'Module 4: Introduction to Software Project Management',
    textbookId: 'hughes-6e',
    textbook: 'Software Project Management',
    author: 'Bob Hughes, Mike Cotterell and Rajib Mall',
    edition: '6th Edition',
    chapter: 1,
    chapterTitle: 'Introduction to Software Project Management',
    section: '1.1 - 1.2',
    sectionTitle: 'What is a Project & Software Projects versus Other Types of Projects',
    topic: 'Definition of a project, planned activity, and distinguishing characteristics of software projects (invisibility, complexity, conformity, flexibility)',
    pdfPageNumber: null,
    printedPageNumber: null,
    content: `1. What is a Project?
   - A project is a planned activity: a non-routine, non-repetitive undertaking with specific objectives, a pre-determined start and end date, resource constraints (time, cost, staff), and a clear customer or beneficiary.
   - Jobs are usually categorized into routine operations (repeating well-known tasks), exploration (open-ended discovery with uncertain deliverables), and projects (planned undertakings with defined goals and constraints).

2. Characteristics of Software Projects vs Other Engineering Projects (Fred Brooks):
   - Invisibility: Progress in physical construction (such as building a bridge or road) is immediately visible; in software, progress is invisible until work products (designs, code, test results) are reviewed.
   - Complexity: Per unit of cost or effort invested, software artifacts contain far greater logical complexity than most physical engineered systems.
   - Conformity: Traditional engineers design within fixed, consistent physical laws; software developers must conform to arbitrary human rules, organizational workflows, and legacy interfaces that change over time.
   - Flexibility: Because software is perceived as easy to change, it is frequently subjected to repeated requirement modifications even late in development, unlike physical structures.`,
    keyTerms: [
      'Planned activity',
      'Non-routine undertaking',
      'Invisibility',
      'Complexity',
      'Conformity',
      'Flexibility',
    ],
    keywords: [
      'what is a project',
      'software projects vs other projects',
      'characteristics of software projects',
      'invisibility',
      'complexity',
      'conformity',
      'flexibility',
    ],
    synonyms: ['brooks characteristics', 'software project definition'],
    adjacentIds: ['mod4-hughes-ch1-2'],
    diagramRecommended: false,
  },
  {
    id: 'mod4-hughes-ch1-2',
    module: 4,
    moduleTitle: 'Module 4: Introduction to Software Project Management',
    textbookId: 'hughes-6e',
    textbook: 'Software Project Management',
    author: 'Bob Hughes, Mike Cotterell and Rajib Mall',
    edition: '6th Edition',
    chapter: 1,
    chapterTitle: 'Introduction to Software Project Management',
    section: '1.3 - 1.5',
    sectionTitle: 'Activities Covered by Software Project Management',
    topic: 'The three core processes of Software Project Management: Feasibility Study, Planning, and Project Execution (plus contract management and ISO 12207 lifecycle activities)',
    pdfPageNumber: null,
    printedPageNumber: null,
    content: `According to Hughes, Cotterell and Mall (Chapter 1), Software Project Management (SPM) covers three successive major processes—starting before technical software construction begins and continuing through delivery:

1. The Feasibility Study:
   - Assesses whether a proposed project is worth starting before committing major development resources.
   - Evaluates technical feasibility (can it be built with available technology and skills?), operational feasibility (will it fit the organization?), and financial/economic feasibility (do projected benefits outweigh estimated development and operational costs?).
   - Estimates likely project effort, time, and cost, culminating in a Business Case used by decision makers to authorize or reject the project.

2. Planning:
   - Performed only if the feasibility study confirms the project is worthwhile.
   - For large projects, planning proceeds in two levels: an initial outline plan for the whole project (covering major milestones, high-level resource needs, and life-cycle strategy) followed by detailed stage plans produced immediately before each stage begins.
   - Covers identifying project activities, estimating effort and duration, scheduling tasks (bar charts/activity networks), allocating staff and resources, and planning risk mitigation and quality assurance.

3. Project Execution:
   - Carries out the approved project plan through technical software development and active management control.
   - Technical execution follows life-cycle stages such as Requirements Analysis, Architecture Design, Detailed Design, Coding and Testing, Integration, System/Acceptance Testing, Installation, and Review/Support (aligned with ISO 12207 software development processes).
   - Management Control during execution: Managers set plans and targets, monitor actual progress against the plan (time, cost, effort, quality), and take corrective action (such as reallocating resources or revising the schedule) whenever deviations occur.
   - Contract Management & Technical Method Selection: In outsourced or client-vendor projects, SPM also covers supplier evaluation, contract monitoring, and selecting appropriate methodologies (e.g., waterfall, incremental, or agile) to deliver agreed functionality on time and within budget.`,
    keyTerms: [
      'Feasibility Study',
      'Outline Plan & Detailed Stage Planning',
      'Project Execution',
      'Management Control Loop',
      'ISO 12207 lifecycle activities',
      'Contract Management',
    ],
    keywords: [
      'activities covered by software project management',
      'software project management activities',
      'spm activities',
      'feasibility study',
      'project planning',
      'project execution',
      'management control',
    ],
    synonyms: ['spm processes', 'three processes of spm', 'project management activities'],
    adjacentIds: ['mod4-hughes-ch1-3', 'mod4-hughes-ch1-4'],
    diagramRecommended: true,
    diagramTitle: 'Activities Covered by Software Project Management',
    mermaidDiagram: `flowchart TB
    A[1. Feasibility Study: Technical, Operational & Cost-Benefit Appraisal] --> B{Worthwhile?}
    B -->|No| X[Reject / Defer Project]
    B -->|Yes| C[2. Planning: Outline Plan & Detailed Stage Plans]
    C --> D[3. Project Execution: Requirements, Design, Build, Test & Installation]
    D --> E[Monitor Actual Progress & Collect Metrics]
    E --> F{Deviation from Plan?}
    F -->|No| G[Deliver & Review]
    F -->|Yes| H[Corrective Action / Re-plan]
    H --> D`,
  },
  {
    id: 'mod4-hughes-ch1-3',
    module: 4,
    moduleTitle: 'Module 4: Introduction to Software Project Management',
    textbookId: 'hughes-6e',
    textbook: 'Software Project Management',
    author: 'Bob Hughes, Mike Cotterell and Rajib Mall',
    edition: '6th Edition',
    chapter: 1,
    chapterTitle: 'Introduction to Software Project Management',
    section: '1.6 - 1.15',
    sectionTitle: 'Categorizing Projects, Stakeholders, SMART Objectives, Business Case & Control',
    topic: 'Project categorization, stakeholder groups, SMART objectives, business case justification, and project success vs business success',
    pdfPageNumber: null,
    printedPageNumber: null,
    content: `1. Categorizing Software Projects:
   - Compulsory vs Voluntary users: Compulsory users must use the system to perform their job (e.g., recording a sale at a supermarket checkout), whereas voluntary users choose whether to use it (e.g., an online shopping site or social portal).
   - Information systems vs Embedded systems: Information systems interface primarily with organizational staff and databases (e.g., payroll or inventory systems), while embedded systems control physical machines or devices (e.g., avionics or air-conditioning controllers).
   - Outsourced vs In-house projects; Objectives-driven (solving a specific business problem) vs Product-driven (building a software product for a market) projects.

2. Stakeholders:
   - Stakeholders are people or groups who have a stake or interest in the project. Hughes categorizes them into three groups:
     a) Internal to the project team (under direct management of the project leader, e.g., programmers, analysts, testers).
     b) External to the project team but within the same organization (e.g., finance, users in other departments, senior sponsors).
     c) External to both the project team and the organization (e.g., external customers, end users, regulatory bodies, subcontractors).
   - Effective communication and conflict resolution among stakeholders are critical because different stakeholders often hold conflicting priorities.

3. Setting Objectives (SMART):
   - Project objectives define what the project team must achieve for success and should satisfy the SMART criteria: Specific (concrete and well-defined), Measurable (verifiable outcomes/metrics), Achievable (realistic within team capacity), Relevant (aligned with organizational needs), and Time-constrained (defined completion deadlines).
   - Measures of effectiveness provide practical tests showing how well objectives have been met.

4. The Business Case:
   - Most projects are justified formally through a Business Case document comparing all expected development, installation, and operational costs against projected tangible and intangible benefits.
   - It identifies the project scope, options considered, cost-benefit analysis, and risks.

5. Project Success vs Business Success & Management Control:
   - Project management success means delivering agreed functionality to required quality on time and within budget.
   - Business success means the delivered software generates net value (benefits exceed total lifetime costs).
   - Management Control Cycle: Plan & set targets → Implement → Collect actual progress data → Compare actual vs planned → Take corrective action.`,
    keyTerms: [
      'Compulsory vs Voluntary users',
      'Information vs Embedded systems',
      'Internal & External Stakeholders',
      'SMART Objectives',
      'The Business Case',
      'Project Success vs Business Success',
    ],
    keywords: [
      'categorizing software projects',
      'stakeholders',
      'smart objectives',
      'setting objectives',
      'business case',
      'project success',
      'management control',
      'compulsory vs voluntary',
    ],
    synonyms: ['project stakeholders', 'project classification', 'business case justification'],
    adjacentIds: ['mod4-hughes-ch1-2', 'mod4-hughes-ch2-1'],
    diagramRecommended: false,
  },
  {
    id: 'mod4-hughes-ch1-4',
    module: 4,
    moduleTitle: 'Module 4: Introduction to Software Project Management',
    textbookId: 'hughes-6e',
    textbook: 'Software Project Management',
    author: 'Bob Hughes, Mike Cotterell and Rajib Mall',
    edition: '6th Edition',
    chapter: 1,
    chapterTitle: 'Introduction to Software Project Management',
    section: '1.16 - 1.17',
    sectionTitle: 'Traditional versus Modern Project Management Practices',
    topic: 'Comparison between Traditional Project Management Practices and Modern Project Management Practices (planning, requirement handling, delivery, team governance, customer collaboration, and quality/risk)',
    pdfPageNumber: null,
    printedPageNumber: null,
    content: `Hughes, Cotterell and Mall (Chapter 1) contrast Traditional Project Management practices (rooted in sequential, plan-driven waterfall models) with Modern Project Management practices (shaped by iterative, incremental, and agile approaches):

1. Planning & Requirement Handling:
   - Traditional practices rely on comprehensive upfront planning: all requirements are frozen early in a detailed specification before design or coding begins, and subsequent changes are discouraged through rigid change-control boards.
   - Modern practices assume requirements evolve as users see working software; planning is adaptive and iterative (progressive elaboration), welcoming prioritized requirement changes across short iterations.

2. Development Lifecycle & Delivery Cadence:
   - Traditional practices follow a single linear, sequential lifecycle (Requirements → Design → Code → Test → Delivery), producing a working product only near the end of the project.
   - Modern practices use incremental and iterative lifecycles (such as Scrum, XP, or iterative evolutionary delivery), releasing usable increments early and frequently so business value is realized sooner.

3. Management Style & Team Structure:
   - Traditional practices emphasize top-down command-and-control hierarchy, specialized functional silos (separate analysts, coders, and testers), and strict task-assignment by the project manager.
   - Modern practices emphasize self-organizing, cross-functional teams where the manager acts as a facilitator/servant-leader removing impediments and fostering close collaboration.

4. Customer & Stakeholder Involvement:
   - Traditional practices restrict heavy customer interaction mainly to initial requirements sign-off and final acceptance testing, relying on formal contracts and lengthy written documentation as the primary communication channel.
   - Modern practices maintain continuous customer collaboration throughout development (e.g., on-site customer or product owner feedback at every sprint/iteration).

5. Progress Tracking, Quality & Risk Management:
   - Traditional practices measure progress mainly via completed documents and milestone sign-offs, deferring integration and system testing until late—which hides integration and requirement-mismatch risks until late in the schedule.
   - Modern practices measure progress directly via working, tested software increments, embedding continuous automated testing, peer reviews, and early risk retirement in every iteration.`,
    keyTerms: [
      'Upfront fixed plan vs Adaptive iterative planning',
      'Frozen requirements vs Evolving prioritized backlog',
      'Big-bang delivery vs Incremental releases',
      'Command-and-control vs Self-organizing teams',
      'Contract documentation vs Continuous customer collaboration',
      'Late testing vs Continuous quality & early risk mitigation',
    ],
    keywords: [
      'traditional and modern project management',
      'traditional vs modern project management',
      'traditional versus modern project management',
      'modern project management practices',
      'traditional project management practices',
      'traditional project management',
      'modern project management',
      'compare traditional and modern',
      'differentiate between traditional and modern',
    ],
    synonyms: ['plan-driven vs agile project management', 'classical vs modern spm'],
    adjacentIds: ['mod4-hughes-ch1-2'],
    diagramRecommended: false,
    comparisonTable: `| Comparison Criterion | Traditional Project Management | Modern Project Management |
| --- | --- | --- |
| **Planning Approach** | Comprehensive upfront plan covering the entire project | Adaptive, iterative planning (outline plan + rolling detailed plans) |
| **Requirements Handling** | Requirements frozen early; changes discouraged or costly | Requirements expected to evolve; changes prioritized per iteration |
| **Lifecycle & Delivery** | Linear sequential phases; single delivery at the end | Iterative and incremental; frequent delivery of working software |
| **Management & Governance** | Top-down command-and-control hierarchy | Facilitative leadership with self-organizing, cross-functional teams |
| **Customer Involvement** | Mainly at project start (sign-off) and end (acceptance) | Continuous collaboration and feedback after every increment |
| **Progress Measurement** | Completion of phase documents and scheduled milestones | Working, tested software increments delivering business value |
| **Risk & Quality Control** | Heavy testing late in lifecycle; higher late-stage defect risk | Continuous testing, frequent reviews, and early risk reduction |`,
  },
  {
    id: 'mod4-hughes-ch2-1',
    module: 4,
    moduleTitle: 'Module 4: Introduction to Software Project Management',
    textbookId: 'hughes-6e',
    textbook: 'Software Project Management',
    author: 'Bob Hughes, Mike Cotterell and Rajib Mall',
    edition: '6th Edition',
    chapter: 2,
    chapterTitle: 'Project Evaluation and Programme Management',
    section: '2.4 - 2.6',
    sectionTitle: 'Project Evaluation, Cost-Benefit Evaluation & Risk Evaluation',
    topic: 'Strategic & technical assessment, Cost-benefit evaluation techniques (Net Profit, Payback Period, ROI, NPV, IRR), and Risk evaluation',
    pdfPageNumber: null,
    printedPageNumber: null,
    content: `Project evaluation assesses whether a proposed project is desirable strategically, technically, and economically before committing major resources.

1. Cost-Benefit Evaluation Techniques (Comparing Cash Flows over Time):
   - Net Profit: The difference between the total costs and the total income over the life of a project. Simple to compute, but ignores the timing of cash flows (time value of money).
   - Payback Period: The time taken to break even or pay back the initial investment. Projects with shorter payback periods are favored for quick recovery, though cash flows after payback are ignored.
   - Return on Investment (ROI) / Accounting Rate of Return (ARR): Compares average annual net profitability to the total initial investment:
     ROI = (Average Annual Profit / Total Investment) × 100.
   - Net Present Value (NPV): Takes into account the profitability of a project and the timing of cash flows by discounting future cash flows back to present value using a discount rate (r):
     Present Value = Value in Year t / (1 + r)^t.
     NPV = Sum of Present Values of all net cash flows (including negative initial cost at Year 0). A positive NPV indicates a financially worthwhile project; higher NPVs are preferred.
   - Internal Rate of Return (IRR): The discount rate at which the NPV equals zero. It allows direct comparison against target interest rates or cost of borrowing without selecting an arbitrary discount rate beforehand.

2. Risk Evaluation:
   - Every project involves risk (the possibility that an outcome will not be achieved or costs will escalate).
   - Risk Identification and Ranking: Construct a project risk matrix listing each potential risk (technical, schedule, financial, market), its probability/likelihood (High, Medium, Low), and its impact/importance.
   - Risk and Net Present Value: High-risk projects may be evaluated using a higher discount rate (risk premium) when computing NPV, or via decision trees evaluating expected values across multiple scenarios.
   - Cost-Benefit Analysis also distinguishes direct vs indirect costs and tangible vs intangible benefits (e.g., improved customer goodwill or faster decisions).`,
    keyTerms: [
      'Net Profit',
      'Payback Period',
      'Return on Investment (ROI)',
      'Net Present Value (NPV)',
      'Internal Rate of Return (IRR)',
      'Discount rate & Time value of money',
      'Project Risk Matrix',
    ],
    keywords: [
      'project evaluation',
      'cost-benefit evaluation',
      'cost benefit analysis',
      'npv',
      'net present value',
      'roi',
      'return on investment',
      'payback period',
      'irr',
      'internal rate of return',
      'risk evaluation',
    ],
    synonyms: ['programme management', 'financial evaluation', 'investment appraisal'],
    adjacentIds: ['mod4-hughes-ch1-2'],
    diagramRecommended: true,
    diagramTitle: 'Project Evaluation Decision Flow',
    mermaidDiagram: `flowchart LR
    A[Business Case Proposal] --> B[Strategic & Technical Assessment]
    B --> C[Cost-Benefit Analysis: Net Profit, Payback, ROI, NPV, IRR]
    C --> D[Risk Evaluation & Risk Matrix]
    D --> E{Economically & Technically Viable?}
    E -->|Yes| F[Approve Project for Detailed Planning]
    E -->|No| G[Reject / Defer Project]`,
    comparisonTable: `| Technique | Considers Time Value of Money? | Key Formula / Concept | Main Limitation |
| --- | --- | --- | --- |
| Net Profit | No | Total Income − Total Costs | Ignores timing of cash flows |
| Payback Period | No | Time required to recover initial investment | Ignores cash flows after break-even |
| ROI | No | (Average Annual Profit / Total Investment) × 100 | Ignores timing of returns & project scale |
| NPV | Yes | Sum of Value_t / (1 + r)^t − Initial Cost | Sensitive to choice of discount rate r |
| IRR | Yes | Discount rate r where NPV = 0 | Does not show absolute scale of profit |`,
  },

  // ==========================================
  // MODULE 5: Pressman Chapter 26 & Hughes Chapter 13
  // ==========================================
  {
    id: 'mod5-pressman-ch26-1',
    module: 5,
    moduleTitle: 'Module 5: Software Quality & Project Estimation',
    textbookId: 'pressman-7e',
    textbook: "Software Engineering: A Practitioner's Approach",
    author: 'Roger S. Pressman',
    edition: '7th Edition',
    chapter: 26,
    chapterTitle: 'Estimation for Software Projects',
    section: '26.5 - 26.7',
    sectionTitle: 'Decomposition Techniques & Empirical Estimation Models',
    topic: 'Software sizing, Problem-based estimation (LOC & FP), Process-based estimation, Use-case-based estimation, and Empirical estimation models (COCOMO / COCOMO II)',
    pdfPageNumber: 710,
    printedPageNumber: 689,
    content: `Software project estimation attempts to predict the resources, effort, cost, and schedule required to build a software system. Estimation relies on decomposing the problem or process into smaller, more predictable elements and applying historical data or empirical models.

1. Decomposition Techniques (Divide-and-Conquer Estimation):
   Because software sizing is central to accuracy, Pressman defines four sizing approaches (fuzzy logic sizing, function point sizing, standard component sizing, change sizing) and three main decomposition estimation methods:
   a) Problem-Based Estimation:
      - Decomposes the software into major functions (or features). For each function, the estimator computes an optimistic (S_opt), most likely (S_m), and pessimistic (S_p) size estimate (using Lines of Code [LOC] or Function Points [FP]).
      - Expected Value Formula (Three-Point / PERT-style):
        S = (S_opt + 4 × S_m + S_p) / 6.
      - Historical productivity averages (e.g., LOC/person-month or FP/person-month) and labor rates are then applied to compute total effort and project cost.
   b) Process-Based Estimation:
      - The most commonly used technique. The process is decomposed into a relatively small set of tasks (across framework activities: Communication, Planning, Modeling [Analysis, Design], Construction [Code, Test], Deployment), and the effort (person-months) required to accomplish each task for every software function is estimated in a two-dimensional matrix.
   c) Estimation with Use Cases:
      - Uses use cases as an alternative to LOC/FP. Estimates are computed from the number of use cases, actors, and scenarios per subsystem, adjusted by complexity and productivity history (Wait: use cases vary widely in size and abstraction, so careful calibration is needed).

2. Empirical Estimation Models:
   - An estimation model uses empirically derived formulas to predict effort as a function of LOC or FP. General structure: E = A + B × (ev)^C, where A, B, and C are empirically derived constants and ev is the estimation variable (LOC/KLOC or FP).
   - COCOMO (Constructive Cost Model) & COCOMO II (Barry Boehm):
     - Basic / Intermediate COCOMO relates Effort (in person-months) and Development Time to KDSI (Thousands of Delivered Source Instructions / KLOC) across project modes (Organic, Semi-detached, Embedded), with cost drivers (15 attributes in Intermediate COCOMO such as reliability, database size, and analyst capability).
     - COCOMO II addresses modern software development using three models for different project stages: Application Composition Model (using object points), Early Design Model (using unadjusted function points), and Post-Architecture Model (using KLOC/FP plus scale factors and 17 effort multipliers).`,
    keyTerms: [
      'Decomposition techniques',
      'Problem-based estimation (LOC & Function Points)',
      'Expected value formula: (S_opt + 4*S_m + S_p)/6',
      'Process-based estimation (task × function matrix)',
      'Use-case-based estimation',
      'Empirical estimation models (COCOMO / COCOMO II)',
      'KDSI (Thousands of Delivered Source Instructions)',
    ],
    keywords: [
      'software project estimation',
      'software estimation',
      'estimation',
      'decomposition techniques',
      'problem-based estimation',
      'process-based estimation',
      'use-case estimation',
      'empirical estimation models',
      'cocomo',
      'cocomo ii',
      'function points',
      'loc',
      'kdsi',
      'sizing',
    ],
    synonyms: ['cost estimation', 'effort estimation', 'lines of code estimation', 'fp estimation'],
    adjacentIds: ['mod5-hughes-ch13-1'],
    diagramRecommended: true,
    diagramTitle: 'Software Project Estimation & Decomposition Pipeline',
    mermaidDiagram: `flowchart TB
    A[Software Scope & Requirements] --> B[Software Sizing: LOC, Function Points or Use Cases]
    B --> C{Estimation Approach}
    C --> D[Problem-Based Decomposition: Expected Size Formula]
    C --> E[Process-Based Decomposition: Activity x Function Matrix]
    C --> F[Empirical Models: COCOMO / COCOMO II with KDSI & Drivers]
    D --> G[Reconcile Estimates -> Final Effort, Cost & Schedule]
    E --> G
    F --> G`,
    comparisonTable: `| Estimation Technique | Basis of Decomposition | Key Metric / Formula | Best Use Case |
| --- | --- | --- | --- |
| Problem-Based Estimation | Major software functions | LOC or FP; S = (S_opt + 4S_m + S_p) / 6 | Early estimates when functional scope is clear |
| Process-Based Estimation | Framework tasks × software functions | Effort (person-months) per cell | Most widely used; links effort directly to schedule |
| Empirical Models (COCOMO) | Historical equation constants & cost drivers | Effort = A + B × (KDSI)^C | Cross-checking estimates against industry benchmarks |`,
  },
  {
    id: 'mod5-hughes-ch13-1',
    module: 5,
    moduleTitle: 'Module 5: Software Quality & Project Estimation',
    textbookId: 'hughes-6e',
    textbook: 'Software Project Management',
    author: 'Bob Hughes, Mike Cotterell and Rajib Mall',
    edition: '6th Edition',
    chapter: 13,
    chapterTitle: 'Software Quality',
    section: '13.1 - 13.5, 13.7, 13.8',
    sectionTitle: 'Software Quality Models, Product vs Process Quality & Six Sigma',
    topic: "Importance of software quality, defining software quality, McCall's Quality Factors, Garvin's dimensions, ISO 9126 quality model, product vs process quality management, and Six Sigma",
    pdfPageNumber: 380,
    printedPageNumber: 365,
    content: `1. Place & Importance of Software Quality in Project Management:
   - Software quality is central to project management alongside time and cost. Because software is complex and invisible, quality cannot be tested into a product at the end — it must be planned, measured, and built in throughout development. Poor quality causes costly rework, customer dissatisfaction, and schedule overruns.

2. Defining Software Quality & Quality Models:
   - Software quality is defined as conformance to explicitly stated functional and performance requirements, explicitly documented development standards, and implicit characteristics expected of all professionally developed software.
   - McCall's Quality Factors (1977) — groups 11 quality factors into three perspectives:
     a) Product Operation (Correctness, Reliability, Efficiency, Integrity, Usability).
     b) Product Revision (Maintainability, Flexibility, Testability).
     c) Product Transition (Portability, Reusability, Interoperability).
   - ISO 9126 Quality Model (and ISO/IEC 25010 evolution):
     Defines six core external/internal software quality characteristics, each subdivided into sub-characteristics:
     1. Functionality (Suitability, Accuracy, Interoperability, Security, Compliance).
     2. Reliability (Maturity, Fault tolerance, Recoverability).
     3. Usability (Understandability, Learnability, Operability, Attractiveness).
     4. Efficiency (Time behavior, Resource utilization).
     5. Maintainability (Analyzability, Changeability, Stability, Testability).
     6. Portability (Adaptability, Installability, Co-existence, Replaceability).

3. Product Quality Management vs Process Quality Management:
   - Product Quality Management focuses on verifying and validating the software artifacts produced (via technical reviews, inspections, static analysis, and systematic testing) to detect and remove defects before delivery.
   - Process Quality Management focuses on establishing and improving the software development process itself (standards, capability maturity like CMMI, ISO 9001, measurement of process effectiveness) based on the principle that a good process consistently produces good products.

4. Defect Prevention, Inspections & Six Sigma:
   - Inspections (Fagan inspections) systematically examine artifacts (requirements, design, code) in peer review meetings to find defects early when fixing them is cheapest.
   - Six Sigma: A disciplined, data-driven quality methodology aiming for near-zero defects — specifically fewer than 3.4 defects per million opportunities (DPMO). Six Sigma applies the DMAIC cycle (Define, Measure, Analyze, Improve, Control) to existing processes and DMADV when creating new processes.`,
    keyTerms: [
      "McCall's Quality Factors (Operation, Revision, Transition)",
      'ISO 9126 (Functionality, Reliability, Usability, Efficiency, Maintainability, Portability)',
      'Product Quality vs Process Quality Management',
      'Fagan Inspections & Defect Prevention',
      'Six Sigma (3.4 DPMO & DMAIC)',
    ],
    keywords: [
      'software quality',
      'quality models',
      'mccall',
      'mccall quality factors',
      'iso 9126',
      'product versus process quality',
      'product vs process',
      'defect prevention',
      'inspections',
      'six sigma',
      'dmaic',
      'dpmo',
    ],
    synonyms: ['quality assurance', 'software quality management', 'quality characteristics'],
    adjacentIds: ['mod5-pressman-ch26-1'],
    diagramRecommended: true,
    diagramTitle: 'ISO 9126 Software Quality Characteristics & Six Sigma DMAIC',
    mermaidDiagram: `flowchart TB
    Q[Software Quality - ISO 9126] --> F[Functionality]
    Q --> R[Reliability]
    Q --> U[Usability]
    Q --> E[Efficiency]
    Q --> M[Maintainability]
    Q --> P[Portability]`,
    comparisonTable: `| Aspect | Product Quality Management | Process Quality Management |
| --- | --- | --- |
| Primary Focus | Quality of the delivered software artifact & work products | Quality and rigor of the development process used |
| Key Techniques | Inspections, walkthroughs, static analysis, testing | Standards (ISO 9001), CMMI, process metrics, Six Sigma |
| Goal | Detect and remove defects in code and documents | Prevent defects from being injected in the first place |`,
  },
];

// ==========================================
// SYLLABUS VALIDATION & HYBRID RAG PIPELINE
// ==========================================
