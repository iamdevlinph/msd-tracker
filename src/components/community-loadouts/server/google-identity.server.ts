import { getSession, setSession } from "@/actions/session.server";
import { G_REFRESH_TOKEN_COOKIE } from "@/constants";

// Exchange only the existing HttpOnly refresh cookie for this application's
// OAuth client. Neither browser profile fields nor a supplied author ID prove ownership.
export async function googleIdentity(request: Request, headers: Headers) {
	const refreshToken = getSession(G_REFRESH_TOKEN_COOKIE, request);
	if (!refreshToken) return null;
	const token = await fetch("https://oauth2.googleapis.com/token", {
		method: "POST",
		body: new URLSearchParams({
			client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
			client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
			refresh_token: refreshToken,
			grant_type: "refresh_token",
		}),
	});
	if (token.status === 400 || token.status === 401) return null;
	if (!token.ok) throw Error("Google session unavailable");
	const { access_token, refresh_token } = (await token.json()) as {
		access_token?: unknown;
		refresh_token?: unknown;
	};
	if (typeof refresh_token === "string" && refresh_token)
		headers.append(
			"Set-Cookie",
			setSession(G_REFRESH_TOKEN_COOKIE, refresh_token),
		);
	if (typeof access_token !== "string" || !access_token) return null;
	const profile = await fetch(
		"https://openidconnect.googleapis.com/v1/userinfo",
		{ headers: { Authorization: `Bearer ${access_token}` } },
	);
	if (profile.status === 401) return null;
	if (!profile.ok) throw Error("Google profile unavailable");
	const { sub } = (await profile.json()) as { sub?: unknown };
	if (typeof sub !== "string" || !sub) return null;
	const key = await crypto.subtle.digest(
		"SHA-256",
		new TextEncoder().encode(`msd-community:google:${sub}`),
	);
	return Array.from(new Uint8Array(key), (byte) =>
		byte.toString(16).padStart(2, "0"),
	).join("");
}
