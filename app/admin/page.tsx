import { redirect } from "next/navigation";
import { auth } from "@/auth";
import AdminHubUI from "../components/AdminHubUI";
export default async function AdminHub() {
  // Just a simple control panel-style hub for admin pages
  const session = await auth();
  const user = session?.user as any;
  const userRole = user?.userRole;
  if (!userRole || userRole !== "Admin") {
    redirect("/");
  }

  return <AdminHubUI />;
}
