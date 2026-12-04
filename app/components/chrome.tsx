// What every page shares: the header, the footer, the download buttons, the phone frame and the
// plain text layout of the legal and support pages.
import type { ReactNode } from "react";
import { Link } from "react-router";
import { APK_URL, APP_STORE_URL, BETA_GROUP_URL, HERDR_CORE_URL, ISSUES_URL, MAC_DMG_URL, MAC_REQUIRES, PUBLISHER, SOURCE_URL, UNOFFICIAL } from "../site";
import { IconApple, IconDownload, IconLaptop } from "./icons";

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
            <Link to="/#mac">Sac Herd for Mac</Link>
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

/** The download buttons. The App Store one only shows once APP_STORE_URL is set (app/site.ts). */
export function Downloads({ center }: { center?: boolean }) {
  return (
    <div className={center ? "actions actions-center" : "actions"}>
      {APP_STORE_URL !== "" && (
        <a className="btn btn-solid btn-store" href={APP_STORE_URL}>
          <IconApple size={22} />
          <span>Download on the App Store</span>
        </a>
      )}
      <a className="btn btn-ghost btn-store" href={MAC_DMG_URL}>
        <IconLaptop size={20} />
        <span>Download for Mac</span>
      </a>
      <a className={APP_STORE_URL !== "" ? "btn btn-ghost btn-store" : "btn btn-solid btn-store"} href={APK_URL}>
        <IconDownload size={20} />
        <span>Download for Android (APK)</span>
      </a>
      <p className="store-note">
        <Link to="/#mac">Sac Herd for Mac</Link> is a native app for Macs with {MAC_REQUIRES}.{APP_STORE_URL !== "" && " The App Store app is for iPhone and iPad."}
      </p>
      <p className="store-note">
        Android on Google Play: <a href={BETA_GROUP_URL}>join the Android beta</a>.
      </p>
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
