import { Link } from "react-router";
import { CopyCode, DownloadCards, Downloads, Phone, Shell } from "../components/chrome";
import { IconBell, IconCloud, IconCode, IconDirect, IconDownload, IconFace, IconFolder, IconGrid, IconKey, IconLaptop, IconLinux, IconOut, IconPhone, IconPlus, IconServer, IconTerminal } from "../components/icons";
import { APK_URL, APP_STORE_URL, BETA_GROUP_URL, BETA_OPTIN_URL, HERDR_CORE_URL, HERDR_DESKTOP_URL, HERDR_WEB_URL, INSTALL_CMD, LINUX_APT_SETUP, LINUX_ARCHS, LINUX_PACKAGE, LINUX_REQUIRES, LINUX_UPDATE_CMD, MAC_DMG_URL, MAC_REQUIRES, SOURCE_URL, TAGLINE, UNOFFICIAL, pageMeta } from "../site";

export function meta() {
  return pageMeta({
    title: "Sac Herd · Your coding agents, in your pocket",
    description:
      "Sac Herd is a native iPhone, iPad and Android app for herdr-core, with a native desktop app for Mac and now Linux. Chat with Claude Code and Codex, answer permission prompts, start new agents, open the live terminal and your files, and get a push when one needs you. Over SSH with your own key.",
    path: "/",
  });
}

const CHAT = [
  { shot: "chat-prompt", h: 1695, title: "Answer with a tap", text: "When an agent asks before it runs a command, the question and its choices are right there. Pick one, or tell it what to do instead.", alt: "Chat view: Claude Code asks 'Do you want to run this command?' with the choices Yes, Yes and don't ask again, and No." },
  { shot: "chat-live", h: 1688, title: "Watch it work, live", text: "A live line shows what it is doing right now, and the answer appears as it is written. Sub-agents report their steps, and the todo list stays pinned above the keyboard.", alt: "Chat view of a working agent: tool calls, a sub-agent with 14 steps, a live working line with time and tokens, and a todo strip at 2 of 4." },
  { shot: "chat-diff", h: 1695, title: "Real diffs, real context", text: "Every edit is a line diff with an Open file button. The header shows the model, how full the context is and the permission mode. Tap to switch either.", alt: "Chat view of a finished agent: a diff of CheckoutForm.tsx with Open file, the test run, the summary and the todo list." },
  { shot: "chat-slash", h: 1688, title: "The / menu knows your machine", text: "Type / for that machine's own commands and skills. /resume opens a session picker, /model a model picker, and /clear is instant.", alt: "Chat view: a question with several checkboxes, and the slash menu listing /clear, /compact, /resume, /model and /review." },
  { shot: "chat-stop", h: 1688, title: "Stop, or change its mind", text: "Stop the agent, or type and tap Stop and send this instead. Type @ to complete a file or folder from the project.", alt: "Chat view of a working agent: the button 'Stop and send this instead' and a list of folders and files completing 'check @src/'." },
  { shot: "chat-search", h: 1688, title: "Search everything it said", text: "Search inside one chat, or across every agent on every machine, and jump straight to the message. What is on your phone answers first, even offline.", alt: "Search all agents: results for 'rate' across several conversations, with the match highlighted." },
] as const;

const CHAT_MORE = [
  { title: "Opens instantly", text: "Each conversation is kept on your phone. A chat opens from that copy at once, and only what the agent wrote since comes over the wire." },
  { title: "Write without signal", text: "No connection? Your message waits on the phone and goes out when you are back online. Nothing is sent twice." },
  { title: "Prompt history and snippets", text: "Send an earlier prompt again, or keep the ones you use every day one tap away." },
  { title: "Photos and videos", text: "Pick them from your library. Big uploads show their progress and land on the agent's machine." },
  { title: "Paste what you copied", text: "Copied an image on the phone? Paste it straight into the message." },
  { title: "Images, full screen", text: "Tap any image in the chat to open it full screen and zoom in." },
  { title: "Queue the next one", text: "Type while it works. Your message is sent when the agent is ready for it." },
  { title: "Copy, quote, retry", text: "Long-press a message to copy it, share it, quote it or send the prompt again." },
] as const;

const MORE = [
  { title: "Several hosts at once", text: "Home, work, a client. Stay connected to all of them and see every agent in one list." },
  { title: "Share from any app", text: "Send text, a link, a photo or a file to an agent from the share sheet of any app." },
  { title: "Widget and Live Activity", text: "Who needs you and who is working, on the home screen and the lock screen." },
  { title: "Back where you were", text: "The app opens on the last screen right away and reconnects by itself after the phone slept." },
  { title: "Updates by themselves", text: "Improvements to the app arrive over the air on iPhone, iPad, Mac and Android. No store visit. On Linux they come through apt." },
] as const;

const THEMES = [
  { name: "Atom One Dark", bg: "#21252b", fg: "#61afef" },
  { name: "Graphite", bg: "#17191d", fg: "#96b2d7" },
  { name: "Ink", bg: "#111720", fg: "#91b6ee" },
  { name: "Moss", bg: "#151c19", fg: "#99b9cd" },
  { name: "Paper", bg: "#ffffff", fg: "#1f62d0" },
] as const;

const TERMINAL_TAGS = ["Key bar with your own macros", "Search the scrollback", "Copy the last output", "View only", "Pinch to zoom", "Last terminals kept alive"] as const;
const KEYS = [
  ["⌘1…9", "switch terminal"],
  ["⌘T", "new tab"],
  ["⌘F", "search"],
  ["⌘K", "clear"],
] as const;

const MAC = [
  { Icon: IconLaptop, tint: "ico-purple", title: "This computer is a machine too", text: "Your Mac or Linux desktop is a machine of its own, with its own terminals. Start an agent right where you sit." },
  { Icon: IconServer, tint: "ico-green", title: "Your other machines, over SSH", text: "Add the machines you work on and open their spaces, agents and live terminals in the same window." },
  { Icon: IconDirect, tint: "ico-blue", title: "The same spaces everywhere", text: "The machine list can come from the hub your phone app and herdr-web already use, so all three show the same spaces." },
  { Icon: IconGrid, tint: "ico-red", title: "Your order, at a glance", text: "Rearrange your spaces the way you like, and see each machine's RAM and disk without opening anything." },
] as const;

const STEPS = [
  {
    title: "Install herdr-core on one host",
    body: (
      <>
        <p>
          Pick the machine that is always on. Install <a href={HERDR_CORE_URL}>herdr-core</a> there, following its own guide. This host is the one your phone talks to.
        </p>
      </>
    ),
  },
  {
    title: "Add your other machines",
    body: (
      <>
        <p>
          On the host, add every machine you work on. herdr-core reaches them for the app, so the phone only ever needs one door. You can also add a machine later from the app, in Settings.
        </p>
        <pre className="code">
          <span className="c-dim">$</span> hc machine add
        </pre>
      </>
    ),
  },
  {
    title: "Authorize the app's key",
    body: (
      <>
        <p>
          In the app, tap <strong>Add a host</strong> and let it make a new ed25519 key (or bring your own). It shows you one line. Paste that line into <code>~/.ssh/authorized_keys</code> on the host:
        </p>
        <pre className="code" tabIndex={0}>
          <span className="c-yellow">command=</span>
          <span className="c-green">"hc connect"</span>,<span className="c-yellow">restrict</span> ssh-ed25519 AAAA... sacherd-phone
        </pre>
        <p className="note">
          The first part locks the key to the herdr-core API: it cannot open a shell of its own. That API can still run commands on every machine added to it, so treat this key like a root key.
        </p>
      </>
    ),
  },
  {
    title: "Reach the host from your phone",
    body: (
      <>
        <p>
          Plain SSH works on your own Wi-Fi, or anywhere over a VPN such as Twingate, Tailscale or WireGuard. No VPN? Put the host behind a Cloudflare Tunnel with an Access service token and the app carries SSH inside it. The <Link to="/support#cloudflare">support page</Link> has the steps.
        </p>
      </>
    ),
  },
];

export default function Home() {
  return (
    <Shell>
      <main>
        {/* Hero */}
        <section className="hero">
          <div className="hero-glow" aria-hidden="true" />
          <div className="wrap hero-in">
            <div className="hero-copy">
              <img className="hero-cat" src="/cat.webp" width={96} height={96} alt="The Sac Herd mascot: a grey kitten with a purple collar and a terminal prompt tag." />
              <p className="eyebrow">
                <span className="dot dot-green" /> Sac Herd for iPhone, iPad, Android, Mac and Linux
              </p>
              <h1>
                Your coding agents, <span className="accent">in your pocket.</span>
              </h1>
              <p className="lead">
                Chat with Claude Code and Codex on your own machines. Read what they are doing, answer their permission prompts and send the next task, from wherever you are. An unofficial client for <a href={HERDR_CORE_URL}>herdr-core</a>, over SSH with your own key.
              </p>
              <Downloads />
              <ul className="facts">
                <li>
                  <IconKey size={16} /> Keys stay on the phone
                </li>
                <li>
                  <IconDirect size={16} /> No server in between
                </li>
                <li>
                  <IconCode size={16} /> Open source
                </li>
              </ul>
            </div>

            <div className="hero-art">
              <Phone className="phone-back" shot="chat-live" alt="" eager />
              <Phone className="phone-front" shot="chat-prompt" h={1695} alt="Sac Herd's chat view on a phone: an agent adding rate limiting asks to run a migration and waits for the answer." eager />
              <div className="chip chip-a" aria-hidden="true">
                <span className="dot dot-red" />
                <span>
                  <b>api</b> needs you
                </span>
              </div>
              <div className="chip chip-b" aria-hidden="true">
                <span className="spin" />
                <span>
                  <b>web</b> working · 6m
                </span>
              </div>
              <div className="chip chip-c" aria-hidden="true">
                <span className="dot dot-blue" />
                <span>
                  <b>infra</b> done
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* The chat view */}
        <section className="band" id="chat">
          <div className="wrap">
            <div className="head reveal">
              <p className="eyebrow">The chat view</p>
              <h2>A terminal agent that reads like a conversation</h2>
              <p className="lead">
                A coding agent lives in a terminal, and a terminal on a phone is hard work. Sac Herd reads the agent's own transcript on its machine and shows it as a chat: your messages, its answers, and every tool call in between.
              </p>
            </div>
            <div className="chat-row" tabIndex={0} role="group" aria-label="Six screenshots of the chat view">
              {CHAT.map((c, i) => (
                <figure className="chat-item reveal" key={c.shot} style={{ "--i": i } as React.CSSProperties}>
                  <Phone shot={c.shot} h={c.h} alt={c.alt} />
                  <figcaption>
                    <h3>{c.title}</h3>
                    <p>{c.text}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
            <ul className="specs reveal" aria-label="More in the chat">
              {CHAT_MORE.map((m) => (
                <li key={m.title}>
                  <h3>{m.title}</h3>
                  <p>{m.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Features */}
        <section className="band band-alt" id="features">
          <div className="wrap">
            <div className="head reveal">
              <p className="eyebrow">Everything else</p>
              <h2>The whole herd, one thumb away</h2>
              <p className="lead">Every machine, every space, every pane. The chat is where you will spend your time, and the rest is there when you need it.</p>
            </div>

            <div className="bento">
              <article className="card card-shot span-6 reveal">
                <div className="card-text">
                  <span className="ico ico-red">
                    <IconGrid />
                  </span>
                  <h3>Your spaces, then who needs you</h3>
                  <p>The home screen opens on your spaces, machine by machine, with load, branches and tabs. Drag them into the order you like. Below, a list you can fold away shows every agent, the ones waiting for you first.</p>
                </div>
                <div className="card-img">
                  <img src="/shots/home.webp" width={780} height={1182} alt="Home screen: spaces grouped by machine with a Reorder button, then the agents list starting with the ones that need you." loading="lazy" decoding="async" />
                </div>
              </article>

              <article className="card card-shot span-6 reveal">
                <div className="card-text">
                  <span className="ico ico-blue">
                    <IconFolder />
                  </span>
                  <h3>Files, both ways</h3>
                  <p>Browse any folder on any machine. Open a file, save it to your phone or share it. Upload a photo, a PDF or a screenshot and hand its path to the agent.</p>
                </div>
                <div className="card-img">
                  <img src="/shots/files.webp" width={780} height={1267} alt="File browser: folders and files in /home/dev/api with sizes and dates." loading="lazy" decoding="async" />
                </div>
              </article>

              <article className="card card-shot span-6 reveal">
                <div className="card-text">
                  <span className="ico ico-green">
                    <IconTerminal />
                  </span>
                  <h3>The live terminal, too</h3>
                  <p>One tap from the chat to the real pane, colours and all. It can look without touching: view only never resizes the terminal on your desk.</p>
                  <ul className="tags">
                    {TERMINAL_TAGS.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
                <div className="card-img">
                  <img src="/shots/terminal.webp" width={780} height={1005} alt="Terminal view: a Claude Code session in the live terminal, with the Chat and Terminal switch above it." loading="lazy" decoding="async" />
                </div>
              </article>

              <article className="card card-shot span-6 reveal">
                <div className="card-text">
                  <span className="ico ico-purple">
                    <IconLaptop />
                  </span>
                  <h3>Made for iPad</h3>
                  <p>
                    Spaces and agents in a sidebar, the chat or terminal beside it, resizable with Stage Manager. On a Mac or a Linux desktop, use the native <a href="#mac">desktop app</a>. With a keyboard, the shortcuts you expect:
                  </p>
                  <ul className="tags tags-keys">
                    {KEYS.map(([k, what]) => (
                      <li key={k}>
                        <kbd>{k}</kbd> {what}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="card-img card-img-wide">
                  <img src="/shots/ipad.webp" width={1200} height={872} alt="Sac Herd on iPad: the sidebar with spaces and agents next to a chat with a diff and a todo list." loading="lazy" decoding="async" />
                </div>
              </article>

              <article className="card span-4 reveal">
                <span className="ico ico-green">
                  <IconPlus />
                </span>
                <h3>Start a new agent</h3>
                <p>Pick a machine, a space and a folder, then start Claude Code, resume a session, start Codex or open a plain shell. Give it its first prompt on the way in.</p>
              </article>

              <article className="card span-4 reveal">
                <span className="ico ico-purple">
                  <IconServer />
                </span>
                <h3>Spaces and machines</h3>
                <p>Open a space to see its tabs and panes. Start a new tab, rename a machine, add another one.</p>
              </article>

              <article className="card span-4 reveal">
                <span className="ico ico-yellow">
                  <IconBell />
                </span>
                <h3>Notifications when it matters</h3>
                <p>A push notification the moment an agent needs you or finishes, even with the app closed. Approve, deny or reply right from it; a button only acts on the question it was sent for. Sent by <a href={HERDR_WEB_URL}>herdr-web</a> on your own host.</p>
              </article>

            </div>

            <ul className="specs specs-on-alt reveal" aria-label="More features">
              {MORE.map((m) => (
                <li key={m.title}>
                  <h3>{m.title}</h3>
                  <p>{m.text}</p>
                </li>
              ))}
              <li>
                <h3>Five themes</h3>
                <p>Atom One Dark by default, or follow the system.</p>
                <span className="swatches" role="img" aria-label={THEMES.map((t) => t.name).join(", ")}>
                  {THEMES.map((t) => (
                    <span key={t.name} title={t.name} style={{ background: t.bg }}>
                      <i style={{ background: t.fg }} />
                    </span>
                  ))}
                </span>
              </li>
            </ul>

            <div className="bento">
              <article className="card span-6 reveal">
                <span className="ico ico-blue">
                  <IconFace />
                </span>
                <h3>Face ID on every connect</h3>
                <p>Your SSH key and Cloudflare token live in the iOS Keychain or the Android Keystore. The phone asks for Face ID or your fingerprint before the key is read, every time. You can lock the whole app as well.</p>
              </article>

              <article className="card span-6 reveal">
                <span className="ico ico-purple">
                  <IconDirect />
                </span>
                <h3>No server in between</h3>
                <p>No backend, no account, no analytics. The app talks to your own host over SSH. The one other thing it does is ask this website for signed app updates, without sending anything about you. The code is open, so you can check.</p>
              </article>
            </div>
          </div>
        </section>

        {/* Sac Herd for Mac and Linux (the desktop app) */}
        <section className="band" id="mac">
          <div className="wrap">
            <div className="head reveal">
              <p className="eyebrow">
                <span className="dot dot-green" /> New: now on Linux
              </p>
              <h2>A native app on your Mac or Linux desktop</h2>
              <p className="lead">
                Your machines, spaces, agents and live terminals in a native window. For Macs with {MAC_REQUIRES}, and now for Linux on {LINUX_REQUIRES}. Built on the open-source <a href={HERDR_DESKTOP_URL}>Herdr desktop app</a> (Apache-2.0).
              </p>
            </div>
            <div className="bento">
              {MAC.map((m) => (
                <article className="card span-6 reveal" key={m.title}>
                  <span className={`ico ${m.tint}`}>
                    <m.Icon />
                  </span>
                  <h3>{m.title}</h3>
                  <p>{m.text}</p>
                </article>
              ))}
            </div>
            <div className="desk-get reveal">
              <div className="desk-cols">
                <div className="desk-col">
                  <h3>
                    <IconLaptop size={20} /> Mac
                  </h3>
                  <p>For Macs with {MAC_REQUIRES}. Always the newest version, as a disk image (.dmg). After that it updates itself: it checks for a new version and restarts into it.</p>
                  <a className="btn btn-solid" href={MAC_DMG_URL}>
                    <IconDownload size={20} />
                    <span>Download for Mac</span>
                  </a>
                </div>
                <div className="desk-col" id="linux">
                  <h3>
                    <IconLinux size={20} /> Linux <span className="dl-new dl-new-inline">New</span>
                  </h3>
                  <p>
                    For {LINUX_REQUIRES}, on {LINUX_ARCHS}. Installed from a signed apt repository as the package <code>{LINUX_PACKAGE}</code>, so updates come through apt (the one-line install upgrades it every hour).
                  </p>
                  <a className="btn btn-solid" href="#install">
                    <IconTerminal size={20} />
                    <span>Install on Linux</span>
                  </a>
                </div>
              </div>
              <p className="desk-or">Or install either one from a terminal, with the same line:</p>
              <CopyCode lines={[INSTALL_CMD]} label="the install command" />
              <p className="desk-or">
                On Linux the app needs a Vulkan driver, and macOS may ask you to allow the app the first time. Both are covered in <Link to="/support#mac">support</Link>.
              </p>
            </div>
          </div>
        </section>

        {/* How it connects */}
        <section className="band band-line" id="connect">
          <div className="wrap">
            <div className="head reveal">
              <p className="eyebrow">How it connects</p>
              <h2>Straight from your phone to your host</h2>
              <p className="lead">One SSH connection, opened with a key that never leaves the phone. herdr-core does the rest from inside your network.</p>
            </div>

            <div className="flow reveal" role="img" aria-label="Diagram: the phone opens SSH with your key to your host. The host runs hc connect, which talks to herdr-core, which reaches your machines. Optionally the SSH connection travels inside a Cloudflare Tunnel protected by an Access service token.">
              <div className="node node-phone">
                <span className="ico ico-blue">
                  <IconPhone />
                </span>
                <b>Your phone</b>
                <small>Sac Herd. Key in the Keychain, behind Face ID.</small>
              </div>
              <div className="link">
                <span className="link-label">ssh · your key</span>
                <span className="wire" />
              </div>
              <div className="node">
                <span className="ico ico-green">
                  <IconServer />
                </span>
                <b>Your host</b>
                <small>Its sshd runs one command for this key.</small>
              </div>
              <div className="link">
                <span className="link-label">hc connect</span>
                <span className="wire" />
              </div>
              <div className="node">
                <span className="ico ico-purple">
                  <IconTerminal />
                </span>
                <b>herdr-core</b>
                <small>Keeps your spaces and agents running.</small>
              </div>
              <div className="link">
                <span className="link-label">its own ssh</span>
                <span className="wire" />
              </div>
              <div className="node">
                <span className="ico ico-yellow">
                  <IconLaptop />
                </span>
                <b>Your machines</b>
                <small>
                  <span className="mono">server-1</span> <span className="mono">laptop</span> <span className="mono">gpu-box</span>
                </small>
              </div>
            </div>

            <div className="option reveal">
              <span className="ico ico-dim">
                <IconCloud />
              </span>
              <p>
                <b>Optional: Cloudflare Tunnel + Access.</b> No VPN on your phone? Publish the host's SSH through your own Cloudflare Tunnel, protected by an Access service token. The app sends the token, Cloudflare lets the connection in, and SSH with your key still runs end to end inside it.
              </p>
            </div>
          </div>
        </section>

        {/* Works with herdr-web */}
        <section className="band band-alt" id="herdr-web">
          <div className="wrap">
            <div className="head reveal">
              <p className="eyebrow">Works with herdr-web</p>
              <h2>Built to work together</h2>
              <p className="lead">
                Sac Herd and <a href={HERDR_WEB_URL}>herdr-web</a>, the web UI for herdr-core, are made as a pair. Run herdr-web on your host and use both: the same machines, spaces, tabs and live terminals, in your browser and on your phone.
              </p>
            </div>
            <div className="bento">
              <article className="card span-4 reveal">
                <span className="ico ico-green">
                  <IconServer />
                </span>
                <h3>One host, two apps</h3>
                <p>
                  herdr-web runs herdr-core in Docker on your host. Point the app at it with the command <code>docker exec -i herdr-web herdr-core connect</code>.
                </p>
              </article>
              <article className="card span-4 reveal">
                <span className="ico ico-yellow">
                  <IconBell />
                </span>
                <h3>Push comes from herdr-web</h3>
                <p>The app gives your host its push token, and herdr-web sends the notification when an agent needs you or is done, even with the app closed.</p>
              </article>
              <article className="card span-4 reveal">
                <span className="ico ico-purple">
                  <IconLaptop />
                </span>
                <h3>Same look, either way</h3>
                <p>The same themes, icons and layout in both. Each one also works alone; without herdr-web the app has no push.</p>
              </article>
            </div>
            <p className="reveal" style={{ marginTop: 28, textAlign: "center" }}>
              <a className="out" href={HERDR_WEB_URL}>
                herdr-web on GitHub <IconOut size={14} />
              </a>
            </p>
          </div>
        </section>

        {/* Get started */}
        <section className="band" id="start">
          <div className="wrap start">
            <div className="head head-left reveal">
              <p className="eyebrow">Get started</p>
              <h2>Four steps to your first chat</h2>
              <p className="lead">You need one machine that runs herdr-core and can be reached over SSH. Want to look around first? The app has a demo with made-up data: tap "Try the demo".</p>
              <div className="start-shot">
                <Phone shot="add-host" alt="The Add a host screen: Plain SSH or Cloudflare, a generated SSH key and the authorized_keys line to copy." />
              </div>
            </div>
            <ol className="steps">
              {STEPS.map((s, i) => (
                <li className="step reveal" key={s.title}>
                  <span className="step-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div className="step-body">
                    <h3>{s.title}</h3>
                    {s.body}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Download */}
        <section className="band band-alt" id="download">
          <div className="wrap">
            <div className="cta reveal">
              <div className="cta-glow" aria-hidden="true" />
              <img className="cta-cat" src="/cat.webp" width={132} height={132} alt="" loading="lazy" />
              <h2>Get Sac Herd</h2>
              <p className="lead">{TAGLINE} Free and open source.</p>
              <DownloadCards />
              <div className="cta-notes">
                <details id="mac-install">
                  <summary>How to install Sac Herd for Mac</summary>
                  <ol>
                    <li>
                      On a Mac with {MAC_REQUIRES}, <a href={MAC_DMG_URL}>download the disk image</a> (.dmg). The link always gives the newest version.
                    </li>
                    <li>Open the downloaded file and move Sac Herd into your Applications folder.</li>
                    <li>Open Sac Herd. If macOS says it cannot verify the developer, open System Settings &gt; Privacy &amp; Security and click Open Anyway, once.</li>
                  </ol>
                  <p>
                    <b>Updates:</b> the app checks for a new version by itself and restarts into it. Prefer Terminal? The one line above installs it too.
                  </p>
                </details>
                <details id="linux-install">
                  <summary>How to install Sac Herd for Linux</summary>
                  <p>
                    For {LINUX_REQUIRES}, on {LINUX_ARCHS}. The one line above does all of it, and adds herdr-core if the machine has none. To set up the apt repository by hand instead:
                  </p>
                  <CopyCode lines={LINUX_APT_SETUP} label="the apt setup commands" />
                  <ul>
                    <li>
                      The app needs <a href={HERDR_CORE_URL}>herdr-core</a> on the machine (the one-line install adds it) and a Vulkan driver.
                    </li>
                    <li>
                      Open it from the app menu as <b>Sac Herd</b>, or from a terminal with <span className="mono">{LINUX_PACKAGE}</span>.
                    </li>
                    <li>
                      <b>Updates</b> come through apt: the one-line install upgrades Sac Herd every hour; by hand, <span className="mono">{LINUX_UPDATE_CMD}</span>.
                    </li>
                  </ul>
                </details>
                <details id="android-beta">
                  <summary>Join the Android beta on Google Play</summary>
                  <ol>
                    <li>
                      Join the <a href={BETA_GROUP_URL}>Sac Herd testers group</a> with the Google account of your Android phone (click <b>Join group</b>).
                    </li>
                    <li>
                      Open the <a href={BETA_OPTIN_URL}>Google Play beta page</a> with that same account and tap <b>Become a tester</b>.
                    </li>
                    <li>Install Sac Herd from Google Play. Please keep it installed for at least 14 days: Google needs that before the app can go public.</li>
                  </ol>
                </details>
                <details>
                  <summary>How to install the Android APK</summary>
                  <ol>
                    <li>
                      On your Android phone, open the <a href={APK_URL}>latest release</a> and download the <span className="mono">.apk</span> file under Assets.
                    </li>
                    <li>Open the downloaded file. Android asks whether your browser may install apps: allow it for this install.</li>
                    <li>
                      Tap <b>Install</b>.
                    </li>
                  </ol>
                  <p>
                    <b>Updates:</b> most improvements arrive by themselves, over the air. When a new APK is needed, the app shows <b>Update available</b> on its home screen. Install it over the old one and your hosts stay.
                  </p>
                  <p>Needs Android 8 or newer. The APK is signed with the same key on every release.</p>
                </details>
                <p>
                  <a className="out" href={SOURCE_URL}>
                    Read the source on GitHub <IconOut size={14} />
                  </a>
                </p>
              </div>
              <p className="unofficial">{UNOFFICIAL}</p>
            </div>
          </div>
        </section>
      </main>
    </Shell>
  );
}
