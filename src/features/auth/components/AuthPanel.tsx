import type { ReactNode } from "react";
import { Container, Heading, Text, VStack } from "@chakra-ui/react";

import PageLayout from "@/shared/components/layout/PageLayout";

interface AuthPanelProps {
  title: string;
  description: string;
  children: ReactNode;
}

/** 비밀번호 재설정 화면들이 함께 쓰는 틀 */
export default function AuthPanel({
  title,
  description,
  children,
}: AuthPanelProps) {
  return (
    <PageLayout>
      <Container maxW="md" px={6} pt={12}>
        <VStack gap={6} align="stretch">
          <VStack gap={2} align="stretch">
            <Heading size="xl" fontWeight="800" color="gray.800">
              {title}
            </Heading>
            <Text color="gray.600" fontSize="md" wordBreak="keep-all">
              {description}
            </Text>
          </VStack>
          {children}
        </VStack>
      </Container>
    </PageLayout>
  );
}
