import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { verifyPlayToken } from "./play-billing.server";

export const verifyPlaySubscription = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ purchaseToken: z.string().min(10).max(4096) }).parse(data))
  .handler(async ({ data }) => {
    try {
      return await verifyPlayToken(data.purchaseToken);
    } catch (e) {
      console.error("verifyPlaySubscription error", e);
      return {
        active: false,
        expiry: null as string | null,
        basePlan: null as string | null,
        state: null as string | null,
        error: "verify_failed" as string | undefined,
      };
    }
  });
