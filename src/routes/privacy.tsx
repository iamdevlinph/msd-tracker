import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage } from "@/components/privacy/privacy-page";
import { createSeoHead, PUBLIC_PAGE_TITLES } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
	component: PrivacyPage,
	head: () =>
		createSeoHead({
			title: PUBLIC_PAGE_TITLES.PRIVACY,
			description:
				"Learn where MSD Tracker saves your progress, how optional Google Drive sync and analytics work, and how to control your data.",
			path: "/privacy",
		}),
});
