import {describe,it,expect} from "vitest";
import {stateMatches,roleForOAuthUser,authorizeUrl,redirectUri} from "../src/lib/oauth";
describe("oauth state CSRF",()=>{
 it("accepts matching state",()=>expect(stateMatches("abc123","abc123")).toBe(true));
 it("rejects mismatched, missing, or different-length state",()=>{
  expect(stateMatches("abc123","abc124")).toBe(false);
  expect(stateMatches(undefined,"abc123")).toBe(false);
  expect(stateMatches("abc123",null)).toBe(false);
  expect(stateMatches("abc","abcd")).toBe(false);});
});
describe("oauth role guard",()=>{
 it("new OAuth users are INTERN, never staff",()=>expect(roleForOAuthUser(null)).toBe("INTERN"));
 it("existing users keep their role",()=>{
  expect(roleForOAuthUser({role:"HR_ADMIN"})).toBe("HR_ADMIN");
  expect(roleForOAuthUser({role:"MENTOR"})).toBe("MENTOR");});
});
describe("oauth urls",()=>{
 it("builds redirect URI from APP_URL",()=>{
  process.env.APP_URL="https://intern-registration-system.onrender.com";
  const req=new Request("https://intern-registration-system.onrender.com/api/auth/google");
  expect(redirectUri(req,"google")).toBe("https://intern-registration-system.onrender.com/api/auth/google/callback");
  expect(redirectUri(req,"github")).toBe("https://intern-registration-system.onrender.com/api/auth/github/callback");});
 it("authorize URL carries state, scope and redirect",()=>{
  process.env.GOOGLE_CLIENT_ID="test-client";
  const req=new Request("https://intern-registration-system.onrender.com/api/auth/google");
  const u=new URL(authorizeUrl(req,"google","state-xyz"));
  expect(u.hostname).toBe("accounts.google.com");
  expect(u.searchParams.get("state")).toBe("state-xyz");
  expect(u.searchParams.get("scope")).toContain("email");});
});
