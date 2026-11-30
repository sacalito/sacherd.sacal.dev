import { Link } from "react-router";
import { Downloads, Phone, Shell } from "../components/chrome";
import { IconBell, IconChat, IconCloud, IconCode, IconDirect, IconFace, IconFolder, IconGrid, IconKey, IconLaptop, IconOut, IconPhone, IconServer, IconTerminal } from "../components/icons";
import { APK_URL, APP_STORE_URL, HERDR_CORE_URL, SOURCE_URL, TAGLINE, UNOFFICIAL, pageMeta } from "../site";

export function meta() {
  return pageMeta({
    title: "Sac Herd · Your coding agents, in your pocket",
    description:
      "Sac Herd is a native iPhone, iPad and Android app for herdr-core. Chat with Claude Code and Codex, answer permission prompts, open the live terminal and your files, over SSH with your own key. No server in between.",
    path: "/",
  });
}

const CHAT = [
  { shot: "chat-needs-you", title: "Answer with a tap", text: "When an agent asks before it runs a command, the question and its choices are right there. Pick one, or tell it what to do instead.", alt: "Chat view: Claude Code asks 'Do you want to run this command?' with the choices Yes, Yes and don't ask again, and No." },
  { shot: "chat-working", title: "See the work, not the scrollback", text: "Tool calls, todo lists and thinking fold into tidy rows. Open the one you care about and skip the rest.", alt: "Chat view of a working agent: a Read call, a todo list with two tasks checked, two Write calls and the agent's own words." },
  { shot: "chat-done", title: "Send the next message", text: "Type the next task, queue one while it works, or paste a screenshot from your phone. It lands on the machine as a file the agent can open.", alt: "Chat view of a finished agent: a code block, the user's message 'Now add a test for the 429 response' and the reply." },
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
                <span className="dot dot-green" /> Sac Herd for iPhone, iPad and Android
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
              <Phone className="phone-back" shot="chat-working" alt="" eager />
              <Phone className="phone-front" shot="chat-needs-you" alt="Sac Herd's chat view on a phone: an agent adding rate limiting asks to run a migration and waits for the answer." eager />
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
            <div className="chat-row" tabIndex={0} role="group" aria-label="Three screenshots of the chat view">
              {CHAT.map((c, i) => (
                <figure className="chat-item reveal" key={c.shot} style={{ "--i": i } as React.CSSProperties}>
                  <Phone shot={c.shot} alt={c.alt} />
                  <figcaption>
                    <h3>{c.title}</h3>
                    <p>{c.text}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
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
                  <h3>Agents first, sorted by who needs you</h3>
                  <p>The home screen lists every agent on every machine: the ones waiting for you on top, then working, done and idle. Switch to Spaces to see each machine with its load, branches and tabs.</p>
                </div>
                <div className="card-img">
                  <img src="/shots/agents.webp" width={780} height={1588} alt="Home screen: one agent needs you, two are working, two are done, two are idle." loading="lazy" decoding="async" />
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

              <article className="card span-4 reveal">
                <span className="ico ico-green">
                  <IconTerminal />
                </span>
                <h3>The live terminal, too</h3>
                <p>One tap from the chat to the real pane, colours and all. Type, send keys, interrupt. For when the chat is not enough.</p>
              </article>

              <article className="card span-4 reveal">
                <span className="ico ico-purple">
                  <IconServer />
                </span>
                <h3>Spaces and machines</h3>
                <p>Open a space to see its tabs and panes as they are laid out. Start a new tab, rename a machine, add another one.</p>
              </article>

              <article className="card span-4 reveal">
                <span className="ico ico-yellow">
                  <IconBell />
                </span>
                <h3>Notifications when it matters</h3>
                <p>A push notification the moment an agent needs you or finishes, even with the app closed. Approve, deny or reply right from it. Sent by herdr-web on your own host. Plus a widget with who needs you.</p>
              </article>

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
                <p>The app has no backend, no account and no analytics. The only connection it makes is your SSH session to your own host. The code is open, so you can check.</p>
              </article>
            </div>
          </div>
        </section>

        {/* How it connects */}
        <section className="band" id="connect">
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

        {/* Get started */}
        <section className="band band-alt" id="start">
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
        <section className="band" id="download">
          <div className="wrap">
            <div className="cta reveal">
              <div className="cta-glow" aria-hidden="true" />
              <img className="cta-cat" src="/cat.webp" width={132} height={132} alt="" loading="lazy" />
              <h2>Get Sac Herd</h2>
              <p className="lead">{TAGLINE} Free and open source.</p>
              <Downloads center />
              <div className="cta-notes">
                {APP_STORE_URL === "" && (
                  <p>
                    <b>iPhone and iPad:</b> the App Store release is on its way. The link will appear here.
                  </p>
                )}
                <details>
                  <summary>How to install the Android APK</summary>
                  <ol>
                    <li>
                      On your Android phone, open the <a href={APK_URL}>latest release</a> and download the <span className="mono">.apk</span> file under Assets.
                    </li>
                    <li>Open the downloaded file. Android asks whether your browser may install apps: allow it for this install.</li>
                    <li>
                      Tap <b>Install</b>. Updates work the same way: install the newer APK over the old one and your hosts stay.
                    </li>
                  </ol>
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
