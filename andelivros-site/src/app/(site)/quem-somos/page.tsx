import { permanentRedirect } from "next/navigation";

// "Quem Somos" agora faz parte da página Institucional.
export default function QuemSomos() {
  permanentRedirect("/institucional");
}
