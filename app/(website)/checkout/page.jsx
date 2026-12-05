import { parseSolutionId } from "@/lib/solutionId";
import { getSolutionById, toPublicSolution } from "@/services/solutionService";
import CheckoutClient from "./CheckoutClient";
import CheckoutRecovery from "./CheckoutRecovery";

function CheckoutError({ message }) {
  return (
    <section className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <p role="alert" className="text-red-600 text-center max-w-sm text-sm">{message}</p>
    </section>
  );
}

export default async function CheckoutPage({ searchParams }) {
  const params = await searchParams;
  const rawValue = params?.solution_id ?? params?.solutionId ?? params?.id;
  const rawId = Array.isArray(rawValue) ? rawValue[0] : rawValue;
  if (rawId === undefined) {
    return <CheckoutRecovery />;
  }

  const id = parseSolutionId(rawId);
  if (id === null) {
    return <CheckoutError message="Invalid solution ID." />;
  }

  let solution;
  try {
    solution = await getSolutionById(id);
  } catch (error) {
    console.error("Checkout solution lookup failed", error);
    return <CheckoutError message="Unable to load this PDF. Please try again." />;
  }

  if (!solution?.pdf_url) {
    return <CheckoutError message="PDF not found for this solution." />;
  }

  return <CheckoutClient key={id} solution={toPublicSolution(solution)} />;
}
