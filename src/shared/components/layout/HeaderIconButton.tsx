import { IconButton } from "@chakra-ui/react";
import type { LucideIcon } from "lucide-react";

interface HeaderIconButtonProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}

/** 머리글 오른쪽 아이콘 버튼. 손가락으로 누르기 쉬운 44px */
export default function HeaderIconButton({
  icon: Icon,
  label,
  onClick,
}: HeaderIconButtonProps) {
  return (
    <IconButton
      aria-label={label}
      variant="ghost"
      boxSize="44px"
      color="gray.700"
      onClick={onClick}
    >
      <Icon size={20} />
    </IconButton>
  );
}
