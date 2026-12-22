"use client";
// Heart button: changes instantly (optimistic), then saves with a server action
import { useOptimistic, useTransition } from "react";
import { setWishlist } from "@/lib/actions";
import { useMe } from "./useMe";

export default function WishlistButton({ productId, saved }: { productId: number; saved?: boolean }) {
  const { data, mutate } = useMe(); // real saved state for the logged-in user
  const [liked, setLiked] = useOptimistic(saved ?? data?.wishlist.includes(productId) ?? false);
  const [, startTransition] = useTransition();
  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
      className="text-3xl text-pink-400 transition hover:scale-110"
      onClick={() => startTransition(async () => { setLiked(!liked); await setWishlist(productId, !liked); await mutate(); })}
    >
      {liked ? "♥" : "♡"}
    </button>
  );
}
