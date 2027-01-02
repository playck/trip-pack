import { Box, chakra, Flex, SimpleGrid, Text } from "@chakra-ui/react";
import { Package } from "lucide-react";

import { CATEGORY_ICONS } from "@/features/packing/list/constants/category";
import CategoryThumb from "@/shared/components/CategoryThumb";
import { cardSurface } from "@/shared/constants/surface";

import AddCategoryButton from "./AddCategoryButton";

interface GridCategory {
  id: string;
  name: string;
  icon_key: string | null;
  items: { is_checked: boolean | null }[];
}

interface CategoryGridProps<T extends GridCategory> {
  title: string;
  categories: T[];
  onOpen: (category: T) => void;
  onAdd: () => void;
}

/** 카테고리를 한 줄에 세 칸씩. 누르면 그 카테고리 화면으로 간다. */
export default function CategoryGrid<T extends GridCategory>({
  title,
  categories,
  onOpen,
  onAdd,
}: CategoryGridProps<T>) {
  return (
    <Box as="section">
      <Flex align="center" justify="space-between" mr={-1}>
        <Text as="h2" fontSize="md" fontWeight="bold" color="gray.900">
          {title}
        </Text>
        <AddCategoryButton
          aria-label={`${title} 카테고리 추가`}
          onClick={onAdd}
        />
      </Flex>
      <SimpleGrid columns={3} gap={2.5}>
        {categories.map((category) => {
          const total = category.items.length;
          const checked = category.items.filter((i) => i.is_checked).length;

          return (
            <chakra.button
              key={category.id}
              type="button"
              {...cardSurface}
              display="flex"
              flexDirection="column"
              alignItems="center"
              gap={2}
              minW={0}
              px={2.5}
              py={3.5}
              cursor="pointer"
              transition="transform 0.1s"
              _active={{ transform: "scale(0.97)" }}
              aria-label={`${category.name}, ${total}개 중 ${checked}개 챙김`}
              onClick={() => onOpen(category)}
            >
              <CategoryThumb
                icon={
                  CATEGORY_ICONS[category.icon_key || category.name] ?? Package
                }
              />
              <Text
                fontSize="sm"
                fontWeight="bold"
                lineHeight="1.3"
                color="gray.900"
                wordBreak="keep-all"
                overflowWrap="anywhere"
                lineClamp={2}
              >
                {category.name}
              </Text>
              <Box w="full" mt="auto">
                <Text mb={1} fontSize="xs" color="gray.600">
                  {checked}/{total}
                </Text>
                <Box h="6px" borderRadius="full" bg="gray.200" overflow="hidden">
                  <Box
                    h="full"
                    w={`${total && (checked / total) * 100}%`}
                    borderRadius="full"
                    bg="teal.solid"
                    transition="width 0.3s ease"
                  />
                </Box>
              </Box>
            </chakra.button>
          );
        })}
      </SimpleGrid>
    </Box>
  );
}
