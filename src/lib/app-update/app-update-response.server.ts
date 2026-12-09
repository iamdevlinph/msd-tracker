export const createAppUpdateResponse = (request: Request, buildId: string) => {
	const headers = new Headers({
		"Cache-Control": "no-store, no-cache, must-revalidate",
		"Content-Type": "application/json; charset=utf-8",
		"X-Content-Type-Options": "nosniff",
	});
	if (request.method !== "GET" && request.method !== "HEAD") {
		headers.set("Allow", "GET, HEAD");
		return new Response(null, { status: 405, headers });
	}
	return new Response(
		request.method === "HEAD" ? null : JSON.stringify({ buildId }),
		{ headers },
	);
};

// Refresh the HTML document without invalidating immutable assets or API data.
export const prepareDocumentResponse = (
	request: Request,
	response: Response,
) => {
	if (
		(request.method !== "GET" && request.method !== "HEAD") ||
		!response.headers.get("Content-Type")?.includes("text/html")
	)
		return response;

	const headers = new Headers(response.headers);
	headers.set("Cache-Control", "private, no-store");
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
};
