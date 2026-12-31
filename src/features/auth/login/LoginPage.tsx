import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Container,
  Heading,
  Input,
  Stack,
  Text,
  VStack,
  AbsoluteCenter,
} from "@chakra-ui/react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Mail, Lock } from "lucide-react";

import PageLayout from "@/shared/components/layout/PageLayout";
import { supabase } from "@/shared/service/supabase/cilent";
import { HEADER_HEIGHT } from "@/shared/constants/layout";
import { colors, statusColors } from "@/shared/constants/colors";
import { LEGAL_URLS } from "@/shared/constants/app";
import { openUrl } from "@/shared/utils/nativeMessage";
import {
  validateLoginForm,
  handleLoginError,
  type LoginFormErrors,
} from "../validation";
import { useAuth } from "@/shared/hooks/useAuth";
import { useSocialLogin } from "../hooks/useSocialLogin";

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { returnTo } = useSearch({ from: "/auth/login" });
  const { handleKakaoLogin, handleAppleLogin, socialError } =
    useSocialLogin(returnTo);
  const { user: authUser, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading || !authUser) return;
    const safeReturnTo =
      returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//")
        ? returnTo
        : "/main";
    navigate({ to: safeReturnTo });
  }, [authUser, authLoading, navigate, returnTo]);

  const [formData, setFormData] = useState<LoginForm>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = (): boolean => {
    const loginFormErrors = validateLoginForm(
      formData.email,
      formData.password,
    );
    setErrors(loginFormErrors);
    return Object.keys(loginFormErrors).length === 0;
  };

  const handleInputChange = (field: keyof LoginForm, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });

      if (authError) {
        setErrors(handleLoginError(authError));
        return;
      }

      if (authData.user) {
        const safeReturnTo =
          returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//")
            ? returnTo
            : undefined;
        if (safeReturnTo) {
          navigate({ to: safeReturnTo });
        } else {
          navigate({ to: "/main" });
        }
      }
    } catch {
      setErrors({
        general: "로그인 중 오류가 발생했습니다. 다시 시도해주세요.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PageLayout>
      <Container
        maxW="md"
        h={`calc(100dvh - ${HEADER_HEIGHT}px)`}
        px={6}
        display="flex"
        flexDirection="column"
        justifyContent="center"
        overflow="hidden"
        style={{ minHeight: `calc(100dvh - ${HEADER_HEIGHT}px)` }}
      >
        <VStack gap={6} align="stretch" w="full">
          <Box textAlign="center">
            <Heading size="xl" mb={1} fontWeight="800" color="gray.800">
              Trip Pack
            </Heading>
            <Text color="gray.500" fontSize="md">
              여행 준비의 시작, Trip Pack과 함께하세요
            </Text>
          </Box>

          <VStack gap={3}>
            <Button
              size="lg"
              borderRadius="xl"
              onClick={handleKakaoLogin}
              bg="#FEE500"
              color="#000000"
              fontWeight="bold"
              _active={{ bg: "#F9A825" }}
              display="flex"
              alignItems="center"
              justifyContent="center"
              gap={2}
              w="full"
              h="50px"
              boxShadow="sm"
            >
              <Box width="20px" height="20px">
                <Text fontSize="18px">🗨️</Text>
              </Box>
              카카오로 계속하기
            </Button>

            <Button
              size="lg"
              borderRadius="xl"
              onClick={handleAppleLogin}
              bg="black"
              color="white"
              fontWeight="medium"
              _active={{ bg: "gray.800" }}
              display="flex"
              alignItems="center"
              justifyContent="center"
              gap={2}
              w="full"
              h="50px"
              boxShadow="sm"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                <path d="M17.05 20.28c-.98.95-2.05.86-3.08.43-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.43C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
              </svg>
              Apple로 계속하기
            </Button>
          </VStack>

          <Box position="relative" py={1}>
            <Box borderTop="1px solid" borderColor="gray.200" width="full" />
            <AbsoluteCenter bg="var(--tp-page-bg, white)" px={4}>
              <Text fontSize="xs" color="gray.500" fontWeight="medium">
                또는 이메일로 로그인
              </Text>
            </AbsoluteCenter>
          </Box>

          <form onSubmit={handleSubmit}>
            <Stack gap={4}>
              {(errors.general || socialError) && (
                <Box
                  p={3}
                  bg={statusColors.error.bg}
                  borderRadius="lg"
                  color={statusColors.error.text}
                  fontSize="sm"
                  fontWeight="medium"
                  textAlign="center"
                >
                  {errors.general || socialError}
                </Box>
              )}

              <Box>
                <Box position="relative">
                  <Box
                    position="absolute"
                    left={4}
                    top="50%"
                    transform="translateY(-50%)"
                    zIndex={2}
                    pointerEvents="none"
                    color="gray.400"
                  >
                    <Mail size={18} />
                  </Box>
                  <Input
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="이메일"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    size="lg"
                    pl={10}
                    h="50px"
                    bg="white"
                    borderRadius="xl"
                    borderColor={
                      errors.email ? statusColors.error.hex[300] : "gray.200"
                    }
                    _focus={{
                      borderColor: errors.email
                        ? statusColors.error.hex[400]
                        : `${colors.primary.palette}.500`,
                      boxShadow: errors.email
                        ? `0 0 0 1px ${statusColors.error.hex[400]}`
                        : `0 0 0 1px var(--chakra-colors-${colors.primary.palette}-500)`,
                      bg: "white",
                    }}
                    _placeholder={{ color: "gray.400" }}
                  />
                </Box>
                {errors.email && (
                  <Text
                    color={statusColors.error.solid}
                    fontSize="xs"
                    mt={1}
                    ml={1}
                  >
                    {errors.email}
                  </Text>
                )}
              </Box>

              <Box>
                <Box position="relative">
                  <Box
                    position="absolute"
                    left={4}
                    top="50%"
                    transform="translateY(-50%)"
                    zIndex={2}
                    pointerEvents="none"
                    color="gray.400"
                  >
                    <Lock size={18} />
                  </Box>
                  <Input
                    type="password"
                    name="password"
                    autoComplete="current-password"
                    placeholder="비밀번호"
                    value={formData.password}
                    onChange={(e) =>
                      handleInputChange("password", e.target.value)
                    }
                    size="lg"
                    pl={10}
                    h="50px"
                    bg="white"
                    borderRadius="xl"
                    borderColor={
                      errors.password ? statusColors.error.hex[300] : "gray.200"
                    }
                    _focus={{
                      borderColor: errors.password
                        ? statusColors.error.hex[400]
                        : `${colors.primary.palette}.500`,
                      boxShadow: errors.password
                        ? `0 0 0 1px ${statusColors.error.hex[400]}`
                        : `0 0 0 1px var(--chakra-colors-${colors.primary.palette}-500)`,
                      bg: "white",
                    }}
                    _placeholder={{ color: "gray.400" }}
                  />
                </Box>
                {errors.password && (
                  <Text
                    color={statusColors.error.solid}
                    fontSize="xs"
                    mt={1}
                    ml={1}
                  >
                    {errors.password}
                  </Text>
                )}
              </Box>

              <Button
                type="submit"
                size="lg"
                colorScheme={colors.primary.palette}
                borderRadius="xl"
                loading={isLoading}
                h="50px"
                fontSize="md"
                fontWeight="bold"
                mt={1}
                boxShadow="md"
                _active={{ transform: "translateY(0)", boxShadow: "md" }}
                transition="all 0.2s"
              >
                {isLoading ? "로그인 중..." : "이메일로 로그인"}
              </Button>

              <Button
                type="button"
                variant="ghost"
                h="44px"
                fontSize="sm"
                color="gray.600"
                onClick={() => navigate({ to: "/auth/forgot" })}
              >
                비밀번호를 잊으셨나요?
              </Button>

              <Box textAlign="center">
                <Text fontSize="sm" color="gray.500">
                  아직 계정이 없으신가요?{" "}
                  <Text
                    asChild
                    color={`${colors.primary.palette}.600`}
                    fontWeight="semibold"
                    _hover={{ textDecoration: "underline" }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        navigate({ to: "/auth/signup", search: { returnTo } })
                      }
                    >
                      회원가입하기
                    </button>
                  </Text>
                </Text>
              </Box>

              <Box textAlign="center" mt={1}>
                <Text fontSize="xs" color="gray.500">
                  가입 시{" "}
                  <Text asChild color="gray.500" textDecoration="underline">
                    <button
                      type="button"
                      onClick={() =>
                        window.ReactNativeWebView
                          ? openUrl(LEGAL_URLS.TERMS_OF_SERVICE)
                          : window.open(LEGAL_URLS.TERMS_OF_SERVICE, "_blank")
                      }
                    >
                      이용약관
                    </button>
                  </Text>
                  {" 및 "}
                  <Text asChild color="gray.500" textDecoration="underline">
                    <button
                      type="button"
                      onClick={() =>
                        window.ReactNativeWebView
                          ? openUrl(LEGAL_URLS.PRIVACY_POLICY)
                          : window.open(LEGAL_URLS.PRIVACY_POLICY, "_blank")
                      }
                    >
                      개인정보 처리방침
                    </button>
                  </Text>
                  에 동의하게 됩니다.
                </Text>
              </Box>
            </Stack>
          </form>
        </VStack>
      </Container>
    </PageLayout>
  );
}
