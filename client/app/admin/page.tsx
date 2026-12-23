"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import axiosInstance from "@/lib/axios";
import { useAuth } from "@/hooks/useAuth";
type Data = {
  users: { id: string; name: string; email: string; role: string }[];
  roles: string[];
  activity: { email: string; at: string; status: string; device: string }[];
  interviews: number;
  registrationOpen: boolean;
};
type ApiError = { response?: { data?: { message?: string } } };
export default function Admin() {
  const { isLoggedIn, isLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<Data | null>(null);
  const [message, setMessage] = useState("Loading...");
  const load = useCallback(async () => {
    try {
      setData((await axiosInstance.get("/api/admin/overview")).data);
      setMessage("");
    } catch (e) {
      setMessage((e as ApiError).response?.data?.message || "Could not load.");
    }
  }, []);
  useEffect(() => {
    if (isLoading) return;
    if (!isLoggedIn) router.push("/login");
    else load();
  }, [isLoading, isLoggedIn, load, router]);
  const act = async (request: () => Promise<unknown>) => {
    try { await request(); await load(); }
    catch (e) { setMessage((e as ApiError).response?.data?.message || "Action failed."); }
  };
  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-12">
      <h1 className="text-2xl font-bold">Admin Panel</h1>
      <p>{message}</p>
      {data && (
        <>
          <p>Users: {data.users.length} | Interviews: {data.interviews}</p>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={data.registrationOpen}
              onChange={(e) => act(() => axiosInstance.put("/api/admin/settings", { registrationOpen: e.target.checked }))} />
            Allow new registrations
          </label>
          <h2 className="text-xl font-semibold">Users</h2>
          {data.users.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3">
              <div className="min-w-0 break-all">
                <p className="font-medium">{u.name}</p>
                <p className="text-xs text-gray-500">{u.email}</p>
              </div>
              <div className="flex gap-2">
                <select value={u.role} className="rounded border px-2 py-1"
                  onChange={(e) => act(() => axiosInstance.patch("/api/admin/users/" + u.id, { role: e.target.value }))}>
                  {data.roles.map((r) => <option key={r}>{r}</option>)}
                </select>
                <button className="text-sm text-red-600"
                  onClick={() => confirm("Delete " + u.email + "?") && act(() => axiosInstance.delete("/api/admin/users/" + u.id))}>Delete</button>
              </div>
            </div>
          ))}
          <h2 className="text-xl font-semibold">Recent activity</h2>
          {data.activity.map((a, i) => (
            <p key={i} className="break-all border-b pb-1 text-sm">
              {new Date(a.at).toLocaleString()} | {a.email} | {a.status} | {a.device}
            </p>
          ))}
        </>
      )}
    </main>
  );
}
