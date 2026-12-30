import { useEffect, useState } from "react";
import { Button, Stack, Text } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";

import LoadingSpinner from "@/shared/components/LoadingSpinner";
import { toaster } from "@/shared/components/ui/toaster";
import { colors, statusColors } from "@/shared/constants/colors";
import { supabase } from "@/shared/service/supabase/cilent";

import AuthField from "../components/AuthField";
import AuthPanel from "../components/AuthPanel";
import { getNewPasswordError, getPasswordUpdateError } from "../validation";

/** 메일의 링크로 들어와 새 비밀번호를 정한다. 링크가 유효하면 이미 로그인된 상태다. */
export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [linkState, setLinkState] = useState<"checking" | "ready" | "expired">(
    "checking",
  );
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // getSession 은 주소에 담긴 링크 정보를 다 처리한 뒤에 답한다
    supabase.auth.getSession().then(({ data: { session } }) => {
      setLinkState(session ? "ready" : "expired");
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const invalid = getNewPasswordError(password, confirm);
    setError(invalid ?? "");
    if (invalid) return;

    setIsSaving(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setIsSaving(false);

    if (updateError) {
      setError(getPasswordUpdateError(updateError));
      return;
    }
    toaster.create({ description: "비밀번호를 바꿨어요.", type: "success" });
    navigate({ to: "/main", replace: true });
  };

  if (linkState === "checking") return <LoadingSpinner fullScreen centered />;

  if (linkState === "expired") {
    return (
      <AuthPanel
        title="링크를 쓸 수 없어요"
        description="시간이 지났거나 이미 사용한 링크예요. 새 링크를 받아주세요."
      >
        <Button
          h="50px"
          borderRadius="xl"
          fontWeight="bold"
          colorPalette={colors.primary.palette}
          onClick={() => navigate({ to: "/auth/forgot" })}
        >
          새 링크 받기
        </Button>
      </AuthPanel>
    );
  }

  return (
    <AuthPanel
      title="새 비밀번호"
      description="앞으로 로그인할 때 쓸 비밀번호를 정해주세요."
    >
      <form onSubmit={handleSubmit} noValidate>
        <Stack gap={4}>
          <AuthField
            label="새 비밀번호 (6자 이상)"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={setPassword}
          />
          <AuthField
            label="한 번 더 입력"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={setConfirm}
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
            loading={isSaving}
          >
            비밀번호 바꾸기
          </Button>
        </Stack>
      </form>
    </AuthPanel>
  );
}
