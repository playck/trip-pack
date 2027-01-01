import { Box } from "@chakra-ui/react";

interface InstagramEmbedProps {
  sourceKey: string;
}

const EMBED_HEIGHT = 480;

/** 인스타 공식 임베드. 사진·영상을 우리 쪽에 저장하지 않고 원본을 그대로 보여 준다. */
export default function InstagramEmbed({ sourceKey }: InstagramEmbedProps) {
  return (
    <Box borderRadius="lg" overflow="hidden" borderWidth="1px" borderColor="gray.200">
      <iframe
        src={`https://www.instagram.com/p/${sourceKey}/embed/`}
        title="인스타그램 게시물"
        loading="lazy"
        style={{ width: "100%", height: EMBED_HEIGHT, border: 0, display: "block" }}
      />
    </Box>
  );
}
