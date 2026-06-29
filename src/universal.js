/* eslint-disable no-unused-vars */
// ─────────────────────────────────────────────────────────────────────────────
// FILE 1: server/src/modules/authCheck/authCheck.js
// New standalone controller + route for middleware auth checking
// ─────────────────────────────────────────────────────────────────────────────

import asyncHandler from "../../utils/asyncHandler.js";
import { clearAllTokenCookies } from "../../utils/setCookie.js";
import { verifyUserRefreshToken } from "../../utils/generateToken.js";

/**
 * GET /api/v1/auth-check
 *
 * Called by Next.js proxy middleware to verify if the current request
 * has a valid refresh token cookie — without issuing a new access token.
 *
 * Returns:
 *   200 { result: true,  userType: "hirer"   }  — valid hirer session
 *   200 { result: true,  userType: "teacher" }  — valid teacher session
 *   200 { result: false, reason: "..."       }  — no valid session
 *
 * Always 200 — the proxy middleware interprets result:true/false,
 * not HTTP status codes, so we keep it simple.
 */
export const authCheckController = asyncHandler(async (req, res) => {
  const hirerToken = req.cookies?.hirer_refresh_token;
  const teacherToken = req.cookies?.teacher_refresh_token;

  // ── No cookies at all ────────────────────────────────────────────────────
  if (!hirerToken && !teacherToken) {
    return res.status(200).json({ result: false, reason: "no_token" });
  }

  // ── Check hirer token ─────────────────────────────────────────────────────
  if (hirerToken) {
    try {
      const decoded = verifyUserRefreshToken(hirerToken);

      // Must be a refresh token AND issued for a hirer
      if (decoded.type !== "refresh" || decoded.userType !== "hirer") {
        clearAllTokenCookies(res, ["hirer_refresh_token"]);
        return res
          .status(200)
          .json({ result: false, reason: "invalid_hirer_token" });
      }

      return res.status(200).json({ result: true, userType: "hirer" });
    } catch (error) {
      // Token is expired or tampered — clear it
      clearAllTokenCookies(res, ["hirer_refresh_token"]);
      return res
        .status(200)
        .json({ result: false, reason: "expired_hirer_token" });
    }
  }

  // ── Check teacher token ───────────────────────────────────────────────────
  if (teacherToken) {
    try {
      const decoded = verifyUserRefreshToken(teacherToken);

      if (decoded.type !== "refresh" || decoded.userType !== "teacher") {
        clearAllTokenCookies(res, ["teacher_refresh_token"]);
        return res
          .status(200)
          .json({ result: false, reason: "invalid_teacher_token" });
      }

      return res.status(200).json({ result: true, userType: "teacher" });
    } catch (error) {
      clearAllTokenCookies(res, ["teacher_refresh_token"]);
      return res
        .status(200)
        .json({ result: false, reason: "expired_teacher_token" });
    }
  }

  // Fallback (should never reach here)
  return res.status(200).json({ result: false, reason: "unknown" });
});
