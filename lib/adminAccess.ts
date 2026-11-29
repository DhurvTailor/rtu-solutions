import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { getUser } from "@/services/userService";

export async function hasAdminAccess() {
  const session = await getServerSession(authOptions);
  const userId = Number(session?.user?.id);
  if (!Number.isSafeInteger(userId) || userId < 1) return false;

  const user = await getUser(userId);
  return user?.role === "admin";
}
