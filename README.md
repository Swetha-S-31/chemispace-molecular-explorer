# ChemiSpace Molecular Explorer

ChemiSpace --- Cheminformatics & Molecular Explorer
Master build prompt for Emergent AI  
Advanced cheminformatics, 2D molecular structures, and 3D molecular
visualization.
Copy the master prompt below into Emergent AI. If possible, upload the
existing `app.py` source code as well, so Emergent can inspect and
preserve its working features.
---
1. Master Build Prompt
Project role and goal
Act as a senior full-stack developer, cheminformatics scientist,
computational chemist, scientific UI/UX designer, and software
architect.
Build a complete, modern, responsive, production-quality cheminformatics
web application named ChemiSpace. The application should allow
students, researchers, and chemistry enthusiasts to create, visualize,
analyze, compare, and export chemical molecules using interactive 2D and
3D molecular structures.
I already have an existing Python Streamlit application (`app.py`) for
cheminformatics. If I provide the existing source code, analyze it
first, preserve its working scientific functionality, and improve or
migrate it rather than discarding existing features. Reuse reliable
molecular calculation logic wherever practical.
Do not build only a static UI or a nonfunctional prototype. Implement
working navigation, forms, molecular calculations, visualization,
validation, file operations, charts, and exports. Where a feature
requires an external API or optional dependency, implement a clear
integration layer and provide an honest fallback if it is not
configured.
1.1 Design system and colour palette
Use a premium, minimal, futuristic deep-space technology aesthetic
inspired by modern scientific software, molecular modeling applications,
and professional developer dashboards.
Exact brand colours
Primary background: `#09090B` --- Zinc 950
Alternative primary background: `#030712` --- Gray 950
Secondary/card background: `#18181B` --- Zinc 900
Elevated panels and dropdown backgrounds: `#202024`
Primary text: `#F4F4F5` --- Zinc 100
Secondary text: `#A1A1AA` --- Zinc 400
Primary interactive accent: `#60A5FA` --- Electric Blue
Secondary accent: `#A78BFA` --- Vibrant Purple
Borders and dividers: `#27272A` --- Zinc 800
Success: `#34D399`
Warning: `#FBBF24`
Error: `#F87171`
Informational highlights: `#38BDF8`
Use `#09090B` as the default global background and reserve `#030712` for
selected hero sections or subtle background variations.
Use electric blue as the main action colour and purple as a secondary
highlight. Do not use both accents excessively. Maintain excellent text
contrast and accessibility.
Visual direction
Dark scientific dashboard with a polished, professional appearance.
Clean typography using Inter, Geist, or a similar modern sans-serif
font.
Subtle blue/purple gradients only for selected hero elements.
Thin zinc borders, carefully spaced layouts, and restrained shadows.
Rounded cards with approximately 10--16px corner radii.
Smooth but subtle hover, focus, and loading transitions.
Small, purposeful scientific icons.
Molecular structure previews integrated into the interface.
Skeleton loaders for expensive calculations.
Clear empty states, validation errors, success messages, and
tooltips.
Avoid excessive glassmorphism, neon overload, large decorative
gradients, and unnecessary animations.
Use a responsive layout for desktop, laptop, tablet, and mobile.
Suggested CSS variables
``` css
:root {
  --background: #09090B;
  --background-alt: #030712;
  --surface: #18181B;
  --surface-elevated: #202024;
  --foreground: #F4F4F5;
  --muted-foreground: #A1A1AA;
  --primary: #60A5FA;
  --secondary-accent: #A78BFA;
  --border: #27272A;
  --success: #34D399;
  --warning: #FBBF24;
  --destructive: #F87171;
  --info: #38BDF8;
}
```
Use these variables consistently across buttons, cards, inputs,
navigation, charts, dialogs, and molecular workspaces.
1.2 Technology stack and architecture
Choose a maintainable full-stack architecture that supports real
cheminformatics computations.
Preferred approach:
Frontend: React with TypeScript and a modern build system.
Styling: Tailwind CSS with reusable design tokens and accessible
components.
Backend: Python with FastAPI for molecular computation
endpoints.
Chemistry engine: RDKit for parsing, sanitization, descriptors,
fingerprints, conformer generation, and supported force-field
optimization.
2D rendering: RDKit SVG rendering or a suitable molecular
drawing library.
3D rendering: 3Dmol.js or another compatible WebGL molecular
viewer.
Charts: Recharts or another well-supported interactive charting
library.
Data persistence: Use a suitable database when persistent
accounts, saved projects, or history are implemented. SQLite is
acceptable for a local prototype; use a managed database or
PostgreSQL for a deployed multi-user system.
File processing: Support common chemistry file formats with
appropriate validation.
If the supplied project has constraints that make a different stack more
suitable, choose the most reliable architecture and explain the choice.
Create a clean separation between:
UI components.
Molecular calculation services.
API endpoints.
Data models.
File import/export services.
External database integrations.
Automated tests.
Use typed API responses, input validation, safe error handling,
dependency documentation, environment variables for secrets, and
configurable resource limits.
Never expose API keys in frontend code.
1.3 Main application navigation
Create a professional sidebar with the following sections:
Overview Dashboard.
2D Molecule Studio.
3D Molecular Explorer.
Molecular Properties.
Structure Comparison.
Similarity Search.
Chemical Database.
Conformational Analysis.
Reaction Explorer.
Learning Centre.
Quizzes and Assessments.
Reports and Exports.
Saved Projects.
Settings and Help.
Use active navigation indicators, icons, descriptive labels, and a
collapsible sidebar. Make the most important tools accessible from the
main dashboard.
1.4 Overview dashboard
Build an attractive scientific dashboard with:
Welcome heading: "Explore Molecules. Understand Chemistry."
A prominent SMILES or chemical identifier input.
Quick actions: Draw Molecule, Explore in 3D, Analyze Properties,
Compare Molecules, and Import Structure.
Recent molecules and saved projects.
Example molecules available for one-click loading.
Recent analysis history, where appropriate.
Summary cards for molecules analyzed, projects saved, and analyses
completed when actual data is available.
Feature cards with concise descriptions.
A clear empty state for new users.
Do not fabricate activity statistics. Show real persisted values or
appropriate empty states.
1.5 Interactive 2D Molecule Studio
Create a fully functional 2D molecular workspace.
Structure input
Accept SMILES strings.
Validate SMILES using RDKit.
Generate canonical SMILES when supported.
Display useful error messages for invalid input.
Support stereochemical notation and preserve valid stereochemistry.
Allow users to load example molecules.
Support molecule import from appropriate MOL and SDF files.
Molecular sketcher
Integrate a suitable interactive molecular editor such as Ketcher, or
another maintained chemistry sketcher compatible with the application.
Users should be able to:
Draw atoms and bonds.
Select common elements.
Change bond orders.
Add rings and functional groups.
Edit or delete atoms and bonds.
Undo and redo changes.
Clear or reset the drawing.
Convert the drawn structure into SMILES.
Validate the resulting molecule.
Send the molecule directly to the 3D viewer and property analyzer.
If the sketcher requires a separate package or service, configure it
properly and document any licensing or deployment requirements.
2D visualization
Render clean, high-quality 2D molecular diagrams.
Support zooming, panning, and fit-to-view.
Provide suitable atom labels and bond representations.
Include optional atom indices and stereochemical annotations.
Highlight functional groups when available.
Allow users to download the 2D structure as SVG and PNG.
Provide a one-click transition to 3D visualization.
1.6 Advanced 3D Molecular Explorer
Build an interactive 3D molecular viewer with a large, dedicated
visualization canvas.
3D generation
Generate 3D conformers from valid molecular structures using RDKit.
Add hydrogens when appropriate for geometry generation and supported
calculations.
Provide a configurable conformer-generation process.
Optimize geometries using supported force fields such as MMFF when
applicable, with UFF as a fallback when suitable.
Check optimization status and report failures instead of silently
claiming success.
Preserve a reproducible mode with a fixed random seed.
Allow optional alternative conformers using different seeds.
Display the selected force field, optimization status, and relevant
settings.
Clearly distinguish computed model geometries from experimentally
determined structures.
Visualization styles
Include:
Ball and Stick.
Stick.
Space Filling.
Wireframe.
Sphere-based atom representation.
Molecular surface where supported.
Ribbon or cartoon representation only when the molecular
representation and data format genuinely support it.
Do not label a basic stick-and-sphere rendering as a true cartoon
representation.
Viewer controls
Rotate, zoom, and pan.
Reset orientation.
Fit molecule to canvas.
Toggle hydrogen visibility.
Toggle atom labels and atom indices.
Toggle bond display where appropriate.
Choose supported atom colouring schemes.
Adjust display size and visual settings.
Highlight selected atoms and bonds.
Select atoms interactively when supported.
Display molecule information on selection.
Highlight functional groups when detected.
Support a fullscreen viewer.
Molecular measurements
Where technically supported, implement:
Bond-length measurement.
Bond-angle measurement.
Dihedral-angle measurement.
Atom-coordinate inspection.
Selected atom and bond details.
Explain that calculated geometry values depend on the chosen conformer
and optimization method.
3D structure export
Support suitable formats such as:
SDF.
MOL/MOL2 when supported by the available toolchain.
PDB when chemically appropriate.
XYZ.
PLY or another suitable surface format if a molecular surface is
generated.
Image snapshots of the 3D viewer.
Validate each export and explain format limitations. Do not create a
file with an unsupported or misleading format extension.
1.7 Molecular Property Calculator
Calculate and display supported RDKit molecular descriptors, including:
Molecular formula.
Molecular weight and exact molecular weight.
Canonical SMILES.
InChI and InChIKey when supported.
Number of atoms.
Number of heavy atoms.
Number of bonds.
Number of rings.
Number of aromatic rings where supported.
Hydrogen-bond donors.
Hydrogen-bond acceptors.
Topological polar surface area (TPSA).
Calculated LogP.
Rotatable bond count.
Fraction of sp3-hybridized carbon.
Additional standard RDKit descriptors where appropriate.
Display the results using readable metric cards and a detailed property
table.
For each descriptor, provide:
A plain-language definition.
The calculated value.
Units where applicable.
A short explanation of why the descriptor matters.
A tooltip or expandable information panel.
Label computed properties clearly. Do not imply that a calculated value
is an experimentally measured value.
Include appropriate handling for salts, disconnected components,
isotopes, stereochemistry, aromaticity, invalid valence, and unsupported
structures.
1.8 Medicinal chemistry and drug-likeness
Implement a dedicated medicinal chemistry analysis panel.
Include:
Lipinski Rule of Five checks.
Veber-style descriptor checks where applicable.
Configurable threshold displays.
A visual summary of passed and failed rules.
Functional-group detection.
Structural alerts where reliable rules are available.
PAINS filtering when an appropriate validated implementation is
available.
Molecular fingerprint generation.
Tanimoto similarity calculations.
Basic scaffold or ring-system analysis where supported.
Explain that these are screening heuristics, not proof of biological
activity, drug safety, efficacy, or clinical suitability.
Do not invent ADME predictions. If adding ADME or toxicity predictions,
integrate a documented model or service, identify the source and model
limitations, and clearly label predictions as estimates. Never present
unavailable predictions as real results.
1.9 Structure--property analysis and visual comparison
Improve the existing structure-property analysis beyond a plain table.
Users should be able to:
Analyze multiple molecules together.
Compare their molecular descriptors.
Sort and filter the result table.
Select which properties to display.
Search for molecules by name or identifier.
Highlight outliers and threshold violations.
Open a selected molecule in the 2D and 3D workspaces.
Export results to CSV.
Add interactive charts:
Bar charts for comparing selected descriptors.
Scatter plots for relationships between properties.
Molecular weight versus LogP.
TPSA versus molecular weight.
Hydrogen-bond donors versus acceptors.
Additional user-selected descriptor comparisons.
Where useful, include a radar chart for normalized descriptor
comparison. Explain normalization and avoid comparing incompatible units
without transformation.
Support side-by-side molecular structures and synchronized selection
between table rows, charts, and molecule previews.
Charts must use the application's dark colour palette, readable axes,
tooltips, legends, and responsive sizing.
1.10 Molecular similarity and substructure search
Build a similarity-analysis workspace that supports:
Fingerprint generation using documented RDKit methods.
Tanimoto similarity scoring.
Comparison of two or more input molecules.
Similarity ranking.
Threshold filtering.
A results table with molecule identity, similarity score, and
structure preview.
Substructure matching when supported by the selected fingerprint or
SMARTS workflow.
Highlighting matched atoms or substructures where feasible.
Include example datasets for demonstration.
For large searches, use efficient processing, pagination, and
configurable limits. Do not imply that a small demonstration dataset
represents the entire chemical universe.
1.11 Chemical database integration
Add a chemical lookup interface that can search by:
Chemical name.
PubChem CID.
SMILES.
InChIKey.
Other supported chemical identifiers.
Integrate PubChem PUG REST or another suitable public chemical database
service.
Features:
Retrieve available chemical identifiers.
Retrieve structure information and suitable metadata.
Display source attribution and record links.
Allow imported results to be sent to the 2D studio, 3D explorer,
property calculator, or comparison tool.
Cache suitable lookup results responsibly.
Provide loading states, request timeouts, rate-limit handling, and
clear errors when a service is unavailable.
Never fabricate database records or claim a result came from PubChem
unless it actually did.
Support local SDF and MOL import as an alternative when internet access
is unavailable.
1.12 Conformational analysis
Implement an advanced conformational analysis workspace.
Users should be able to:
Generate multiple conformers where supported.
Configure conformer count within safe limits.
Compare calculated conformer energies when a valid force field and
calculation are available.
Rank conformers by calculated energy.
View selected conformers in 3D.
Compare geometry and selected descriptors.
Export selected conformers with relevant metadata.
Clearly distinguish force-field energies from experimental thermodynamic
quantities. State the force field, units, optimization settings, and
limitations.
Avoid promising exhaustive global energy minima.
1.13 Reaction Explorer
Create a reaction visualization page that supports reaction SMILES when
valid and compatible with the chosen tools.
Include:
Reactant and product visualization.
Reaction-arrow layout.
Atom and bond changes where supported.
Reaction SMILES input and validation.
Export of suitable reaction representations or images.
Clear error messages for invalid or unsupported reactions.
Do not claim that a reaction is chemically feasible or experimentally
validated merely because it can be rendered.
1.14 Student Learning Centre
Create an educational section for chemistry and cheminformatics
students.
Include:
Introductory cheminformatics lessons.
SMILES notation explanations.
2D versus 3D structure explanations.
Molecular descriptors and their meaning.
Functional-group reference materials.
Molecular geometry and conformer concepts.
Fingerprints and molecular similarity.
Drug-likeness screening concepts.
Guided interactive experiments.
Worked examples using real calculations from the application.
Each lesson should have simple explanations, structured sections, visual
examples, and optional knowledge checks.
Use original explanatory text. Do not fabricate scientific references or
cite nonexistent papers.
1.15 Quizzes and assessments
Provide a working quiz module with:
Multiple-choice questions.
Questions about molecular structures, SMILES, descriptors,
functional groups, and 3D geometry.
Randomized questions from a question bank.
Immediate feedback and explanations.
Score summaries.
Review of incorrect answers.
Configurable difficulty levels.
Optional timed mode.
A results history for logged-in users or local sessions, as
appropriate.
Ensure answers and explanations are scientifically correct.
If assessment content is missing, create a small, clearly editable
starter question bank instead of claiming to have a comprehensive
curriculum.
1.16 Reports and exports
Create a professional report-generation system.
Allow reports to include:
Molecule name or user-provided label.
Original and canonical SMILES where available.
InChI/InChIKey where supported.
2D molecular structure.
3D molecular snapshot where available.
Molecular descriptors.
Drug-likeness screening results.
Similarity or comparison results when relevant.
Calculation methods and settings.
Warnings and limitations.
Generation timestamp.
Software and relevant dependency versions.
Support:
PDF reports.
CSV property exports.
JSON analysis exports.
SVG/PNG structure exports.
Appropriate chemistry structure file exports.
Include multi-molecule reports when practical.
Use a consistent professional report layout. Handle temporary files
safely, clean up generated resources, and report export errors clearly.
1.17 Projects, history, and persistence
Allow users to:
Save named molecules.
Save analysis settings and selected structures.
Reopen previously saved projects.
Maintain a recent molecule history.
Organize molecules into collections or projects.
Export and import project data.
Persist data only when a real storage mechanism is configured. Provide
an appropriate local-session mode when accounts or a database are not
configured.
If authentication is implemented, use secure authentication practices
and appropriate access controls. Never store passwords in plaintext.
1.18 User experience and accessibility
Create a consistent, polished experience across all pages.
Requirements:
Responsive navigation.
Reusable components.
Searchable molecule inputs.
Clear form validation.
Accessible keyboard navigation.
Visible focus indicators.
Tooltips for scientific terminology.
Empty, loading, success, and error states.
Confirmation for destructive actions.
Helpful onboarding for new users.
Useful example molecules.
Error messages that explain how to fix the problem.
No fake buttons or nonfunctional navigation links.
No unnecessary page reloads.
Preserve valid molecule input and analysis results when navigating
between tools.
Use session state or a suitable shared state system so the selected
molecule remains available across the 2D viewer, 3D viewer, property
analysis, similarity analysis, and report generator.
1.19 Scientific reliability and validation
Scientific correctness is more important than decorative features.
Implement:
Consistent SMILES parsing and molecule sanitization.
Stereochemistry-aware handling.
Validation for empty and invalid structures.
Clear handling of unsupported atoms, valence states, and file
formats.
Proper checking of conformer generation and force-field optimization
results.
Explicit units for reported measurements.
Separation of computed and experimental data.
Warnings when calculations are unavailable or incomplete.
Reproducible calculation settings.
Metadata describing methods and software versions where relevant.
Automated unit tests for descriptors, SMILES parsing, invalid
inputs, conformer generation, file exports, and API responses.
Check scientific edge cases rather than assuming every input is a valid,
neutral, single-component organic molecule.
Do not silently change the user's chemical structure. If normalization
or salt handling is offered, make it explicit and allow users to inspect
the result.
1.20 Security, performance, and deployment
Validate all uploaded files and request payloads.
Apply file-size, molecule-count, execution-time, and
computational-resource limits.
Handle malformed or oversized inputs safely.
Use server-side validation even when client-side validation exists.
Avoid unsafe code execution and arbitrary file access.
Apply timeouts to external API calls.
Keep secrets in environment variables.
Use sensible caching.
Use background jobs for expensive analyses if needed.
Avoid blocking the UI during conformer generation.
Provide progress feedback where feasible.
Document installation, development, and deployment.
Include an environment-variable example file without real secrets.
Include dependency and setup instructions.
Include tests and a health-check endpoint for the backend.
Configure deployment so the frontend and chemistry backend
communicate correctly.
1.21 Required project structure and deliverables
Produce a working project containing:
Frontend application.
Backend API.
Reusable UI components.
Molecular computation modules.
Chemical database integration module.
File import/export module.
Configuration and environment example.
Automated tests.
README with setup and run instructions.
Deployment instructions.
Documented limitations and optional integrations.
If migrating the existing Streamlit project, preserve the existing
calculations and useful content unless there is a clear technical reason
to change them.
1.22 Implementation plan
Phase 1 --- Foundation
Inspect existing source code and dependencies.
Set up the architecture and dark design system.
Implement navigation and the main dashboard.
Implement molecule input, validation, and 2D rendering.
Implement RDKit descriptor calculations.
Implement 3D generation and the interactive viewer.
Phase 2 --- Core analysis
Implement medicinal chemistry rules.
Implement multi-molecule comparison and interactive charts.
Implement CSV, PDF, and structure exports.
Implement robust error handling and tests.
Phase 3 --- Advanced features
Integrate a molecular sketcher.
Add similarity and substructure analysis.
Add chemical database lookup.
Add conformational analysis and reaction visualization.
Phase 4 --- Learning and persistence
Implement lessons, quizzes, saved projects, and history.
Add account features only if they can be securely implemented.
Improve responsive design and accessibility.
Test deployment and document limitations.
If time or platform constraints prevent completing everything in one
pass, prioritize a fully working Phase 1 and Phase 2 before adding
advanced tools. Clearly identify remaining features and implement them
in a way that can be extended.
1.23 Acceptance criteria
The finished website must satisfy these conditions:
The application launches using documented instructions.
A valid SMILES input generates a correct 2D molecular structure.
Invalid SMILES produce helpful errors.
A valid molecule can be converted into a 3D representation when
supported.
The 3D model supports interactive rotation, zoom, and display-style
changes.
Molecular descriptors are computed by the chemistry engine rather
than hardcoded.
Multiple molecules can be compared in a table and interactive
charts.
Exports generate real files in the advertised formats.
The same selected molecule can move between the major analysis
tools.
External database failures are handled honestly.
The interface uses the specified deep-space colour palette
consistently.
The layout works on desktop and mobile.
Core scientific functions have automated tests.
Every visible primary action performs its stated function.
Unsupported features are clearly labelled rather than simulated.
The README explains installation, dependencies, configuration, and
deployment.
Final instruction to Emergent
First inspect the supplied existing application and identify the working
features, dependencies, and code that should be preserved. Then build
the application in the chosen environment, implement the most important
features end to end, run available tests, fix errors, and provide a
summary of what works, what remains incomplete, and how to run the
finished project.
Prioritize scientific reliability, functional completeness, maintainable
architecture, and excellent user experience. The result should feel like
a professional cheminformatics research platform, not a generic template
dashboard.
---
2. Recommended colour palette
Purpose                  Colour      Name
---
Primary background       `#09090B`   Zinc 950
Alternative background   `#030712`   Gray 950
Card background          `#18181B`   Zinc 900
Elevated surface         `#202024`   Custom elevated surface
Primary text             `#F4F4F5`   Zinc 100
Secondary text           `#A1A1AA`   Zinc 400
Main accent              `#60A5FA`   Electric Blue
Secondary accent         `#A78BFA`   Vibrant Purple
Borders and dividers     `#27272A`   Zinc 800
Success                  `#34D399`   Green
Warning                  `#FBBF24`   Amber
Error                    `#F87171`   Red
Information              `#38BDF8`   Sky Blue
Recommendation: Use Electric Blue (`#60A5FA`) as the main accent and
Vibrant Purple (`#A78BFA`) only for secondary highlights, selected
visualizations, and special features. This keeps the interface
futuristic without making it visually overwhelming.
---
3. Follow-up prompt if Emergent creates only the UI
Copy this prompt into Emergent after the initial build if the website
contains placeholder buttons, mock data, or nonfunctional features.
> Now audit the website you have built against the full ChemiSpace
> master specification. Identify every button, page, calculation,
> visualization, export, and integration that is still a placeholder or
> nonfunctional.
>
> Do not redesign the existing interface unnecessarily. Preserve the
> approved dark colour palette and layout.
>
> Connect the frontend to working backend endpoints and implement the
> missing functionality, starting with RDKit SMILES validation, 2D
> molecular rendering, 3D conformer generation, molecular descriptors,
> multi-molecule comparison, interactive charts, and real file exports.
>
> Run the available tests, fix errors, verify each main workflow, and
> provide a checklist distinguishing completed, partially completed, and
> not-yet-implemented features. Never report a feature as complete
> unless it actually works.
---
4. Recommended workflow
Upload your existing `app.py` file along with the master prompt.
This gives Emergent the opportunity to preserve your current RDKit
calculations, molecular visualization, reports, and educational
content.
Ask it to build Phase 1 first if it cannot implement the entire
application reliably in one attempt.
Test a valid SMILES, an invalid SMILES, 3D conformer generation,
descriptor calculation, and an actual file export.
Do not accept placeholder features. Every button should work, and
external integrations should show an honest error or fallback when
unavailable.
This prompt aims to produce a professional 2D/3D cheminformatics
platform with the deep-space design you want, while preserving
scientific accuracy and making it easier to expand later.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c76ec941-e006-4738-8588-3da24a7460da).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
