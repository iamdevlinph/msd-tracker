import { createFileRoute } from "@tanstack/react-router";
import { setSession } from "@/actions/session.server";
import { G_REFRESH_TOKEN_COOKIE } from "@/constants";

export const Route = createFileRoute("/api/auth/google")({
	server: {
		handlers: {
			POST: async ({ request }) => {
				if (request.headers.get("origin") !== new URL(request.url).origin)
					return new Response(null, { status: 403 });
				if (
					request.headers.get("content-type")?.split(";")[0] !==
					"application/json"
				)
					return new Response(null, { status: 415 });
				try {
					const { code } = await request.json();
					if (typeof code !== "string" || !code)
						return new Response(null, { status: 400 });

					const res = await fetch("https://oauth2.googleapis.com/token", {
						method: "POST",
						headers: {
							"Content-Type": "application/x-www-form-urlencoded",
						},
						body: new URLSearchParams({
							code,
							client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID as string,
							client_secret: process.env.GOOGLE_CLIENT_SECRET as string,
							redirect_uri: "postmessage",
							grant_type: "authorization_code",
						}),
					});

					if (!res.ok) return new Response(null, { status: 401 });
					const { access_token, refresh_token } = await res.json();
					// Drive and community ownership must use the same Google grant.
					if (
						typeof access_token !== "string" ||
						!access_token ||
						typeof refresh_token !== "string" ||
						!refresh_token
					) {
						return new Response(null, { status: 401 });
					}
					return Response.json(
						{ access_token },
						{
							headers: {
								"Cache-Control": "no-store",
								"Set-Cookie": setSession(G_REFRESH_TOKEN_COOKIE, refresh_token),
							},
						},
					);
				} catch {
					return new Response(null, { status: 502 });
				}
			},
		},
	},
});
