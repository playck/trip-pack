import { Field, Input } from "@chakra-ui/react";

import { colors } from "@/shared/constants/colors";

interface AuthFieldProps {
  label: string;
  type: "email" | "password";
  autoComplete: string;
  value: string;
  onChange: (value: string) => void;
}

/** 비밀번호 재설정 화면의 입력칸 */
export default function AuthField({
  label,
  type,
  autoComplete,
  value,
  onChange,
}: AuthFieldProps) {
  return (
    <Field.Root>
      <Field.Label color="gray.700">{label}</Field.Label>
      <Input
        type={type}
        name={type}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        size="lg"
        h="50px"
        bg="white"
        borderRadius="xl"
        borderColor="gray.300"
        colorPalette={colors.primary.palette}
      />
    </Field.Root>
  );
}
