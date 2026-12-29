import { useState } from "react";
import { Button, Stack, Text } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";

import { colors, statusColors } from "@/shared/constants/colors";
import { supabase } from "@/shared/service/supabase/cilent";

import AuthField from "../components/AuthField";
import AuthPanel from "../components/AuthPanel";
import { getResetRequestError, validateEmail } from "../validation";

/** 비밀번호를 다시 정할 링크를 이메일로 받는다. */
export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = email.trim();
    if (!validateEmail(target)) {
      setError("올바른 이메일 형식을 입력해주세요.");
      return;
    }

    setIsSending(true);
    setError("");
    const { error: sendError } = await supabase.auth.resetPasswordForEmail(
      target,
      { redirectTo: `${window.location.origin}/auth/reset` },
    );
    setIsSending(false);

    if (sendError) setError(getResetRequestError(sendError));
    else setSentTo(target);
  };

  const backToLogin = (
    <Button
      variant="ghost"
      h="48px"
      color="gray.700"
      onClick={() => navigate({ to: "/auth/login" })}
    >
      로그인으로 돌아가기
    </Button>
  );

  if (sentTo) {
    return (
      // 가입 여부를 알려 주지 않는다 — 남의 이메일로 가입했는지 떠볼 수 있기 때문
      <AuthPanel
        title="메일을 확인해주세요"
        description={`${sentTo}로 가입한 계정이 있으면 비밀번호를 새로 정하는 링크를 보냈어요.`}
      >
        <Text color="gray.600" fontSize="sm" wordBreak="keep-all">
          메일이 안 보이면 스팸함도 확인해주세요. 카카오나 Apple로 가입했다면
          비밀번호 없이 로그인 화면의 그 버튼으로 들어갈 수 있어요.
        </Text>
        <Stack gap={2}>
          <Button
            variant="outline"
            h="48px"
            borderRadius="xl"
            onClick={() => setSentTo(null)}
          >
            다시 보내기
          </Button>
          {backToLogin}
        </Stack>
      </AuthPanel>
    );
  }

  return (
    <AuthPanel
      title="비밀번호 찾기"
      description="가입한 이메일을 적으면 비밀번호를 새로 정하는 링크를 보내드려요."
    >
      <form onSubmit={handleSubmit} noValidate>
        <Stack gap={4}>
          <AuthField
            label="이메일"
            type="email"
            autoComplete="email"
            value={email}
            onChange={setEmail}
          />
          {error && (
            <Text role="alert" color={statusColors.error.text} fontSize="sm">
              {error}
            </Text>
          )}
          <Button
            type="submit"
            h="50px"
            borderRadius="xl"
            fontWeight="bold"
            colorPalette={colors.primary.palette}
            loading={isSending}
          >
            링크 받기
          </Button>
          {backToLogin}
        </Stack>
      </form>
    </AuthPanel>
  );
}
