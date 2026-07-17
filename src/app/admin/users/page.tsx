import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { setUserRole } from "@/lib/admin-actions";
import { Button } from "@/components/ui/button";

const ROLES = ["STUDENT", "LECTURER", "EDITOR", "ADMIN"] as const;

export default async function AdminUsersPage() {
  const admin = await requireRole("ADMIN", "/admin/users");
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Users</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Role changes take effect the next time the user signs in.
      </p>
      <div className="mt-6 overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-card">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-4 py-3">
                  <span className="font-medium">{user.name ?? "—"}</span>
                  <span className="block text-xs text-muted-foreground">{user.email}</span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {user.createdAt.toLocaleDateString("en-NG", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </td>
                <td className="px-4 py-3">
                  {user.id === admin.id ? (
                    <span className="rounded bg-muted px-2 py-1 font-mono text-xs uppercase">
                      {user.role} (you)
                    </span>
                  ) : (
                    <form action={setUserRole.bind(null, user.id)} className="flex items-center gap-2">
                      <select
                        name="role"
                        defaultValue={user.role}
                        aria-label={`Role for ${user.email}`}
                        className="h-9 rounded-lg border border-border bg-background px-2 text-sm"
                      >
                        {ROLES.map((role) => (
                          <option key={role} value={role}>{role}</option>
                        ))}
                      </select>
                      <Button size="sm" variant="outline" type="submit">Save</Button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
