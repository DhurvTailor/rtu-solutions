import { parseSolutionId } from "@/lib/solutionId";
import { getSolutionById, toPublicSolution } from "@/services/solutionService";
import CheckoutClient from "./CheckoutClient";

function CheckoutError({ message }) {
  return (
    <section className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <p role="alert" className="text-red-600 text-center max-w-sm text-sm">{message}</p>
    </section>
  );
}

export default async function CheckoutPage({ searchParams }) {
  const { solution_id: rawId } = await searchParams;
  if (rawId === undefined) {
    return <CheckoutError message="Missing solution ID. Open checkout from the PDF’s Buy button." />;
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
