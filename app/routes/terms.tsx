import { Link } from "react-router";
import { Doc } from "../components/chrome";
import { ISSUES_URL, LICENSE_URL, POLICY_DATE, POLICY_DATE_TEXT, PUBLISHER, SOURCE_URL, UNOFFICIAL, pageMeta } from "../site";

export function meta() {
  return pageMeta({
    title: "Terms of use · Sac Herd",
    description: "Sac Herd is free, open source software under Apache-2.0, provided as is, for use with your own servers.",
    path: "/terms",
  });
}

export default function Terms() {
  return (
    <Doc
      eyebrow="Terms of use"
      title="Short terms, plainly written"
      intro={
        <>
          Sac Herd is free, open source software for reaching your own machines. By using it you agree to the terms below. Effective <time dateTime={POLICY_DATE}>{POLICY_DATE_TEXT}</time>.
        </>
      }
    >
      <h2>The app and its license</h2>
      <p>
        Sac Herd is open source under the <a href={LICENSE_URL}>Apache License 2.0</a>. The <a href={SOURCE_URL}>source code</a> is public: you may use, copy, change and share it under that license. The App Store version is published by {PUBLISHER}. If you got the app from the App Store or Google Play, the store's own terms apply as well.
      </p>

      <h2>Your own servers</h2>
      <p>
        Sac Herd is a remote control for computers. Use it only with machines you own or are allowed to manage. You are responsible for those machines, for what you and your coding agents run on them, and for keeping your phone, your SSH key and your tokens safe.
      </p>
      <p>
        The key you authorize for the app can run commands on every machine added to your herdr-core. Treat it like a root key: keep your phone locked, and remove the key from <code>~/.ssh/authorized_keys</code> if the phone is lost.
      </p>

      <h2>Provided as is</h2>
      <p>
        The app is provided "as is", without warranty of any kind, express or implied, including warranties of merchantability, fitness for a particular purpose and non-infringement. To the extent the law allows, the authors and publisher are not liable for any damage or loss that comes from using the app or from not being able to use it, including lost data, lost work, or commands run on your machines. The full wording is in sections 7 and 8 of the <a href={LICENSE_URL}>license</a>.
      </p>

      <h2>Not affiliated with Herdr</h2>
      <p>{UNOFFICIAL}</p>
      <p>
        Sac Herd works with herdr-core and with coding agents made by other companies. Those products have their own terms, and they may change in ways that stop the app from working with them. Names and icons of other products shown in the app belong to their owners.
      </p>

      <h2>No service, no account</h2>
      <p>
        There is no Sac Herd service: no account, no subscription and no server of ours. We may release updates, change features or stop publishing the app at any time. The source code stays available under its license.
      </p>

      <h2>Privacy</h2>
      <p>
        The app collects no data except crash reports, which are not linked to you. The details are in the <Link to="/privacy">privacy policy</Link>.
      </p>

      <h2>Changes and contact</h2>
      <p>
        If these terms change, this page will show the new text and a new date. Questions go to <a href={ISSUES_URL}>GitHub issues</a>.
      </p>
    </Doc>
  );
}
