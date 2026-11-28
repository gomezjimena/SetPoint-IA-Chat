import { ErrorView } from "@/components/error-view";

export default function NotFound() {
  return (
    <ErrorView
      eyebrow="Error 404"
      title="Fuera de la cancha"
      message="La página que buscas no existe o se movió de lugar."
    />
  );
}