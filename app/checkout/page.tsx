import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/checkout-form";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=%2Fcheckout");
  return <section className="shell checkout-page"><div className="eyebrow">One last step</div><h1>Checkout</h1><CheckoutForm customer={{ name: session.name, email: session.email }} /></section>;
}
