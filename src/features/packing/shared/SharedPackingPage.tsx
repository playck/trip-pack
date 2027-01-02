import { Box, HStack, IconButton, Text, useDisclosure } from "@chakra-ui/react";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";

import { FloatingAddButton } from "@/shared/components";
import PullToRefresh from "@/shared/components/PullToRefresh";
import { HEADER_HEIGHT } from "@/shared/constants/layout";
import { cardSurface } from "@/shared/constants/surface";

import AddItemsSheet from "../detail/components/AddItemsSheet";
import SharedItemList from "./components/SharedItemList";
import { sharedItemsKey } from "./hooks/useSharedItems";

/** 공용 짐만 보는 화면. 그리드의 공용 짐 칸과 리스트의 "추가·편집"에서 온다. */
export default function SharedPackingPage() {
  const { tripId } = useParams({ from: "/packing/shared/$tripId" });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const form = useDisclosure();

  return (
    <Box bg="var(--tp-page-bg, {colors.gray.50})" minH="100vh">
      <HStack
        bg="var(--tp-page-bg, white)"
        px={2}
        py={1}
        position="sticky"
        top={`${HEADER_HEIGHT}px`}
        boxShadow="0 1px 2px var(--tp-header-line, rgba(0, 0, 0, 0.1))"
        zIndex={100}
        gap={0}
      >
        <IconButton
          aria-label="짐 목록으로"
          variant="ghost"
          boxSize="44px"
          onClick={() =>
            navigate({ to: "/packing/list/$tripId", params: { tripId } })
          }
        >
          <ArrowLeft size={20} />
        </IconButton>
        <Text as="h1" fontSize="xl" fontWeight="bold" color="gray.800">
          공용 짐
        </Text>
      </HStack>

      <PullToRefresh
        onRefresh={() =>
          queryClient.invalidateQueries({ queryKey: sharedItemsKey(tripId) })
        }
      >
        <Box px={4} pt={4} pb="160px">
          <Box {...cardSurface} px={4}>
            <SharedItemList tripId={tripId} />
          </Box>
        </Box>
      </PullToRefresh>

      <FloatingAddButton ariaLabel="공용 짐 추가" onClick={form.onOpen} />
      <AddItemsSheet isOpen={form.open} tripId={tripId} onClose={form.onClose} />
    </Box>
  );
}
