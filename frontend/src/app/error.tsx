"use client";

import { Scene } from "@/components/Scene";

export default function ErrorPage() {
  return (
    <Scene pet="dog" word="UH OH" title="Someone chewed through a wire">
      <p>This page didn&rsquo;t load. Trying again usually fixes it.</p>
      <button type="button" className="btn-main mt-6 px-8 lg:bg-milk" onClick={() => window.location.reload()}>Try again</button>
    </Scene>
  );
}
