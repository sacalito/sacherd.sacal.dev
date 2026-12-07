import type { ReactNode } from "react";
import { Link } from "react-router";
import { CopyCode, Doc } from "../components/chrome";
import { APP_STORE_URL, HERDR_CORE_URL, ISSUES_URL, INSTALL_CMD, LINUX_APT_SETUP, LINUX_APT_URL, LINUX_ARCHS, LINUX_PACKAGE, LINUX_REQUIRES, LINUX_UPDATE_CMD, MAC_DMG_URL, MAC_REQUIRES, NEW_ISSUE_URL, SOURCE_URL, UNOFFICIAL, pageMeta } from "../site";

export function meta() {
  return pageMeta({
    title: "Support · Sac Herd",
    description: "Fix connection problems, changed host keys, key formats and Cloudflare setup in Sac Herd, install Sac Herd for Mac or Linux, and learn how to report a bug.",
    path: "/support",
  });
}

function Q({ id, q, children }: { id: string; q: string; children: ReactNode }) {
  return (
    <details id={id}>
      <summary>{q}</summary>
      {children}
    </details>
  );
}

export default function Support() {
  return (
    <Doc
      eyebrow="Support"
      title="Help with Sac Herd"
      intro={
        <>
          Most problems are about reaching the host or about the key. Find yours below. If it is not here, <a href={ISSUES_URL}>open an issue on GitHub</a>.
        </>
      }
    >
      <nav className="toc" aria-label="On this page">
        <a href="#connecting">Connecting</a>
        <a href="#mac">Mac</a>
        <a href="#linux">Linux</a>
        <a href="#keys">Keys and Face ID</a>
        <a href="#cloudflare">Cloudflare</a>
        <a href="#files">Files and images</a>
        <a href="#bug">Report a bug</a>
      </nav>

      <h2 id="connecting">Connecting</h2>
      <div className="faq">
        <Q id="cant-connect" q="The app cannot connect to my host">
          <p>Work through these in order. The message under "Could not connect" usually says which one it is.</p>
          <ol>
            <li>
              <strong>Can the phone reach the host?</strong> On plain SSH the phone must be on the same network as the host, or on your VPN (Twingate, Tailscale, WireGuard). Check that the VPN is on, and that the address and port in the app are the ones you use from a computer.
            </li>
            <li>
              <strong>Is the key authorized?</strong> The app's line must be in <code>~/.ssh/authorized_keys</code> of the user you entered, on one single line. Open the host in the app to copy it again.
            </li>
            <li>
              <strong>Does the command work?</strong> The line starts with <code>command="hc connect"</code>, so <code>hc</code> must be installed for that user and herdr-core must be running. If herdr-core runs in Docker, set the command in the app and in the line to the one that reaches it, for example <code>docker exec -i herdr-web herdr-core connect</code>.
            </li>
            <li>
              <strong>Test from a computer.</strong> <code>ssh user@host</code> with the same address and port tells you whether the problem is the network or the app.
            </li>
          </ol>
        </Q>
        <Q id="host-key" q={'It says the host key changed'}>
          <p>
            The first time you connect, the app saves the host's key fingerprint. If the host later answers with a different key, the app refuses to connect and does not retry, because that is also what an attacker in the middle would look like.
          </p>
          <p>
            If you reinstalled the host, moved it or regenerated its SSH keys, the change is expected: open the host in the app, save it again and accept the new key. If you did none of those, do not accept it. Check the host first.
          </p>
        </Q>
        <Q id="demo" q="Can I try the app without a host?">
          <p>
            Yes. On the first screen, tap <strong>Try the demo</strong>. It opens a made-up host with sample machines, agents and files. Nothing in the demo touches the network.
          </p>
        </Q>
        <Q id="mac" q="Does it run on a Mac?">
          <p>
            Yes. <strong>Sac Herd for Mac</strong> is a native app for Macs with {MAC_REQUIRES}: your machines, spaces, agents and live terminals in a Mac window. "This computer" is the Mac itself, and your other machines are reached over SSH. Intel Macs cannot run it.
          </p>
          <p>
            <strong>Install:</strong> <a href={MAC_DMG_URL}>download the disk image</a> (.dmg, always the newest version), open it and move Sac Herd into your Applications folder. Or run this in Terminal:
          </p>
          <CopyCode lines={[INSTALL_CMD]} label="the install command" />
          <p>
            <strong>First open:</strong> if macOS says it cannot verify the developer, open System Settings &gt; Privacy &amp; Security and click Open Anyway, once.
          </p>
          <p>
            <strong>Updates:</strong> the app checks for a new version by itself, downloads it from this website and restarts into it. No store visit.
          </p>
          <p>
            The iPhone and iPad app is not offered for Macs any more: on a Mac, use Sac Herd for Mac.
          </p>
        </Q>
        <Q id="linux" q="Does it run on Linux?">
          <p>
            Yes. <strong>Sac Herd for Linux</strong> is the same desktop app as Sac Herd for Mac, for {LINUX_REQUIRES}, on {LINUX_ARCHS}. It needs <a href={HERDR_CORE_URL}>herdr-core</a> on the machine and a Vulkan driver.
          </p>
          <p>
            <strong>Install:</strong> run this in a terminal. It adds the signed apt repository at <code>{LINUX_APT_URL}</code>, installs the package <code>{LINUX_PACKAGE}</code>, and adds herdr-core if the machine has none:
          </p>
          <CopyCode lines={[INSTALL_CMD]} label="the install command" />
          <p>Or set up the repository by hand:</p>
          <CopyCode lines={LINUX_APT_SETUP} label="the apt setup commands" />
          <p>
            <strong>Open it:</strong> it is in the app menu as "Sac Herd". From a terminal: <code>{LINUX_PACKAGE}</code>.
          </p>
          <p>
            <strong>Updates:</strong> through apt. The one-line install adds an hourly timer that upgrades Sac Herd only (<code>sacherd-update.timer</code>); otherwise <code>{LINUX_UPDATE_CMD}</code>. Close and reopen the app to use a new version.
          </p>
          <p>
            <strong>The window stays empty or the app does not start?</strong> Check that the machine has a working Vulkan driver (<code>vulkaninfo --summary</code> from the package <code>vulkan-tools</code>), then start <code>{LINUX_PACKAGE}</code> from a terminal to see its messages.
          </p>
        </Q>
        <Q id="core" q="What do I need on the host?">
          <p>
            <a href={HERDR_CORE_URL}>herdr-core</a>, with your machines added to it, and an SSH server. Sac Herd is only a client: it does not install anything on your machines. The <Link to="/#start">get started</Link> steps walk through it.
          </p>
        </Q>
      </div>

      <h2 id="keys">Keys and Face ID</h2>
      <div className="faq">
        <Q id="face-id-changed" q={'"Import the key again" after I changed Face ID or a fingerprint'}>
          <p>
            The saved key is tied to the Face ID or fingerprints that were on the phone when you saved it. If you add or remove a face or a fingerprint, the phone throws that key away on purpose. Nothing changed on your host.
          </p>
          <p>
            Tap <strong>Open the key screen</strong> and paste, pick or generate a key again. If you generate a new one, add its new line to <code>~/.ssh/authorized_keys</code> and remove the old line.
          </p>
        </Q>
        <Q id="rsa" q="My RSA key does not work on iPhone or iPad">
          <p>
            On iPhone and iPad the app can only sign with the old <code>ssh-rsa</code> (SHA-1) method for RSA keys, and current OpenSSH servers refuse that by default. Use an <strong>ed25519</strong> key instead. The simplest way is to let the app generate one: Add a host, SSH key, Generate. On Android, RSA keys work.
          </p>
        </Q>
        <Q id="key-format" q="Which key files can I import?">
          <p>
            Private keys in OpenSSH's own format, the ones that start with <code>-----BEGIN OPENSSH PRIVATE KEY-----</code>. That is what <code>ssh-keygen</code> has written by default for years. A passphrase is fine: the app asks for it once. Import the private key file, such as <code>id_ed25519</code>, not the <code>.pub</code> file.
          </p>
          <p>
            Older PEM files (<code>-----BEGIN RSA PRIVATE KEY-----</code>) and PuTTY <code>.ppk</code> files are not supported. Convert a PEM key on a computer with <code>ssh-keygen -p -f keyfile</code>, or generate a new key in the app.
          </p>
        </Q>
        <Q id="key-safety" q="Where is my key kept, and who can read it?">
          <p>
            In the iOS Keychain or the Android Keystore, for this device only. Every connect asks for Face ID or your fingerprint (or the phone's passcode if you have neither) before the key is read. The key is never sent anywhere; SSH only uses it to sign. See the <Link to="/privacy">privacy policy</Link>.
          </p>
        </Q>
        <Q id="lost-phone" q="I lost my phone">
          <p>
            On the host, delete the app's line from <code>~/.ssh/authorized_keys</code>. That key can no longer log in. If you used Cloudflare, also revoke the service token in your Cloudflare dashboard.
          </p>
        </Q>
      </div>

      <h2 id="cloudflare">Cloudflare</h2>
      <div className="faq">
        <Q id="cloudflare-setup" q="How do I set up Cloudflare Tunnel + Access?">
          <p>Use this when the phone cannot be on the host's network. You need your own Cloudflare account with a domain and Zero Trust.</p>
          <ol>
            <li>
              Run a Cloudflare Tunnel (<code>cloudflared</code>) on the host or next to it. Add a public hostname to the tunnel, for example <code>ssh.example.com</code>, with the service <code>ssh://localhost:22</code>.
            </li>
            <li>
              In Zero Trust, create an Access <strong>service token</strong>. Copy its Client ID and Client Secret: the secret is shown only once.
            </li>
            <li>
              Create an Access application for that hostname and give it a policy with the action <strong>Service Auth</strong> that includes your service token.
            </li>
            <li>
              In the app: Add a host, choose <strong>Cloudflare</strong>, enter the tunnel hostname, the Client ID and the Client Secret. Host, user and key work the same as with plain SSH.
            </li>
          </ol>
          <p>
            The app then does what <code>cloudflared access ssh</code> does on a computer: it opens the tunnel with the token and runs SSH inside it. Your SSH key is still what logs you in.
          </p>
        </Q>
        <Q id="cloudflare-fails" q="Cloudflare is set up but the app is refused">
          <ul>
            <li>
              The policy action must be <strong>Service Auth</strong>. An "Allow" policy sends a login page, which the app cannot use.
            </li>
            <li>The Client ID ends in <code>.access</code>. Paste both values without spaces.</li>
            <li>Service tokens expire. Check the token's expiry date in Zero Trust.</li>
            <li>The tunnel hostname is typed without <code>https://</code> and without a path.</li>
          </ul>
        </Q>
      </div>

      <h2 id="files">Files and images</h2>
      <div className="faq">
        <Q id="where-files" q="Where do the files and images I send end up?">
          <p>
            On the machine the agent runs on, under <code>/tmp/herdr-web/</code>. When you paste an image or attach a file in the chat, the app uploads it there and puts its path in your message, so the agent can open it. Uploads from the file browser go into the folder you are looking at.
          </p>
          <p>
            <code>/tmp</code> is cleaned by the system from time to time. If you want to keep a file, ask the agent to move it, or upload it into a real folder from the file browser.
          </p>
        </Q>
        <Q id="download" q="How do I get a file onto my phone?">
          <p>
            Open the space, tap the files button and find the file. Tap it to view it, or open its menu to <strong>Save to a folder</strong> or <strong>Share it</strong>. Folders download as a zip.
          </p>
        </Q>
        <Q id="photos" q="Why does the app ask for my photos or camera?">
          <p>Only when you choose to attach a photo or take one. The picture goes to your own machine and nowhere else. You can say no and still use everything else.</p>
        </Q>
      </div>

      <h2 id="bug">Report a bug</h2>
      <p>
        Bugs and ideas go to <a href={ISSUES_URL}>GitHub issues</a>. Search first, someone may have reported it. If not, <a href={NEW_ISSUE_URL}>open a new issue</a> with:
      </p>
      <ul>
        <li>The app version (Settings, at the bottom) and your phone or computer model and OS version.</li>
        <li>What you did, what you expected and what happened instead.</li>
        <li>The exact error text, or a screenshot.</li>
        <li>How you connect: plain SSH or Cloudflare, and the herdr-core version (Settings, under Host).</li>
      </ul>
      <p>
        <strong>Issues are public.</strong> Blur or remove host names, addresses, keys and tokens before you post. Nobody needs your private key to help you.
      </p>
      <p>
        Problems with herdr-core itself, or with Claude Code or Codex, belong with their makers. The app's code is at <a href={SOURCE_URL}>github.com/sacalito/herdr-app</a>.
      </p>

      <h2>About</h2>
      <p>{UNOFFICIAL}</p>
    </Doc>
  );
}
