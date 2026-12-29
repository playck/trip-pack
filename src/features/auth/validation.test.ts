import { describe, expect, it } from "vitest";

import {
  getNewPasswordError,
  getPasswordUpdateError,
  getResetRequestError,
} from "./validation";

describe("비밀번호 재설정", () => {
  it("짧거나 서로 다른 비밀번호를 막는다", () => {
    expect(getNewPasswordError("12345", "12345")).toContain("6자리");
    expect(getNewPasswordError("123456", "123457")).toContain("달라요");
    expect(getNewPasswordError("123456", "123456")).toBeNull();
  });

  it("실패 이유에 맞는 말을 보여준다", () => {
    expect(getResetRequestError({ status: 429 })).toContain("자주");
    expect(getResetRequestError({ status: 500 })).toContain("보내지 못했어요");
    expect(getPasswordUpdateError({ code: "same_password" })).toContain("다른");
  });
});
