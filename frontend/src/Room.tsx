import { useMemo, type ReactNode } from "react";
import { ClientSideSuspense, LiveblocksProvider, RoomProvider } from "@liveblocks/react/suspense";
import { makeAuthEndpoint } from "./liveblocksAuth";

// One Liveblocks room per project; the room id is the project id
export function Room({ projectId, accessToken, children }: {
  projectId: string;
  accessToken?: string;
  children: ReactNode;
}) {
  const authEndpoint = useMemo(
    () => makeAuthEndpoint(projectId, accessToken),
    [projectId, accessToken],
  );

  return (
    <LiveblocksProvider authEndpoint={authEndpoint}>
      <RoomProvider id={projectId} initialPresence={{ cursor: null }}>
        <ClientSideSuspense fallback={<div className="ide-loading">Connecting to the editor…</div>}>
          {children}
        </ClientSideSuspense>
      </RoomProvider>
    </LiveblocksProvider>
  );
}
