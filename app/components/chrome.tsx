// What every page shares: the header, the footer, the download buttons, the phone frame and the
// plain text layout of the legal and support pages.
import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { APK_URL, APP_STORE_URL, BETA_GROUP_URL, HERDR_CORE_URL, INSTALL_CMD, ISSUES_URL, LINUX_ARCHS, LINUX_REQUIRES, MAC_DMG_URL, MAC_REQUIRES, PUBLISHER, SOURCE_URL, UNOFFICIAL } from "../site";
import { IconAndroid, IconApple, IconCheck, IconCopy, IconDownload, IconLaptop, IconLinux, IconTerminal } from "./icons";

export function Header() {
  return (
    <header className="top">
      <div className="wrap top-in">
        <Link className="brand" to="/" aria-label="Sac Herd, home">
          <img src="/cat.webp" width={30} height={30} alt="" />
          <span>Sac Herd</span>
        </Link>
        <nav className="nav" aria-label="Main">
          <Link className="nav-wide" to="/#chat">
            Chat
          </Link>
          <Link className="nav-wide" to="/#features">
            Features
          </Link>
          <Link className="nav-wide" to="/#connect">
            How it connects
          </Link>
          <Link className="nav-wide" to="/#herdr-web">
            herdr-web
          </Link>
          <Link className="nav-wide" to="/#start">
            Get started
          </Link>
          <Link to="/support">Support</Link>
          <Link className="btn btn-solid btn-sm" to="/#download">
            Download
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div className="foot-brand">
          <Link className="brand" to="/">
            <img src="/cat.webp" width={30} height={30} alt="" loading="lazy" />
            <span>Sac Herd</span>
          </Link>
          <p>{UNOFFICIAL}</p>
        </div>
        <nav className="foot-nav" aria-label="Footer">
          <div>
            <h2>App</h2>
            <Link to="/#download">Download</Link>
            <Link to="/#mac">Sac Herd for Mac and Linux</Link>
            <Link to="/#start">Get started</Link>
            <Link to="/#herdr-web">Works with herdr-web</Link>
            <Link to="/support">Support</Link>
          </div>
          <div>
            <h2>Legal</h2>
            <Link to="/privacy">Privacy policy</Link>
            <Link to="/terms">Terms of use</Link>
            <a href={`${SOURCE_URL}/blob/main/LICENSE`}>Apache-2.0 license</a>
          </div>
          <div>
            <h2>Project</h2>
            <a href={SOURCE_URL}>Source on GitHub</a>
            <a href={ISSUES_URL}>Report a bug</a>
            <a href={HERDR_CORE_URL}>herdr-core</a>
          </div>
        </nav>
      </div>
      <div className="wrap foot-end">
        <span>Open source under Apache-2.0. On the App Store from {PUBLISHER}.</span>
        <span className="mono">no accounts · no analytics · no tracking</span>
      </div>
    </footer>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">
        Skip to the content
      </a>
      <Header />
      <div id="main">{children}</div>
      <Footer />
    </>
  );
}

/** A command in a code block with a Copy button. Several lines = one command per line. */
export function CopyCode({ lines, label }: { lines: readonly string[]; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(lines.join("\n")).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      },
      () => {},
    );
  };
  return (
    <div className="copy">
      <pre className="code" tabIndex={0} aria-label={label}>
        {lines.map((line, i) => (
          <span className="copy-line" key={line}>
            <span className="c-dim copy-prompt">$ </span>
            {line}
            {i < lines.length - 1 && "\n"}
          </span>
        ))}
      </pre>
      <button type="button" className="copy-btn" onClick={copy} aria-label={copied ? "Copied" : `Copy: ${label}`}>
        {copied ? <IconCheck size={15} /> : <IconCopy size={15} />}
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}

/** A two-line store button: a small line over the platform's name. */
function Store({ href, Icon, over, name, solid }: { href: string; Icon: (p: { size?: number }) => ReactNode; over: string; name: string; solid?: boolean }) {
  const cls = solid ? "store store-solid" : "store";
  const inner = (
    <>
      <Icon size={24} />
      <span className="store-text">
        <small>{over}</small>
        <b>{name}</b>
      </span>
    </>
  );
  return href.startsWith("/") ? (
    <Link className={cls} to={href}>
      {inner}
    </Link>
  ) : (
    <a className={cls} href={href}>
      {inner}
    </a>
  );
}

/** The hero's download buttons, one per platform. The App Store one only shows once APP_STORE_URL is set (app/site.ts). */
export function Downloads() {
  return (
    <div className="get">
      <div className="get-grid">
        {APP_STORE_URL !== "" && <Store solid href={APP_STORE_URL} Icon={IconApple} over="Download on the" name="App Store" />}
        <Store solid={APP_STORE_URL === ""} href={APK_URL} Icon={IconAndroid} over="Download for" name="Android" />
        <Store href={MAC_DMG_URL} Icon={IconLaptop} over="Download for" name="Mac" />
        <Store href="/#install" Icon={IconLinux} over="New: install on" name="Linux" />
      </div>
      <p className="store-note">
        iPhone and iPad on the App Store. Mac with {MAC_REQUIRES}. Linux on {LINUX_REQUIRES}. <Link to="/#download">All downloads and install steps</Link>
      </p>
    </div>
  );
}

/** The download section's platform cards and the one-line install for Mac and Linux. */
export function DownloadCards() {
  return (
    <div className="dl">
      <ul className="dl-grid">
        <li className="dl-card">
          <span className="ico ico-blue">
            <IconApple size={22} />
          </span>
          <h3>iPhone and iPad</h3>
          <p className="dl-req">App Store</p>
          <p className="dl-text">The phone app, with the iPad layout and keyboard shortcuts.</p>
          {APP_STORE_URL !== "" ? (
            <a className="btn btn-solid dl-btn" href={APP_STORE_URL}>
              <IconApple size={18} />
              <span>App Store</span>
            </a>
          ) : (
            <span className="btn btn-ghost dl-btn dl-soon">On its way</span>
          )}
          <p className="dl-sub">{APP_STORE_URL !== "" ? "Updates over the air." : "The link will appear here."}</p>
        </li>
        <li className="dl-card">
          <span className="ico ico-green">
            <IconAndroid size={22} />
          </span>
          <h3>Android</h3>
          <p className="dl-req">Android 8 or newer</p>
          <p className="dl-text">The same phone app, as a signed APK from GitHub Releases.</p>
          <a className="btn btn-solid dl-btn" href={APK_URL}>
            <IconDownload size={18} />
            <span>Download APK</span>
          </a>
          <p className="dl-sub">
            Google Play: <a href={BETA_GROUP_URL}>join the beta</a>.
          </p>
        </li>
        <li className="dl-card">
          <span className="ico ico-purple">
            <IconLaptop size={22} />
          </span>
          <h3>Mac</h3>
          <p className="dl-req">{MAC_REQUIRES}</p>
          <p className="dl-text">The desktop app, as a disk image. Always the newest version.</p>
          <a className="btn btn-solid dl-btn" href={MAC_DMG_URL}>
            <IconDownload size={18} />
            <span>Download .dmg</span>
          </a>
          <p className="dl-sub">Updates itself.</p>
        </li>
        <li className="dl-card">
          <span className="dl-new">New</span>
          <span className="ico ico-yellow">
            <IconLinux size={22} />
          </span>
          <h3>Linux</h3>
          <p className="dl-req">
            {LINUX_REQUIRES} · {LINUX_ARCHS}
          </p>
          <p className="dl-text">The same desktop app, from a signed apt repository.</p>
          <a className="btn btn-solid dl-btn" href="#install">
            <IconTerminal size={18} />
            <span>One-line install</span>
          </a>
          <p className="dl-sub">Updates through apt.</p>
        </li>
      </ul>
      <div className="dl-line" id="install">
        <div className="dl-line-head">
          <span className="ico ico-dim">
            <IconTerminal size={20} />
          </span>
          <div>
            <h3>One line for Linux and Mac</h3>
            <p>Paste it into a terminal. On Linux it adds the apt repository and installs Sac Herd and herdr-core. On a Mac it puts the Mac app into ~/Applications.</p>
          </div>
        </div>
        <CopyCode lines={[INSTALL_CMD]} label="the install command" />
      </div>
    </div>
  );
}

/** A screenshot inside a phone. `h` is the image's own height for a 780 px wide file. */
export function Phone({ shot, alt, h = 1688, eager, className }: { shot: string; alt: string; h?: number; eager?: boolean; className?: string }) {
  return (
    <div className={className ? `phone ${className}` : "phone"}>
      <img src={`/shots/${shot}.webp`} width={780} height={h} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" fetchPriority={eager ? "high" : undefined} />
    </div>
  );
}

/** Privacy, terms and support: a title block and readable text. */
export function Doc({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <Shell>
      <main className="wrap doc">
        <header className="doc-head">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="lead">{intro}</p>
        </header>
        <div className="prose">{children}</div>
      </main>
    </Shell>
  );
}
