import { Link } from "@tanstack/react-router";
import { PageTitle } from "@/components/shared/page-title";
import { Card, CardContent } from "@/components/ui/card";

const CONTACT_EMAIL = "iamdevlinph@gmail.com";

export const PrivacyPage = () => (
	<article className="mx-auto max-w-3xl">
		<PageTitle
			title="Privacy Policy"
			description="Last updated January 3, 2027"
		/>
		<Card>
			<CardContent className="space-y-6 text-sm leading-6 text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground [&_p+p]:mt-3">
				<p className="text-base leading-7 text-foreground">
					MSD Tracker saves your progress in this browser. Google Drive backup,
					community sharing and analytics are optional. You can decline
					analytics and still use every feature, including backup.
				</p>
				<section>
					<h2>Progress on your device</h2>
					<p>
						We use browser storage to remember your collections, loadouts,
						checklists, notes and settings between visits. Anyone using the same
						browser profile may see them.
					</p>
					<p>
						You can reset individual collections in{" "}
						<Link to="/account">Account</Link>. If sync is on, those changes
						also update your backup. To remove only the local copy, sign out
						first, then clear this site’s data in your browser. You’ll lose any
						progress that hasn’t synced.
					</p>
				</section>
				<section>
					<h2>Optional Google Drive backup</h2>
					<p>
						When you connect Google Drive, we request your email, basic profile
						and access to the tracker’s private app folder. We save your email
						in this browser to show which account is connected. Your browser
						syncs progress, notes and selected preferences directly with Google
						Drive. The tracker can’t read your other Drive files.
					</p>
					<p>
						Our server exchanges and renews Google sign-in tokens for sync. Your
						browser keeps an access token for the tab session and a secure
						sign-in cookie for up to 30 days per renewal. Signing out clears
						these credentials and the saved email. Your backup remains in Drive.
					</p>
					<p>
						To delete the backup, sign out on your devices, open Google Drive
						settings, choose Manage apps and delete the tracker’s hidden app
						data. You can also revoke access in your{" "}
						<a href="https://myaccount.google.com/connections">
							Google Account
						</a>
						. We use Google account data for sign-in, sync and community
						ownership, and Drive access for backup and sync, in line with the{" "}
						<a href="https://developers.google.com/terms/api-services-user-data-policy">
							Google API Services User Data Policy
						</a>{" "}
						and its Limited Use requirements.
					</p>
				</section>
				<section>
					<h2>Community Loadouts</h2>
					<p>
						Anyone can browse shared teams. Signing in through Account also
						connects Google Drive backup. We use a private identifier derived
						from your Google account ID to manage your public name, publications
						and likes in Cloudflare D1. We keep the link between each
						publication and your saved item private. Other people see your
						chosen or generated display name and like counts. We don’t display
						your Google name, email or list of likes.
					</p>
					<p>
						Publishing makes a copy of your title, description, team, run
						details and selected build information public. Private notes stay
						private. Saving edits to a published snapshot updates that copy.
						Regular loadouts change publicly only when you publish again.
						Selecting “Only characters I own” sends your owned character IDs to
						the server to filter results.
					</p>
					<p>
						Signing out, resetting local data or removing a Drive backup leaves
						public copies online. Use Mine in{" "}
						<Link to="/community-loadouts">Community Loadouts</Link> to
						unpublish a team and remove its likes. Use Liked to undo a like.
						Anyone who has already copied a build may retain that copy.
					</p>
				</section>
				<section>
					<h2>Optional analytics cookies</h2>
					<p>
						If you accept, we use Google Analytics to see which features people
						use and where the tracker needs improvement. For example, we count
						checklist completions, loadout edits and sign-in failures. Our
						events record that you saved a note without sending its text or your
						Google account email.
					</p>
					<p>
						Google receives page addresses, referrers, browser and device
						details, and interaction events. It uses your IP address to estimate
						your general location. The <code>_ga</code> and <code>_ga_*</code>{" "}
						cookies distinguish browsers and visits. They typically expire two
						years after the last visit, subject to browser limits. Google’s{" "}
						<a href="https://support.google.com/analytics/answer/7667196">
							retention settings
						</a>{" "}
						allow two or 14 months for detailed event data on standard
						properties. Summary reports can last longer. See{" "}
						<a href="https://policies.google.com/technologies/partner-sites">
							how Google uses data from sites that use its services
						</a>
						.
					</p>
					<p>
						Change your choice anytime in <Link to="/settings">Settings</Link>.
						We remember it in this browser until you change it or clear site
						data. We don’t sync it to Drive. Turning analytics off stops future
						collection here. It doesn’t erase earlier reports, including those
						from before we introduced this choice.
					</p>
				</section>
				<section>
					<h2>Hosting and site services</h2>
					<p>
						Cloudflare hosts the tracker and processes requests, including IP
						addresses, URLs and error details, to serve and protect the site. We
						use diagnostic logs to troubleshoot problems. Cloudflare keeps
						Workers logs for up to seven days.
					</p>
					<p>
						Your browser may also contact Google for fonts and sign-in tools and
						Iconify for icons. These requests include technical details such as
						your IP address and browser type. These services run independently
						of analytics and may process data outside your country.
					</p>
				</section>
				<section>
					<h2>Your rights and contact</h2>
					<p>
						Devlin Pajaron operates MSD Tracker in the Philippines. To ask about
						your data, request access, correction or deletion, or object to
						processing, email{" "}
						<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Please
						don’t send passwords or sign-in tokens. You can also contact your
						local privacy authority or the Philippine{" "}
						<a href="https://privacy.gov.ph/">National Privacy Commission</a>.
					</p>
				</section>
			</CardContent>
		</Card>
	</article>
);
