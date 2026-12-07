import { Link } from "react-router";
import { Doc } from "../components/chrome";
import { IconDirect, IconFace, IconKey, IconServer } from "../components/icons";
import { ISSUES_URL, POLICY_DATE, POLICY_DATE_TEXT, PUBLISHER, SOURCE_URL, UNOFFICIAL, pageMeta } from "../site";

export function meta() {
  return pageMeta({
    title: "Privacy policy · Sac Herd",
    description: "Sac Herd collects only crash reports and, with notifications on, a push token for app update notices, neither linked to you. No accounts, no analytics, no tracking. Your keys and settings stay on your phone.",
    path: "/privacy",
  });
}

export default function Privacy() {
  return (
    <Doc
      eyebrow="Privacy policy"
      title="Sac Herd collects only crash reports"
      intro={
        <>
          Sac Herd connects your phone to your own computers. The only things it ever sends us are a crash report when the app crashes and, if you turn on notifications, this phone's push token so we can tell it when an app update is ready. Neither carries an account, device id or anything else that says who you are. We do not sell or share them. Effective <time dateTime={POLICY_DATE}>{POLICY_DATE_TEXT}</time>.
        </>
      }
    >
      <ul className="summary-box">
        <li>
          <span className="ico ico-blue">
            <IconDirect size={18} />
          </span>
          <span>
            <b>Only crash reports</b>, and a push token for update notices if notifications are on. Not linked to you. No analytics, no advertising, no tracking.
          </span>
        </li>
        <li>
          <span className="ico ico-purple">
            <IconServer size={18} />
          </span>
          <span>
            <b>No servers of ours.</b> No account, no sign-up, no cloud. The app talks only to your host.
          </span>
        </li>
        <li>
          <span className="ico ico-green">
            <IconKey size={18} />
          </span>
          <span>
            <b>Keys stay on the phone.</b> In the iOS Keychain or the Android Keystore, never uploaded.
          </span>
        </li>
        <li>
          <span className="ico ico-yellow">
            <IconFace size={18} />
          </span>
          <span>
            <b>Face ID stays with the system.</b> The app only learns whether the check passed.
          </span>
        </li>
      </ul>

      <h2 id="who">Who this policy is from</h2>
      <p>
        Sac Herd is an open source app (<a href={SOURCE_URL}>source code</a>). It is published on the App Store by {PUBLISHER}. "We" in this policy means the people who make and publish the app. This policy covers the Sac Herd app for iPhone, iPad and Android, Sac Herd for Mac (<a href="#mac">below</a>), Sac Herd for Linux (<a href="#linux">below</a>), and this website.
      </p>
      <p>{UNOFFICIAL}</p>

      <h2 id="collect">What we collect</h2>
      <p>
        <strong>Crash reports and, with notifications on, a push token for update notices. Nothing else.</strong> The app has no backend (it talks to this website only for app updates, update notices and crash reports, below). It contains no analytics, no advertising and no tracking code, and it does not create an account for you. We cannot see your hosts, your keys, your files, your conversations with coding agents or how you use the app.
      </p>

      <h2 id="network">What the app sends over the network</h2>
      <p>
        The app's one real connection is the SSH connection you set up, from your phone to the host you entered. Everything you see in the app (machines, spaces, agent conversations, terminal output, files) comes from your own machines over that connection, and everything you send (messages, keystrokes, files) goes to them.
      </p>
      <ul>
        <li>The connection is encrypted by SSH and signed with your own key.</li>
        <li>
          If you choose the Cloudflare option, the SSH connection travels inside a Cloudflare Tunnel that <em>you</em> set up in your own Cloudflare account, and the app sends your Access service token to Cloudflare to be let in. Cloudflare then handles that traffic under its agreement with you. We are not part of that connection.
        </li>
        <li>
          If you turn on notifications, the app gives your own host this phone's push token (from Apple, or Google on Android) and a name for the phone. Your host keeps it and its herdr-web sends the notifications through Apple's or Google's push service. A notification holds the agent's name and status. Those agent notifications never pass through us.
        </li>
        <li>
          App updates: when it starts (or when you tap Check for updates) the app asks this website, sacherd.sacal.dev, whether a newer version of its code exists, and downloads it if so. The request carries only what every Expo update client sends: the platform (iOS or Android), the app's runtime version and the id of the code it runs. Nothing about you, your hosts or how you use the app. We do not log or store these requests; like any website, Cloudflare (which hosts it) sees your IP address to answer them.
        </li>
        <li>
          Update notices: if you turn on notifications, the app also sends this phone's push token to this website, sacherd.sacal.dev, with its platform, runtime version and update channel, only so it can tell the phone "Sac Herd update ready" when a new version of the app's code is published. Nothing else: no name, no account, no hosts; the IP address is used only to limit requests per minute and is not stored. The notice goes through Apple's or Google's push service and says only that an update is ready (and what changed, in a few words). The token is deleted when you turn notifications off, when Apple or Google say it is no longer valid, or after 60 days without the app sending it again.
        </li>
        <li>
          Crash reports: if the app crashes, the next time it starts it sends the saved report to this website, sacherd.sacal.dev. A report holds the error and where in the app's code it happened (the stack trace), when it happened, the app version and update id, the platform and system version, and the phone model. The error text can contain a fragment of what the app was handling at that moment, such as a host name or a file name. It holds no account, no device or advertising id, no keys, no conversations and no files. We keep reports only to find and fix bugs; the IP address is used only to limit how many reports one address can send per minute and is not stored. You can see the last crash in Settings, under About.
        </li>
        <li>The app does not contact any other server: no analytics service, no advertising network.</li>
      </ul>

      <h2 id="mac">Sac Herd for Mac</h2>
      <p>
        The only thing the native Mac app ever sends us is a crash report when the app crashes: no analytics, no telemetry and no push token. Like the phone app, it has no account and talks to your own machines over SSH; what it keeps (its settings and your machine list) stays on your Mac.
      </p>
      <ul>
        <li>
          App updates: while it is open, the app asks this website, sacherd.sacal.dev (<code>/mac/app/latest.json</code>), about once an hour whether a newer version exists, and downloads it from here if so. These are plain download requests: they carry no account, no id and nothing about you, your machines or how you use the app. We do not log or store them; like any website, Cloudflare (which hosts it) sees your IP address to answer them. The same goes for the download link on this website.
        </li>
        <li>
          herdr-core updates: when the app runs herdr-core on your Mac, it also asks, on the same clock, the Herdr team's release server (releases.herdr.dev) whether a newer herdr-core exists. That request is also a plain download and goes to them, not to us.
        </li>
        <li>
          Crash reports: if the app crashes, the next time it starts it sends the saved report to this website, sacherd.sacal.dev, and then deletes it from your Mac. A report holds the error and where in the app's code it happened (the stack trace), when it happened, the app version, the macOS version, whether the Mac is Apple Silicon or Intel, and the last lines of the app's own log (its warnings and errors from that run). The error text and the log lines can contain a fragment of what the app was handling at that moment, such as a machine name or a file path. It holds no account, no device or advertising id, no keys, no terminal content and no files. We keep reports only to find and fix bugs; the IP address is used only to limit how many reports one address can send per minute and is not stored. An app you build yourself from the source code saves and sends no reports.
        </li>
      </ul>

      <h2 id="linux">Sac Herd for Linux</h2>
      <p>
        Sac Herd for Linux is the same desktop app, and it sends us nothing at all: no crash reports, no analytics, no telemetry and no push token. Like the other apps, it has no account and talks to your own machines over SSH; what it keeps (its settings and your machine list) stays on your computer.
      </p>
      <ul>
        <li>
          Install and updates: the app comes from an apt repository on this website, sacherd.sacal.dev (<code>/apt</code>), and it does not update itself. Your system's package manager fetches the package list and the package from here when you install it, when you run <code>apt update</code> or <code>apt upgrade</code>, when your system checks for updates on its own, or once an hour if you installed with the one-line install (it adds <code>sacherd-update.timer</code>, which checks this repository only; turn it off with <code>sudo systemctl disable --now sacherd-update.timer</code>) schedule. These are plain download requests: they carry no account, no id and nothing about you, your machines or how you use the app. We do not log or store them; like any website, Cloudflare (which hosts it) sees your IP address to answer them.
        </li>
        <li>
          The one-line install: the script is downloaded from sacal.dev. On Linux it then does the same apt setup; on a Mac it downloads the Mac installer from GitHub and the app from this website. If the machine has no herdr-core, it also downloads the Herdr team's installer from their release server (releases.herdr.dev). That request goes to them, not to us.
        </li>
        <li>
          herdr-core updates: when the app runs herdr-core on your computer, it asks the Herdr team's release server (releases.herdr.dev), when it opens and about twice an hour, whether a newer herdr-core exists. That request is a plain download and goes to them, not to us.
        </li>
      </ul>

      <h2 id="stored">What is stored on your phone</h2>
      <div className="table-wrap" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">What</th>
              <th scope="col">Where</th>
              <th scope="col">Why</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Your SSH private key and, if you use it, your Cloudflare Access service token</td>
              <td>iOS Keychain or Android Keystore, protected by Face ID, your fingerprint or the phone's passcode</td>
              <td>To log in to your host</td>
            </tr>
            <tr>
              <td>Host details: name, address, port, user, the command to run, the host's key fingerprint</td>
              <td>The app's private storage on the phone</td>
              <td>To connect again, and to warn you if the host's key changes</td>
            </tr>
            <tr>
              <td>Preferences (theme, sounds, haptics, lock) and unsent message drafts</td>
              <td>The app's private storage on the phone</td>
              <td>So the app looks and behaves the way you left it</td>
            </tr>
            <tr>
              <td>Copies of your agent conversations, messages waiting to be sent, prompt history and snippets</td>
              <td>The app's private storage on the phone, per host</td>
              <td>So a chat opens at once, works without a connection, and nothing you write is lost</td>
            </tr>
            <tr>
              <td>Files you choose to save or open from your machines</td>
              <td>The folder you pick, or the app's temporary storage</td>
              <td>Because you asked for the file</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>None of this is sent to us or to anyone else. If your phone backs itself up (iCloud, Google), the system decides what goes into that backup under your own account; the secrets in the Keychain and Keystore are stored for this device only and are never part of a backup.</p>

      <h2 id="permissions">What the app can access on your phone</h2>
      <p>The app asks for access only at the moment you use the feature, and only to do what you asked.</p>
      <ul>
        <li>
          <strong>Photos.</strong> When you pick a photo to send to an agent or upload to a folder. The app uses the system picker, so it receives only the photos you pick. They go to your own machine and nowhere else.
        </li>
        <li>
          <strong>Camera.</strong> When you choose to take a photo to send. The photo goes to your own machine. The app does not use the microphone.
        </li>
        <li>
          <strong>Files.</strong> When you pick a file to upload or a key file to import, and when you save a file from your machine to your phone.
        </li>
        <li>
          <strong>Clipboard.</strong> When you paste something into a message, or tap Copy.
        </li>
        <li>
          <strong>Face ID, Touch ID or fingerprint.</strong> Before the app reads your saved key, and to unlock the app if you turned the lock on. The check is done by the operating system. The app never sees or stores your face or fingerprint data; it only learns whether the check passed.
        </li>
        <li>
          <strong>Notifications.</strong> Only if you turn them on in the app's settings. You can turn them off there or in your phone's settings.
        </li>
        <li>
          <strong>Share sheet and widget.</strong> What you share to Sac Herd from another app goes to the agent you pick, on your own machine. The home-screen widget shows how many agents need you, from data kept on the phone.
        </li>
        <li>
          <strong>Network.</strong> To reach the host you entered.
        </li>
      </ul>
      <p>The app does not access your contacts, location, calendar, microphone, health data or advertising identifier.</p>

      <h2 id="third">Third parties, tracking and sale of data</h2>
      <p>
        We share nothing with third parties: crash reports and update-notice push tokens stay with us (stored on Cloudflare, which hosts this website); an update notice itself is delivered by Apple's or Google's push service. The app contains no third-party SDKs that collect data. It does not track you across apps or websites, and no data is sold. The Linux app sends us nothing. In the App Store and Google Play privacy forms this is declared as crash data (diagnostics), collected for app functionality, not linked to you and not used for tracking.
      </p>
      <p>
        Apple and Google may collect their own information when you download an app or if you agreed to share diagnostics with developers in your device settings. That is between you and them, under their privacy policies, and you can turn it off in your device settings.
      </p>

      <h2 id="agents">Your machines and your agents</h2>
      <p>
        The coding agents you talk to (such as Claude Code or Codex) run on your machines, under the accounts you set up with their makers. What they send to their makers is covered by those companies' terms and privacy policies, not by this one. Sac Herd only shows you their session and types what you send into it.
      </p>

      <h2 id="children">Children</h2>
      <p>Sac Herd is a tool for software developers. It is not directed at children, and it collects no personal data from anyone, children included.</p>

      <h2 id="delete">Deleting your data</h2>
      <p>Everything the app keeps is on your phone, so you are the one who deletes it:</p>
      <ul>
        <li>
          <strong>One host:</strong> delete it in the app (Settings, then the host list). Its key and token are removed from the Keychain or Keystore, and its conversation copies, unsent messages and downloaded files are deleted.
        </li>
        <li>
          <strong>Everything:</strong> uninstall the app.
        </li>
        <li>
          <strong>On your host:</strong> remove the app's line from <code>~/.ssh/authorized_keys</code> to revoke the phone's access. Files you uploaded stay on your machines until you delete them there.
        </li>
      </ul>
      <p>Update notices: turn notifications off in the app and its push token is deleted from this website; it also goes by itself after 60 days without the app sending it again.</p>
      <p>Sac Herd for Mac: apart from crash reports (below), we hold nothing from it. What it keeps is on your Mac; delete the app to remove it.</p>
      <p>
        Sac Herd for Linux: we hold nothing from it. What it keeps is on your computer; remove the package (<code>sudo apt remove sacherd</code>) and its settings folder to delete it.
      </p>
      <p>Crash reports carry nothing that identifies you, so we cannot find yours to delete it; we hold no other data about you.</p>

      <h2 id="site">This website</h2>
      <p>
        This site has no cookies, no analytics, no forms and no embedded third-party content; its fonts and images are served from the site itself. It is hosted on Cloudflare, which, like any web host, processes technical request data such as IP addresses to deliver pages and keep the service secure. Links to GitHub, the App Store and other sites take you to services with their own policies.
      </p>

      <h2 id="changes">Changes to this policy</h2>
      <p>
        If the app ever changes in a way that affects your privacy, this page will be updated before that version ships, with a new effective date at the top. Earlier versions stay visible in the <a href="https://github.com/sacalito/sacherd.sacal.dev/commits/main/app/routes/privacy.tsx">history of this page</a>.
      </p>

      <h2 id="contact">Contact</h2>
      <p>
        Questions about privacy? Open an issue on <a href={ISSUES_URL}>GitHub</a>. Issues are public, so do not post keys, tokens or host names there. More help is on the <Link to="/support">support page</Link>.
      </p>
    </Doc>
  );
}
