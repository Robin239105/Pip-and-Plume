import Link from "next/link";
import { Scene } from "@/components/Scene";

export default function NotFound() {
  return (
    <Scene pet="cat" word="OOPS" title="The cat knocked this page off the shelf">
      <p>It isn&rsquo;t sorry.</p>
      <Link href="/" className="btn-main mt-6 px-8 lg:bg-milk">Go home</Link>
    </Scene>
  );
}
