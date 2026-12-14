import { permanentRedirect } from "next/navigation";

// A linha Premium passou a se chamar Platinum (02/12/2026): o endereço antigo leva ao novo.
export default function Premium() {
  permanentRedirect("/linha/platinum");
}
