import type { ReactNode } from "react";
import { CommunityContext, useCommunitySession } from "../hooks/use-community";
export const CommunityProvider = ({ children }: { children: ReactNode }) => {
	const session = useCommunitySession();
	return (
		<CommunityContext.Provider value={session}>
			{children}
		</CommunityContext.Provider>
	);
};
