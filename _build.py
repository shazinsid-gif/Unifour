#!/usr/bin/env python3
"""Generates the static Unifour site pages (shared header/footer)."""
import sys, pathlib, time
V = time.strftime("%Y%m%d%H%M")

OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).parent)
EMAIL = "info@unifour.in"
PHONE = "+91 94250 77779"
PHONE_TEL = "+919425077779"
LLPIN = "[to be added]"
OFFICE = "[Registered office address to be added]"
CITY = "Bhopal, Madhya Pradesh, India"
UPDATED = "23 December 2026"

GROUPS = [
    ("Our focus now", "core", [
        ("human-data.html", "Human data capture", "Egocentric and demonstration data from real tasks"),
        ("annotation.html", "Annotation and evaluation", "Action labels, QA, benchmarks and model testing"),
    ]),
    ("Building next", "next", [
        ("teleoperation.html", "Teleoperation", "Trained operators and remote robot demonstrations"),
        ("physical-ai.html", "Robotics and Physical AI", "Perception, manipulation and robot learning R&D"),
        ("ai-services.html", "Software and AI services", "Pipelines, platforms, simulation and consulting"),
    ]),
    ("Also from Unifour", "also", [
        ("interiors.html", "Interior design", "Spaces planned, visualised and delivered"),
        ("trading.html", "Trading and import/export", "Technology, equipment and interior products"),
    ]),
]
GROUP_OF = {href: (g, kind) for g, kind, items in GROUPS for href, *_ in items}


def header(current):
    in_menu = current in GROUP_OF
    cols = ""
    for g, kind, items in GROUPS:
        lis = "".join(
            f'<li><a href="{h}"{" aria-current=\"page\"" if h == current else ""}>{t}<small>{d}</small></a></li>'
            for h, t, d in items)
        cols += f'<div><h2>{g}</h2><ul>{lis}</ul></div>'

    def link(href, text, cls=""):
        cur = ' aria-current="page"' if href == current else ""
        c = f' class="{cls}"' if cls else ""
        return f'<a href="{href}"{c}{cur}>{text}</a>'

    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="index.html" aria-label="Unifour home">
      <img src="assets/unifour-logo.png" alt="" width="589" height="727">
      <span>unifour</span>
    </a>
    <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav"><span>Menu</span></button>
    <nav id="site-nav" class="nav" aria-label="Main">
      <div class="nav-menu">
        <button type="button" aria-expanded="false" aria-controls="menu-panel"{' class="is-current"' if in_menu else ""}>What we do</button>
        <div class="menu-panel" id="menu-panel" hidden>{cols}</div>
      </div>
      {link("about.html", "About")}
      {link("legal.html", "Legal")}
      {link("contact.html", "Start a project", "nav-cta")}
    </nav>
  </div>
</header>'''


def footer():
    cols = ""
    for g, kind, items in GROUPS[:2]:
        pass
    work = "".join(f'<li><a href="{h}">{t}</a></li>' for g, k, items in GROUPS for h, t, d in items[:])
    return f'''<footer class="site-footer">
  <div class="wrap">
    <div class="footer-top">
      <div class="footer-brand">
        <img src="assets/unifour-logo-light.png" alt="Unifour" width="589" height="727">
        <p>Physical-world data and services for teams building robots and embodied AI. Based in India, working worldwide.</p>
      </div>
      <div>
        <h2>Physical AI</h2>
        <ul>
          <li><a href="human-data.html">Human data capture</a></li>
          <li><a href="annotation.html">Annotation and evaluation</a></li>
          <li><a href="teleoperation.html">Teleoperation</a></li>
          <li><a href="physical-ai.html">Robotics and Physical AI</a></li>
          <li><a href="ai-services.html">Software and AI services</a></li>
        </ul>
      </div>
      <div>
        <h2>Other services</h2>
        <ul>
          <li><a href="interiors.html">Interior design</a></li>
          <li><a href="trading.html">Trading and import/export</a></li>
        </ul>
      </div>
      <div>
        <h2>Company</h2>
        <ul>
          <li><a href="about.html">About Unifour</a></li>
          <li><a href="contact.html">Contact</a></li>
          <li><a href="legal.html">Legal notice and privacy</a></li>
          <li><a href="mailto:{EMAIL}">{EMAIL}</a></li>
          <li><a href="tel:{PHONE_TEL}">{PHONE}</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-legal">
      <p><strong>Unifour is a brand name of Zenith Unifour Services LLP</strong>, a limited liability partnership registered in India under the Limited Liability Partnership Act, 2008 (LLPIN {LLPIN}). The domain unifour.in is owned and operated by Zenith Unifour Services LLP. All services, quotations, contracts and invoices are provided in that registered name. <a href="legal.html#name">Read the full notice</a>.</p>
      <p>&copy; 2026 Zenith Unifour Services LLP</p>
    </div>
  </div>
</footer>'''


def page(slug, title, desc, body, current=None):
    full_title = f"{title} | Unifour" if slug != "index.html" else "Unifour | Physical-world data for robotics and embodied AI"
    html = f'''<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{full_title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{full_title}">
<meta property="og:description" content="{desc}">
<meta property="og:site_name" content="Unifour (Zenith Unifour Services LLP)">
<link rel="canonical" href="https://unifour.in/{'' if slug == 'index.html' else slug}">
<link rel="icon" href="assets/unifour-logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/site.css?v={V}">
</head>
<body>
{header(current or slug)}
<main id="main">
{body}
</main>
{footer()}
<script src="assets/js/site.js?v={V}" defer></script>
<script src="assets/js/scenes.js?v={V}" defer></script>
</body>
</html>
'''
    (OUT / slug).write_text(html, encoding="utf-8")


SCENES = {
    "human-data.html": ("sensors", "Five synchronised sensor streams scrolling past a playhead: RGB frames, depth, IMU, audio and hand pose.", "Every stream is captured on one clock, so video, motion and sound line up frame by frame."),
    "annotation.html": ("annotate", "A recorded clip being labelled: a playhead sweeps a timeline and fills in action, contact, object and outcome tracks, then a QA agreement score counts up.", "A clip is split into atomic actions, contact events and an outcome, then checked by a reviewer."),
    "teleoperation.html": ("teleop", "An operator moves a leader arm and a follower robot arm copies the motion a fraction of a second later over the network.", "The follower robot mirrors the operator's leader arm, recording every move as a demonstration."),
    "physical-ai.html": ("robot", "A robot arm detects three objects, plans a path to each, picks them up one by one and places them in a bin.", "Perception, planning and manipulation working together on a simple pick-and-place task."),
    "ai-services.html": ("pipeline", "A data pipeline with five stages, ingest, clean, label, train and evaluate, with records flowing between them and an evaluation score rising over time.", "Data moves through ingest, cleaning, labelling and training while evaluation tracks model quality."),
    "interiors.html": ("plan", "A floor plan being drawn: walls appear, then dimensions, then kitchen, sofa, table, bed and wardrobe are placed.", "From walls and dimensions to a furnished layout, before any work starts on site."),
    "trading.html": ("routes", "An illustrative map with shipments moving along routes between India and the Gulf, Europe, East Asia, Africa and the Americas.", "Illustrative routes: goods sourced into India and supplied out of it."),
    "about.html": ("partners", "Four nodes, strategy, technology, operations and finance, connected to a centre labelled unifour, with pulses moving between them.", "Four founders and four disciplines, working as one company."),
}


def scene_fig(slug):
    name, aria, cap = SCENES[slug]
    return f'''<figure class="scene" data-scene="{name}">
      <div class="vf-screen"><div class="vf-frame"></div><svg viewBox="0 0 480 360" role="img" aria-label="{aria}"></svg></div>
      <figcaption class="vf-caption">{cap}</figcaption>
    </figure>'''


def page_hero(slug, title, lede, facts):
    g, kind = GROUP_OF[slug]
    status_cls = {"core": "", "next": " is-next", "also": " is-also"}[kind]
    rows = "".join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in facts)
    return f'''<section class="page-hero">
  <div class="wrap">
    <div>
      <a class="crumb" href="index.html#work">{g}</a>
      <h1>{title}</h1>
      <p class="lede">{lede}</p>
    </div>
    {scene_fig(slug)}
    <dl class="facts-strip">
      <div><dt>Status</dt><dd><span class="status{status_cls}">{ {"core": "Current focus", "next": "Expanding into", "also": "Available now"}[kind] }</span></dd></div>
      {rows}
    </dl>
  </div>
</section>'''


def offerings(heading, intro, items, mist=False):
    rows = "".join(f'<div><dt>{t}</dt><dd>{d}</dd></div>' for t, d in items)
    intro_p = f"<p>{intro}</p>" if intro else ""
    return f'''<section class="section{' section-mist' if mist else ''}">
  <div class="wrap">
    <div class="section-head"><h2>{heading}</h2>{intro_p}</div>
    <dl class="offerings">{rows}</dl>
  </div>
</section>'''


def chips_section(heading, text, chips, mist=True):
    lis = "".join(f"<li>{c}</li>" for c in chips)
    return f'''<section class="section{' section-mist' if mist else ''}">
  <div class="wrap two-col">
    <div><h2>{heading}</h2><p>{text}</p></div>
    <ul class="chips">{lis}</ul>
  </div>
</section>'''


def related(slug):
    picks = [i for g, k, items in GROUPS for i in items if i[0] != slug]
    # prefer siblings in same group first
    g0 = GROUP_OF[slug][0]
    same = [i for g, k, items in GROUPS if g == g0 for i in items if i[0] != slug]
    rest = [i for i in picks if i not in same]
    sel = (same + rest)[:3]
    links = "".join(f'<a href="{h}"><strong>{t}</strong><span>{d}</span></a>' for h, t, d in sel)
    return f'''<section class="section">
  <div class="wrap">
    <div class="section-head"><h2>Related services</h2></div>
    <div class="related">{links}</div>
  </div>
</section>'''


def cta(heading, text, button="Start a project"):
    return f'''<section class="cta-band">
  <div class="wrap">
    <div><h2>{heading}</h2><p>{text}</p></div>
    <div class="actions"><a class="btn btn-primary" href="contact.html">{button}</a></div>
  </div>
</section>'''


# ------------------------------------------------------------------ home
VIEWFINDER = '''<figure class="viewfinder" aria-labelledby="vf-cap">
  <div class="vf-screen">
  <div class="vf-frame"></div>
  <svg id="vf" viewBox="0 0 480 360" role="img" aria-label="A first-person camera view of a hand reaching for a cup, grasping it, lifting it and placing it, with each action labelled on a timeline.">
    <g stroke="#CFE6EB" stroke-width="1.5" fill="none" opacity=".75">
      <path d="M14 34V14h20M446 14h20v20M466 326v20h-20M34 346H14v-20"/>
    </g>
    <g stroke="rgba(207,230,235,.22)" fill="none">
      <path d="M0 196 L480 184"/><path d="M40 360 L170 194"/><path d="M440 360 L330 188"/>
    </g>
    <rect class="vf-rec" x="26" y="25" width="9" height="9"/>
    <text class="vf-hud" x="42" y="33">REC  ego-cam 01</text>
    <text class="vf-hud" x="26" y="52">action</text>
    <text class="vf-hud-strong" id="vf-action" x="72" y="52.5">grasp</text>
    <text class="vf-hud" id="vf-tc" x="454" y="33" text-anchor="end">00:00:12.00</text>
    <text class="vf-hud" x="454" y="52" text-anchor="end">imu ok  depth 0.62 m</text>
    <g stroke="rgba(207,230,235,.45)" stroke-dasharray="3 4" fill="none">
      <ellipse cx="120" cy="224" rx="30" ry="8"/>
    </g>
    <text class="vf-hud" x="120" y="248" text-anchor="middle">target</text>
    <g id="vf-cup"><g transform="translate(0 -42)">
      <path d="M178 207 L183 253 Q200 259 217 253 L222 207 Z" fill="#E6ECEF"/>
      <ellipse cx="200" cy="207" rx="22" ry="6" fill="#C9D6DF"/>
      <path d="M222 216 q14 2 12 16 q-2 10 -14 10" fill="none" stroke="#E6ECEF" stroke-width="4"/>
      <rect class="vf-box" x="170" y="194" width="72" height="68"/>
      <g class="vf-tag"><rect x="170" y="180" width="62" height="15"/><text x="175" y="191">cup 0.97</text></g>
    </g></g>
    <g id="vf-hand"></g>
    <circle class="vf-contact" r="7"/>
    <circle class="vf-contact" r="7"/>
    <g transform="translate(26 318)">
      <g class="vf-seg"><rect width="78" height="18" rx="2"/><text x="8" y="12.5">reach</text></g>
      <g class="vf-seg" transform="translate(84 0)"><rect width="78" height="18" rx="2"/><text x="8" y="12.5">grasp</text></g>
      <g class="vf-seg" transform="translate(168 0)"><rect width="78" height="18" rx="2"/><text x="8" y="12.5">lift</text></g>
      <g class="vf-seg" transform="translate(252 0)"><rect width="78" height="18" rx="2"/><text x="8" y="12.5">place</text></g>
      <g class="vf-seg" transform="translate(336 0)"><rect width="92" height="18" rx="2"/><text x="8" y="12.5">release</text></g>
    </g>
  </svg>
  </div>
  <figcaption id="vf-cap" class="vf-caption">One task, broken into labelled atomic actions with contact events. This is the kind of data robots learn from.</figcaption>
</figure>'''


def division_cols():
    out = ""
    for g, kind, items in GROUPS:
        lis = "".join(f'<li><a href="{h}"><strong>{t}</strong><span>{d}</span></a></li>' for h, t, d in items)
        out += f'<div class="division{" is-core" if kind == "core" else ""}"><h3>{g}</h3><ul>{lis}</ul></div>'
    return out


home = f'''<section class="hero">
  <div class="wrap">
    <div>
      <h1>Teaching machines how hands work.</h1>
      <p class="lede">Unifour captures, labels and checks real-world human activity data for teams building robots and embodied AI. We work from India for clients anywhere.</p>
      <div class="actions">
        <a class="btn btn-primary" href="contact.html">Discuss a dataset</a>
        <a class="btn btn-ghost" href="human-data.html">See how we capture data</a>
      </div>
    </div>
    {VIEWFINDER}
  </div>
</section>

<section class="section" id="work">
  <div class="wrap">
    <div class="section-head">
      <h2>What we do</h2>
      <p>Physical AI is our main business. We also run interior design and trading services under the same company.</p>
    </div>
    <div class="divisions">{division_cols()}</div>
  </div>
</section>

<section class="section section-mist">
  <div class="wrap">
    <div class="section-head">
      <h2>How a data programme runs</h2>
      <p>Every programme follows the same five stages, so you know what you get and when.</p>
    </div>
    <ol class="process">
      <li><h3>Scope</h3><p>We agree the tasks, environments, sensors, volume and the labels your model needs.</p></li>
      <li><h3>Recruit and consent</h3><p>Contributors are trained, sign clear agreements and are paid fairly for their time.</p></li>
      <li><h3>Capture</h3><p>Egocentric, multi-camera or teleoperated sessions, run to a written protocol.</p></li>
      <li><h3>Label and check</h3><p>Actions, objects and contact events are annotated, then reviewed against a QA sample.</p></li>
      <li><h3>Deliver</h3><p>Data arrives in your format with documentation, licence terms and a quality report.</p></li>
    </ol>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div>
      <h2>Collected with consent. Handled with care.</h2>
      <p>Human data comes from real people. These commitments apply to every project we take on.</p>
    </div>
    <ul class="ticks">
      <li>Consent and a lawful basis before any recording</li>
      <li>Only the data the task needs, used only for its stated purpose</li>
      <li>Written contributor agreements and fair pay</li>
      <li>Safety protocols for people, equipment and robots</li>
      <li>Access controls, encryption and secure storage</li>
      <li>Documented ownership and licence for every dataset</li>
      <li>Controlled cross-border transfers</li>
      <li>Human oversight of any physical robot operation</li>
    </ul>
  </div>
</section>

{cta("Need data your robot can learn from?", "Tell us the task and the environment. We will reply with a capture plan, timeline and quote.", "Discuss a dataset")}'''

# ------------------------------------------------------------------ service pages
human = page_hero("human-data.html", "Human data capture",
    "We record people doing real physical tasks, from their own point of view and from around them, so robots and AI models can learn how the work is actually done.",
    [("Best for", "Robotics labs, embodied AI teams, research groups"),
     ("Delivered as", "Synchronised video and sensor streams with metadata")]) + \
offerings("What we capture", "Programmes are designed around the skill you want a model to learn.", [
    ("Egocentric recording", "Wearable head and chest cameras capture tasks from the worker's own view, the closest match to a robot's camera."),
    ("Third-person and multi-camera", "Calibrated fixed cameras record the same task from several angles for 3D reconstruction and pose estimation."),
    ("Human demonstrations", "Scripted and unscripted task runs for imitation learning, with repeated trials and controlled variation."),
    ("Teleoperation sessions", "Operators drive robot arms or leader-follower rigs, producing demonstrations already in the robot's action space."),
    ("Field and on-site capture", "Collection in real kitchens, workshops, warehouses, farms and shop floors, not only in a studio."),
    ("Contributor programmes", "Recruitment, training and management of data contributors, demonstrators and operators across India."),
]) + chips_section("Sensors and signals",
    "Choose the modalities your model needs. Every stream is time-synchronised and documented.",
    ["RGB video", "Depth", "LiDAR", "IMU", "Audio", "Hand and wrist pose", "Force and touch", "Motion capture", "Position", "Environment metadata"]) + \
chips_section("Task domains",
    "We can set up capture for household, commercial and industrial work.",
    ["Household tasks", "Manipulation", "Navigation", "Manufacturing", "Logistics and warehousing", "Retail", "Agriculture", "Inspection", "Service robotics", "Research"], mist=False) + \
related("human-data.html") + cta("Plan a capture programme", "Share the task, the environment and the hours of data you need. We will send a protocol and quote.")

annot = page_hero("annotation.html", "Annotation and evaluation",
    "Raw footage is only useful once it is labelled consistently. We turn recordings into structured, checked datasets and test how models perform on them.",
    [("Best for", "Teams training or benchmarking robot and vision models"),
     ("Delivered as", "Labelled datasets, benchmark sets and evaluation reports")]) + \
offerings("What we provide", "", [
    ("Atomic-action labelling", "Each task broken into short actions such as reach, grasp, lift and place, with start and end times."),
    ("Activity taxonomies", "We build or adopt a label set for your domain and keep it consistent across annotators."),
    ("Object, contact and intent labels", "Objects handled, contact events, intent, success or failure, near misses and spatial relationships."),
    ("Cleaning and quality assurance", "Pre-processing, de-duplication, sampling reviews and agreement checks before anything ships."),
    ("Benchmarks and evaluation sets", "Held-out datasets built to measure how a model performs on the tasks you care about."),
    ("Model testing and safety evaluation", "Structured testing of model behaviour, including red-team and safety-focused evaluation."),
    ("Fine-tuning datasets", "Customer-specific datasets prepared for training and fine-tuning your own models."),
    ("Simulation-aligned and synthetic data", "Datasets matched to simulation environments and digital twins, and synthetic data where lawful."),
]) + f'''<section class="section section-mist">
  <div class="wrap two-col">
    <div>
      <h2>What a labelled clip looks like</h2>
      <p>Each recording carries a clear, machine-readable description of what happened and when. Formats are agreed with you at the scoping stage.</p>
      <p class="note">This is an illustrative example, not client data.</p>
    </div>
<pre class="record" aria-label="Example annotation record"><span class="c"># clip ego-01-0427, kitchen, right hand</span>
<span class="k">task</span>: <span class="s">"move cup to tray"</span>
<span class="k">segments</span>:
  - reach    <span class="k">t</span>: 0.00 to 1.42
  - grasp    <span class="k">t</span>: 1.42 to 2.10
             <span class="k">contact</span>: thumb, index
  - lift     <span class="k">t</span>: 2.10 to 3.05
  - place    <span class="k">t</span>: 3.05 to 4.60
             <span class="k">target</span>: tray
  - release  <span class="k">t</span>: 4.60 to 5.20
<span class="k">object</span>: cup
<span class="k">outcome</span>: success
<span class="k">qa</span>: reviewed, agreement 0.94</pre>
  </div>
</section>''' + related("annotation.html") + cta("Get your data labelled", "Send a sample of your footage and the labels you need. We will run a short pilot and share the results.")

teleop = page_hero("teleoperation.html", "Teleoperation",
    "Trained operators control robots remotely to collect demonstrations, run trials and keep a human in the loop. This is the next stage of our work, built on our data programmes.",
    [("Best for", "Robotics companies that need demonstrations at scale"),
     ("Delivered as", "Operator hours, demonstration datasets, teleoperation setups")]) + \
offerings("What we are building", "", [
    ("Teleoperation services", "Operators trained on your robot and task, working in shifts from our centres in India."),
    ("Demonstration capture", "Recorded teleoperated demonstrations, ready for imitation and robot learning."),
    ("Leader-follower systems", "Setups where an operator's movements on a leader arm drive the follower robot directly."),
    ("Teleoperation interfaces", "Software and hardware that connect operators to robots over local or remote networks."),
    ("Human-in-the-loop operation", "People supervising and correcting autonomous systems when they need help."),
    ("Remote robot data services", "Robot-human interaction data and demonstrations for domestic and international clients."),
]) + f'''<section class="section section-mist">
  <div class="wrap split">
    <div>
      <h2>Safety comes before any robot moves</h2>
      <p>Physical safety, human oversight and the right permissions are checked before we operate robots outside controlled environments.</p>
    </div>
    <ul class="ticks">
      <li>Written safety protocol for every setup</li>
      <li>Site induction and training for operators</li>
      <li>Anyone can stop an activity over a safety concern</li>
      <li>Protective measures where tasks need them</li>
    </ul>
  </div>
</section>''' + related("teleoperation.html") + cta("Talk to us about teleoperation", "If you need operators or demonstration data for your robot, we would like to hear about the platform and task.", "Talk to us")

phys = page_hero("physical-ai.html", "Robotics and Physical AI",
    "We research and build AI that perceives, reasons about and acts in the physical world, working with the data we collect and the robots our clients use.",
    [("Best for", "Robotics companies, research labs, industrial partners"),
     ("Delivered as", "Research, prototypes, engineering services, licences")]) + \
offerings("Areas of work", "", [
    ("Robot perception", "Computer vision models that recognise objects, hands, people and scenes from a robot's camera."),
    ("Manipulation and control", "Software for grasping, handling and placing objects, and for planning robot motion."),
    ("Robot learning", "Imitation learning and reinforcement learning using human and teleoperated demonstrations."),
    ("Navigation", "Models and systems that help mobile robots move safely through real spaces."),
    ("Robotic hardware", "Contribution to robotic arms, mobile robots, collaborative robots and humanoid platforms."),
    ("Engineering services", "Robotics, AI, computer vision, machine learning, data engineering and simulation engineering for hire."),
]) + chips_section("Platforms we work with",
    "Our services adapt to the hardware you already use.",
    ["Robotic arms", "Mobile robots", "Humanoids", "Industrial robots", "Collaborative robots", "Service robots", "Autonomous systems"]) + \
related("physical-ai.html") + cta("Working on a robot?", "Tell us what it needs to do. We can help with the data, the models or the engineering.")

ais = page_hero("ai-services.html", "Software and AI services",
    "We build the software that sits around physical AI: data pipelines, annotation tools, simulation and the AI applications that use them.",
    [("Best for", "Companies building or adopting AI systems"),
     ("Delivered as", "Custom software, platforms, consulting, licences")]) + \
offerings("What we build", "", [
    ("Data pipelines and management", "Systems to ingest, store, version and serve large multimodal datasets."),
    ("Annotation platforms", "Labelling tools configured for video, sensor and action data."),
    ("AI and computer vision models", "Machine learning models built, trained and tested for your use case."),
    ("Simulation and digital twins", "Virtual environments that mirror real spaces for testing and training robots."),
    ("APIs, SDKs and cloud platforms", "Developer tools and services that make your data and models easy to use."),
    ("Enterprise AI solutions", "AI applied to business problems, from integration to deployment."),
    ("Consulting and contract R&D", "Research, testing, validation, model evaluation and technology integration."),
    ("Technology licensing", "Licences for our software, algorithms and datasets."),
]) + related("ai-services.html") + cta("Have a software problem to solve?", "Describe what you are building and where you are stuck. We will suggest a practical next step.")

interiors = page_hero("interiors.html", "Interior design",
    "We plan, design and deliver interiors for homes, offices and commercial spaces, from first layout to final installation.",
    [("Best for", "Homeowners, offices, retail, hospitality and institutions"),
     ("Delivered as", "Design, 3D visuals, procurement, execution")]) + \
offerings("Services", "", [
    ("Space planning and interior design", "Layouts and design concepts that fit how the space will be used."),
    ("Residential and commercial interiors", "Homes, offices, retail, hospitality and institutional spaces."),
    ("Furniture and fixture design", "Custom pieces designed for the space and made to measure."),
    ("3D visualisation and CAD", "Realistic 3D views and technical drawings so you can see the result before work begins."),
    ("Procurement and sourcing", "Furniture, fittings, furnishings and lighting sourced and supplied."),
    ("Project management and execution", "Site work managed directly or through trusted contractors, to schedule and budget."),
    ("Design consultancy", "Advice on layout, materials and finishes for your own team or contractor."),
    ("AI-assisted design", "Digital and AI-assisted visualisation to explore options quickly."),
]) + f'''<section class="section section-mist">
  <div class="wrap two-col"><div><h2>Licensed work</h2></div><p class="note">Work that needs a professional registration, licence or statutory approval is carried out only by suitably qualified people or firms, after the required permissions are in place.</p></div>
</section>''' + related("interiors.html") + cta("Planning a space?", "Share the location, size and what you have in mind. We will arrange a first conversation.", "Book a consultation")

trading = page_hero("trading.html", "Trading and import/export",
    "We source, import, export and supply technology equipment, interior products and industrial goods for businesses in India and abroad.",
    [("Best for", "Businesses, labs, contractors and distributors"),
     ("Delivered as", "Sourcing, supply, distribution, agency")]) + \
offerings("What we do", "", [
    ("Import and export", "Cross-border sourcing and supply, handled under the required registrations."),
    ("Wholesale, retail and B2B supply", "Supply to businesses and end customers, including online sales."),
    ("Distribution and dealership", "Representation and distribution of products from manufacturers."),
    ("Sourcing and procurement", "Finding the right product, supplier and price for your requirement."),
    ("Commission agency and representation", "Acting for suppliers and buyers in India and overseas."),
    ("Warehousing and logistics", "Storage and delivery linked to the goods we trade."),
]) + chips_section("Product categories",
    "Other lawful goods are considered on request.",
    ["Robotics equipment", "Sensors and cameras", "Computers and peripherals", "Electronic and electrical goods", "Software products", "Furniture and interior products", "Industrial products", "Machinery and equipment", "Consumer products"]) + \
f'''<section class="section">
  <div class="wrap two-col"><div><h2>Registrations</h2></div><p class="note">Trading is carried out under the applicable registrations, such as GST and the Import Export Code, and any sector-specific approvals the goods require.</p></div>
</section>''' + related("trading.html") + cta("Need something sourced?", "Tell us the product, quantity and destination. We will come back with options and pricing.", "Request a quote")

# ------------------------------------------------------------------ about
about = f'''<section class="page-hero">
  <div class="wrap">
    <div>
      <h1>About Unifour</h1>
      <p class="lede">Unifour is an Indian company focused on Physical AI: the data, people and systems that help machines learn to work in the real world. Four founders, one company, several lines of business.</p>
    </div>
    {scene_fig("about.html")}
    <dl class="facts-strip">
      <div><dt>Brand name</dt><dd>Unifour</dd></div>
      <div><dt>Registered name</dt><dd>Zenith Unifour Services LLP</dd></div>
      <div><dt>LLPIN</dt><dd>{LLPIN}</dd></div>
    </dl>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div>
      <h2>Why we exist</h2>
      <p>Robots need to learn from people. We collect that knowledge carefully, in India, for teams worldwide.</p>
    </div>
    <div class="prose">
      <p>Language models learned from text that already existed. Robots have no such library. To learn how to fold, pour, lift or assemble, they need recordings of people doing those things, carefully labelled, in large volumes.</p>
      <p>India has the people, the range of real working environments and the engineering talent to produce that data well. Unifour is built to do it responsibly, with consent, fair pay and safety at the centre, and to grow from data capture into teleoperation and robotics.</p>
      <p>Alongside this, the company runs interior design and trading services, drawing on the founders' wider experience.</p>
    </div>
  </div>
</section>

<section class="section section-mist">
  <div class="wrap">
    <div class="section-head"><h2>Founding partners</h2></div>
    <div class="people">
      <div class="person"><h3>Tahir Durrani</h3><p class="role">Managing Partner</p><p>Strategy, institutional relationships and business development.</p></div>
      <div class="person"><h3>Muhammad Munis</h3><p class="role">Technology and AI Partner</p><p>Physical AI, research, engineering, data systems and technical partnerships.</p></div>
      <div class="person"><h3>Juned Kamal</h3><p class="role">Operations Partner</p><p>Operations, client delivery, procurement and commercial operations.</p></div>
      <div class="person"><h3>Shazin Siddiqui</h3><p class="role">Finance and Commercial Partner</p><p>Finance, contracts, accounts and business planning.</p></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div>
      <h2>Why the website says Unifour</h2>
      <p>Our registered name is Zenith Unifour Services LLP. We trade as Unifour, at unifour.in.</p>
    </div>
    <div class="prose">
      <p>The name approved for our registration is <strong>Zenith Unifour Services LLP</strong>. We had already established the Unifour brand and the domain unifour.in, so we continue to use them.</p>
      <p>Wherever this website says Unifour, we, us or our, it means Zenith Unifour Services LLP. Contracts, quotations and invoices are always issued in the registered name. See the <a href="legal.html#name">legal notice</a> for details.</p>
    </div>
  </div>
</section>

{cta("Work with us", "Whether you need data, engineering, a new interior or a product sourced, start with a short message.", "Get in touch")}'''

# ------------------------------------------------------------------ contact
area_opts = "".join(f"<option>{t}</option>" for g, k, items in GROUPS for h, t, d in items) + "<option>Something else</option>"
contact = f'''<section class="page-hero">
  <div class="wrap">
    <div>
      <h1>Start a project</h1>
      <p class="lede">Tell us what you need and we will reply within two working days.</p>
    </div>
    <dl class="facts">
      <div><dt>Email</dt><dd><a href="mailto:{EMAIL}">{EMAIL}</a></dd></div>
      <div><dt>Mobile</dt><dd><a href="tel:{PHONE_TEL}">{PHONE}</a></dd></div>
      <div><dt>Based in</dt><dd>{CITY}</dd></div>
      <div><dt>Working with</dt><dd>Clients in India and worldwide</dd></div>
    </dl>
  </div>
</section>

<section class="section">
  <div class="wrap contact-grid">
    <div>
      <h2>What helps us reply quickly</h2>
      <ul class="ticks" style="columns:1;margin-top:1.5rem">
        <li>The task or space you have in mind</li>
        <li>Rough volume, size or quantity</li>
        <li>When you need it</li>
        <li>Any format, sensor or standard you must meet</li>
      </ul>
    </div>
    <form class="form" id="enquiry" data-to="{EMAIL}" novalidate>
      <div class="field-row">
        <div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" required></div>
        <div class="field"><label for="f-org">Organisation <span style="font-weight:400;color:var(--slate)">(optional)</span></label><input id="f-org" name="org" autocomplete="organization"></div>
      </div>
      <div class="field"><label for="f-area">What is it about?</label><select id="f-area" name="area">{area_opts}</select></div>
      <div class="field"><label for="f-msg">Message</label><textarea id="f-msg" name="message" required></textarea></div>
      <p class="form-error" role="alert"></p>
      <div>
        <button class="btn btn-primary" type="submit">Write email</button>
        <p class="field hint" style="margin-top:.75rem"><span class="hint">This opens your email app with the message filled in. Nothing is sent until you press send there.</span></p>
      </div>
    </form>
  </div>
</section>'''

# ------------------------------------------------------------------ legal
legal = f'''<section class="page-hero">
  <div class="wrap">
    <div>
      <h1>Legal notice and privacy</h1>
      <p class="lede">Who operates this website, what the name Unifour refers to, and how we handle information. Last updated {UPDATED}.</p>
    </div>
    <dl class="facts">
      <div><dt>Registered name</dt><dd>Zenith Unifour Services LLP</dd></div>
      <div><dt>Brand name</dt><dd>Unifour</dd></div>
      <div><dt>Website</dt><dd>unifour.in</dd></div>
      <div><dt>LLPIN</dt><dd>{LLPIN}</dd></div>
    </dl>
  </div>
</section>

<section class="section">
  <div class="wrap legal-layout">
    <nav class="toc" aria-label="On this page">
      <p>On this page</p>
      <ol>
        <li><a href="#name">Name and brand</a></li>
        <li><a href="#operator">Website operator</a></li>
        <li><a href="#disclaimer">Disclaimer</a></li>
        <li><a href="#ip">Intellectual property</a></li>
        <li><a href="#links">Third-party links</a></li>
        <li><a href="#privacy">Privacy</a></li>
        <li><a href="#regulated">Regulated activities</a></li>
        <li><a href="#law">Governing law</a></li>
        <li><a href="#changes">Changes and contact</a></li>
      </ol>
    </nav>
    <div class="prose">
      <h2 id="name">1. Name and brand</h2>
      <div class="notice-box">
        <p>The legal name of the business behind this website is <strong>Zenith Unifour Services LLP</strong>, a limited liability partnership registered in India under the Limited Liability Partnership Act, 2008.</p>
        <p><strong>Unifour</strong> is the brand and trading name used by Zenith Unifour Services LLP. The domain <strong>unifour.in</strong> was acquired before registration and continues to be used for the brand.</p>
      </div>
      <p>On this website, the words "Unifour", "we", "us" and "our" mean Zenith Unifour Services LLP. Using the shorter brand name does not create a separate legal entity, partnership or business.</p>
      <p>All quotations, agreements, purchase orders, invoices and other legal or financial documents are issued in the name of Zenith Unifour Services LLP. If you receive a document that uses only the name Unifour without the registered name, please check it with us before acting on it.</p>
      <p>Zenith Unifour Services LLP is not connected with any other company, firm or organisation that uses the word "Unifour" in its name, unless we say so expressly.</p>

      <h2 id="operator">2. Website operator</h2>
      <ul>
        <li>Registered name: Zenith Unifour Services LLP</li>
        <li>LLPIN: {LLPIN}</li>
        <li>Registered office: {OFFICE}</li>
        <li>Email: <a href="mailto:{EMAIL}">{EMAIL}</a></li>
        <li>Mobile: <a href="tel:{PHONE_TEL}">{PHONE}</a></li>
      </ul>

      <h2 id="disclaimer">3. Disclaimer</h2>
      <p>The content of this website is for general information about our business and services. We try to keep it accurate and current, but we do not guarantee that it is complete, error-free or up to date.</p>
      <p>Nothing on this website is an offer, a binding commitment or professional advice. Services described here, including those marked as areas we are expanding into, are subject to availability, a written agreement and any approvals the work requires. Examples and illustrations are for explanation only and are not client data.</p>
      <p>To the extent permitted by law, Zenith Unifour Services LLP is not liable for any loss arising from use of, or reliance on, this website.</p>

      <h2 id="ip">4. Intellectual property</h2>
      <p>The Unifour name, logo, website design and content belong to Zenith Unifour Services LLP unless stated otherwise. You may not copy, reproduce or use them for commercial purposes without our written permission.</p>

      <h2 id="links">5. Third-party links</h2>
      <p>This website may link to sites run by others. We are not responsible for their content or privacy practices.</p>

      <h2 id="privacy">6. Privacy</h2>
      <p>This website does not use analytics or advertising cookies. Fonts are loaded from Google Fonts, which receives your IP address as part of that request.</p>
      <p>The contact form does not store anything on our servers. It opens your own email app. When you email us, we use your name, contact details and message only to reply and to discuss the work you asked about. We keep this correspondence only as long as needed for that purpose and our legal obligations.</p>
      <p>Data collected in our Physical AI programmes, for example recordings of contributors, is handled under separate written agreements and notices given to those contributors, in line with applicable Indian data protection law, including the Digital Personal Data Protection Act, 2023. You can ask to access, correct or delete your personal data, or raise a concern, by emailing <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>

      <h2 id="regulated">7. Regulated activities</h2>
      <p>Where an activity needs a licence, registration or professional qualification, such as certain interior execution work, import and export, or sector-specific trading, we carry it out only with the required registrations in place and through suitably qualified people or firms.</p>

      <h2 id="law">8. Governing law</h2>
      <p>This notice and your use of this website are governed by the laws of India. Courts at Bhopal, Madhya Pradesh have jurisdiction, subject to any agreement that says otherwise.</p>

      <h2 id="changes">9. Changes and contact</h2>
      <p>We may update this page from time to time. The date at the top shows the latest version. Questions about this notice can be sent to <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>
    </div>
  </div>
</section>'''

PAGES = [
    ("index.html", "Home", "Unifour (Zenith Unifour Services LLP) captures, labels and evaluates real-world human activity data for robotics and embodied AI, from India for clients worldwide.", home),
    ("human-data.html", "Human data capture", "Egocentric, multi-camera and teleoperated human demonstration data for robotics and embodied AI.", human),
    ("annotation.html", "Annotation and evaluation", "Atomic-action labelling, quality assurance, benchmarks and model evaluation for physical-world data.", annot),
    ("teleoperation.html", "Teleoperation", "Trained teleoperators, demonstration capture and human-in-the-loop robotics from India.", teleop),
    ("physical-ai.html", "Robotics and Physical AI", "Robot perception, manipulation, robot learning and robotics engineering services.", phys),
    ("ai-services.html", "Software and AI services", "Data pipelines, annotation platforms, simulation, digital twins and AI consulting.", ais),
    ("interiors.html", "Interior design", "Interior design, space planning, 3D visualisation, procurement and execution for homes and businesses.", interiors),
    ("trading.html", "Trading and import/export", "Import, export, sourcing and supply of technology equipment, interior products and industrial goods.", trading),
    ("about.html", "About", "About Unifour, the brand of Zenith Unifour Services LLP, and its founding partners.", about),
    ("contact.html", "Contact", "Contact Unifour (Zenith Unifour Services LLP) about data, robotics, software, interiors or trading.", contact),
    ("legal.html", "Legal notice and privacy", "Legal notice: Unifour and unifour.in are operated by Zenith Unifour Services LLP. Disclaimer and privacy information.", legal),
]
for slug, title, desc, body in PAGES:
    page(slug, title, desc, body)
print("built", len(PAGES), "pages")
