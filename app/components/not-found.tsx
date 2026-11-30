import { Link } from "react-router";
import { Shell } from "./chrome";

export function NotFound() {
  return (
    <Shell>
      <main className="wrap lost">
        <img className="lost-cat" src="/cat.webp" width={120} height={120} alt="" />
        <p className="eyebrow">404</p>
        <h1>This page wandered off</h1>
        <p className="lead">The cat looked everywhere. There is nothing at this address.</p>
        <pre className="code lost-code" aria-hidden="true">
          <span className="c-dim">$</span> ls {"\n"}
          <span className="c-red">ls: no such file or directory</span>
        </pre>
        <div className="actions">
          <Link className="btn btn-solid" to="/">
            Back to the home page
          </Link>
          <Link className="btn btn-ghost" to="/support">
            Support
          </Link>
        </div>
      </main>
    </Shell>
  );
}
