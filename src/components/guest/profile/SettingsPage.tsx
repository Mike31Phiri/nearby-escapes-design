"use client";

import { ProfileSubpageHeader } from "./ProfileSubpageHeader";
import { AccountSettingsMenu } from "./AccountSettingsMenu";

export function SettingsPage() {
  return (
    <div className="min-h-screen bg-surface-low font-sans flex items-start justify-center py-0 lg:py-10">
      <div className="w-full max-w-2xl bg-surface lg:rounded-3xl lg:shadow-card min-h-screen lg:min-h-0 overflow-hidden flex flex-col">
        <ProfileSubpageHeader title="Settings" />
        <div className="p-4 sm:p-7 flex-1 flex flex-col">
          <AccountSettingsMenu />
        </div>
      </div>
    </div>
  );
}
