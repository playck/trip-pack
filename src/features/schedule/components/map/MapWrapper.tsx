import { Box } from "@chakra-ui/react";

interface MapWrapperProps {
  isFullScreen: boolean;
  children: React.ReactNode;
}

export default function MapWrapper({
  isFullScreen,
  children,
}: MapWrapperProps) {
  return (
    <Box
      position={isFullScreen ? "sticky" : "relative"}
      top={0}
      zIndex={isFullScreen ? 99999 : 10}
      bg={isFullScreen ? "white" : undefined}
      w="full"
    >
      {children}
    </Box>
  );
}
