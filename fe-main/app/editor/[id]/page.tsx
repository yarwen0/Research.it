"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

/** Old review links: send them to the editor with the review's id. */
export default function EditorByIdPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  useEffect(() => {
    router.replace(`/editor?id=${id}`);
  }, [id, router]);

  return (
    <p className="grid min-h-dvh place-items-center bg-canvas text-sm text-ink-3" role="status">
      Opening the review…
    </p>
  );
}
